/**
 * Invite data layer — Phase 1 (Firestore).
 * Reads from Firestore via Admin SDK + Next.js cache.
 * writeInviteData moved to /api/admin/publish (Phase 2).
 *
 * AUDIT A1: Replaced broken filesystem reads (Vercel serverless has no writable FS).
 * AUDIT A8: Only "active" invites render publicly; draft/expired return null → page 404s.
 * AUDIT B4: Cached per-slug so guest views don't burn Firestore read quota.
 */
import { adminDb } from "@/lib/firebase/admin";
import { unstable_cache } from "next/cache";
import type { InviteData } from "./types";

// ─── Internal fetch (un-cached) ──────────────────────────────────────────────

async function fetchInviteFromFirestore(slug: string): Promise<InviteData | null> {
  try {
    const snap = await adminDb().collection("invitations").doc(slug).get();
    if (!snap.exists) return null;
    const d = snap.data()!;
    // Only "active" invites are visible to guests (AUDIT A8)
    if (d.status !== "active") return null;
    return d as InviteData;
  } catch (err) {
    console.error(`[getInviteData] Firestore error for slug "${slug}":`, err);
    return null;
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Load invite data for a given slug.
 * Cached per-slug for 1 hour (revalidated by revalidateTag on admin edits).
 * Returns null if not found OR if status !== "active".
 */
export function getInviteData(slug: string): Promise<InviteData | null> {
  return unstable_cache(
    () => fetchInviteFromFirestore(slug),
    ["invite", slug],
    { tags: [`invite:${slug}`], revalidate: 3600 }
  )();
}

/**
 * List all active invite slugs (used by generateStaticParams).
 * No cache — runs at build time only.
 */
export async function getAllInviteSlugs(): Promise<{ template: string; slug: string }[]> {
  try {
    const snap = await adminDb()
      .collection("invitations")
      .where("status", "==", "active")
      .get();
    return snap.docs.map((doc) => {
      const d = doc.data();
      return { template: d.template as string, slug: doc.id };
    });
  } catch (err) {
    console.error("[getAllInviteSlugs] Firestore error:", err);
    return [];
  }
}

/**
 * List ALL invites regardless of status (admin dashboard only).
 * No cache — always fresh.
 */
export async function getAllInvites(): Promise<InviteData[]> {
  try {
    const snap = await adminDb()
      .collection("invitations")
      .orderBy("createdAt", "desc")
      .get();
    return snap.docs.map((doc) => doc.data() as InviteData);
  } catch (err) {
    console.error("[getAllInvites] Firestore error:", err);
    return [];
  }
}
