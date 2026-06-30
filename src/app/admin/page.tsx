import { getAllInvites } from "@/lib/getInviteData";
import { TEMPLATE_CATALOGUE } from "@/lib/templates";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const invites = await getAllInvites();

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

  return (
    <div style={{ minHeight: "100dvh", background: "#f7f2e8", fontFamily: '"Outfit",system-ui,sans-serif' }}>

      {/* Header */}
      <header style={{ background: "#0a2c24", color: "#f7f2e8", padding: "18px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontFamily: '"Fraunces",serif', fontSize: "1.5rem", color: "#fff", margin: 0 }}>Smart Invitations</h1>
          <p style={{ fontSize: ".78rem", color: "rgba(247,242,232,.6)", margin: 0 }}>Admin Dashboard</p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <Link href="/" style={{ color: "rgba(247,242,232,.7)", fontSize: ".85rem", textDecoration: "none" }}>← View site</Link>
          <a href="/api/admin/logout" style={{ color: "#e7d2a0", fontSize: ".85rem", textDecoration: "none" }}>Log out</a>
        </div>
      </header>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "36px 24px" }}>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, marginBottom: 36 }}>
          {[
            { label: "Total Invitations", value: invites.length },
            { label: "Templates Available", value: TEMPLATE_CATALOGUE.length },
            { label: "Active Today", value: invites.filter((i) => i.meta?.expiresAt && new Date(i.meta.expiresAt) > new Date()).length },
          ].map((s, i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 14, padding: "24px 22px", border: "1px solid #e6ddc9", boxShadow: "0 4px 14px -6px rgba(22,60,40,.14)" }}>
              <p style={{ fontSize: ".78rem", color: "#6c6657", letterSpacing: ".15em", textTransform: "uppercase", marginBottom: 6 }}>{s.label}</p>
              <p style={{ fontFamily: '"Fraunces",serif', fontSize: "2.4rem", lineHeight: 1, color: "#0e3b30" }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 14, marginBottom: 32 }}>
          <Link href="/admin/new" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 22px", background: "linear-gradient(135deg,#cfa75a,#b6883c)", color: "#2a2010", borderRadius: 999, fontWeight: 700, fontSize: ".88rem", textDecoration: "none", boxShadow: "0 8px 20px -10px rgba(182,136,60,.7)" }}>
            + New Invitation
          </Link>
        </div>

        {/* Invitations list */}
        <h2 style={{ fontFamily: '"Fraunces",serif', fontSize: "1.6rem", marginBottom: 20 }}>Invitations ({invites.length})</h2>

        {invites.length === 0 ? (
          <div style={{ background: "#fff", borderRadius: 14, padding: "48px 24px", textAlign: "center", border: "1px solid #e6ddc9" }}>
            <p style={{ color: "#6c6657", marginBottom: 16 }}>No invitations yet.</p>
            <Link href="/admin/new" style={{ color: "#b6883c", fontWeight: 600, textDecoration: "none" }}>Create your first invitation →</Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {invites.map((inv) => {
              const url = `${BASE_URL}/invite/${inv.template}/${inv.slug}`;
              const templateInfo = TEMPLATE_CATALOGUE.find((t) => t.slug === inv.template);
              const expired = inv.meta?.expiresAt && new Date(inv.meta.expiresAt) < new Date();
              return (
                <div key={inv.slug} style={{ background: "#fff", borderRadius: 14, padding: "20px 22px", border: "1px solid #e6ddc9", display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap", boxShadow: "0 4px 14px -8px rgba(22,60,40,.12)" }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <p style={{ fontFamily: '"Fraunces",serif', fontSize: "1.25rem", marginBottom: 2 }}>
                      {inv.couple.groom} & {inv.couple.bride}
                    </p>
                    <p style={{ fontSize: ".82rem", color: "#6c6657" }}>
                      {inv.ceremony.date} · {inv.venue.name}
                    </p>
                  </div>
                  <div style={{ fontSize: ".8rem", color: "#6c6657", minWidth: 160 }}>
                    <p style={{ marginBottom: 2 }}>{templateInfo?.name ?? inv.template}</p>
                    <p>/{inv.slug}</p>
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <span style={{ fontSize: ".72rem", fontWeight: 600, padding: "3px 9px", borderRadius: 999, background: expired ? "#ffe0e0" : "#d4edda", color: expired ? "#c0392b" : "#155724" }}>
                      {expired ? "Expired" : "Active"}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <a href={url} target="_blank" rel="noopener" style={{ padding: "7px 16px", border: "1.5px solid #e6ddc9", borderRadius: 999, fontSize: ".82rem", fontWeight: 600, color: "#192019", textDecoration: "none" }}>
                      Preview
                    </a>
                    <button
                      onClick={() => navigator.clipboard.writeText(url)}
                      style={{ padding: "7px 16px", background: "linear-gradient(135deg,#cfa75a,#b6883c)", border: "none", borderRadius: 999, fontSize: ".82rem", fontWeight: 600, color: "#2a2010", cursor: "pointer" }}>
                      Copy link
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
