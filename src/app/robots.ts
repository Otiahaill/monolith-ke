import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      { userAgent: "Googlebot", allow: "/", disallow: ["/admin", "/api/admin"] },
      { userAgent: "GPTBot", allow: "/", disallow: ["/admin", "/api/admin"] },
      { userAgent: "OAI-SearchBot", allow: "/", disallow: ["/admin", "/api/admin"] },
      { userAgent: "PerplexityBot", allow: "/", disallow: ["/admin", "/api/admin"] },
      { userAgent: "ClaudeBot", allow: "/", disallow: ["/admin", "/api/admin"] },
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/admin"] },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
