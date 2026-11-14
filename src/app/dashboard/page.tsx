import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import Image from "next/image";
import type { ClientRecord } from "@/lib/types";
import { getInviteData } from "@/lib/getInviteData";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

async function getClientRecord(uid: string): Promise<ClientRecord | null> {
  const snap = await adminDb()
    .collection("invitations")
    .where("clientUid", "==", uid)
    .limit(1)
    .get();
  if (snap.empty) return null;
  return snap.docs[0].data() as ClientRecord;
}

async function getRsvps(slug: string) {
  try {
    const snap = await adminDb()
      .collection("invitations")
      .doc(slug)
      .collection("rsvps")
      .orderBy("submittedAt", "desc")
      .get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch {
    return [];
  }
}

async function getWishes(slug: string) {
  try {
    const snap = await adminDb()
      .collection("invitations")
      .doc(slug)
      .collection("wishes")
      .orderBy("submittedAt", "desc")
      .get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    return [];
  }
}

export default async function DashboardPage() {
  const cookieStore = await cookies();
  // Support both cookie name variants
  const sessionCookie =
    cookieStore.get("smartinvite-client-session")?.value ||
    cookieStore.get("client-session")?.value;

  if (!sessionCookie) redirect("/login");

  let uid = "";
  try {
    const decoded = await adminAuth().verifySessionCookie(sessionCookie, true);
    uid = decoded.uid;
  } catch {
    // Invalid/revoked cookie: ?expired tells proxy.ts to clear it instead of bouncing back here.
    redirect("/login?expired=1");
  }

  const record = await getClientRecord(uid);
  if (!record) {
    return (
      <div style={{ width: "100vw", minHeight: "100vh", background: "var(--color-concrete)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", padding: 40 }}>
          <p style={{ fontFamily: "var(--font-display)", fontSize: 24, color: "var(--color-ink)", marginBottom: 12 }}>No invitation found</p>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-steel)" }}>Your invitation may still be in draft. Contact us for help.</p>
        </div>
      </div>
    );
  }

  const [rsvps, wishes, inviteData] = await Promise.all([
    getRsvps(record.slug),
    getWishes(record.slug),
    getInviteData(record.slug),
  ]);
  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://smartinvite-app.vercel.app";
  const inviteUrl = `${BASE_URL}/${record.slug}`;

  return <DashboardClient record={record} rsvps={rsvps} wishes={wishes} inviteUrl={inviteUrl} inviteData={inviteData} />;
}
