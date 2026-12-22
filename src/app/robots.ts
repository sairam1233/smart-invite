import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || "https://smartinvite-app.vercel.app";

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
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
