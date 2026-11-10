import { eq, or } from "drizzle-orm";
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { sign, verify } from "hono/jwt";
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "@iexchange/shared";
import { getDb } from "../db";
import { users } from "../db/schema";
import { hashPassword, verifyPassword } from "../lib/password";
import {
  clearSessionCookie,
  issueToken,
  setSessionCookie,
} from "../lib/session";
import { requireUser } from "../middleware/auth";
import type { AppEnv } from "../types";

export const authRoute = new Hono<AppEnv>();

function publicUser(user: {
  id: string;
  email: string | null;
  name: string | null;
  phone: string | null;
  showPhone: boolean;
  role: string;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    showPhone: user.showPhone,
    role: user.role,
  };
}

authRoute.post("/register", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      400,
    );
  }

  const db = getDb(c.env);
  const { email, password, name } = parsed.data;

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) {
    return c.json({ error: "email_taken" }, 409);
  }

  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(password);

  try {
    await db.insert(users).values({
      id,
      email,
      name: name ?? null,
      passwordHash,
      role: "buyer",
    });
  } catch {
    return c.json({ error: "email_taken" }, 409);
  }

  const token = await issueToken(c, { id, email, role: "buyer" });
  setSessionCookie(c, token);

  return c.json(
    {
      token,
      user: publicUser({
        id,
        email,
        name: name ?? null,
        phone: null,
        showPhone: false,
        role: "buyer",
      }),
    },
    201,
  );
});

authRoute.post("/login", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_credentials" }, 401);
  }

  const db = getDb(c.env);
  const { email, password } = parsed.data;

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  const valid = await verifyPassword(password, user?.passwordHash ?? null);
  if (!user || !valid) {
    return c.json({ error: "invalid_credentials" }, 401);
  }

  if (user.bannedAt) {
    return c.json({ error: "account_suspended" }, 403);
  }

  const token = await issueToken(c, {
    id: user.id,
    email: user.email,
    role: user.role,
  });
  setSessionCookie(c, token);

  return c.json({ token, user: publicUser(user) });
});

authRoute.get("/me", requireUser, async (c) => {
  const db = getDb(c.env);
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, c.get("userId")))
    .limit(1);

  if (!user) return c.json({ error: "unauthorized" }, 401);
  if (user.bannedAt) return c.json({ error: "account_suspended" }, 403);

  return c.json({ user: publicUser(user) });
});

authRoute.patch("/me", requireUser, async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "invalid_body", issues: parsed.error.flatten() },
      400,
    );
  }

  const db = getDb(c.env);
  const userId = c.get("userId");
  const { name, phone, showPhone } = parsed.data;

  const update: {
    name?: string;
    phone?: string | null;
    showPhone?: boolean;
  } = {};

  if (name !== undefined) update.name = name;
  if (phone !== undefined) update.phone = phone === "" ? null : phone;
  if (showPhone !== undefined) update.showPhone = showPhone;

  if (Object.keys(update).length > 0) {
    try {
      await db.update(users).set(update).where(eq(users.id, userId));
    } catch {
      return c.json({ error: "phone_taken" }, 409);
    }
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) return c.json({ error: "unauthorized" }, 401);

  return c.json({ user: publicUser(user) });
});


const OAUTH_COOKIE = "iexchange_oauth";
const OAUTH_TTL_SECONDS = 60 * 10;

function randomToken(bytes = 32): string {
  const values = crypto.getRandomValues(new Uint8Array(bytes));
  return base64Url(values);
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function pkceChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  return base64Url(new Uint8Array(digest));
}

function googleRedirectUri(c: { req: { url: string } }): string {
  const url = new URL(c.req.url);
  const isLocal =
    url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (!isLocal) url.protocol = "https:";
  return `${url.origin}/auth/google/callback`;
}

function safeNext(value: string | null | undefined): string {
  return value && value.startsWith("/") && !value.startsWith("//")
    ? value
    : "/";
}

function decodeIdToken(token: string): Record<string, unknown> | null {
  const payload = token.split(".")[1];
  if (!payload) return null;
  try {
    return JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    ) as Record<string, unknown>;
  } catch {
    return null;
  }
}

authRoute.get("/google", async (c) => {
  if (!c.env.GOOGLE_CLIENT_ID || !c.env.GOOGLE_CLIENT_SECRET) {
    return c.json({ error: "google_not_configured" }, 503);
  }

  const state = randomToken(24);
  const verifier = randomToken(32);
  const challenge = await pkceChallenge(verifier);
  const next = safeNext(c.req.query("next"));

  setCookie(
    c,
    OAUTH_COOKIE,
    JSON.stringify({ state, verifier, next }),
    {
      httpOnly: true,
      path: "/",
      sameSite: "Lax",
      secure: c.env.ENVIRONMENT !== "development",
      maxAge: OAUTH_TTL_SECONDS,
    },
  );

  const params = new URLSearchParams({
    client_id: c.env.GOOGLE_CLIENT_ID,
    redirect_uri: googleRedirectUri(c),
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  });

  return c.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
  );
});

authRoute.get("/google/callback", async (c) => {
  const web = (c.env.WEB_ORIGIN || "https://iexchangehub.com").replace(
    /\/+$/,
    "",
  );
  const url = new URL(c.req.url);
  const raw = getCookie(c, OAUTH_COOKIE);
  deleteCookie(c, OAUTH_COOKIE, { path: "/" });

  if (url.searchParams.get("error")) {
    return c.redirect(`${web}/login?error=google_denied`);
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state || !raw) {
    return c.redirect(`${web}/login?error=google_failed`);
  }

  let stored: { state?: string; verifier?: string; next?: string };
  try {
    stored = JSON.parse(raw) as typeof stored;
  } catch {
    return c.redirect(`${web}/login?error=google_failed`);
  }

  if (!stored.state || stored.state !== state || !stored.verifier) {
    return c.redirect(`${web}/login?error=google_failed`);
  }

  if (!c.env.GOOGLE_CLIENT_ID || !c.env.GOOGLE_CLIENT_SECRET) {
    return c.redirect(`${web}/login?error=google_failed`);
  }

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: c.env.GOOGLE_CLIENT_ID,
      client_secret: c.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: googleRedirectUri(c),
      grant_type: "authorization_code",
      code_verifier: stored.verifier,
    }).toString(),
  }).catch(() => null);

  if (!tokenResponse || !tokenResponse.ok) {
    return c.redirect(`${web}/login?error=google_failed`);
  }

  const tokens = (await tokenResponse.json().catch(() => ({}))) as {
    id_token?: string;
  };
  if (!tokens.id_token) {
    return c.redirect(`${web}/login?error=google_failed`);
  }

  const payload = decodeIdToken(tokens.id_token);
  const issuer = payload?.iss;
  const audience = payload?.aud;
  const email = typeof payload?.email === "string" ? payload.email : null;
  const subject = typeof payload?.sub === "string" ? payload.sub : null;
  const emailVerified = payload?.email_verified === true;
  const expires = typeof payload?.exp === "number" ? payload.exp : 0;

  const valid =
    payload &&
    (issuer === "https://accounts.google.com" ||
      issuer === "accounts.google.com") &&
    audience === c.env.GOOGLE_CLIENT_ID &&
    email &&
    subject &&
    emailVerified &&
    expires > Math.floor(Date.now() / 1000);

  if (!valid || !email || !subject) {
    return c.redirect(`${web}/login?error=google_failed`);
  }

  const normalizedEmail = email.toLowerCase();
  const name =
    typeof payload.name === "string" ? payload.name.slice(0, 80) : null;
  const db = getDb(c.env);

  const [existing] = await db
    .select()
    .from(users)
    .where(or(eq(users.googleId, subject), eq(users.email, normalizedEmail)))
    .limit(1);

  if (existing?.bannedAt) {
    return c.redirect(`${web}/login?error=account_suspended`);
  }

  let user = existing;

  if (!user) {
    const id = crypto.randomUUID();
    await db.insert(users).values({
      id,
      email: normalizedEmail,
      googleId: subject,
      name,
      passwordHash: null,
      role: "buyer",
      verifiedAt: new Date(),
    });

    [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  } else if (!user.googleId || !user.verifiedAt) {
    await db
      .update(users)
      .set({
        googleId: user.googleId ?? subject,
        verifiedAt: user.verifiedAt ?? new Date(),
      })
      .where(eq(users.id, user.id));
  }

  if (!user) {
    return c.redirect(`${web}/login?error=google_failed`);
  }

  const exchangeCode = await sign(
    {
      sub: user.id,
      purpose: "google",
      exp: Math.floor(Date.now() / 1000) + 120,
    },
    c.env.JWT_SECRET,
    "HS256",
  );

  const fragment = new URLSearchParams({
    code: exchangeCode,
    next: safeNext(stored.next),
  }).toString();

  return c.redirect(`${web}/login/google#${fragment}`);
});

authRoute.post("/google/exchange", async (c) => {
  const body = await c.req.json().catch(() => null);
  const code =
    body && typeof body === "object" && typeof body.code === "string"
      ? body.code
      : null;

  if (!code || !c.env.JWT_SECRET) {
    return c.json({ error: "invalid_code" }, 401);
  }

  let payload: Record<string, unknown>;
  try {
    payload = await verify(code, c.env.JWT_SECRET, "HS256");
  } catch {
    return c.json({ error: "invalid_code" }, 401);
  }

  if (payload.purpose !== "google" || typeof payload.sub !== "string") {
    return c.json({ error: "invalid_code" }, 401);
  }

  const db = getDb(c.env);
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, payload.sub))
    .limit(1);

  if (!user) return c.json({ error: "invalid_code" }, 401);
  if (user.bannedAt) {
    return c.json({ error: "account_suspended" }, 403);
  }

  const token = await issueToken(c, {
    id: user.id,
    email: user.email,
    role: user.role,
  });
  setSessionCookie(c, token);

  return c.json({ token, user: publicUser(user) });
});

authRoute.post("/logout", (c) => {
  clearSessionCookie(c);
  return c.json({ ok: true });
});
