export interface Template {
  cat: string;
  name: string;
  label: string;
  folder: string;
  color: string;
  theme: "light" | "dark";
  cover?: string; // picture that fills the whole card instead of the small framed preview
  link?: string; // short address with the template's name (needs a rewrite in next.config.ts)
}

/** Picture of the template: its own cover, or the opening screen of the older ones. */
export const templateCover = (t: Template) => t.cover ?? `/templates/${t.folder}/card.webp`;

export const CATEGORIES = ["All", "3D Experience", "Modern", "Traditional", "Baby Shower"];

export const templateLink = (t: Template) => t.link ?? `/templates/${t.folder}/index.html`;

export const TEMPLATES: Template[] = [
  // 3D Experience
  { cat: "3D Experience", name: "3D Temple Wedding", label: "3D",        folder: "temple-3d",      color: "#1b3c80", theme: "dark", cover: "/templates/temple-3d/preview.webp" },
  { cat: "3D Experience", name: "Lotus Lake Temple", label: "3D",        folder: "lotus-lake-3d",  color: "#5a2430", theme: "dark", cover: "/templates/lotus-lake-3d/preview.webp", link: "/lotus-lake-3d" },
  { cat: "3D Experience", name: "Golden Mandir", label: "3D", folder: "golden-mandir", color: "#94420f", theme: "light", cover: "/templates/golden-mandir/preview.webp", link: "/golden-mandir" },
  { cat: "3D Experience", name: "Ganga Ghat", label: "3D", folder: "ganga-ghat", color: "#7a2c10", theme: "light", cover: "/templates/ganga-ghat/preview.webp", link: "/ganga-ghat" },
  { cat: "3D Experience", name: "Thar Desert", label: "3D", folder: "thar-desert", color: "#f0b48c", theme: "light", cover: "/templates/thar-desert/preview.webp", link: "/thar-desert" },
  { cat: "3D Experience", name: "Kerala Backwaters", label: "3D", folder: "kerala-backwaters", color: "#14432e", theme: "light", cover: "/templates/kerala-backwaters/preview.webp", link: "/kerala-backwaters" },
  { cat: "3D Experience", name: "Palace of Lights", label: "3D", folder: "palace-of-lights", color: "#0d1738", theme: "dark", cover: "/templates/palace-of-lights/preview.webp", link: "/palace-of-lights" },
  { cat: "3D Experience", name: "Himalaya", label: "3D", folder: "himalaya", color: "#c9d6ee", theme: "light", cover: "/templates/himalaya/preview.webp", link: "/himalaya" },
  { cat: "3D Experience", name: "Royal Pink Haveli", label: "3D",        folder: "royal-pink-haveli", color: "#93394d", theme: "light", cover: "/templates/royal-pink-haveli/preview.webp", link: "/royal-pink-haveli" },
  // Modern
  { cat: "Modern",      name: "Aanya & Arjun Premium",label: "Premium",      folder: "Aanya-Arjun-Premium", color: "#320b20", theme: "dark", cover: "/templates/Aanya-Arjun-Premium/preview.webp" },
  { cat: "Modern",      name: "Midnight & Blush",  label: "Modern",      folder: "Midnight-Blush", color: "#181818", theme: "dark" },
  { cat: "Modern",      name: "Botanical Bliss",   label: "Floral",      folder: "botanical-wedding-invite", color: "#143b2d", theme: "dark" },
  { cat: "Modern",      name: "Azure & Gold",      label: "Elegant",     folder: "Azure-Gold",     color: "#1a2b56", theme: "dark" },
  { cat: "Modern",      name: "Amethyst & Pearl",  label: "Romantic",    folder: "Amethyst-Pearl", color: "#2a0c22", theme: "dark" },
  // Traditional
  { cat: "Traditional", name: "Marigold & Sage",   label: "Classic",     folder: "Marigold-Sage",  color: "#1b402e", theme: "dark" },
  { cat: "Traditional", name: "Mangalmay Maroon",  label: "Royal",       folder: "Mangalmay-Maroon-Gold", color: "#5a1320", theme: "dark" },
  { cat: "Traditional", name: "Niraja Navy",       label: "Elegant",     folder: "Niraja-Navy-Wedding", color: "#111a3b", theme: "dark" },
  { cat: "Traditional", name: "Telugu Vivaham",    label: "Telugu",      folder: "telugu-wedding-invitation", color: "#8b1c2b", theme: "dark" },
  { cat: "Traditional", name: "Vrindavan 3D",      label: "Premium",     folder: "Vrindavan-3D-Wedding", color: "#143d2c", theme: "dark" },
  { cat: "Traditional", name: "Royal Maroon & Gold",label: "Luxury",     folder: "Royal-Maroon-Gold", color: "#3c0915", theme: "dark" },
  // Baby Shower
  { cat: "Baby Shower", name: "Baby Joy",        label: "Cute",     folder: "baby-birthday-invitation",    color: "#e0f7fa", theme: "light" },
  { cat: "Baby Shower", name: "Sunny Carnival",  label: "Fun",      folder: "baby-birthday-invitation-v2", color: "#fff8e1", theme: "light" },
  { cat: "Baby Shower", name: "Moonlight Star",  label: "Magic",    folder: "baby-birthday-invitation-v3", color: "#3a1c71", theme: "dark"  },
  { cat: "Baby Shower", name: "Twinkle Baby",    label: "Soft",     folder: "Twinkle-Baby-Birthday",       color: "#0f1c3f", theme: "dark"  },
  { cat: "Baby Shower", name: "Aria Premium",    label: "Premium",  folder: "baby-aria-premium",           color: "#10163a", theme: "dark"  },
  { cat: "Baby Shower", name: "Night Under Stars",label: "Dreamy",  folder: "baby-night-stars",            color: "#0e0520", theme: "dark"  },
  { cat: "Baby Shower", name: "Little Safari",   label: "Adventure",folder: "baby-little-safari",          color: "#1c3a1c", theme: "dark"  },
  { cat: "Baby Shower", name: "Wild One Safari", label: "Wild",     folder: "baby-wild-one",               color: "#e28e3b", theme: "light" },
];
