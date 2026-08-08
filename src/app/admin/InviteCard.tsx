"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import type { ClientRecord } from "@/lib/types";

export function InviteCard({ inv, url, templateName }: { inv: ClientRecord, url: string, templateName: string | undefined }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const copyUrl = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleStatus = async () => {
    setLoading(true);
    const action = inv.status === "active" ? "deactivate" : "activate";
    try {
      await fetch(`/api/admin/invite?action=${action}&slug=${inv.slug}`, { method: "POST" });
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const isActive = inv.status === "active";
  const statusColor = isActive ? "#10b981" : inv.status === "expired" ? "#ef4444" : "#f59e0b";

  return (
    <div className="invite-card-gsap" style={{ background: "#ffffff", border: "1px solid var(--color-bone)", borderRadius: "20px", padding: "24px", boxShadow: "0 4px 20px rgba(0,0,0,0.02)", display: "flex", flexDirection: "column", gap: "24px", transition: "transform 0.2s, box-shadow 0.2s" }} onMouseOver={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 12px 30px -10px rgba(0,0,0,0.05)" }} onMouseOut={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.02)" }}>
      
      {/* Top Row: Identity */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
            <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 600, color: "var(--color-ink)", letterSpacing: "-0.02em" }}>
              {inv.slug}
            </h3>
            <span style={{ padding: "4px 10px", background: isActive ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)", color: statusColor, borderRadius: "20px", fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>
              {inv.status}
            </span>
            <span style={{ padding: "4px 10px", background: "#f4f5f7", color: "#666", borderRadius: "20px", fontFamily: "var(--font-mono)", fontSize: "10px", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>
              {inv.planTier}
            </span>
          </div>
          <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--color-steel)", display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ fontWeight: 600, color: "#444" }}>Template:</span> {templateName ?? inv.template}
          </p>
        </div>

        {/* Metrics Row */}
        <div style={{ display: "flex", gap: "24px" }}>
          <div style={{ textAlign: "right" }}>
            <span style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--color-steel)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "4px" }}>Views</span>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 600, color: "var(--color-ink)", lineHeight: 1 }}>{inv.viewCount ?? 0}</span>
          </div>
          <div style={{ textAlign: "right" }}>
            <span style={{ display: "block", fontFamily: "var(--font-mono)", fontSize: "10px", color: "var(--color-steel)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "4px" }}>RSVPs</span>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 600, color: "var(--color-ink)", lineHeight: 1 }}>{inv.rsvpCount ?? 0}</span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Actions */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", paddingTop: "16px", borderTop: "1px solid var(--color-bone)" }}>
        
        {/* URL / Copy */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "#f8f9fa", padding: "6px 6px 6px 12px", borderRadius: "40px", border: "1px solid #eaeaea", maxWidth: "100%", overflow: "hidden" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "#888", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            /{inv.slug}
          </span>
          <button onClick={copyUrl} style={{ padding: "6px 16px", background: copied ? "#10b981" : "var(--color-ink)", color: "#fff", border: "none", borderRadius: "40px", fontFamily: "var(--font-body)", fontSize: "12px", fontWeight: 600, cursor: "pointer", transition: "background 0.2s" }}>
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        {/* Action Pills */}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <a href={url} target="_blank" rel="noopener" style={{ padding: "8px 16px", background: "transparent", border: "1px solid #ddd", color: "#444", borderRadius: "40px", fontFamily: "var(--font-body)", fontSize: "13px", fontWeight: 500, textDecoration: "none", transition: "background 0.2s" }} onMouseOver={e => e.currentTarget.style.background="#f4f5f7"} onMouseOut={e => e.currentTarget.style.background="transparent"}>
            Preview ↗
          </a>
          <button onClick={toggleStatus} disabled={loading} style={{ padding: "8px 16px", background: "transparent", border: "1px solid #ddd", color: isActive ? "#ef4444" : "#10b981", borderRadius: "40px", fontFamily: "var(--font-body)", fontSize: "13px", fontWeight: 500, cursor: "pointer", opacity: loading ? 0.5 : 1, transition: "background 0.2s" }} onMouseOver={e => e.currentTarget.style.background="#f4f5f7"} onMouseOut={e => e.currentTarget.style.background="transparent"}>
            {loading ? "..." : isActive ? "Deactivate" : "Activate"}
          </button>
          <Link href={`/admin/edit/${inv.slug}`} style={{ padding: "8px 16px", background: "var(--color-obsidian)", border: "none", color: "#fff", borderRadius: "40px", fontFamily: "var(--font-body)", fontSize: "13px", fontWeight: 600, textDecoration: "none", transition: "opacity 0.2s" }} onMouseOver={e => e.currentTarget.style.opacity="0.85"} onMouseOut={e => e.currentTarget.style.opacity="1"}>
            Edit
          </Link>
        </div>
        
      </div>
    </div>
  );
}
