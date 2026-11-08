import type { MetadataRoute } from "next";

const BASE_URL = "https://iexchangehub.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        disallow: [
          "/admin",
          "/account",
          "/inbox",
          "/login",
          "/register",
          "/login/google",
          "/api/",
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
