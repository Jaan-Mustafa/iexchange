import type { Context } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";
import { sign, verify } from "hono/jwt";
import type { AppEnv } from "../types";

export const SESSION_COOKIE = "iexchange_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

type SessionUser = {
  id: string;
  email: string | null;
  role: string;
};

export async function issueToken(
  c: Context<AppEnv>,
  user: SessionUser,
): Promise<string> {
  if (!c.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const now = Math.floor(Date.now() / 1000);
  return sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      iat: now,
      exp: now + SESSION_MAX_AGE,
    },
    c.env.JWT_SECRET,
    "HS256",
  );
}

export async function readToken(
  token: string,
  secret: string,
): Promise<{ sub: string; email: string | null; role: string } | null> {
  try {
    const payload = await verify(token, secret, "HS256");
    if (typeof payload.sub !== "string") return null;
    return {
      sub: payload.sub,
      email: typeof payload.email === "string" ? payload.email : null,
      role: typeof payload.role === "string" ? payload.role : "buyer",
    };
  } catch {
    return null;
  }
}

export function setSessionCookie(c: Context<AppEnv>, token: string): void {
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    path: "/",
    sameSite: "Lax",
    secure: c.env.ENVIRONMENT !== "development",
    maxAge: SESSION_MAX_AGE,
  });
}

export function clearSessionCookie(c: Context<AppEnv>): void {
  deleteCookie(c, SESSION_COOKIE, { path: "/" });
}
