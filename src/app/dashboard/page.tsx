import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import Link from "next/link";
import { CopyButton } from "@/app/admin/CopyButton";

export const dynamic = "force-dynamic";

async function getClientInvite(uid: string) {
  const snap = await adminDb().collection("invitations").where("clientUid", "==", uid).limit(1).get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { id: doc.id, ...doc.data() } as any;
}

async function getRsvps(slug: string) {
  const snap = await adminDb().collection("invitations").doc(slug).collection("rsvps").orderBy("submittedAt", "desc").get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("client-session")?.value;

  if (!sessionCookie) {
    redirect("/login");
  }

  let uid = "";
  try {
    const decodedToken = await adminAuth().verifySessionCookie(sessionCookie, true);
    uid = decodedToken.uid;
  } catch (error) {
    redirect("/login");
  }

  const invite = await getClientInvite(uid);
  
  if (!invite) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ background: "white", padding: 40, borderRadius: 12, textAlign: "center" }}>
          <h2>No invitation found</h2>
          <p>We couldn't find an invitation linked to your account.</p>
        </div>
      </div>
    );
  }

  const rsvps = await getRsvps(invite.slug);
  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  const url = `${BASE_URL}/invite/${invite.template}/${invite.slug}`;

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ background: "white", borderBottom: "1px solid #e2e8f0", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: "1.25rem", margin: 0, color: "#0f172a" }}>Client Dashboard</h1>
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <span style={{ fontSize: "0.875rem", color: "#64748b" }}>{invite.couple.groom} & {invite.couple.bride}</span>
        </div>
      </header>

      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 24px" }}>
        <div style={{ background: "white", borderRadius: 12, padding: 24, marginBottom: 24, border: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <h2 style={{ margin: "0 0 4px 0", fontSize: "1.5rem", color: "#0f172a" }}>Your Invitation</h2>
            <p style={{ margin: 0, color: "#64748b", fontSize: "0.875rem" }}>
              Status: <strong style={{ color: invite.status === "active" ? "#10b981" : "#f59e0b" }}>{invite.status.toUpperCase()}</strong>
            </p>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <a href={url} target="_blank" rel="noopener" style={{ padding: "8px 16px", border: "1px solid #cbd5e1", borderRadius: 6, textDecoration: "none", color: "#334155", fontWeight: 500, fontSize: "0.875rem" }}>
              View Invitation
            </a>
            <CopyButton url={url} />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}>
          <div style={{ background: "white", borderRadius: 12, padding: 24, border: "1px solid #e2e8f0" }}>
            <p style={{ margin: "0 0 8px 0", color: "#64748b", fontSize: "0.875rem", fontWeight: 500 }}>Total Views</p>
            <p style={{ margin: 0, fontSize: "2.5rem", fontWeight: 700, color: "#0f172a" }}>{invite.viewCount || 0}</p>
          </div>
          <div style={{ background: "white", borderRadius: 12, padding: 24, border: "1px solid #e2e8f0" }}>
            <p style={{ margin: "0 0 8px 0", color: "#64748b", fontSize: "0.875rem", fontWeight: 500 }}>Total RSVPs</p>
            <p style={{ margin: 0, fontSize: "2.5rem", fontWeight: 700, color: "#0f172a" }}>{invite.rsvpCount || 0}</p>
          </div>
        </div>

        <h3 style={{ fontSize: "1.25rem", color: "#0f172a", marginBottom: 16 }}>RSVP Responses</h3>
        {rsvps.length === 0 ? (
          <div style={{ background: "white", borderRadius: 12, padding: 48, textAlign: "center", border: "1px solid #e2e8f0" }}>
            <p style={{ color: "#64748b", margin: 0 }}>No RSVPs received yet.</p>
          </div>
        ) : (
          <div style={{ background: "white", borderRadius: 12, border: "1px solid #e2e8f0", overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead style={{ background: "#f8fafc" }}>
                <tr>
                  <th style={{ padding: "12px 24px", color: "#475569", fontWeight: 500, fontSize: "0.875rem", borderBottom: "1px solid #e2e8f0" }}>Name</th>
                  <th style={{ padding: "12px 24px", color: "#475569", fontWeight: 500, fontSize: "0.875rem", borderBottom: "1px solid #e2e8f0" }}>Attending?</th>
                  <th style={{ padding: "12px 24px", color: "#475569", fontWeight: 500, fontSize: "0.875rem", borderBottom: "1px solid #e2e8f0" }}>Guests</th>
                  <th style={{ padding: "12px 24px", color: "#475569", fontWeight: 500, fontSize: "0.875rem", borderBottom: "1px solid #e2e8f0" }}>Note</th>
                </tr>
              </thead>
              <tbody>
                {rsvps.map((r: any) => (
                  <tr key={r.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "16px 24px", color: "#0f172a", fontSize: "0.95rem" }}>{r.guestName}</td>
                    <td style={{ padding: "16px 24px" }}>
                      <span style={{ padding: "4px 8px", borderRadius: 999, fontSize: "0.75rem", fontWeight: 600, background: r.attending ? "#dcfce7" : "#fee2e2", color: r.attending ? "#166534" : "#991b1b" }}>
                        {r.attending ? "Yes" : "No"}
                      </span>
                    </td>
                    <td style={{ padding: "16px 24px", color: "#64748b", fontSize: "0.95rem" }}>{r.guestCount}</td>
                    <td style={{ padding: "16px 24px", color: "#64748b", fontSize: "0.95rem" }}>{r.customFieldValues?.note || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
