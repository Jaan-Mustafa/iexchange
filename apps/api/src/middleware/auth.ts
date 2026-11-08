import { createMiddleware } from "hono/factory";
import { getCookie } from "hono/cookie";
import { readToken, SESSION_COOKIE } from "../lib/session";
import type { AppEnv } from "../types";

function bearerToken(header: string | undefined): string | null {
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token;
}

export const requireUser = createMiddleware<AppEnv>(async (c, next) => {
  if (!c.env.JWT_SECRET) {
    return c.json({ error: "auth_not_configured" }, 500);
  }

  const token =
    bearerToken(c.req.header("authorization")) ??
    getCookie(c, SESSION_COOKIE) ??
    null;

  if (!token) {
    return c.json({ error: "unauthorized" }, 401);
  }

  const session = await readToken(token, c.env.JWT_SECRET);
  if (!session) {
    return c.json({ error: "invalid_token" }, 401);
  }

  c.set("userId", session.sub);
  await next();
});
