"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ClientRecord } from "@/lib/types";
import { TEMPLATE_CATALOGUE } from "@/lib/templates";
import Link from "next/link";
import Image from "next/image";

// ── Helpers ──────────────────────────────────────────────────────────────────

function generatePassword(len = 12): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <label style={{ fontSize: 11, fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--color-steel)" }}>
        {label}
      </label>
      {children}
      {hint && <p style={{ fontSize: 11, color: "var(--color-smoke)", margin: 0, lineHeight: 1.4 }}>{hint}</p>}
    </div>
  );
}

function BentoCard({ title, icon, iconColor, iconBg, children, colSpan = 1 }: { title: string; icon: React.ReactNode; iconColor: string; iconBg: string; children: React.ReactNode; colSpan?: number }) {
  return (
    <div style={{ 
      background: "linear-gradient(135deg, #ffffff 0%, var(--color-concrete) 100%)", 
      border: "1px solid var(--color-bone)", 
      borderRadius: "16px", 
      padding: "32px", 
      gridColumn: `span ${colSpan}`,
      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.03), inset 0 1px 0 rgba(255, 255, 255, 0.6)",
      display: "flex",
      flexDirection: "column",
      gap: 24,
      position: "relative",
      overflow: "hidden"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 40, height: 40, borderRadius: "50%", background: iconBg, border: `1px solid ${iconColor}33`, display: "flex", alignItems: "center", justifyContent: "center", color: iconColor }}>
          {icon}
        </div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)", margin: 0 }}>
          {title}
        </h2>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {children}
      </div>
    </div>
  );
}

// ── Icons ────────────────────────────────────────────────────────────────────
const SetupIcon = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>;
const ClientIcon = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
const PaymentIcon = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>;
const AccessIcon = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;

// ── Page ─────────────────────────────────────────────────────────────────────

export default function EditClientForm({ record }: { record: ClientRecord }) {
  const router = useRouter();
  const [saving, setSaving]         = useState(false);
  const [msg, setMsg]               = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  
  // Custom Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void } | null>(null);

  // For testing purposes, prefill the dummy password for 'ram-priya'
  const [newPassword, setNewPassword] = useState(record.slug === "ram-priya" ? "password123" : "");

  // Form fields
  const [template, setTemplate]         = useState(record.template);
  const [lang, setLang]                 = useState(record.lang);
  const [clientName, setClientName]     = useState(record.clientName);
  const [clientMobile, setClientMobile] = useState(record.clientMobile);
  const [clientCity, setClientCity]     = useState(record.clientCity);
  const [clientAddress, setClientAddress] = useState(record.clientAddress ?? "");
  const [amountPaid, setAmountPaid]     = useState(String(record.amountPaid ?? ""));
  const [planTier, setPlanTier]         = useState(record.planTier);
  const [paidAt, setPaidAt]             = useState(record.paidAt ?? "");

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "16px", fontFamily: "var(--font-body)", fontSize: 15,
    background: "var(--color-concrete)", border: "1px solid var(--color-bone)",
    borderRadius: "8px", color: "var(--color-ink)", outline: "none",
    boxSizing: "border-box", transition: "border-color 0.2s, box-shadow 0.2s",
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setMsg(null);
    const res = await fetch("/api/admin/edit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: record.slug, template, lang, clientName, clientMobile,
        clientCity, clientAddress, amountPaid, planTier, paidAt,
        newPassword: newPassword || undefined,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setMsg({ type: "ok", text: "✓ Saved successfully." });
      // Keep the dummy password visible for testing if it's the test client
      if (record.slug !== "ram-priya") {
        setNewPassword("");
      }
    } else {
      const { error } = await res.json().catch(() => ({ error: "Unknown error" }));
      setMsg({ type: "err", text: error ?? "Failed to save" });
    }
  };

  const changeStatus = async (status: "draft" | "active" | "expired") => {
    const confirmMsg = status === "active"
      ? "Activate this invitation? It will become LIVE and visible to guests."
      : status === "expired"
      ? "Mark as Expired? Guests will no longer see this invitation."
      : "Deactivate? Guests will no longer see this invitation.";
    
    setConfirmModal({
      isOpen: true,
      title: "Confirm Status Change",
      message: confirmMsg,
      onConfirm: async () => {
        setConfirmModal(null);
        setStatusLoading(true); setMsg(null);
        const res = await fetch("/api/admin/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug: record.slug, status }),
        });
        setStatusLoading(false);
        if (res.ok) router.refresh();
        else setMsg({ type: "err", text: "Failed to update status" });
      }
    });
  };

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://smartinvite-app.vercel.app";
  const inviteUrl = `${BASE_URL}/invite/${record.template}/${record.slug}`;
  const dashboardUrl = `${BASE_URL}/login`;

  const statusColor = record.status === "active" ? "#10b981" : record.status === "expired" ? "#ef4444" : "#f59e0b";
  const statusBg    = record.status === "active" ? "rgba(16,185,129,0.15)" : record.status === "expired" ? "rgba(239,68,68,0.15)" : "rgba(245,158,11,0.15)";

  return (
    <div style={{ width: "100vw", minHeight: "100vh", background: "var(--color-concrete)", overflowX: "clip" }}>
      <style dangerouslySetInnerHTML={{__html: `
        .admin-nav {
          position: fixed;
          top: 0; left: 0; width: 100%; z-index: 50;
          display: flex; justify-content: space-between; align-items: center;
          height: 64px;
          padding: 0 clamp(16px, 5vw, 40px);
          border-bottom: 1px solid var(--color-bone);
          background: var(--color-concrete);
        }
        .bento-container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 24px;
          margin-bottom: 40px;
        }
        .form-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .stats-container {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
          margin-bottom: 40px;
        }
        .header-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        @media (max-width: 768px) {
          .bento-container {
            grid-template-columns: 1fr;
          }
          .stats-container {
            grid-template-columns: 1fr;
          }
          .form-grid-2 {
            grid-template-columns: 1fr;
          }
          .form-container {
            padding: 100px 16px 64px !important;
          }
          .action-btns {
            flex-direction: row !important;
            gap: 12px !important;
            align-items: stretch !important;
          }
          .submit-btn {
            flex: 2;
            width: auto !important;
            padding: 16px 12px !important;
            font-size: 15px !important;
            line-height: 1.3 !important;
            justify-content: center;
          }
          .cancel-btn {
            flex: 1;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: auto !important;
            text-align: center !important;
            padding: 16px 12px !important;
          }
          .desktop-only { display: none !important; }
        }
      `}} />

      {/* ── Custom UI Confirmation Modal ── */}
      {confirmModal && confirmModal.isOpen && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "white", padding: "32px", borderRadius: "16px", maxWidth: "400px", width: "90%", boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 600, color: "var(--color-ink)", margin: "0 0 12px" }}>{confirmModal.title}</h3>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "15px", color: "var(--color-graphite)", margin: "0 0 24px", lineHeight: 1.5 }}>{confirmModal.message}</p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setConfirmModal(null)} style={{ padding: "10px 20px", fontFamily: "var(--font-body)", fontSize: "14px", fontWeight: 500, color: "var(--color-graphite)", background: "var(--color-concrete)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", cursor: "pointer" }}>Cancel</button>
              <button type="button" onClick={confirmModal.onConfirm} style={{ padding: "10px 20px", fontFamily: "var(--font-body)", fontSize: "14px", fontWeight: 600, color: "var(--color-concrete)", background: "var(--color-obsidian)", border: "none", borderRadius: "var(--radius-pill)", cursor: "pointer" }}>Confirm</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Global Admin Navigation ─────────────────────────────────────────── */}
      <nav className="admin-nav">
        <Link href="/admin" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px" }}>
          <Image src="/favicon-removebg-preview.png" alt="Smart Invites" width={28} height={28} quality={100} sizes="56px" style={{ objectFit: "contain" }} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 700, letterSpacing: "-0.04em", color: "var(--color-ink)" }}>
            Smart Invites
          </span>
          <span style={{ color: "var(--color-smoke)", fontSize: "18px", fontWeight: 300 }} className="desktop-only">/</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-steel)" }} className="desktop-only">
            Admin
          </span>
        </Link>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <Link href="/admin" className="desktop-only" style={{ padding: "7px 16px", fontFamily: "var(--font-body)", fontSize: "14px", fontWeight: 500, color: "var(--color-graphite)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", textDecoration: "none" }}>
            ← Back to Dashboard
          </Link>
          <a href="/api/admin/logout" style={{ padding: "7px 16px", fontFamily: "var(--font-body)", fontSize: "14px", fontWeight: 600, color: "var(--color-concrete)", background: "var(--color-obsidian)", borderRadius: "var(--radius-pill)", textDecoration: "none" }}>
            Log out
          </a>
        </div>
      </nav>

      <form onSubmit={save} className="form-container" style={{ width: "100%", maxWidth: "1400px", margin: "0 auto", padding: "100px 40px 64px", boxSizing: "border-box" }}>
        
        {/* Header Section */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40, flexWrap: "wrap", gap: 20 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px, 4vw, 56px)", fontWeight: 600, letterSpacing: "-0.04em", color: "var(--color-ink)", margin: 0 }}>
                {record.clientName || record.slug}
              </h1>
              <span style={{ display: "inline-flex", alignItems: "center", padding: "6px 14px", background: statusBg, color: statusColor, border: `1px solid ${statusColor}40`, fontFamily: "var(--font-mono)", fontSize: "12px", fontWeight: 700, borderRadius: "var(--radius-pill)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                {record.status}
              </span>
            </div>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--color-steel)", display: "flex", alignItems: "center", gap: 8 }}>
              Slug: <strong style={{ color: "var(--color-ink)" }}>/{record.slug}</strong>
              <span style={{ color: "var(--color-smoke)" }}>|</span>
              <a href={inviteUrl} target="_blank" rel="noopener" style={{ color: "var(--color-volt)", textDecoration: "none", fontWeight: 600 }}>Preview Live URL ↗</a>
            </p>
          </div>
          
          <div className="header-actions">
            {record.status !== "active" && (
              <button type="button" onClick={() => changeStatus("active")} disabled={statusLoading} style={{ padding: "12px 24px", background: "var(--color-volt)", color: "var(--color-ink)", border: "none", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 700, fontSize: 15, cursor: "pointer", opacity: statusLoading ? 0.7 : 1 }}>
                Activate (Go Live)
              </button>
            )}
            {record.status === "active" && (
              <button type="button" onClick={() => changeStatus("draft")} disabled={statusLoading} style={{ padding: "12px 24px", background: "transparent", color: "#ef4444", border: "1px solid #fca5a5", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 15, cursor: "pointer", opacity: statusLoading ? 0.7 : 1 }}>
                Deactivate
              </button>
            )}
            {record.status !== "expired" && (
              <button type="button" onClick={() => changeStatus("expired")} disabled={statusLoading} style={{ padding: "12px 24px", background: "transparent", color: "var(--color-steel)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 15, cursor: "pointer", opacity: statusLoading ? 0.7 : 1 }}>
                Mark Expired
              </button>
            )}
            {record.status === "expired" && (
              <button type="button" onClick={() => changeStatus("active")} disabled={statusLoading} style={{ padding: "12px 24px", background: "var(--color-volt)", color: "var(--color-ink)", border: "none", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 700, fontSize: 15, cursor: "pointer", opacity: statusLoading ? 0.7 : 1 }}>
                Re-activate
              </button>
            )}
          </div>
        </div>

        {/* Analytics Top Row */}
        <div className="stats-container">
          {[
            { label: "Total Views", value: record.viewCount ?? 0, icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-volt)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg> },
            { label: "Total RSVPs", value: record.rsvpCount ?? 0, icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> },
            { label: "Top City", value: record.views?.byCity ? Object.entries(record.views.byCity).sort((a,b) => b[1]-a[1])[0]?.[0] ?? "—" : "—", icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg> },
          ].map((s, i) => (
            <div key={i} style={{ background: "linear-gradient(135deg, #ffffff 0%, var(--color-concrete) 100%)", border: "1px solid var(--color-bone)", borderRadius: "16px", padding: "24px", boxShadow: "0 4px 15px rgba(0, 0, 0, 0.02), inset 0 1px 0 rgba(255, 255, 255, 0.6)" }}>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--color-steel)", display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                {s.icon}
                {s.label}
              </p>
              <p style={{ fontFamily: "var(--font-display)", fontSize: 40, fontWeight: 600, letterSpacing: "-0.04em", color: "var(--color-ink)", margin: 0, lineHeight: 1 }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Bento Grid (2x2 Layout to balance height) */}
        <div className="bento-container">
          
          {/* Row 1, Col 1: Client Details */}
          <BentoCard title="Client Details" icon={ClientIcon} iconColor="#10b981" iconBg="rgba(16,185,129,0.1)">
            <div className="form-grid-2">
              <div style={{ gridColumn: "1/-1" }}>
                <Field label="Client Full Name">
                  <input style={inputStyle} value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Ram Kumar" />
                </Field>
              </div>
              <Field label="Mobile Number">
                <input style={inputStyle} type="tel" value={clientMobile} onChange={e => setClientMobile(e.target.value)} placeholder="+91 9876543210" />
              </Field>
              <Field label="City">
                <input style={inputStyle} value={clientCity} onChange={e => setClientCity(e.target.value)} placeholder="Hyderabad" />
              </Field>
              <div style={{ gridColumn: "1/-1" }}>
                <Field label="Full Address (Optional)">
                  <input style={inputStyle} value={clientAddress} onChange={e => setClientAddress(e.target.value)} placeholder="Jubilee Hills" />
                </Field>
              </div>
            </div>
          </BentoCard>

          {/* Row 1, Col 2: Client Access */}
          <BentoCard title="Client Access" icon={AccessIcon} iconColor="#f59e0b" iconBg="rgba(245,158,11,0.1)">
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Field label="Client Login Email (Read Only)" hint="Cannot be changed. Contact support if needed.">
                <input readOnly style={{ ...inputStyle, background: "var(--color-ash-gray)", color: "var(--color-steel)" }} value={record.clientEmail} />
              </Field>
              <Field label="Client Password" hint={newPassword ? "This password will be saved." : "The current password is encrypted. Generate a new one to reset it."}>
                <div style={{ display: "flex", gap: 8 }}>
                  <input 
                    style={{ ...inputStyle, flex: 1, fontFamily: "var(--font-mono)", color: newPassword ? "var(--color-ink)" : "var(--color-steel)" }} 
                    value={newPassword || "••••••••••••"} 
                    readOnly 
                  />
                  <button type="button" onClick={() => setNewPassword(generatePassword())} style={{ padding: "0 20px", background: "var(--color-bone)", border: "none", borderRadius: "8px", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-ink)", flexShrink: 0, fontWeight: 700 }}>
                    Reset Password
                  </button>
                  {newPassword && (
                    <button type="button" onClick={() => navigator.clipboard.writeText(newPassword)} style={{ padding: "0 20px", background: "var(--color-volt)", border: "none", borderRadius: "8px", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-ink)", flexShrink: 0, fontWeight: 700 }}>
                      Copy
                    </button>
                  )}
                </div>
              </Field>
              <div style={{ padding: "16px", background: "var(--color-ash-gray)", border: "1px dashed var(--color-bone)", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-steel)" }}>DASHBOARD LOGIN URL</span>
                  <a href={dashboardUrl} target="_blank" rel="noopener" style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-volt)", textDecoration: "none", fontWeight: 600 }}>{dashboardUrl} ↗</a>
                </div>
                <button type="button" onClick={() => navigator.clipboard.writeText(dashboardUrl)} style={{ padding: "6px 12px", background: "var(--color-concrete)", border: "1px solid var(--color-bone)", borderRadius: "6px", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-graphite)" }}>Copy</button>
              </div>
            </div>
          </BentoCard>

          {/* Row 2, Col 1: Invitation Setup */}
          <BentoCard title="Invitation Setup" icon={SetupIcon} iconColor="#3b82f6" iconBg="rgba(59,130,246,0.1)">
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Field label="Select Template">
                <select style={inputStyle} value={template} onChange={e => setTemplate(e.target.value)}>
                  {TEMPLATE_CATALOGUE.map(t => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                </select>
              </Field>
              <Field label="Language">
                <select style={inputStyle} value={lang} onChange={e => setLang(e.target.value)}>
                  <option value="en">English</option>
                  <option value="te">Telugu</option>
                  <option value="hi">Hindi</option>
                </select>
              </Field>
            </div>
          </BentoCard>

          {/* Row 2, Col 2: Payment Details */}
          <BentoCard title="Payment Details" icon={PaymentIcon} iconColor="#8b5cf6" iconBg="rgba(139,92,246,0.1)">
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="form-grid-2">
                <Field label="Plan Tier">
                  <select style={inputStyle} value={planTier} onChange={e => setPlanTier(e.target.value as "Basic" | "Premium" | "Custom" | "Fully Custom")}>
                    <option value="Basic">Basic</option>
                    <option value="Premium">Premium</option>
                    <option value="Custom">Custom</option>
                    <option value="Fully Custom">Fully Custom</option>
                  </select>
                </Field>
                <Field label="Amount Paid (₹)">
                  <input style={inputStyle} type="number" min="0" value={amountPaid} onChange={e => setAmountPaid(e.target.value)} />
                </Field>
              </div>
              <Field label="Payment Date">
                <input style={inputStyle} type="date" value={paidAt} onChange={e => setPaidAt(e.target.value)} />
              </Field>
            </div>
          </BentoCard>

        </div>

        {msg && (
          <div style={{ padding: "16px 24px", marginBottom: 24, background: msg.type === "ok" ? "rgba(16,185,129,0.08)" : "rgba(248,65,49,0.08)", border: `1px solid ${msg.type === "ok" ? "#10b981" : "var(--color-vermillion)"}`, borderRadius: "12px", color: msg.type === "ok" ? "#10b981" : "var(--color-vermillion)", fontFamily: "var(--font-body)", fontSize: 15 }}>
            {msg.text}
          </div>
        )}

        {/* Action Bar */}
        <div className="action-btns" style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <button type="submit" disabled={saving} className="submit-btn" style={{ display: "flex", alignItems: "center", gap: 8, padding: "18px 48px", background: "var(--color-volt)", color: "var(--color-ink)", fontFamily: "var(--font-body)", fontWeight: 700, fontSize: 16, border: "none", borderRadius: "var(--radius-pill)", cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1, transition: "transform 0.1s" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
            {saving ? "Saving…" : "Save Changes"}
          </button>
          <Link href="/admin" className="cancel-btn" style={{ padding: "18px 32px", fontFamily: "var(--font-body)", fontSize: 15, fontWeight: 600, color: "var(--color-ink)", background: "var(--color-bone)", border: "1px solid var(--color-ash-gray)", textDecoration: "none", borderRadius: "var(--radius-pill)" }}>Cancel</Link>
        </div>
        
      </form>
    </div>
  );
}
