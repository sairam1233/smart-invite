export interface Template {
  cat: string;
  name: string;
  label: string;
  folder: string;
  color: string;
  theme: "light" | "dark";
  cover?: string; // picture that fills the whole card instead of the small framed preview
}

export const TEMPLATES: Template[] = [
  // 3D Experience
  { cat: "3D Experience", name: "3D Temple Wedding", label: "3D",        folder: "temple-3d",      color: "#1b3c80", theme: "dark", cover: "/templates/temple-3d/preview.webp" },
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
