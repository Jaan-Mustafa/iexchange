import { eq } from "drizzle-orm";
import { createMiddleware } from "hono/factory";
import { getCookie } from "hono/cookie";
import type { Context } from "hono";
import { readToken, SESSION_COOKIE } from "../lib/session";
import { getDb } from "../db";
import { users } from "../db/schema";
import type { AppEnv } from "../types";

type Session = { sub: string; email: string | null; role: string };

function bearerToken(header: string | undefined): string | null {
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token;
}

async function resolveSession(c: Context<AppEnv>): Promise<Session | null> {
  if (!c.env.JWT_SECRET) return null;

  const token =
    bearerToken(c.req.header("authorization")) ??
    getCookie(c, SESSION_COOKIE) ??
    null;

  if (!token) return null;
  return readToken(token, c.env.JWT_SECRET);
}

export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
  if (!c.env.JWT_SECRET) {
    return c.json({ error: "auth_not_configured" }, 500);
  }

  const session = await resolveSession(c);
  if (!session) {
    return c.json({ error: "unauthorized" }, 401);
  }

  const db = getDb(c.env);
  const [row] = await db
    .select({ bannedAt: users.bannedAt })
    .from(users)
    .where(eq(users.id, session.sub))
    .limit(1);

  if (!row) {
    return c.json({ error: "unauthorized" }, 401);
  }
  if (row.bannedAt) {
    return c.json({ error: "account_suspended" }, 403);
  }

  c.set("userId", session.sub);
  await next();
});

export const requireAdmin = createMiddleware<AppEnv>(async (c, next) => {
  if (!c.env.JWT_SECRET) {
    return c.json({ error: "auth_not_configured" }, 500);
  }

  const session = await resolveSession(c);
  if (!session) {
    return c.json({ error: "unauthorized" }, 401);
  }

  const db = getDb(c.env);
  const [row] = await db
    .select({ role: users.role, bannedAt: users.bannedAt })
    .from(users)
    .where(eq(users.id, session.sub))
    .limit(1);

  if (!row) {
    return c.json({ error: "unauthorized" }, 401);
  }
  if (row.bannedAt) {
    return c.json({ error: "account_suspended" }, 403);
  }
  if (row.role !== "admin") {
    return c.json({ error: "forbidden" }, 403);
  }

  c.set("userId", session.sub);
  await next();
});
