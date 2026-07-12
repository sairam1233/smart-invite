// ─── Couple ────────────────────────────────────────────────────────────────
export interface Couple {
  groom: string;
  groomFull?: string;
  groomParents?: string;
  bride: string;
  brideFull?: string;
  brideParents?: string;
  hashtag?: string;
}

// ─── Ceremony ──────────────────────────────────────────────────────────────
export interface Ceremony {
  date: string;          // "20 August 2026"
  day?: string;          // "Thursday"
  time?: string;         // "7:00 PM"
  muhurtham?: string;    // "7:30 PM"
}

// ─── Venue ─────────────────────────────────────────────────────────────────
export interface Venue {
  name: string;
  address: string;
  mapUrl?: string;
}

// ─── Event ─────────────────────────────────────────────────────────────────
export interface WeddingEvent {
  name: string;
  date: string;
  time: string;
  note?: string;
  featured?: boolean;
}

// ─── Story beat ────────────────────────────────────────────────────────────
export interface StoryBeat {
  year: string;
  title: string;
  body: string;
}

// ─── Contact ───────────────────────────────────────────────────────────────
export interface ContactEntry {
  role: string;
  name: string;
  phone?: string;
}

// ─── Assets ────────────────────────────────────────────────────────────────
export interface InviteAssets {
  coverImage?: string;
  groomPhoto?: string;
  bridePhoto?: string;
  music?: string;
  gallery?: string[];
}

// ─── Features (optional toggles) ──────────────────────────────────────────
export interface InviteFeatures {
  rsvp?: boolean;
  countdown?: boolean;
  scratchCard?: boolean;
  music?: boolean;
  gallery?: boolean;
  story?: boolean;
  bilingual?: boolean;
}

// ─── Meta ──────────────────────────────────────────────────────────────────
export interface InviteMeta {
  publishedAt?: string;
  expiresAt?: string;
}

// ─── Root invite data ──────────────────────────────────────────────────────
export interface InviteData {
  slug: string;
  template: string;
  /** Language code — "en" | "te" | "hi". Defaults to "en" */
  lang?: string;

  couple: Couple;
  ceremony: Ceremony;
  venue: Venue;
  events?: WeddingEvent[];
  story?: StoryBeat[];
  contacts?: ContactEntry[];
  assets?: InviteAssets;
  features?: InviteFeatures;
  meta?: InviteMeta;

  // ── SaaS metadata (set by admin, never by clients) ────────────────────────
  /** Gates public rendering — only "active" invites are visible to guests */
  status?: "draft" | "active" | "expired";
  /** Firebase Auth UID of the client who owns this invitation */
  clientUid?: string;
  /** ISO timestamps managed server-side */
  createdAt?: string;
  updatedAt?: string;
  paidAt?: string;
  /** Aggregate counters — incremented via FieldValue.increment, never client writes */
  viewCount?: number;
  rsvpCount?: number;
  /** Counter maps: { byDay: {"20260712": 5}, byDevice: {"mobile": 12}, byCity: {"Hyderabad": 8} } */
  views?: {
    byDay?: Record<string, number>;
    byDevice?: Record<string, number>;
    byCity?: Record<string, number>;
  };

  /** Catch-all for template-specific extra fields */
  [key: string]: unknown;
}

// ─── Template registry entry ───────────────────────────────────────────────
export interface TemplateInfo {
  slug: string;           // "wedding-royal"
  name: string;           // "Wedding Royal"
  description: string;
  category: "wedding" | "birthday" | "engagement" | "babyshower" | "housewarming";
  previewImage: string;   // path to preview screenshot
  price: string;          // "₹1,499"
  tags?: string[];
}
