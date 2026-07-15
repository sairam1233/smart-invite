import { getAllInvites } from "@/lib/getInviteData";
import { TEMPLATE_CATALOGUE } from "@/lib/templates";
import Link from "next/link";
import Image from "next/image";
import { InviteCard } from "./InviteCard";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const invites = await getAllInvites();
  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  const totalViews  = invites.reduce((sum, i) => sum + (i.viewCount  ?? 0), 0);
  const totalRsvps  = invites.reduce((sum, i) => sum + (i.rsvpCount  ?? 0), 0);
  const activeCount = invites.filter((i) => i.status === "active").length;
  const totalRevenue = invites.reduce((sum, i) => sum + (i.amountPaid ?? 0), 0);


  const stats = [
    { label: "Total Invitations", value: invites.length,              accent: false },
    { label: "Active Now",        value: activeCount,                  accent: true  },
    { label: "Total Views",       value: totalViews,                   accent: false },
    { label: "Total RSVPs",       value: totalRsvps,                   accent: false },
    { label: "Revenue (₹)",       value: `₹${totalRevenue.toLocaleString()}`, accent: false },
  ];


  return (
    <div style={{ width: "100vw", minHeight: "100vh", background: "var(--color-concrete)", overflowX: "clip" }}>

      {/* ── Navigation ─────────────────────────────────────────── */}
      <nav style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        height: "64px",
        padding: "0 40px",
        borderBottom: "1px solid var(--color-bone)",
        background: "var(--color-concrete)",
      }}>
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px" }}>
          <Image src="/favicon-removebg-preview.png" alt="Smart Invites" width={28} height={28} quality={100} sizes="56px" style={{ objectFit: "contain" }} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 700, letterSpacing: "-0.04em", color: "var(--color-ink)" }}>
            Smart Invites
          </span>
          <span style={{ color: "var(--color-smoke)", fontSize: "18px", fontWeight: 300 }}>/</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-steel)" }}>
            Admin
          </span>
        </Link>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <Link href="/" style={{ padding: "7px 16px", fontFamily: "var(--font-body)", fontSize: "14px", fontWeight: 500, color: "var(--color-graphite)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", textDecoration: "none" }}>
            ← View site
          </Link>
          <a href="/api/admin/logout" style={{ padding: "7px 16px", fontFamily: "var(--font-body)", fontSize: "14px", fontWeight: 600, color: "var(--color-concrete)", background: "var(--color-obsidian)", borderRadius: "var(--radius-pill)", textDecoration: "none" }}>
            Log out
          </a>
        </div>
      </nav>

      {/* ── Content ─────────────────────────────────────────────── */}
      <div style={{ width: "100%", maxWidth: "1200px", margin: "0 auto", padding: "64px 40px", boxSizing: "border-box" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "40px", flexWrap: "wrap", gap: "20px" }}>
          <div>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-steel)", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ width: "6px", height: "6px", background: "var(--color-volt)", borderRadius: "50%", display: "inline-block", flexShrink: 0 }} />
              Control Panel
            </p>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(40px, 5vw, 64px)", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, color: "var(--color-ink)", marginBottom: "12px" }}>
              Dashboard
            </h1>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "16px", color: "var(--color-graphite)", lineHeight: 1.4 }}>
              Manage your digital invitations and track RSVPs.
            </p>
          </div>
          <Link href="/admin/new" className="btn-volt" style={{ padding: "12px 24px", fontSize: "15px", fontWeight: 700 }}>
            + New Invitation
          </Link>
        </div>

        {/* Stats Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "12px", marginBottom: "64px" }}>
          {stats.map((s, i) => (
            <div key={i} style={{ background: "var(--color-ash-gray)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-card)", padding: "24px" }}>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-steel)", marginBottom: "16px", display: "flex", alignItems: "center", gap: "5px" }}>
                <span style={{ width: "5px", height: "5px", background: s.accent ? "var(--color-volt)" : "var(--color-smoke)", borderRadius: "50%", display: "inline-block", flexShrink: 0 }} />
                {s.label}
              </p>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "clamp(40px, 4vw, 56px)", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, color: "var(--color-ink)" }}>
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Section header */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)" }}>
            Invitations
          </h2>
          <span style={{ display: "inline-flex", alignItems: "center", padding: "3px 10px", background: "var(--color-obsidian)", color: "var(--color-concrete)", fontFamily: "var(--font-mono)", fontSize: "11px", fontWeight: 700, borderRadius: "var(--radius-pill)", lineHeight: 1 }}>
            {invites.length}
          </span>
        </div>

        {invites.length === 0 ? (
          <div style={{ background: "var(--color-ash-gray)", border: "1px dashed var(--color-smoke)", borderRadius: "var(--radius-card)", padding: "80px 24px", textAlign: "center" }}>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "16px", color: "var(--color-graphite)", marginBottom: "24px" }}>
              No invitations yet.
            </p>
            <Link href="/admin/new" className="btn-volt">
              Create your first invitation →
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {invites.map((inv) => {
              const url = `${BASE_URL}/invite/${inv.template}/${inv.slug}`;
              const templateInfo = TEMPLATE_CATALOGUE.find((t) => t.slug === inv.template);
              return (
                <InviteCard key={inv.slug} inv={inv} url={url} templateName={templateInfo?.name} />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
