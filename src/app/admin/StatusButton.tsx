"use client";
import { useState } from "react";

export function StatusButton({ slug, targetStatus, label }: { slug: string; targetStatus: string; label: string }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleClick = async () => {
    if (!confirm(`${label} "${slug}"? This will make it ${targetStatus === "active" ? "LIVE and visible to guests" : "invisible"}.`)) return;
    setLoading(true);
    const res = await fetch("/api/admin/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, status: targetStatus }),
    });
    setLoading(false);
    if (res.ok) {
      setDone(true);
      window.location.reload();
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading || done}
      style={{
        padding: "7px 14px",
        background: done ? "#d4edda" : "linear-gradient(135deg,#0a2c24,#1a4a38)",
        color: done ? "#155724" : "#e7d2a0",
        border: "none",
        borderRadius: 999,
        fontSize: ".8rem",
        fontWeight: 700,
        cursor: loading ? "not-allowed" : "pointer",
        minWidth: "80px",
      }}
    >
      {done ? "✓ Live!" : loading ? "…" : label}
    </button>
  );
}
