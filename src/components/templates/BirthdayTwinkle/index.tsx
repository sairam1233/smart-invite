"use client";
import type { InviteData } from "@/lib/types";
export default function BirthdayTwinkle({ data }: { data: InviteData }) {
  const { couple, ceremony, venue } = data;
  const name = couple.groom || couple.bride;
  return (
    <div style={{ minHeight: "100dvh", background: "#1a0533", color: "#fff", fontFamily: "sans-serif", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "2rem" }}>
      <p style={{ fontSize: "3rem", marginBottom: "12px" }}>🎂</p>
      <h1 style={{ fontSize: "2.4rem", marginBottom: "8px" }}>Happy Birthday, {name}!</h1>
      <p style={{ fontSize: "1rem", marginBottom: "4px", opacity: 0.8 }}>{ceremony.date} · {ceremony.time}</p>
      <p style={{ fontSize: ".85rem", opacity: 0.6 }}>{venue.name}</p>
      <p style={{ marginTop: "3rem", fontSize: ".75rem", color: "#a78bfa", letterSpacing: "2px" }}>FULL TEMPLATE COMING SOON</p>
    </div>
  );
}
