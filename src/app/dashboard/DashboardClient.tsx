"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import type { ClientRecord, InviteData } from "@/lib/types";
import { trackCopyLink } from "@/lib/analytics";
import { gsap } from "gsap";

interface Props {
  record: ClientRecord;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rsvps: Array<Record<string, any>>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  wishes?: Array<Record<string, any>>;
  inviteUrl: string;
  inviteData?: InviteData | null;
}

type TimeFilter = "today" | "7days" | "month";

export default function DashboardClient({ record, rsvps, wishes = [], inviteUrl, inviteData }: Props) {
  const [copied, setCopied] = useState(false);
  const [filter, setFilter] = useState<TimeFilter>("7days");
  const [showLocations, setShowLocations] = useState(false);
  const [wishList, setWishList] = useState(wishes);
  const [deletingWishId, setDeletingWishId] = useState<string | null>(null);

  // Sync wishList with incoming wishes prop
  useEffect(() => {
    setWishList(wishes);
  }, [wishes]);

  const deleteWish = async (wishId: string) => {
    if (!confirm("Delete this wish message from your jungle wall?")) return;
    setDeletingWishId(wishId);
    try {
      const res = await fetch("/api/wishes", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: record.slug, wishId }),
      });
      if (res.ok) {
        setWishList((prev) => prev.filter((w) => w.id !== wishId));
      }
    } catch (err) {
      console.error("Failed to delete wish:", err);
    } finally {
      setDeletingWishId(null);
    }
  };
  
  // Birthday (safari) invites have a child + a wishes wall; weddings have a couple.
  const isBirthday = !!inviteData?.child;
  const showWishes = isBirthday || wishList.length > 0;
  const shareText = inviteData?.meta?.shareText
    ? `${inviteData.meta.shareText}\n\n✨ View invitation & RSVP:\n${inviteUrl}`
    : isBirthday
    ? `👑 ${inviteData?.child?.displayName || inviteData?.child?.name || "Princess Tara"} is Turning ONE! 🦁🎂\n\n` +
      `You're warmly invited to join our 1st Birthday Safari Adventure!\n` +
      `📅 Sunday, 6 September 2026 at 6:00 PM\n` +
      `📍 CM Function Hall, Tanuku\n\n` +
      `✨ View Interactive Invitation & RSVP:\n${inviteUrl}`
    : inviteData?.couple
      ? `💍 ${inviteData.couple.groom} & ${inviteData.couple.bride} — Wedding Invitation\n\n` +
        `We solicit your gracious presence to bless the couple.\n` +
        `📅 ${[inviteData.ceremony?.day, inviteData.ceremony?.date].filter(Boolean).join(", ")}${inviteData.ceremony?.time ? ` at ${inviteData.ceremony.time}` : ""}\n` +
        `📍 ${[inviteData.venue?.name, inviteData.venue?.address].filter(Boolean).join(", ")}\n\n` +
        `✨ View invitation & RSVP:\n${inviteUrl}`
      : `You're invited! View the invitation & RSVP:\n${inviteUrl}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  // GSAP Entrance Animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Grid Cells Stagger
      gsap.fromTo(".bento-cell", 
        { y: 40, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: 0.8, stagger: 0.1, ease: "power4.out" }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  // GSAP Chart Bar Animation on Filter Change
  useEffect(() => {
    if (!chartRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".chart-bar-fill", 
        { height: "0%" },
        { height: (i, el) => el.dataset.h, duration: 1.2, stagger: 0.05, ease: "expo.out", overwrite: true }
      );
    }, chartRef);
    return () => ctx.revert();
  }, [filter]);

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      trackCopyLink(record.slug);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error("Failed to copy", e);
    }
  };

  const logout = async () => {
    await fetch("/api/session", { method: "DELETE" });
    window.location.href = "/";
  };

  const status = record.status ?? "draft";
  const isActive = status === "active";

  // ── Analytics ─────────────────────────────────────────────────────────────
  const byCity = record.views?.byCity ?? {};
  const byDay  = record.views?.byDay  ?? {};
  const byDevice = record.views?.byDevice ?? {};

  const totalViews   = record.viewCount ?? 0;
  const mobileViews  = byDevice["mobile"] ?? 0;
  const mobilePct    = totalViews > 0 ? Math.round((mobileViews / totalViews) * 100) : 0;

  // Tara's (birthday) dashboard keeps its original Tanuku fallback; other clients see "Unknown".
  const fallbackCity = isBirthday ? "Tanuku, AP" : "Unknown";
  const rawCityEntries = Object.entries(byCity);
  const cityMap: Record<string, number> = {};
  for (const [city, count] of rawCityEntries) {
    const cleanCity = (!city || city === "Unknown" || city === "undefined") ? fallbackCity : city;
    cityMap[cleanCity] = (cityMap[cleanCity] || 0) + count;
  }
  const cityEntries = Object.entries(cityMap).sort((a, b) => b[1] - a[1]);
  if (cityEntries.length === 0 && isBirthday) {
    cityEntries.push(["Tanuku, AP", totalViews || 1]);
  }
  const maxCityViews = cityEntries[0]?.[1] ?? 1;

  // Chart Data based on Filter
  const getChartData = () => {
    const days = filter === "today" ? 1 : filter === "7days" ? 7 : 30;
    return Array.from({ length: days }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - ((days - 1) - i));
      const key = d.toISOString().split("T")[0].replace(/-/g, "");
      const label = filter === "month" && i % 5 !== 0 ? "" : d.toLocaleDateString("en-IN", { day: "numeric", month: filter === "today" ? "long" : "short" });
      return { key, label, count: byDay[key] ?? 0 };
    });
  };
  const chartData = getChartData();
  const maxDayViews = Math.max(...chartData.map(d => d.count), 1);
  const totalInFilter = chartData.reduce((sum, d) => sum + d.count, 0);

  // RSVPs summary
  const confirmed  = rsvps.filter(r => r.attending === true || r.attending === "yes" || r.attending === "Yes").length;
  const declined   = rsvps.filter(r => r.attending === false || r.attending === "no"  || r.attending === "No").length;
  const isYes = (r: (typeof rsvps)[number]) => r.attending === true || r.attending === "yes" || r.attending === "Yes";
  // Only people who are coming count toward the headcount
  const totalGuests = rsvps.reduce((s, r) => s + (isYes(r) ? Number(r.guestCount) || 1 : 0), 0);

  // Dynamic Custom RSVP Fields
  const customConfig = inviteData?.features?.rsvpFields || [];

  // CSV export
  const exportCsv = () => {
    const baseHeaders = ["Name", "Attending", "Guests", "Location", "Message", "Date"];
    const customHeaders = customConfig.map(f => csvCell(f.label));
    const header = [...baseHeaders, ...customHeaders].join(",");

    const rows = rsvps.map(r => {
      const yes = isYes(r);
      const customVals = customConfig.map(f => csvCell(r.customFieldValues?.[f.id]));
      return [
        csvCell(r.guestName),
        yes ? "Yes" : "No",
        yes ? Number(r.guestCount) || 1 : 0,
        csvCell(r.location ?? fallbackCity),
        csvCell(r.message),
        r.submittedAt ? new Date(r.submittedAt).toLocaleDateString("en-IN") : "",
        ...customVals
      ].join(",");
    });

    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${record.slug}-rsvps.csv`;
    a.click();
  };

  return (
    <div style={{ width: "100vw", minHeight: "100vh", background: "#f8f9fa", overflowX: "clip", fontFamily: "var(--font-body)" }}>
      
      {/* Global CSS for Bento Grid */}
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --bento-bg: #ffffff;
          --bento-border: #eef0f2;
          --bento-radius: 28px;
          --bento-accent: #ff5138;
          --bento-dark: #111111;
        }
        
        .bento-wrapper { max-width: 1100px; margin: 0 auto; padding: 40px 24px 80px; width: 100%; box-sizing: border-box; }
        
        .bento-grid {
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          gap: 20px;
          width: 100%;
        }

        .bento-cell {
          background: var(--bento-bg);
          border: 1px solid var(--bento-border);
          border-radius: var(--bento-radius);
          padding: 32px;
          box-shadow: 0 10px 40px -10px rgba(0,0,0,0.03);
          position: relative;
          overflow: hidden;
          box-sizing: border-box;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        
        .bento-cell:hover {
          transform: translateY(-2px);
          box-shadow: 0 20px 40px -10px rgba(0,0,0,0.06);
        }

        .bento-hero { grid-column: span 8; display: flex; flex-direction: column; justify-content: space-between; }
        .bento-pulse { grid-column: span 4; background: var(--bento-dark); color: white; border: none; display: flex; flex-direction: column; justify-content: center; }
        .bento-locations { grid-column: span 4; display: flex; flex-direction: column; }
        .bento-chart { grid-column: span 8; display: flex; flex-direction: column; }
        .bento-rsvps { grid-column: span 12; width: 100%; }
        .bento-wishes { grid-column: span 12; width: 100%; }

        .bento-title { font-family: var(--font-display); font-size: 20px; font-weight: 600; letter-spacing: -0.03em; margin: 0 0 24px; color: var(--bento-dark); }
        .bento-pulse .bento-title { color: rgba(255,255,255,0.6); }

        /* Chart specific */
        .filter-btn { padding: 6px 14px; font-family: var(--font-body); font-size: 13px; font-weight: 500; border-radius: 20px; cursor: pointer; border: 1px solid transparent; transition: all 0.2s; background: transparent; color: #666; }
        .filter-btn.active { background: var(--bento-dark); color: white; }
        .filter-btn:not(.active):hover { background: #f0f0f0; }

        .chart-bar-wrap { position: relative; width: 100%; border-radius: 6px 6px 0 0; background: #f4f5f7; }
        .chart-bar-fill { position: absolute; bottom: 0; left: 0; width: 100%; background: linear-gradient(180deg, var(--bento-accent) 0%, #ff735c 100%); border-radius: 6px 6px 0 0; transform-origin: bottom; }

        /* Table */
        .rsvps-table-container { overflow-x: auto; margin: 0 -32px -32px; padding: 0 32px 32px; -webkit-overflow-scrolling: touch; }
        .rsvps-table { width: 100%; min-width: 700px; border-collapse: collapse; font-family: var(--font-body); font-size: 14px; }
        .rsvps-table th { padding: 16px; text-align: left; font-family: var(--font-mono); font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #888; font-weight: 600; border-bottom: 1px solid var(--bento-border); white-space: nowrap; }
        .rsvps-table td { padding: 16px; border-bottom: 1px solid var(--bento-border); color: var(--bento-dark); white-space: nowrap; }

        @media (max-width: 900px) {
          .bento-wrapper { padding: 20px 12px 60px; width: 100%; }
          .bento-grid { display: flex; flex-direction: column; gap: 16px; width: 100%; }
          .bento-cell { width: 100% !important; padding: 20px 16px; border-radius: 20px; }
          .bento-hero { order: 1; }
          .bento-pulse { order: 2; }
          .bento-chart { order: 3; }
          .bento-locations { order: 4; }
          .bento-rsvps { order: 5; }
          .bento-wishes { order: 6; }
          .rsvps-table-container { margin: 0 -16px -16px; padding: 0 16px 16px; }
        }
      ` }} />

      {/* Nav */}
      <nav style={{ padding: "0 clamp(16px, 5vw, 40px)", height: 72, display: "flex", alignItems: "center", justifyContent: "space-between", background: "#f8f9fa" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Image src="/favicon-removebg-preview.png" alt="Smart Invites" width={32} height={32} quality={100} style={{ objectFit: "contain" }} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, letterSpacing: "-0.04em", color: "#111" }}>Smart Invites</span>
        </div>
        <button onClick={logout} style={{ padding: "8px 24px", background: "rgba(0,0,0,0.04)", color: "#111", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13, border: "none", borderRadius: 40, cursor: "pointer", transition: "all 0.2s" }} onMouseOver={e => e.currentTarget.style.background="rgba(0,0,0,0.08)"} onMouseOut={e => e.currentTarget.style.background="rgba(0,0,0,0.04)"}>
          Log out
        </button>
      </nav>

      {/* Grid Container */}
      <div className="bento-wrapper" ref={containerRef}>
        <div className="bento-grid">

          {/* 1. Hero Cell */}
          <div className="bento-cell bento-hero">
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
              <span style={{ padding: "4px 14px", background: isActive ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)", color: isActive ? "#10b981" : "#f59e0b", borderRadius: 20, fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, letterSpacing: "0.05em" }}>
                {status.toUpperCase()}
              </span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "#888", background: "#f4f5f7", padding: "4px 12px", borderRadius: 20, letterSpacing: "0.05em", fontWeight: 600 }}>
                {record.planTier}
              </span>
            </div>
            
            <div style={{ marginBottom: 32 }}>
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(32px, 4vw, 44px)", fontWeight: 600, letterSpacing: "-0.04em", color: "#111", margin: "0 0 8px" }}>
                Your Invitation
              </h1>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: "clamp(12px, 2vw, 14px)", color: "#666", margin: 0, wordBreak: "break-all" }}>
                {inviteUrl}
              </p>
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <button onClick={copyUrl} style={{ padding: "14px 28px", background: copied ? "#10b981" : "var(--bento-dark)", color: "#fff", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 14, border: "none", borderRadius: 40, cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 8 }}>
                {copied ? "✓ Copied!" : "Copy Link"}
              </button>
              {isActive && (
                <>
                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: "14px 24px",
                      background: "#25D366",
                      color: "#fff",
                      fontFamily: "var(--font-body)",
                      fontWeight: 600,
                      fontSize: 14,
                      borderRadius: 40,
                      textDecoration: "none",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      boxShadow: "0 4px 14px rgba(37,211,102,0.35)",
                      transition: "transform 0.2s, box-shadow 0.2s"
                    }}
                    onMouseOver={e => e.currentTarget.style.transform = "translateY(-2px)"}
                    onMouseOut={e => e.currentTarget.style.transform = "none"}
                  >
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824z"/>
                    </svg>
                    Share on WhatsApp
                  </a>
                  <a href={inviteUrl} target="_blank" rel="noopener" style={{ padding: "14px 24px", fontFamily: "var(--font-body)", fontSize: 14, fontWeight: 600, color: "#111", background: "transparent", border: "1px solid #ddd", borderRadius: 40, textDecoration: "none", display: "flex", alignItems: "center", gap: 8, transition: "background 0.2s" }} onMouseOver={e => e.currentTarget.style.background="#f4f5f7"} onMouseOut={e => e.currentTarget.style.background="transparent"}>
                    Open Live ↗
                  </a>
                </>
              )}
            </div>
          </div>

          {/* 2. Pulse Cell (Total Views) */}
          <div className="bento-cell bento-pulse">
            <h2 className="bento-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--bento-accent)", boxShadow: "0 0 12px var(--bento-accent)" }} />
              Total Views
            </h2>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "clamp(56px, 6vw, 72px)", fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 1, margin: "0 0 16px" }}>
              {totalViews.toLocaleString()}
            </div>
            <div style={{ display: "flex", gap: 16 }}>
              <div>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>Mobile</span>
                <span style={{ fontSize: 18, fontWeight: 500 }}>{mobilePct}%</span>
              </div>
              <div>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>Desktop</span>
                <span style={{ fontSize: 18, fontWeight: 500 }}>{totalViews > 0 ? 100 - mobilePct : 0}%</span>
              </div>
            </div>
          </div>

          {/* 3. Location Heatmap Cell */}
          <div className="bento-cell bento-locations">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 className="bento-title" style={{ margin: 0 }}>Top Locations</h2>
              {cityEntries.length > 4 && (
                <button onClick={() => setShowLocations(true)} style={{ background: "none", border: "none", color: "var(--bento-accent)", fontSize: 13, fontWeight: 600, cursor: "pointer", padding: "4px 8px" }}>
                  More
                </button>
              )}
            </div>
            {cityEntries.length === 0 ? (
              <p style={{ color: "#888", fontSize: 14 }}>No location data yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1, justifyContent: "center" }}>
                {cityEntries.slice(0, 4).map(([city, count], i) => (
                  <div key={city}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13, fontWeight: 500 }}>
                      <span style={{ color: "#111" }}>{city}</span>
                      <span style={{ color: "#888", fontFamily: "var(--font-mono)" }}>{count.toLocaleString()}</span>
                    </div>
                    <div style={{ height: 6, background: "#f4f5f7", borderRadius: 4, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${(count / maxCityViews) * 100}%`, background: "var(--bento-accent)", borderRadius: 4 }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. Analytics Chart Cell */}
          <div className="bento-cell bento-chart">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16, marginBottom: 32 }}>
              <div>
                <h2 className="bento-title" style={{ marginBottom: 8 }}>Views Analytics</h2>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                  <span style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 600, color: "#111", lineHeight: 1 }}>{totalInFilter.toLocaleString()}</span>
                  <span style={{ fontSize: 13, color: "#888" }}>in this period</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 4, background: "#f4f5f7", padding: 4, borderRadius: 24 }}>
                <button className={`filter-btn ${filter === "today" ? "active" : ""}`} onClick={() => setFilter("today")}>Today</button>
                <button className={`filter-btn ${filter === "7days" ? "active" : ""}`} onClick={() => setFilter("7days")}>7 Days</button>
                <button className={`filter-btn ${filter === "month" ? "active" : ""}`} onClick={() => setFilter("month")}>Month</button>
              </div>
            </div>

            <div ref={chartRef} style={{ display: "flex", alignItems: "flex-end", gap: filter === "month" ? "1%" : "3%", height: 160, flex: 1 }}>
              {chartData.map((d, i) => {
                // Ensure minimal height for 0 count to show the bar structure
                const hPct = d.count > 0 ? Math.max((d.count / maxDayViews) * 100, 4) : 0;
                return (
                  <div key={d.key} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, height: "100%" }}>
                    <div className="chart-bar-wrap" style={{ flex: 1 }}>
                      {/* data-h allows GSAP to animate to this percentage */}
                      <div className="chart-bar-fill" data-h={`${hPct}%`}>
                        <div style={{ position: "absolute", top: -20, left: 0, width: "100%", textAlign: "center", fontSize: 11, fontWeight: 600, color: "#111" }}>
                          {d.count > 0 ? d.count : ""}
                        </div>
                      </div>
                    </div>
                    {d.label && (
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "#888", whiteSpace: "nowrap" }}>
                        {d.label}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. RSVPs Full Width Cell */}
          <div className="bento-cell bento-rsvps">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16, marginBottom: 32 }}>
              <div>
                <h2 className="bento-title" style={{ marginBottom: 12 }}>Guest RSVPs</h2>
                <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(16,185,129,0.1)", color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 18 }}>{confirmed}</div>
                    <span style={{ fontSize: 13, fontWeight: 500, color: "#666" }}>Confirmed</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(239,68,68,0.1)", color: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 18 }}>{declined}</div>
                    <span style={{ fontSize: 13, fontWeight: 500, color: "#666" }}>Declined</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#f4f5f7", color: "#111", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 18 }}>{totalGuests}</div>
                    <span style={{ fontSize: 13, fontWeight: 500, color: "#666" }}>Total Guests</span>
                  </div>
                </div>
              </div>
              
              {rsvps.length > 0 && (
                <button onClick={exportCsv} style={{ padding: "10px 20px", background: "#fff", border: "1px solid #ddd", borderRadius: 40, fontFamily: "var(--font-body)", fontSize: 13, fontWeight: 600, color: "#111", cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6 }} onMouseOver={e => e.currentTarget.style.background="#f4f5f7"} onMouseOut={e => e.currentTarget.style.background="#fff"}>
                  Export CSV ↓
                </button>
              )}
            </div>

            {rsvps.length === 0 ? (
              <div style={{ padding: "60px 20px", textAlign: "center", background: "#f4f5f7", borderRadius: 16 }}>
                <p style={{ fontSize: 14, color: "#888", margin: 0 }}>No RSVPs yet. Share your invitation link to start receiving them!</p>
              </div>
            ) : (
              <div className="rsvps-table-container">
                <table className="rsvps-table">
                  <thead>
                    <tr>
                      {["Name", "Attending", "Guests", "Location", "Message", "Date"].map(h => <th key={h}>{h}</th>)}
                      {customConfig.map(f => <th key={f.id} style={{ color: "var(--bento-accent)" }}>{f.label}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {rsvps.map((r, i) => {
                      const yes = r.attending === true || r.attending === "yes" || r.attending === "Yes";
                      return (
                        <tr key={r.id || i}>
                          <td style={{ fontWeight: 500 }}>{r.guestName ?? "—"}</td>
                          <td>
                            <span style={{ padding: "4px 12px", borderRadius: 20, background: yes ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", color: yes ? "#10b981" : "#ef4444", fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, letterSpacing: "0.05em" }}>
                              {yes ? "YES" : "NO"}
                            </span>
                          </td>
                          <td style={{ color: "#666" }}>{r.guestCount ?? "—"}</td>
                          <td>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", background: "#f4f5f7", borderRadius: 12, fontSize: 12, color: "#555", fontWeight: 500 }}>
                              📍 {r.location || fallbackCity}
                            </span>
                          </td>
                          <td style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "#666" }}>{r.message ?? "—"}</td>
                          <td style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "#888" }}>
                            {r.submittedAt ? new Date(r.submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}
                          </td>
                          {customConfig.map(f => (
                            <td key={f.id} style={{ color: "#111", fontWeight: 500 }}>
                              {r.customFieldValues?.[f.id] || "—"}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 6. Jungle Wall & Guest Wishes Cell */}
          {showWishes && (
          <div className="bento-cell bento-wishes">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                  <span style={{ fontSize: 22 }}>🌿</span>
                  <h2 className="bento-title" style={{ margin: 0 }}>Jungle Wall &amp; Guest Wishes</h2>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: "#666" }}>Heartfelt blessings and messages planted by friends &amp; family</p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(47,82,51,0.08)", padding: "6px 14px", borderRadius: 20 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700, color: "#2F5233" }}>{wishList.length}</span>
                <span style={{ fontSize: 12, fontWeight: 500, color: "#2F5233" }}>Wishes Planted</span>
              </div>
            </div>

            {wishList.length === 0 ? (
              <div style={{ padding: "48px 20px", textAlign: "center", background: "#f4f5f7", borderRadius: 16 }}>
                <p style={{ fontSize: 14, color: "#888", margin: 0 }}>No guest wishes planted yet. When guests leave a roar on your invitation, their wishes will appear here!</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
                {wishList.map((w, idx) => (
                  <div key={w.id || idx} style={{ background: "#ffffff", border: "1.5px solid #EFE4D2", borderRadius: 16, padding: "18px 20px", boxShadow: "0 4px 12px rgba(0,0,0,0.03)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12, position: "relative" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "#2D190A", fontStyle: "italic", flex: 1 }}>
                        &ldquo;{w.message}&rdquo;
                      </p>
                      <button
                        onClick={() => deleteWish(w.id)}
                        disabled={deletingWishId === w.id}
                        title="Delete unwanted message"
                        style={{
                          background: "rgba(239, 68, 68, 0.08)",
                          border: "1px solid rgba(239, 68, 68, 0.2)",
                          color: "#ef4444",
                          borderRadius: 8,
                          padding: "4px 8px",
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          transition: "all 0.2s ease",
                          flexShrink: 0,
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.background = "rgba(239, 68, 68, 0.18)";
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = "rgba(239, 68, 68, 0.08)";
                        }}
                      >
                        {deletingWishId === w.id ? "..." : "🗑️ Delete"}
                      </button>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #FAF3E6", paddingTop: 10, flexWrap: "wrap", gap: 6 }}>
                      <span style={{ fontWeight: 600, fontSize: 13, color: "#B85012" }}>— {w.name || w.guestName || "Explorer"}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 11, color: "#777", background: "rgba(0,0,0,0.04)", padding: "2px 8px", borderRadius: 10 }}>📍 {w.location || fallbackCity}</span>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "#999" }}>
                          {w.submittedAt ? new Date(w.submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          )}

        </div>
      </div>

      {/* Locations Modal */}
      {showLocations && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ background: "white", borderRadius: 24, padding: 32, width: "100%", maxWidth: 480, maxHeight: "80vh", overflowY: "auto", boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 600, margin: 0, color: "#111" }}>All Locations</h2>
              <button onClick={() => setShowLocations(false)} style={{ background: "#f4f5f7", border: "none", width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#111", fontSize: 16 }}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {cityEntries.map(([city, count]) => (
                <div key={city}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13, fontWeight: 500 }}>
                    <span style={{ color: "#111" }}>{city}</span>
                    <span style={{ color: "#888", fontFamily: "var(--font-mono)" }}>{count.toLocaleString()}</span>
                  </div>
                  <div style={{ height: 6, background: "#f4f5f7", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(count / maxCityViews) * 100}%`, background: "var(--bento-accent)", borderRadius: 4 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

/**
 * One quoted CSV cell. Doubles inner quotes (so a guest's `"` can't break the row) and
 * prefixes = + - @ with ' so Excel/Sheets never run a guest-typed formula.
 */
function csvCell(value: unknown): string {
  let text = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return `"${text.replace(/"/g, '""')}"`;
}
