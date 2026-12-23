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
  "wedding-royal-pink-haveli",
  "wedding-himalaya",
  "wedding-palace-of-lights",
  "wedding-kerala-backwaters",
  "wedding-thar-desert",
  "wedding-ganga-ghat",
  "wedding-golden-mandir",
  "wedding-lotus-lake-3d",
  "floral-ceremony",
  "wedding-royal-stamp",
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
    case "wedding-golden-mandir":
      return (await import("@/components/templates/ScrollStory")).scrollStory("golden-mandir", "#f3d3a6");
    case "wedding-ganga-ghat":
      return (await import("@/components/templates/ScrollStory")).scrollStory("ganga-ghat", "#f6c387");
    case "wedding-thar-desert":
      return (await import("@/components/templates/ScrollStory")).scrollStory("thar-desert", "#f0b48c");
    case "wedding-kerala-backwaters":
      return (await import("@/components/templates/ScrollStory")).scrollStory("kerala-backwaters", "#f4eedd");
    case "wedding-palace-of-lights":
      return (await import("@/components/templates/ScrollStory")).scrollStory("palace-of-lights", "#060b1c");
    case "wedding-himalaya":
      return (await import("@/components/templates/ScrollStory")).scrollStory("himalaya", "#dfe7f5");
    case "wedding-royal-pink-haveli":
      return (await import("@/components/templates/WeddingRoyalPinkHaveli")).default;
    case "wedding-lotus-lake-3d":
      return (await import("@/components/templates/WeddingLotusLake3D")).default;
    case "floral-ceremony":
      return (await import("@/components/templates/FloralCeremony")).default;
    case "wedding-royal-stamp":
      return (await import("@/components/templates/WeddingRoyalStamp")).default;
    default:
      return null;
  }
}

// ─── Template catalogue (shown on /templates page) ──────────────────────────
export const TEMPLATE_CATALOGUE: TemplateInfo[] = [
  {
    slug: "floral-ceremony", // only in the admin forms; the public gallery uses src/data/templates.ts
    name: "Floral Ceremony",
    description:
      "Carved green doors open on ivory paper and painted roses, for a pushpalankarana or half-saree function: family blessings, countdown, scratch card, venue, family lists and RSVP.",
    category: "engagement",
    previewImage: "/templates/floral-ceremony/art/wreath.webp",
    tags: ["Private"],
  },
  {
    slug: "wedding-royal-stamp", // made for one family: only in the admin forms, not in the public gallery
    name: "Royal Stamp",
    description:
      "A red envelope sealed with a gold stamp opens to a walk through golden arches and a lit palace: families, scratch card for the date, countdown, venue and RSVP.",
    category: "wedding",
    previewImage: "/templates/royal-stamp/art/palace.webp",
    tags: ["Private"],
  },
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
    slug: "wedding-golden-mandir",
    name: "Golden Mandir",
    description:
      "Look through a carved stone arch and walk out to a golden mandir in a field of flowers. Peacocks bring the family blessings, then hanging cards, a ring of photographs, map, RSVP and countdown on the lotus water.",
    category: "wedding",
    previewImage: "/templates/golden-mandir/preview.webp",
    tags: ["3D Experience", "Premium", "Temple"],
  },
  {
    slug: "wedding-ganga-ghat",
    name: "Ganga Ghat",
    description:
      "The sun rises over the Ganga, a boat crosses the golden water and the ghats open on both sides. Meet the couple on the old temple steps, then the evening aarti, one floating lamp for every function, map, RSVP and countdown.",
    category: "wedding",
    previewImage: "/templates/ganga-ghat/preview.webp",
    tags: ["3D Experience", "Premium", "Riverside"],
  },
  {
    slug: "wedding-thar-desert",
    name: "Thar Desert",
    description:
      "Sunset fort, a camel caravan and a night under the stars",
    category: "wedding",
    previewImage: "/templates/thar-desert/preview.webp",
    tags: ["Desert", "Rajasthan"],
  },
  {
    slug: "wedding-kerala-backwaters",
    name: "Kerala Backwaters",
    description:
      "A houseboat glides past the palms, photographs fall like prints on the water, a Kathakali night, and an evening by the lake.",
    category: "wedding",
    previewImage: "/templates/kerala-backwaters/preview.webp",
    tags: ["Kerala", "3D", "Premium"],
  },
  {
    slug: "wedding-palace-of-lights",
    name: "Palace of Lights",
    description:
      "A royal palace lights up lamp by lamp, a vintage car arrives, photographs come nearer through a golden hall, and fireworks for every function.",
    category: "wedding",
    previewImage: "/templates/palace-of-lights/preview.webp",
    tags: ["Royal", "3D", "Premium"],
  },
  {
    slug: "wedding-himalaya",
    name: "Himalaya",
    description:
      "Clouds open on a snow peak at sunrise, photographs rise out of a sea of clouds, and every function is one step of a climb to the top.",
    category: "wedding",
    previewImage: "/templates/himalaya/preview.webp",
    tags: ["Mountains", "3D", "Premium"],
  },
  {
    slug: "wedding-royal-pink-haveli",
    name: "Royal Pink Haveli",
    description:
      "A pink palace rises out of the misty mountains. Hanging flower cards bring the families, Haldi, Sangeet and wedding, then the palace lights up for the evening with countdown, map and RSVP.",
    category: "wedding",
    previewImage: "/templates/royal-pink-haveli/preview.webp",
    tags: ["3D Experience", "Premium", "Floral"],
  },
  {
    slug: "wedding-lotus-lake-3d",
    name: "Lotus Lake Temple",
    description:
      "Your guests cross a lotus lake by boat at sunrise and ring the temple bell to see the date. Then the evening begins: the couple, countdown, functions, venue with map, photos, blessings as floating lamps, and RSVP under the moon.",
    category: "wedding",
    previewImage: "/templates/lotus-lake-3d/preview.webp",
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
