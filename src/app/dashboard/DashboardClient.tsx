"use client";

import { useState } from "react";
import Image from "next/image";
import type { ClientRecord } from "@/lib/types";

interface Props {
  record: ClientRecord;
  rsvps: Array<Record<string, any>>;
  inviteUrl: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div style={{ background: "var(--color-concrete)", border: `1px solid ${accent ? "var(--color-volt)" : "var(--color-bone)"}`, borderRadius: "var(--radius-card)", padding: "20px 22px" }}>
      <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: accent ? "var(--color-volt)" : "var(--color-steel)", marginBottom: 10, display: "flex", alignItems: "center", gap: 5 }}>
        {accent && <span style={{ width: 5, height: 5, background: "var(--color-volt)", borderRadius: "50%", display: "inline-block" }} />}
        {label}
      </p>
      <p style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, color: "var(--color-ink)", margin: 0 }}>
        {value}
      </p>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)", margin: "0 0 16px" }}>
      {children}
    </h2>
  );
}

// ── Main ─────────────────────────────────────────────────────────────────────

export default function DashboardClient({ record, rsvps, inviteUrl }: Props) {
  const [copied, setCopied] = useState(false);

  const copyUrl = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const logout = () => {
    document.cookie = "smartinvite-client-session=; max-age=0; path=/";
    document.cookie = "client-session=; max-age=0; path=/";
    window.location.href = "/login";
  };

  const status = record.status ?? "draft";
  const isActive = status === "active";
  const statusColor = isActive ? "#10b981" : status === "expired" ? "#ef4444" : "#f59e0b";

  // ── Analytics ─────────────────────────────────────────────────────────────
  const byCity = record.views?.byCity ?? {};
  const byDay  = record.views?.byDay  ?? {};
  const byDevice = record.views?.byDevice ?? {};

  const totalViews   = record.viewCount ?? 0;
  const mobileViews  = byDevice["mobile"] ?? 0;
  const desktopViews = byDevice["desktop"] ?? 0;
  const mobilePct    = totalViews > 0 ? Math.round((mobileViews / totalViews) * 100) : 0;

  // Sort cities by views desc
  const cityEntries = Object.entries(byCity).sort((a, b) => b[1] - a[1]);
  const maxCityViews = cityEntries[0]?.[1] ?? 1;

  // Last 7 days bar chart
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().split("T")[0].replace(/-/g, "");
    const label = d.toLocaleDateString("en-IN", { weekday: "short" });
    return { key, label, count: byDay[key] ?? 0 };
  });
  const maxDayViews = Math.max(...last7Days.map(d => d.count), 1);

  // RSVPs summary
  const confirmed  = rsvps.filter(r => r.attending === true || r.attending === "yes" || r.attending === "Yes").length;
  const declined   = rsvps.filter(r => r.attending === false || r.attending === "no"  || r.attending === "No").length;
  const totalGuests = rsvps.reduce((s, r) => s + (Number(r.guestCount) || 0), 0);

  // CSV export
  const exportCsv = () => {
    const header = ["Name", "Attending", "Guests", "Phone", "Date"].join(",");
    const rows = rsvps.map(r => [
      `"${r.guestName ?? ""}"`,
      r.attending === true || r.attending === "yes" || r.attending === "Yes" ? "Yes" : "No",
      r.guestCount ?? 0,
      `"${r.phone ?? ""}"`,
      r.submittedAt ? new Date(r.submittedAt).toLocaleDateString("en-IN") : "",
    ].join(","));
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${record.slug}-rsvps.csv`;
    a.click();
  };

  const card: React.CSSProperties = {
    background: "var(--color-ash-gray)",
    border: "1px solid var(--color-bone)",
    borderRadius: "var(--radius-card)",
    padding: "24px 26px",
    marginBottom: 18,
  };

  return (
    <div style={{ width: "100vw", minHeight: "100vh", background: "var(--color-concrete)", overflowX: "clip" }}>

      {/* Nav */}
      <nav style={{ padding: "0 40px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--color-bone)", background: "var(--color-concrete)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Image src="/favicon-removebg-preview.png" alt="Smart Invites" width={26} height={26} quality={100} style={{ objectFit: "contain" }} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 700, letterSpacing: "-0.04em", color: "var(--color-ink)" }}>Smart Invites</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-steel)", marginLeft: 4 }}>/ My Dashboard</span>
        </div>
        <button onClick={logout} style={{ padding: "7px 18px", background: "var(--color-obsidian)", color: "var(--color-concrete)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13, border: "none", borderRadius: "var(--radius-pill)", cursor: "pointer" }}>
          Log out
        </button>
      </nav>

      {/* Content */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px" }}>

        {/* ── Invitation card ── */}
        <div style={{ ...card, marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <span style={{ padding: "3px 12px", background: statusColor + "22", color: statusColor, border: `1px solid ${statusColor}`, borderRadius: "var(--radius-pill)", fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700 }}>
                  {status.toUpperCase()}
                </span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-steel)", background: "var(--color-concrete)", padding: "3px 10px", borderRadius: "var(--radius-pill)", border: "1px solid var(--color-bone)" }}>
                  {record.planTier}
                </span>
              </div>
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", color: "var(--color-ink)", margin: "0 0 4px" }}>
                Your Invitation
              </h1>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-steel)", margin: 0, wordBreak: "break-all" }}>
                {inviteUrl}
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              <button onClick={copyUrl} style={{ padding: "9px 18px", background: copied ? "#10b981" : "var(--color-obsidian)", color: "var(--color-concrete)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13, border: "none", borderRadius: "var(--radius-pill)", cursor: "pointer", transition: "background 0.2s" }}>
                {copied ? "✓ Copied!" : "Copy Link"}
              </button>
              {isActive && (
                <a href={inviteUrl} target="_blank" rel="noopener" style={{ padding: "9px 18px", fontFamily: "var(--font-body)", fontSize: 13, color: "var(--color-graphite)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", textDecoration: "none" }}>
                  Open ↗
                </a>
              )}
            </div>
          </div>
        </div>

        {/* ── Stats ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
          <StatCard label="Total Views"  value={totalViews} accent />
          <StatCard label="Total RSVPs"  value={record.rsvpCount ?? 0} />
          <StatCard label="Mobile Views" value={`${mobilePct}%`} />
          <StatCard label="Desktop Views" value={`${100 - mobilePct}%`} />
        </div>

        {/* ── Views by city ── */}
        {cityEntries.length > 0 && (
          <div style={card}>
            <SectionTitle>Views by Location</SectionTitle>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {cityEntries.map(([city, count], i) => (
                <div key={city} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-steel)", width: 22, textAlign: "right", flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-ink)", minWidth: 160, flex: "0 0 auto" }}>{city}</span>
                  <div style={{ flex: 1, height: 8, background: "var(--color-bone)", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(count / maxCityViews) * 100}%`, background: "var(--color-volt)", borderRadius: 4, transition: "width 0.6s ease" }} />
                  </div>
                  <span style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, letterSpacing: "-0.04em", color: "var(--color-ink)", width: 40, textAlign: "right", flexShrink: 0 }}>{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Views last 7 days ── */}
        <div style={card}>
          <SectionTitle>Views — Last 7 Days</SectionTitle>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 100 }}>
            {last7Days.map(d => (
              <div key={d.key} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, height: "100%" }}>
                <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
                  <div style={{ width: "100%", height: `${d.count > 0 ? Math.max((d.count / maxDayViews) * 100, 8) : 4}%`, background: d.count > 0 ? "var(--color-volt)" : "var(--color-bone)", borderRadius: "4px 4px 0 0", transition: "height 0.4s ease" }} />
                </div>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--color-steel)", textAlign: "center" }}>{d.label}</span>
                <span style={{ fontFamily: "var(--font-display)", fontSize: 14, fontWeight: 600, color: "var(--color-ink)" }}>{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── RSVPs ── */}
        <div style={card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
            <div>
              <SectionTitle>RSVP Responses</SectionTitle>
              <div style={{ display: "flex", gap: 14, marginTop: -8 }}>
                <span style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "#10b981" }}>✓ {confirmed} Confirmed</span>
                <span style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "#ef4444" }}>✗ {declined} Declined</span>
                <span style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--color-steel)" }}>Total guests: {totalGuests}</span>
              </div>
            </div>
            {rsvps.length > 0 && (
              <button onClick={exportCsv} style={{ padding: "8px 18px", background: "var(--color-concrete)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontSize: 13, fontWeight: 500, color: "var(--color-graphite)", cursor: "pointer" }}>
                Export CSV ↓
              </button>
            )}
          </div>

          {rsvps.length === 0 ? (
            <div style={{ padding: "40px 20px", textAlign: "center", background: "var(--color-concrete)", borderRadius: "var(--radius-input)", border: "1px dashed var(--color-bone)" }}>
              <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-steel)", margin: 0 }}>No RSVPs yet. Share your invitation link to start receiving them!</p>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--font-body)", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid var(--color-bone)" }}>
                    {["Name", "Attending", "Guests", "Phone", "Date"].map(h => (
                      <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-steel)", fontWeight: 400 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rsvps.map((r, i) => {
                    const yes = r.attending === true || r.attending === "yes" || r.attending === "Yes";
                    return (
                      <tr key={r.id || i} style={{ borderBottom: "1px solid var(--color-bone)" }}>
                        <td style={{ padding: "10px 12px", color: "var(--color-ink)", fontWeight: 500 }}>{r.guestName ?? "—"}</td>
                        <td style={{ padding: "10px 12px" }}>
                          <span style={{ padding: "2px 10px", borderRadius: "var(--radius-pill)", background: yes ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", color: yes ? "#10b981" : "#ef4444", fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700 }}>
                            {yes ? "Yes" : "No"}
                          </span>
                        </td>
                        <td style={{ padding: "10px 12px", color: "var(--color-graphite)" }}>{r.guestCount ?? "—"}</td>
                        <td style={{ padding: "10px 12px", color: "var(--color-graphite)", fontFamily: "var(--font-mono)", fontSize: 12 }}>{r.phone ?? "—"}</td>
                        <td style={{ padding: "10px 12px", color: "var(--color-steel)", fontFamily: "var(--font-mono)", fontSize: 11 }}>
                          {r.submittedAt ? new Date(r.submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
