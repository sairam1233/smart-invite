"use client";

import Link from "next/link";
import { CopyButton } from "./CopyButton";
import { StatusButton } from "./StatusButton";
import { useState } from "react";

interface Invite {
  slug: string;
  template: string;
  couple: { groom: string; bride: string };
  ceremony: { date: string };
  venue: { name: string };
  status?: string;
  viewCount?: number;
  rsvpCount?: number;
}

interface Props {
  inv: Invite;
  url: string;
  templateName: string | undefined;
}

export function InviteCard({ inv, url, templateName }: Props) {
  const isActive = inv.status === "active";
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        background: hovered ? "var(--color-bone)" : "var(--color-ash-gray)",
        border: `1px solid ${hovered ? "var(--color-graphite)" : isActive ? "var(--color-smoke)" : "var(--color-bone)"}`,
        borderRadius: "var(--radius-card)",
        padding: "20px 24px",
        display: "grid",
        gridTemplateColumns: "1fr auto auto auto",
        alignItems: "center",
        gap: "24px",
        transition: "border-color 0.2s, background 0.2s",
        boxSizing: "border-box",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Name + meta */}
      <div style={{ minWidth: 0 }}>
        <p style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)", lineHeight: 1.2, marginBottom: "5px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {inv.couple.groom} & {inv.couple.bride}
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
          <span style={{ fontFamily: "var(--font-body)", fontSize: "13px", color: "var(--color-steel)" }}>{inv.ceremony.date}</span>
          <span style={{ color: "var(--color-smoke)", fontSize: "13px" }}>·</span>
          <span style={{ fontFamily: "var(--font-body)", fontSize: "13px", color: "var(--color-steel)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "200px" }}>{inv.venue.name}</span>
          <span style={{ color: "var(--color-smoke)", fontSize: "13px" }}>·</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-smoke)", display: "flex", alignItems: "center", gap: "4px" }}>
            /{inv.slug}
            <CopyButton url={url} />
          </span>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: "28px", flexShrink: 0 }}>
        {[
          { label: "VIEWS", value: inv.viewCount ?? 0 },
          { label: "RSVPS", value: inv.rsvpCount ?? 0 },
        ].map((s) => (
          <div key={s.label} style={{ textAlign: "right" }}>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: "10px", textTransform: "uppercase", color: "var(--color-steel)", marginBottom: "3px", letterSpacing: "0.04em" }}>{s.label}</p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "28px", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, color: "var(--color-ink)" }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Template + Status badge */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-end", flexShrink: 0 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "3px 10px", background: isActive ? "var(--color-volt)" : "var(--color-obsidian)", color: isActive ? "var(--color-ink)" : "var(--color-concrete)", fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, borderRadius: "var(--radius-pill)", lineHeight: 1, letterSpacing: "0.04em" }}>
          {isActive ? "● ACTIVE" : "○ DRAFT"}
        </span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--color-steel)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          {templateName ?? inv.template}
        </span>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
        {!isActive && <StatusButton slug={inv.slug} targetStatus="active" label="Activate" />}
        {isActive && (
          <a href={url} target="_blank" rel="noopener" style={{ padding: "7px 14px", fontFamily: "var(--font-body)", fontSize: "13px", fontWeight: 500, color: "var(--color-graphite)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", textDecoration: "none", whiteSpace: "nowrap" }}>
            Preview ↗
          </a>
        )}
        <Link href={`/admin/edit/${inv.slug}`} style={{ padding: "7px 14px", fontFamily: "var(--font-body)", fontSize: "13px", fontWeight: 600, color: "var(--color-concrete)", background: "var(--color-obsidian)", borderRadius: "var(--radius-pill)", textDecoration: "none", whiteSpace: "nowrap" }}>
          Edit
        </Link>
      </div>
    </div>
  );
}
