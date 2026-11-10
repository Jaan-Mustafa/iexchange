import type { MetadataRoute } from "next";

const BASE_URL = "https://iexchangehub.com";

// AI assistant crawlers that power ChatGPT, Perplexity, Claude, Copilot etc.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
  "Bytespider",
];

const PRIVATE_PATHS = [
  "/admin",
  "/account",
  "/inbox",
  "/login",
  "/register",
  "/login/google",
  "/api/",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", disallow: PRIVATE_PATHS },
      { userAgent: AI_CRAWLERS, disallow: PRIVATE_PATHS },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
