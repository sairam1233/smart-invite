import { getAllInvites } from "@/lib/getInviteData";
import { TEMPLATE_CATALOGUE } from "@/lib/templates";
import Link from "next/link";
import { CopyButton } from "./CopyButton";
import { StatusButton } from "./StatusButton";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  active:  { bg: "#d4edda", color: "#155724" },
  draft:   { bg: "#fff3cd", color: "#856404" },
  expired: { bg: "#ffe0e0", color: "#c0392b" },
};

export default async function AdminDashboard() {
  const invites = await getAllInvites();

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

  const totalViews  = invites.reduce((sum, i) => sum + (i.viewCount  ?? 0), 0);
  const totalRsvps  = invites.reduce((sum, i) => sum + (i.rsvpCount  ?? 0), 0);
  const activeCount = invites.filter((i) => i.status === "active").length;

  return (
    <div style={{ minHeight: "100dvh", background: "#f7f2e8", fontFamily: '"Outfit",system-ui,sans-serif' }}>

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
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20, marginBottom: 36 }}>
          {[
            { label: "Total Invitations", value: invites.length },
            { label: "Active Now",        value: activeCount },
            { label: "Total Views",       value: totalViews },
            { label: "Total RSVPs",       value: totalRsvps },
          ].map((s, i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 14, padding: "24px 22px", border: "1px solid #e6ddc9", boxShadow: "0 4px 14px -6px rgba(22,60,40,.14)" }}>
              <p style={{ fontSize: ".78rem", color: "#6c6657", letterSpacing: ".15em", textTransform: "uppercase", marginBottom: 6 }}>{s.label}</p>
              <p style={{ fontFamily: '"Fraunces",serif', fontSize: "2.4rem", lineHeight: 1, color: "#0e3b30" }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Admin credentials card */}
        <div style={{ background: "#0a2c24", borderRadius: 14, padding: "20px 24px", marginBottom: 32, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div>
            <p style={{ fontSize: ".72rem", color: "rgba(247,242,232,.5)", letterSpacing: ".15em", textTransform: "uppercase", margin: "0 0 4px 0" }}>Admin Login</p>
            <p style={{ color: "#e7d2a0", fontFamily: '"Fraunces",serif', fontSize: "1.1rem", margin: 0 }}>
              {BASE_URL}/admin/login — Password: <code style={{ background: "rgba(255,255,255,.1)", padding: "2px 8px", borderRadius: 4, fontSize: ".9rem" }}>{process.env.ADMIN_SECRET ?? "changeme123"}</code>
            </p>
          </div>
          <Link href="/admin/new" style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 22px", background: "linear-gradient(135deg,#cfa75a,#b6883c)", color: "#2a2010", borderRadius: 999, fontWeight: 700, fontSize: ".88rem", textDecoration: "none" }}>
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
              const statusKey = (inv.status ?? "draft") as string;
              const statusStyle = STATUS_STYLE[statusKey] ?? STATUS_STYLE.draft;
              return (
                <div key={inv.slug} style={{ background: "#fff", borderRadius: 14, padding: "20px 22px", border: "1px solid #e6ddc9", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", boxShadow: "0 4px 14px -8px rgba(22,60,40,.12)" }}>

                  {/* Name + date */}
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <p style={{ fontFamily: '"Fraunces",serif', fontSize: "1.2rem", marginBottom: 2 }}>
                      {inv.couple.groom} & {inv.couple.bride}
                    </p>
                    <p style={{ fontSize: ".8rem", color: "#6c6657" }}>
                      {inv.ceremony.date} · {inv.venue.name}
                    </p>
                  </div>

                  {/* Template + slug */}
                  <div style={{ fontSize: ".8rem", color: "#6c6657", minWidth: 130 }}>
                    <p style={{ marginBottom: 2 }}>{templateInfo?.name ?? inv.template}</p>
                    <p style={{ fontFamily: "monospace", fontSize: ".75rem" }}>/{inv.slug}</p>
                  </div>

                  {/* Stats */}
                  <div style={{ fontSize: ".8rem", color: "#6c6657", textAlign: "center", minWidth: 80 }}>
                    <p style={{ fontWeight: 700, color: "#0e3b30", fontSize: "1.1rem" }}>{inv.viewCount ?? 0}</p>
                    <p>views</p>
                  </div>
                  <div style={{ fontSize: ".8rem", color: "#6c6657", textAlign: "center", minWidth: 80 }}>
                    <p style={{ fontWeight: 700, color: "#0e3b30", fontSize: "1.1rem" }}>{inv.rsvpCount ?? 0}</p>
                    <p>RSVPs</p>
                  </div>

                  {/* Status badge */}
                  <span style={{ fontSize: ".72rem", fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: statusStyle.bg, color: statusStyle.color }}>
                    {statusKey.toUpperCase()}
                  </span>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {inv.status !== "active" && (
                      <StatusButton slug={inv.slug} targetStatus="active" label="Activate" />
                    )}
                    {inv.status === "active" && (
                      <a href={url} target="_blank" rel="noopener" style={{ padding: "7px 14px", border: "1.5px solid #e6ddc9", borderRadius: 999, fontSize: ".8rem", fontWeight: 600, color: "#192019", textDecoration: "none" }}>
                        Preview
                      </a>
                    )}
                    <Link href={`/admin/edit/${inv.slug}`} style={{ padding: "7px 14px", border: "1.5px solid #e6ddc9", borderRadius: 999, fontSize: ".8rem", fontWeight: 600, color: "#192019", textDecoration: "none" }}>
                      Edit
                    </Link>
                    <CopyButton url={url} />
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
