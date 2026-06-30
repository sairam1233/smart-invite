"use client";
import type { InviteData } from "@/lib/types";

// Stub — replace with full template when ready
export default function WeddingMangalmay({ data }: { data: InviteData }) {
  const { couple, ceremony, venue } = data;
  return (
    <div style={{ minHeight: "100dvh", background: "#3d0c0c", color: "#f0dba0", fontFamily: "serif", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "2rem" }}>
      <p style={{ letterSpacing: "4px", fontSize: ".7rem", marginBottom: "12px", color: "#caa24a" }}>॥ MANGALMAY ॥</p>
      <h1 style={{ fontSize: "2.8rem", color: "#e7c873", marginBottom: "8px" }}>{couple.groom} & {couple.bride}</h1>
      <p style={{ fontSize: "1rem", marginBottom: "4px", color: "#d9c39a" }}>{ceremony.date} · {ceremony.time}</p>
      <p style={{ fontSize: ".85rem", color: "#d9c39a" }}>{venue.name}</p>
      <p style={{ marginTop: "3rem", fontSize: ".75rem", color: "#9a7424", letterSpacing: "2px" }}>FULL TEMPLATE COMING SOON</p>
    </div>
  );
}
