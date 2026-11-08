import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { loginSchema, registerSchema } from "@iexchange/shared";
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
  role: string;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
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
    { token, user: publicUser({ id, email, name: name ?? null, role: "buyer" }) },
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

authRoute.post("/logout", (c) => {
  clearSessionCookie(c);
  return c.json({ ok: true });
});
