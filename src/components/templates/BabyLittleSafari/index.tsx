"use client";

import React, { useEffect, useState } from "react";
import type { InviteData } from "@/lib/types";

interface BabyLittleSafariProps {
  data: InviteData;
}

export default function BabyLittleSafari({ data }: BabyLittleSafariProps) {
  const [iframeUrl, setIframeUrl] = useState<string>("");

  useEffect(() => {
    // Dynamic slug routing for Baby Little Safari
    const slug = data.slug || "tara";
    setIframeUrl(`/templates/baby-little-safari/index.html?slug=${encodeURIComponent(slug)}`);
  }, [data.slug]);

  if (!iframeUrl) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#2D472B",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#FDF5E6",
          fontFamily: "'Lilita One', cursive, sans-serif",
          fontSize: "1.5rem",
        }}
      >
        Loading Safari Expedition... 🦁
      </div>
    );
  }

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", margin: 0, padding: 0 }}>
      <iframe
        src={iframeUrl}
        title={
          data.child?.name
            ? `${data.child.name} 1st Birthday Safari Invitation`
            : "Baby Little Safari Invitation"
        }
        style={{
          width: "100%",
          height: "100%",
          border: "none",
          display: "block",
        }}
      />
    </div>
  );
}
