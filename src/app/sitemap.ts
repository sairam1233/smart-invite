import { MetadataRoute } from "next";

// Every page that should appear in Google. Invitations, samples, login and dashboards stay out on purpose.
const PAGES = [
  "/",
  "/3d-wedding-invitation",
  "/digital-wedding-invitation",
  "/whatsapp-wedding-card",
  "/animated-wedding-invitation",
  "/telugu-wedding-invitation",
  "/birthday-invitation",
  "/about",
  "/contact",
  "/affiliate",
  "/privacy",
  "/terms",
  "/refund",
  "/shipping",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://smartinvite-app.vercel.app";
  return PAGES.map((path) => ({ url: `${baseUrl}${path}` }));
}
