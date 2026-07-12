"use client";
import { useState } from "react";

export function CopyButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      style={{
        padding: "7px 16px",
        background: "linear-gradient(135deg,#cfa75a,#b6883c)",
        border: "none",
        borderRadius: 999,
        fontSize: ".82rem",
        fontWeight: 600,
        color: "#2a2010",
        cursor: "pointer",
        minWidth: "85px"
      }}>
      {copied ? "Copied!" : "Copy link"}
    </button>
  );
}
