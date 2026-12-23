import { MetadataRoute } from "next";
import { TEMPLATES } from "@/data/templates";
import { BASE_URL } from "@/lib/site";

// Every page that should appear in Google. Invitations, samples, login and dashboards stay out on purpose.
const CHANGED = "2026-12-23"; // the day the pages in the first list last changed
const PAGES = [
  "/",
  "/templates",
  "/3d-wedding-invitation",
  "/digital-wedding-invitation",
  "/whatsapp-wedding-card",
  "/animated-wedding-invitation",
  "/telugu-wedding-invitation",
  "/birthday-invitation",
];
const OTHER = ["/about", "/contact", "/affiliate", "/privacy", "/terms", "/refund", "/shipping"];

export default function sitemap(): MetadataRoute.Sitemap {
  const covers = TEMPLATES.flatMap((t) => (t.cover ? [`${BASE_URL}${t.cover}`] : []));
  return [
    ...PAGES.map((path) => ({ url: `${BASE_URL}${path}`, lastModified: CHANGED, ...(path === "/templates" && { images: covers }) })),
    ...OTHER.map((path) => ({ url: `${BASE_URL}${path}` })),
  ];
}
