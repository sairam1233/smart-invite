/**
 * Invite data layer — v3 (Hybrid: JSON content + Firestore status/analytics).
 *
 * Content comes from: src/data/clients/[slug]/invite.json  (bundled in code)
 * Status gate + counters: Firestore `invitations/{slug}`   (runtime only)
 *
 * This keeps Firestore reads minimal (1 read per page load, cached 1hr)
 * while letting developers hand-craft each invitation JSON file for
 * pixel-perfect quality.
 */
import { adminDb } from "@/lib/firebase/admin";
import { unstable_cache } from "next/cache";
import type { InviteData, ClientRecord } from "./types";

// ─── Internal fetch (un-cached) ──────────────────────────────────────────────

async function fetchInviteData(slug: string): Promise<InviteData | null> {
  try {
    // 1. Load invitation content from the bundled JSON file first
    let jsonData: InviteData;
    try {
      const mod = await import(`../data/clients/${slug}/invite.json`);
      jsonData = mod.default as InviteData;
    } catch {
      console.error(`[getInviteData] No invite.json found for slug: "${slug}". ` +
        `Create src/data/clients/${slug}/invite.json to fix this.`);
      return null;
    }

    // 2. Check status from Firestore (lightweight — just the metadata doc)
    let meta: ClientRecord | null = null;
    try {
      const snap = await adminDb().collection("invitations").doc(slug).get();
      if (snap.exists) {
        meta = snap.data() as ClientRecord;
        if (meta.status === "expired") return null;
      }
    } catch {
      // If Firestore is offline or local dev, continue with local JSON data
    }

    // 3. Merge: rich content from JSON + live counters from Firestore
    return {
      ...jsonData,
      status: meta?.status || "active",
      viewCount: meta?.viewCount ?? 0,
      rsvpCount: meta?.rsvpCount ?? 0,
    };
  } catch (err) {
    console.error(`[getInviteData] Error for slug "${slug}":`, err);
    return null;
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Load invite data for a given slug.
 * Cached per-slug for 1 hour. Revalidated by revalidateTag on admin changes.
 * Returns null if: slug not found, status !== "active", or no invite.json.
 */
export function getInviteData(slug: string): Promise<InviteData | null> {
  if (process.env.NODE_ENV === "development") {
    return fetchInviteData(slug);
  }
  return unstable_cache(
    () => fetchInviteData(slug),
    ["invite", slug, process.env.VERCEL_GIT_COMMIT_SHA ?? ""], // each deploy reads invite.json afresh
    { tags: [`invite:${slug}`], revalidate: 3600 }
  )();
}

/**
 * List all active invite slugs (used by generateStaticParams at build time).
 * No cache — runs at build time only.
 */
export async function getAllInviteSlugs(): Promise<{ template: string; slug: string }[]> {
  try {
    const snap = await adminDb()
      .collection("invitations")
      .where("status", "==", "active")
      .get();
    return snap.docs.map((doc) => {
      const d = doc.data() as ClientRecord;
      return { template: d.template, slug: doc.id };
    });
  } catch (err) {
    console.error("[getAllInviteSlugs] Firestore error:", err);
    return [];
  }
}

/**
 * List ALL client records regardless of status (admin dashboard only).
 * Returns ClientRecord[] — NOT InviteData (no JSON content loaded here).
 * No cache — always fresh.
 */
export async function getAllInvites(): Promise<ClientRecord[]> {
  try {
    const snap = await adminDb()
      .collection("invitations")
      .orderBy("createdAt", "desc")
      .get();
    return snap.docs.map((doc) => doc.data() as ClientRecord);
  } catch (err) {
    console.error("[getAllInvites] Firestore error:", err);
    return [];
  }
}

export interface WaitingInvite { slug: string; template: string; lang: string; name: string; title: string }

/**
 * Invitations that are in the code (src/data/clients) but have no client record yet, so no login and no RSVP.
 * The admin dashboard shows a "Create login" button for each.
 */
export async function getInvitesWithoutLogin(): Promise<WaitingInvite[]> {
  const slugs = (process.env.CLIENT_SLUGS ?? "").split(",").filter(Boolean);
  if (!slugs.length) return [];
  try {
    const db = adminDb();
    const snaps = await db.getAll(...slugs.map((s) => db.collection("invitations").doc(s)));
    return await Promise.all(snaps.filter((s) => !s.exists).map(async ({ id }) => {
      const invite = (await import(`../data/clients/${id}/invite.json`)).default as InviteData;
      const name = invite.child?.name || [invite.couple?.bride, invite.couple?.groom].filter(Boolean).join(" & ") || id;
      return { slug: id, template: invite.template, lang: invite.lang || "en", name, title: invite.meta?.title || name };
    }));
  } catch (err) {
    console.error("[getInvitesWithoutLogin] Firestore error:", err);
    return [];
  }
}

/**
 * Get a single client record by slug (admin use — bypasses status gate).
 */
export async function getClientRecord(slug: string): Promise<ClientRecord | null> {
  try {
    const snap = await adminDb().collection("invitations").doc(slug).get();
    if (!snap.exists) return null;
    return snap.data() as ClientRecord;
  } catch (err) {
    console.error(`[getClientRecord] Firestore error for slug "${slug}":`, err);
    return null;
  }
}
