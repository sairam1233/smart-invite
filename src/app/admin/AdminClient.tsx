"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { InviteCard } from "./InviteCard";
import { CreateLogin } from "./CreateLogin";
import { gsap } from "gsap";
import { TEMPLATE_CATALOGUE } from "@/lib/templates";

import type { ClientRecord } from "@/lib/types";
import type { WaitingInvite } from "@/lib/getInviteData";
import { BASE_URL } from "@/lib/site";

interface Props {
  invites: ClientRecord[];
  waiting: WaitingInvite[];
}

export default function AdminClient({ invites, waiting }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const totalViews  = invites.reduce((sum, i) => sum + (i.viewCount ?? 0), 0);
  const totalRsvps  = invites.reduce((sum, i) => sum + (i.rsvpCount ?? 0), 0);
  const activeCount = invites.filter((i) => i.status === "active").length;
  const totalRevenue = invites.reduce((sum, i) => sum + (i.amountPaid ?? 0), 0);

  // GSAP Animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Grid Cells Stagger
      gsap.fromTo(".admin-bento-cell", 
        { y: 30, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: 0.8, stagger: 0.1, ease: "power4.out" }
      );
      
      // 2. Invite Cards Stagger
      gsap.fromTo(".invite-card-gsap",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "power3.out", delay: 0.3 }
      );
    }, containerRef);
    return () => ctx.revert();
  }, [invites]);

  return (
    <div style={{ width: "100vw", minHeight: "100vh", background: "#f8f9fa", overflowX: "clip" }}>
      
      {/* Global Bento Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        .admin-wrapper { max-width: 1200px; margin: 0 auto; padding: 100px 24px 80px; }
        
        .admin-bento-grid {
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          gap: 20px;
          margin-bottom: 48px;
        }

        .admin-bento-cell {
          background: #ffffff;
          border: 1px solid #eef0f2;
          border-radius: 28px;
          padding: 32px;
          box-shadow: 0 10px 40px -10px rgba(0,0,0,0.03);
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .admin-pulse { 
          grid-column: span 6; 
          background: var(--color-obsidian); 
          color: white; 
          border: none; 
          position: relative;
        }
        .admin-pulse::after {
          content: "";
          position: absolute;
          top: -50px;
          right: -50px;
          width: 150px;
          height: 150px;
          background: var(--color-volt);
          filter: blur(60px);
          opacity: 0.15;
          border-radius: 50%;
          pointer-events: none;
        }

        .admin-stat { grid-column: span 2; }
        
        @media (max-width: 1024px) {
          .admin-pulse { grid-column: span 12; }
          .admin-stat { grid-column: span 4; }
        }
        @media (max-width: 640px) {
          .admin-stat { grid-column: span 12; }
          .admin-wrapper { padding: 80px 16px 60px; }
          .admin-bento-cell { padding: 24px; border-radius: 20px; }
        }
      ` }} />

      {/* Navigation */}
      <nav style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        zIndex: 50,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        height: "72px",
        padding: "0 clamp(16px, 5vw, 40px)",
        borderBottom: "1px solid #eaeaea",
        background: "rgba(248,249,250,0.8)",
        backdropFilter: "blur(12px)",
      }}>
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px" }}>
          <Image src="/favicon-removebg-preview.png" alt="Smart Invites" width={32} height={32} quality={100} style={{ objectFit: "contain" }} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 700, letterSpacing: "-0.04em", color: "#111" }}>
            Smart Invites
          </span>
          <span style={{ color: "#aaa", fontSize: "18px", fontWeight: 300 }}>/</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em", color: "#888" }}>
            Admin
          </span>
        </Link>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <Link href="/" style={{ padding: "8px 16px", fontFamily: "var(--font-body)", fontSize: "13px", fontWeight: 500, color: "#444", border: "1px solid #ddd", borderRadius: "40px", textDecoration: "none", display: "none", background: "#fff" }} className="desktop-only">
            ← View site
          </Link>
          <a href="/api/admin/logout" style={{ padding: "8px 20px", fontFamily: "var(--font-body)", fontSize: "13px", fontWeight: 600, color: "#fff", background: "var(--color-obsidian)", borderRadius: "40px", textDecoration: "none" }}>
            Log out
          </a>
        </div>
      </nav>

      <style dangerouslySetInnerHTML={{__html:`@media (min-width: 600px) { .desktop-only { display: block !important; } }`}} />

      {/* Main Container */}
      <div className="admin-wrapper" ref={containerRef}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "40px", flexWrap: "wrap", gap: "20px" }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px, 5vw, 56px)", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, color: "#111", marginBottom: "8px" }}>
              Dashboard
            </h1>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "15px", color: "#666", margin: 0 }}>
              Control panel for Smart Invites platform.
            </p>
          </div>
          <Link href="/admin/new" style={{ padding: "14px 28px", background: "var(--color-volt)", color: "#fff", fontFamily: "var(--font-body)", fontSize: "14px", fontWeight: 700, borderRadius: "40px", textDecoration: "none", boxShadow: "0 4px 12px rgba(255,81,56,0.3)" }}>
            + New Invitation
          </Link>
        </div>

        {/* Bento Stats Grid */}
        <div className="admin-bento-grid">
          {/* Revenue Cell (Pulse) */}
          <div className="admin-bento-cell admin-pulse">
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--color-volt)", boxShadow: "0 0 12px var(--color-volt)" }} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em", color: "rgba(255,255,255,0.6)" }}>Total Revenue</span>
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "clamp(48px, 6vw, 64px)", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1 }}>
              ₹{totalRevenue.toLocaleString()}
            </div>
          </div>

          {/* Stats Cells */}
          <div className="admin-bento-cell admin-stat">
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.05em", color: "#888", marginBottom: "12px" }}>Total Clients</span>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "36px", fontWeight: 600, color: "#111", lineHeight: 1 }}>{invites.length}</div>
          </div>
          <div className="admin-bento-cell admin-stat">
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.05em", color: "#888", marginBottom: "12px" }}>Active Clients</span>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "36px", fontWeight: 600, color: "#111", lineHeight: 1 }}>{activeCount}</div>
          </div>
          <div className="admin-bento-cell admin-stat">
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.05em", color: "#888", marginBottom: "12px" }}>Global Views</span>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "36px", fontWeight: 600, color: "#111", lineHeight: 1 }}>{totalViews.toLocaleString()}</div>
          </div>
        </div>

        {waiting.map((w) => <CreateLogin key={w.slug} invite={w} />)}

        {/* Invitations List */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "24px", fontWeight: 600, letterSpacing: "-0.03em", color: "#111", margin: 0 }}>
            Invitations
          </h2>
          <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: "24px", height: "24px", padding: "0 8px", background: "var(--color-obsidian)", color: "#fff", fontFamily: "var(--font-mono)", fontSize: "11px", fontWeight: 700, borderRadius: "12px" }}>
            {invites.length}
          </span>
        </div>

        {invites.length === 0 ? (
          <div style={{ background: "#f4f5f7", borderRadius: "24px", padding: "80px 24px", textAlign: "center" }}>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "15px", color: "#888", marginBottom: "24px" }}>
              No invitations yet.
            </p>
            <Link href="/admin/new" style={{ padding: "12px 24px", background: "#fff", border: "1px solid #ddd", color: "#111", fontFamily: "var(--font-body)", fontSize: "14px", fontWeight: 600, borderRadius: "40px", textDecoration: "none" }}>
              Create your first invitation →
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {invites.map((inv) => {
              const url = `${BASE_URL}/${inv.slug}`;
              const templateInfo = TEMPLATE_CATALOGUE.find((t) => t.slug === inv.template);
              return (
                <InviteCard key={inv.slug} inv={inv} url={url} templateName={templateInfo?.name} />
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
