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
          "/invite/",  // Block individual invite pages (private content)
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
