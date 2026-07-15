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
        background: hovered ? "var(--color-bone)" : "var(--color-ash-gray)",
        border: `1px solid ${hovered ? "var(--color-graphite)" : isActive ? "var(--color-smoke)" : "var(--color-bone)"}`,
        borderRadius: "var(--radius-card)",
        padding: "18px 24px",
        display: "grid",
        gridTemplateColumns: "1fr auto auto auto",
        alignItems: "center",
        gap: "20px",
        transition: "border-color 0.2s, background 0.2s",
        boxSizing: "border-box",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Name + meta */}
      <div style={{ minWidth: 0 }}>
        <p style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)", lineHeight: 1.2, marginBottom: 5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {inv.clientName || inv.slug}
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <span style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-steel)" }}>{inv.clientCity || "—"}</span>
          <span style={{ color: "var(--color-smoke)", fontSize: 12 }}>·</span>
          <span style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--color-steel)" }}>{inv.clientMobile || "—"}</span>
          <span style={{ color: "var(--color-smoke)", fontSize: 12 }}>·</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-smoke)", display: "flex", alignItems: "center", gap: 4 }}>
            /{inv.slug}
            <CopyButton url={url} />
          </span>
        </div>
        {/* Payment row */}
        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--color-steel)", background: "var(--color-concrete)", padding: "2px 8px", borderRadius: "var(--radius-pill)", border: "1px solid var(--color-bone)" }}>
            {inv.planTier}
          </span>
          {inv.amountPaid > 0 && (
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "#10b981", background: "rgba(16,185,129,0.08)", padding: "2px 8px", borderRadius: "var(--radius-pill)", border: "1px solid rgba(16,185,129,0.2)" }}>
              ₹{inv.amountPaid.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 24, flexShrink: 0 }}>
        {[
          { label: "VIEWS", value: inv.viewCount ?? 0 },
          { label: "RSVPS", value: inv.rsvpCount ?? 0 },
        ].map(s => (
          <div key={s.label} style={{ textAlign: "right" }}>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", color: "var(--color-steel)", marginBottom: 3, letterSpacing: "0.04em" }}>{s.label}</p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, color: "var(--color-ink)" }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Status badge */}
      <div style={{ display: "flex", flexDirection: "column", gap: 5, alignItems: "flex-end", flexShrink: 0 }}>
        <span style={{ display: "inline-flex", alignItems: "center", padding: "3px 10px", background: statusColor + "22", color: statusColor, border: `1px solid ${statusColor}`, fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, borderRadius: "var(--radius-pill)", lineHeight: 1, letterSpacing: "0.04em" }}>
          {statusLabel}
        </span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--color-steel)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          {templateName ?? inv.template}
        </span>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0, flexWrap: "wrap" }}>
        {/* Activate */}
        {!isActive && !isExpired && (
          <button onClick={() => changeStatus("active")} disabled={statusLoading} style={{ padding: "6px 12px", background: "#10b981", color: "white", border: "none", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 12, cursor: "pointer", whiteSpace: "nowrap" }}>
            Activate
          </button>
        )}
        {/* Preview (active only) */}
        {isActive && (
          <a href={url} target="_blank" rel="noopener" style={{ padding: "6px 12px", fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 500, color: "var(--color-graphite)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", textDecoration: "none", whiteSpace: "nowrap" }}>
            Preview ↗
          </a>
        )}
        {/* Deactivate (active only) */}
        {isActive && (
          <button onClick={() => changeStatus("draft")} disabled={statusLoading} style={{ padding: "6px 12px", background: "rgba(245,158,11,0.1)", color: "#f59e0b", border: "1px solid #f59e0b", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 12, cursor: "pointer", whiteSpace: "nowrap" }}>
            Deactivate
          </button>
        )}
        {/* Re-activate (expired only) */}
        {isExpired && (
          <button onClick={() => changeStatus("active")} disabled={statusLoading} style={{ padding: "6px 12px", background: "#10b981", color: "white", border: "none", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
            Re-activate
          </button>
        )}
        {/* Edit always */}
        <Link href={`/admin/edit/${inv.slug}`} style={{ padding: "6px 14px", fontFamily: "var(--font-body)", fontSize: 12, fontWeight: 600, color: "var(--color-concrete)", background: "var(--color-obsidian)", borderRadius: "var(--radius-pill)", textDecoration: "none", whiteSpace: "nowrap" }}>
          Edit
        </Link>
      </div>
    </div>
  );
}
