// ─── Couple ────────────────────────────────────────────────────────────────
export interface Couple {
  groom: string;
  groomFull?: string;
  groomParents?: string;
  bride: string;
  brideFull?: string;
  brideParents?: string;
  groomBio?: string;
  brideBio?: string;
  hashtag?: string;
}

// ─── Ceremony ──────────────────────────────────────────────────────────────
export interface Ceremony {
  date: string;
  day?: string;
  time?: string;
  muhurtham?: string;
  timestamp?: string; // ISO date-time with offset, drives the countdown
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
  photo?: string; // 3D temple: haldi | mehndi | muhurtham | reception | mandapam | stage, or a picture URL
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
  shareImage?: string;
  groomPhoto?: string;
  bridePhoto?: string;
  music?: string;
  gallery?: string[];
}

// ─── Features (optional toggles) ──────────────────────────────────────────
export interface RsvpField {
  id: string;
  label: string;
  type: "text" | "number" | "select" | "radio" | "checkbox";
  required?: boolean;
  options?: string[]; // for select/radio
}

export interface InviteFeatures {
  rsvp?: boolean;
  rsvpFields?: RsvpField[];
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
  title?: string; // replaces the usual "Groom & Bride" title, e.g. when the bride's family invites
  description?: string;
  shareText?: string; // WhatsApp message on the client dashboard (the link is added after it), for functions that are not weddings
  expiresAt?: string;
}

export interface ChildDetails {
  name: string;
  displayName?: string;
  milestone?: string;
  verse?: string;
  bio?: string;
}

// ─── Root invite data (content sourced from invite.json) ──────────────────
// This is what templates receive as props.
// Content: src/data/clients/[slug]/invite.json
// Runtime status/counters merged from Firestore at render time.
export interface InviteData {
  slug: string;
  template: string;
  lang?: string;
  child?: ChildDetails;
  couple: Couple;
  ceremony: Ceremony;
  venue: Venue;
  events?: WeddingEvent[];
  story?: StoryBeat[];
  contacts?: ContactEntry[];
  assets?: InviteAssets;
  features?: InviteFeatures;
  meta?: InviteMeta;
  // Merged from Firestore ClientRecord at render time
  status?: "draft" | "active" | "expired";
  viewCount?: number;
  rsvpCount?: number;
  [key: string]: unknown;
}

// ─── Client record (Firestore `invitations/{slug}` document shape) ─────────
// Contains ONLY client metadata and analytics counters.
// Invitation content (couple, ceremony, venue…) lives in invite.json.
export interface ClientRecord {
  slug: string;
  template: string;
  lang: string;
  status: "draft" | "active" | "expired";
  // Client info
  clientName: string;
  clientEmail: string;
  clientMobile: string;
  clientCity: string;
  clientAddress?: string;
  clientUid: string;
  // Payment
  amountPaid: number;
  planTier: "Basic" | "Premium" | "Custom" | "Fully Custom";
  paidAt?: string;
  // Timestamps
  createdAt: string;
  updatedAt: string;
  activatedAt?: string;
  // Analytics
  viewCount: number;
  rsvpCount: number;
  views?: {
    byDay: Record<string, number>;
    byDevice: Record<string, number>;
    byCity: Record<string, number>;
  };
}

// ─── Template registry entry ───────────────────────────────────────────────
export interface TemplateInfo {
  slug: string;
  name: string;
  description: string;
  category: "wedding" | "birthday" | "engagement" | "babyshower" | "housewarming";
  previewImage: string;
  tags?: string[];
}
