import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import type { AppEnv } from "./types";
import { adminRoute } from "./routes/admin";
import { authRoute } from "./routes/auth";
import { chatRoute } from "./routes/chat";
import { dealersRoute } from "./routes/dealers";
import { guidesRoute } from "./routes/guides";
import { guestChatRoute } from "./routes/chat";
import { cleanupAbandonedDrafts, cleanupOrphanObjects } from "./lib/cleanup";
import { listingsRoute } from "./routes/listings";
import { meRoute } from "./routes/me";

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

app.get("/media/*", async (c) => {
  const key = decodeURIComponent(
    new URL(c.req.url).pathname.replace(/^\/media\//, ""),
  );

  if (!key.startsWith("listings/") || key.includes("..")) {
    return c.json({ error: "not_found" }, 404);
  }

  const object = await c.env.BUCKET.get(key);
  if (!object) return c.json({ error: "not_found" }, 404);

  return new Response(object.body, {
    headers: {
      "content-type": object.httpMetadata?.contentType ?? "image/webp",
      "cache-control":
        object.httpMetadata?.cacheControl ?? "public, max-age=3600",
      etag: object.httpEtag,
    },
  });
});

app.route("/listings", listingsRoute);
app.route("/dealers", dealersRoute);
app.route("/auth", authRoute);
app.route("/conversations/guest", guestChatRoute);
app.route("/conversations", chatRoute);
app.route("/admin", adminRoute);
app.route("/me", meRoute);
app.route("/guides", guidesRoute);

app.notFound((c) => c.json({ error: "not_found" }, 404));

app.onError((error, c) => {
  console.error("unhandled_error", error);
  return c.json({ error: "internal_error" }, 500);
});

export default {
  fetch: app.fetch,
  scheduled: async (
    _controller: ScheduledController,
    env: AppEnv["Bindings"],
    ctx: ExecutionContext,
  ) => {
    ctx.waitUntil(
      (async () => {
        const drafts = await cleanupAbandonedDrafts(env);
        const orphans = await cleanupOrphanObjects(env);
        console.log("media_cleanup", { drafts, orphans });
      })(),
    );
  },
} satisfies ExportedHandler<AppEnv["Bindings"]>;

export type AppType = typeof app;
