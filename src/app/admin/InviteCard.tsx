"use client";

import Link from "next/link";
import { CopyButton } from "./CopyButton";
import { useState } from "react";
import type { ClientRecord } from "@/lib/types";

interface Props {
  inv: ClientRecord;
  url: string;
  templateName: string | undefined;
}

export function InviteCard({ inv, url, templateName }: Props) {
  const [hovered, setHovered] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  const status = inv.status ?? "draft";
  const isActive  = status === "active";
  const isExpired = status === "expired";

  const statusColor  = isActive ? "var(--color-volt)" : isExpired ? "#ef4444" : "#f59e0b";
  const statusLabel  = isActive ? "● ACTIVE" : isExpired ? "✕ EXPIRED" : "○ DRAFT";
  const statusBg     = isActive ? "rgba(161, 255, 98, 0.15)" : isExpired ? "rgba(239, 68, 68, 0.1)" : "rgba(245, 158, 11, 0.1)";

  const changeStatus = async (newStatus: string) => {
    const label = newStatus === "active" ? "activate" : newStatus === "expired" ? "mark as expired" : "deactivate";
    if (!confirm(`Are you sure you want to ${label} "${inv.slug}"?`)) return;
    setStatusLoading(true);
    const res = await fetch("/api/admin/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: inv.slug, status: newStatus }),
    });
    if (res.ok) window.location.reload();
    else setStatusLoading(false);
  };

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #ffffff 0%, var(--color-concrete) 100%)",
        border: `1px solid ${hovered ? "var(--color-graphite)" : "var(--color-bone)"}`,
        borderRadius: "16px",
        padding: "24px 28px",
        display: "flex",
        flexWrap: "wrap",
        gap: "24px",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: hovered ? "0 8px 30px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)" : "0 4px 15px rgba(0, 0, 0, 0.02), inset 0 1px 0 rgba(255, 255, 255, 0.6)",
        transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        transform: hovered ? "translateY(-2px)" : "none",
        position: "relative",
        overflow: "hidden"
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Decorative left border accent for active invites */}
      {isActive && (
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "4px", background: "var(--color-volt)" }} />
      )}

      {/* ── Left Column: Identity & Meta ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "260px", flex: "1 1 auto" }}>
        
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {inv.clientName || inv.slug}
          </h3>
          <span style={{ display: "inline-flex", alignItems: "center", padding: "4px 10px", background: statusBg, color: statusColor, border: `1px solid ${statusColor}40`, fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, borderRadius: "var(--radius-pill)", letterSpacing: "0.06em" }}>
            {statusLabel}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-steel)", display: "flex", alignItems: "center", gap: "6px", background: "var(--color-ash-gray)", padding: "4px 10px", borderRadius: "6px", border: "1px solid var(--color-bone)" }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
            /{inv.slug}
            <CopyButton url={url} />
          </span>
          <span style={{ color: "var(--color-smoke)", fontSize: "14px" }}>•</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", textTransform: "uppercase", color: "var(--color-graphite)" }}>
            {templateName ?? inv.template}
          </span>
        </div>

        <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--color-steel)", background: "var(--color-concrete)", padding: "3px 10px", borderRadius: "var(--radius-pill)", border: "1px solid var(--color-bone)" }}>
            {inv.planTier}
          </span>
          {inv.amountPaid > 0 && (
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "#059669", background: "#d1fae5", padding: "3px 10px", borderRadius: "var(--radius-pill)", border: "1px solid #a7f3d0" }}>
              ₹{inv.amountPaid.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      {/* ── Middle Column: Stats ── */}
      <div style={{ display: "flex", gap: "32px", padding: "0 24px", borderLeft: "1px solid var(--color-bone)", borderRight: "1px solid var(--color-bone)", flexShrink: 0 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: "10px", textTransform: "uppercase", color: "var(--color-steel)", margin: "0 0 4px 0", letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: "4px" }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            Views
          </p>
          <p style={{ fontFamily: "var(--font-display)", fontSize: "28px", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, color: "var(--color-ink)", margin: 0 }}>
            {inv.viewCount ?? 0}
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: "10px", textTransform: "uppercase", color: "var(--color-steel)", margin: "0 0 4px 0", letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: "4px" }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            RSVPs
          </p>
          <p style={{ fontFamily: "var(--font-display)", fontSize: "28px", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, color: "var(--color-ink)", margin: 0 }}>
            {inv.rsvpCount ?? 0}
          </p>
        </div>
      </div>

      {/* ── Right Column: Actions ── */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0, flexWrap: "wrap" }}>
        
        {/* Secondary Actions */}
        {isActive && (
          <a href={url} target="_blank" rel="noopener" style={{ display: "flex", alignItems: "center", gap: "6px", padding: "10px 16px", fontFamily: "var(--font-body)", fontSize: "13px", fontWeight: 500, color: "var(--color-graphite)", background: "var(--color-concrete)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", textDecoration: "none", transition: "background 0.2s" }} onMouseEnter={e => e.currentTarget.style.background="var(--color-ash-gray)"} onMouseLeave={e => e.currentTarget.style.background="var(--color-concrete)"}>
            Preview <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>
          </a>
        )}
        
        {/* Status Toggles */}
        {!isActive && !isExpired && (
          <button onClick={() => changeStatus("active")} disabled={statusLoading} style={{ padding: "10px 20px", background: "var(--color-volt)", color: "var(--color-ink)", border: "none", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: "13px", cursor: "pointer", opacity: statusLoading ? 0.7 : 1 }}>
            Activate
          </button>
        )}
        {isActive && (
          <button onClick={() => changeStatus("draft")} disabled={statusLoading} style={{ padding: "10px 20px", background: "transparent", color: "#ef4444", border: "1px solid #fca5a5", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: "13px", cursor: "pointer", opacity: statusLoading ? 0.7 : 1 }} onMouseEnter={e => e.currentTarget.style.background="#fef2f2"} onMouseLeave={e => e.currentTarget.style.background="transparent"}>
            Deactivate
          </button>
        )}
        {isExpired && (
          <button onClick={() => changeStatus("active")} disabled={statusLoading} style={{ padding: "10px 20px", background: "var(--color-volt)", color: "var(--color-ink)", border: "none", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: "13px", cursor: "pointer", opacity: statusLoading ? 0.7 : 1 }}>
            Re-activate
          </button>
        )}
        
        {/* Primary Edit Action */}
        <Link href={`/admin/edit/${inv.slug}`} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "10px 24px", fontFamily: "var(--font-body)", fontSize: "13px", fontWeight: 600, color: "var(--color-concrete)", background: "var(--color-obsidian)", borderRadius: "var(--radius-pill)", textDecoration: "none", opacity: statusLoading ? 0.7 : 1 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          Edit
        </Link>
        
      </div>
    </div>
  );
}
