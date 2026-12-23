import { MetadataRoute } from "next";
import { BASE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",   // Block admin dashboard from indexing
          "/api/",     // Block API routes
          // /invite/ stays open: those pages say "noindex" themselves, which Google can only read if it may open them
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
