import type { TemplateInfo } from "./types";
import type { ComponentType } from "react";
import type { InviteData } from "./types";

// ─── Template component registry ─────────────────────────────────────────────
// Add a new entry here whenever you build a new template component.

// We use dynamic imports via a lookup map so Next.js can code-split each template.
export type TemplateComponent = ComponentType<{ data: InviteData }>;

export const TEMPLATE_SLUGS = [
  "wedding-royal",
  "wedding-mangalmay",
  "wedding-midnight-blush",
  "birthday-twinkle",
  "wedding-aanya-arjun",
  "baby-little-safari",
  "wedding-temple-3d",
  // NOTE: wedding-amethyst-pearl, wedding-azure-gold, wedding-marigold-sage,
  // engagement-classic are in TEMPLATE_CATALOGUE (display only) but have no
  // component file yet — loadTemplate returns null for these → page 404s safely.
] as const;

export type TemplateSlug = (typeof TEMPLATE_SLUGS)[number];

/** Async loader — returns the default export of the template component */
export async function loadTemplate(
  templateSlug: string
): Promise<TemplateComponent | null> {
  switch (templateSlug) {
    case "wedding-royal":
      return (await import("@/components/templates/WeddingRoyal")).default;
    case "wedding-mangalmay":
      return (await import("@/components/templates/WeddingMangalmay")).default;
    case "wedding-midnight-blush":
      return (await import("@/components/templates/WeddingMidnightBlush")).default;
    case "birthday-twinkle":
      return (await import("@/components/templates/BirthdayTwinkle")).default;
    case "wedding-aanya-arjun":
      return (await import("@/components/templates/WeddingAanyaArjun")).default;
    case "baby-little-safari":
      return (await import("@/components/templates/BabyLittleSafari")).default;
    case "wedding-temple-3d":
      return (await import("@/components/templates/WeddingTemple3D")).default;
    default:
      return null;
  }
}

// ─── Template catalogue (shown on /templates page) ──────────────────────────
export const TEMPLATE_CATALOGUE: TemplateInfo[] = [
  {
    slug: "wedding-temple-3d",
    name: "3D Temple Wedding",
    description:
      "Float down from a sky of lanterns to a real 3D South Indian temple, then walk in to meet the families and see the events, venue, photos and RSVP. In English or Telugu.",
    category: "wedding",
    previewImage: "/templates/temple-3d/preview.webp",
    tags: ["3D Experience", "Premium", "Telugu"],
  },
  {
    slug: "wedding-aanya-arjun",
    name: "Royal Cinematic Premium",
    description: "Velvet curtains open on a lakeside palace at dusk. Walk the candlelit path in 3D, pass through a gate of flowers and read the card scene by scene, with music.",
    category: "wedding",
    previewImage: "/templates/Aanya-Arjun-Premium/preview.webp",
    tags: ["Premium", "3D Walk", "Modern"],
  },
  {
    slug: "wedding-royal",
    name: "Wedding Royal",
    description:
      "Traditional maroon & gold with a cusped mandapam arch, bilingual Telugu/English, envelope opening animation.",
    category: "wedding",
    previewImage: "/template-previews/wedding-royal.jpg",
    tags: ["Telugu", "Traditional", "Gold", "Bilingual"],
  },
  {
    slug: "wedding-mangalmay",
    name: "Wedding Mangalmay",
    description:
      "Rich maroon & gold festive palette. Classic Indian design with ornate borders and auspicious motifs.",
    category: "wedding",
    previewImage: "/template-previews/wedding-mangalmay.jpg",
    tags: ["Traditional", "Gold", "Festive"],
  },
  {
    slug: "wedding-midnight-blush",
    name: "Midnight & Blush",
    description:
      "Modern editorial — navy midnight + dusty rose. Photography-led, bold serif typography, asymmetric layouts.",
    category: "wedding",
    previewImage: "/template-previews/wedding-midnight-blush.jpg",
    tags: ["Modern", "English", "Editorial"],
  },
  {
    slug: "wedding-amethyst-pearl",
    name: "Amethyst & Pearl",
    description:
      "Romantic lavender and pearl tones with floral watercolour accents. Elegant and feminine.",
    category: "wedding",
    previewImage: "/template-previews/wedding-amethyst-pearl.jpg",
    tags: ["Floral", "Romantic", "Pastel"],
  },
  {
    slug: "wedding-azure-gold",
    name: "Azure & Gold",
    description:
      "Deep navy blue with champagne gold. Regal and sophisticated for upscale celebrations.",
    category: "wedding",
    previewImage: "/template-previews/wedding-azure-gold.jpg",
    tags: ["Regal", "Navy", "Gold"],
  },
  {
    slug: "wedding-marigold-sage",
    name: "Marigold & Sage",
    description:
      "Warm marigold orange with sage green — earthy, vibrant, and perfect for outdoor celebrations.",
    category: "wedding",
    previewImage: "/template-previews/wedding-marigold-sage.jpg",
    tags: ["Boho", "Earthy", "Outdoor"],
  },
  {
    slug: "birthday-twinkle",
    name: "Twinkle Birthday",
    description:
      "Playful and colourful birthday invitation with confetti animations. Suits kids and adults alike.",
    category: "birthday",
    previewImage: "/template-previews/birthday-twinkle.jpg",
    tags: ["Birthday", "Colourful", "Fun"],
  },
  {
    slug: "baby-little-safari",
    name: "Baby Little Safari",
    description:
      "Luxury 3D safari expedition theme for 1st birthdays with curtain rope pull, animated safari animals, milestone badges, and interactive RSVP.",
    category: "birthday",
    previewImage: "/templates/baby-little-safari/assets/img1.jpg",
    tags: ["Birthday", "1st Birthday", "Safari", "Interactive", "3D"],
  },
  {
    slug: "engagement-classic",
    name: "Engagement Classic",
    description:
      "Clean and minimal engagement invitation. Soft blush tones with elegant gold typography.",
    category: "engagement",
    previewImage: "/template-previews/engagement-classic.jpg",
    tags: ["Engagement", "Minimal", "Blush"],
  },
];
