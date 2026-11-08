import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import type { AppEnv } from "./types";
import { authRoute } from "./routes/auth";
import { dealersRoute } from "./routes/dealers";
import { listingsRoute } from "./routes/listings";

const app = new Hono<AppEnv>();

app.use("*", logger());
app.use("*", (c, next) => {
  const allowed = [
    c.env.WEB_ORIGIN,
    "https://www.iexchangehub.com",
    "http://localhost:3000",
  ].filter(Boolean);
  return cors({
    origin: (origin) =>
      origin && allowed.includes(origin) ? origin : allowed[0],
    credentials: true,
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  })(c, next);
});

app.get("/health", (c) =>
  c.json({ ok: true, service: "iexchange-api", env: c.env.ENVIRONMENT }),
);

app.route("/listings", listingsRoute);
app.route("/dealers", dealersRoute);
app.route("/auth", authRoute);

app.notFound((c) => c.json({ error: "not_found" }, 404));

app.onError((error, c) => {
  console.error("unhandled_error", error);
  return c.json({ error: "internal_error" }, 500);
});

export default app;
export type AppType = typeof app;
