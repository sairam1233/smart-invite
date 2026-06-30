"use client";
import type { InviteData } from "@/lib/types";
export default function WeddingMidnightBlush({ data }: { data: InviteData }) {
  const { couple, ceremony, venue } = data;
  return (
    <div style={{ minHeight: "100dvh", background: "#202844", color: "#f3dcd8", fontFamily: "serif", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "2rem" }}>
      <p style={{ letterSpacing: "4px", fontSize: ".7rem", marginBottom: "12px", color: "#c98a86" }}>MIDNIGHT & BLUSH</p>
      <h1 style={{ fontSize: "2.8rem", color: "#f3dcd8", marginBottom: "8px" }}>{couple.groom} & {couple.bride}</h1>
      <p style={{ fontSize: "1rem", marginBottom: "4px" }}>{ceremony.date}</p>
      <p style={{ fontSize: ".85rem", opacity: 0.7 }}>{venue.name}</p>
      <p style={{ marginTop: "3rem", fontSize: ".75rem", color: "#c98a86", letterSpacing: "2px" }}>FULL TEMPLATE COMING SOON</p>
    </div>
  );
}
