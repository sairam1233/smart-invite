"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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

function BentoCard({ title, icon, children, colSpan = 1 }: { title: string; icon: React.ReactNode; children: React.ReactNode; colSpan?: number }) {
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
        <div style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--color-ash-gray)", border: "1px solid var(--color-bone)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-ink)" }}>
          {icon}
        </div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)", margin: 0 }}>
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

// ── Page ─────────────────────────────────────────────────────────────────────

export default function NewInvitationPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ slug: string; email: string; password: string; url: string } | null>(null);

  // Section 1: Invitation setup
  const [template, setTemplate]     = useState("wedding-royal");
  const [slug, setSlug]             = useState("");
  const [lang, setLang]             = useState("te");

  // Section 2: Client details
  const [clientName, setClientName]       = useState("");
  const [clientMobile, setClientMobile]   = useState("");
  const [clientEmail, setClientEmail]     = useState("");
  const [clientPassword, setClientPassword] = useState(generatePassword());
  const [clientCity, setClientCity]       = useState("");
  const [clientAddress, setClientAddress] = useState("");

  // Section 3: Payment
  const [planTier, setPlanTier]     = useState<"Basic"|"Premium"|"Custom"|"Fully Custom">("Basic");
  const [amountPaid, setAmountPaid] = useState("");
  const [paidAt, setPaidAt]         = useState(new Date().toISOString().split("T")[0]);

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://smartinvite-app.vercel.app";
  const autoSlug = slug || (clientName ? clientName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : "new-client");
  const inviteUrl = `${BASE_URL}/invite/${template}/${autoSlug}`;

  const PLAN_PRICES: Record<string, string> = {
    Basic: "999", Premium: "1499", Custom: "3499", "Fully Custom": "8000",
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientEmail || !clientPassword) {
      setError("Client email and password are required.");
      return;
    }
    setSaving(true);
    setError("");

    const res = await fetch("/api/admin/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: autoSlug, template, lang,
        clientName, clientEmail, clientPassword, clientMobile,
        clientCity, clientAddress,
        amountPaid: amountPaid || PLAN_PRICES[planTier],
        planTier, paidAt,
      }),
    });

    if (res.ok) {
      setSuccess({ slug: autoSlug, email: clientEmail, password: clientPassword, url: inviteUrl });
    } else {
      const { error: msg } = await res.json().catch(() => ({ error: "Unknown error" }));
      setError(msg ?? "Failed to save");
    }
    setSaving(false);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "16px", fontFamily: "var(--font-body)", fontSize: 15,
    background: "var(--color-concrete)", border: "1px solid var(--color-bone)",
    borderRadius: "8px", color: "var(--color-ink)", outline: "none",
    boxSizing: "border-box", transition: "border-color 0.2s, box-shadow 0.2s",
  };

  // ── Success screen ──────────────────────────────────────────────────────────
  if (success) {
    return (
      <div style={{ width: "100vw", minHeight: "100vh", background: "var(--color-concrete)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{ maxWidth: 560, width: "100%", background: "var(--color-ash-gray)", border: "1px solid var(--color-bone)", borderRadius: "24px", padding: "48px 40px", boxShadow: "0 10px 40px rgba(0,0,0,0.05)" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div style={{ width: 64, height: 64, background: "var(--color-volt)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 28 }}>✓</div>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)", margin: "0 0 12px" }}>Client Created!</h1>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 15, color: "var(--color-steel)", margin: 0 }}>Invitation is in <strong>Draft</strong> — activate after payment confirmed.</p>
          </div>

          <div style={{ background: "var(--color-concrete)", border: "1px solid var(--color-bone)", borderRadius: "12px", padding: 24, marginBottom: 24 }}>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-steel)", marginBottom: 16 }}>Client Login Credentials</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { label: "Dashboard URL", val: `${process.env.NEXT_PUBLIC_BASE_URL ?? "https://smartinvite-app.vercel.app"}/login` },
                { label: "Email", val: success.email },
                { label: "Password", val: success.password },
                { label: "Invite URL", val: success.url },
              ].map(({ label, val }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-steel)", minWidth: 100 }}>{label}</span>
                  <span style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-ink)", flex: 1, wordBreak: "break-all" }}>{val}</span>
                  <button onClick={() => navigator.clipboard.writeText(val)} style={{ padding: "6px 12px", fontFamily: "var(--font-mono)", fontSize: 11, background: "var(--color-bone)", border: "none", borderRadius: 6, cursor: "pointer", color: "var(--color-ink)", flexShrink: 0 }}>Copy</button>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 16 }}>
            <Link href="/admin" style={{ flex: 1, padding: "16px 0", background: "var(--color-obsidian)", color: "var(--color-concrete)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 15, textAlign: "center", textDecoration: "none", borderRadius: "var(--radius-pill)" }}>← Back to Dashboard</Link>
            <button onClick={() => { setSuccess(null); setClientName(""); setClientEmail(""); setSlug(""); setClientMobile(""); setClientCity(""); setAmountPaid(""); setClientPassword(generatePassword()); }} style={{ flex: 1, padding: "16px 0", background: "var(--color-volt)", color: "var(--color-ink)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 15, border: "none", borderRadius: "var(--radius-pill)", cursor: "pointer" }}>+ Add Another</button>
          </div>
        </div>
      </div>
    );
  }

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
        .form-grid-1-2 {
          display: grid;
          grid-template-columns: 1fr 2fr;
          gap: 16px;
        }
        @media (max-width: 768px) {
          .bento-container {
            grid-template-columns: 1fr;
          }
          .form-grid-2, .form-grid-1-2 {
            grid-template-columns: 1fr;
          }
          .form-container {
            padding: 100px 16px 64px !important;
          }
          .action-btns {
            flex-direction: column;
            align-items: center !important;
          }
          .submit-btn {
            width: 100%;
            padding: 16px 24px !important;
            font-size: 15px !important;
            line-height: 1.3 !important;
          }
          .cancel-btn {
            display: block !important;
            width: 100%;
            text-align: center !important;
            padding: 12px 24px !important;
          }
          .desktop-only { display: none !important; }
        }
      `}} />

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

      <form onSubmit={submit} className="form-container" style={{ width: "100%", maxWidth: "1400px", margin: "0 auto", padding: "100px 40px 64px", boxSizing: "border-box" }}>
        
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px, 4vw, 56px)", fontWeight: 600, letterSpacing: "-0.04em", color: "var(--color-ink)", marginBottom: 12 }}>
            Onboard New Client
          </h1>
          <p style={{ fontFamily: "var(--font-body)", fontSize: 16, color: "var(--color-graphite)" }}>
            Fill in the details below to generate a new digital invitation and client dashboard.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="bento-container">
          
          {/* Column 1: Client Details */}
          <BentoCard title="Client Details" icon={ClientIcon} colSpan={1}>
            <div className="form-grid-2">
              <div style={{ gridColumn: "1/-1" }}>
                <Field label="Client Full Name *">
                  <input required style={inputStyle} value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Ram Kumar" />
                </Field>
              </div>
              <Field label="Mobile Number">
                <input style={inputStyle} type="tel" value={clientMobile} onChange={e => setClientMobile(e.target.value)} placeholder="+91 9876543210" />
              </Field>
              <Field label="Email Address *" hint="Used for dashboard login.">
                <input required style={inputStyle} type="email" value={clientEmail} onChange={e => setClientEmail(e.target.value)} placeholder="ram@example.com" />
              </Field>
              <div style={{ gridColumn: "1/-1" }}>
                <Field label="Login Password *" hint="Auto-generated. The client cannot reset this.">
                  <div style={{ display: "flex", gap: 8 }}>
                    <input required style={{ ...inputStyle, flex: 1, fontFamily: "var(--font-mono)" }} value={clientPassword} onChange={e => setClientPassword(e.target.value)} />
                    <button type="button" onClick={() => setClientPassword(generatePassword())} style={{ padding: "0 20px", background: "var(--color-bone)", border: "none", borderRadius: "8px", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-ink)", flexShrink: 0 }}>↻ Regenerate</button>
                  </div>
                </Field>
              </div>
              <Field label="City">
                <input style={inputStyle} value={clientCity} onChange={e => setClientCity(e.target.value)} placeholder="Hyderabad" />
              </Field>
              <Field label="Full Address">
                <input style={inputStyle} value={clientAddress} onChange={e => setClientAddress(e.target.value)} placeholder="Jubilee Hills" />
              </Field>
            </div>
          </BentoCard>

          {/* Column 2: Setup & Payment */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <BentoCard title="Invitation Setup" icon={SetupIcon}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <Field label="Select Template">
                  <select style={inputStyle} value={template} onChange={e => setTemplate(e.target.value)}>
                    {TEMPLATE_CATALOGUE.map(t => <option key={t.slug} value={t.slug}>{t.name}</option>)}
                  </select>
                </Field>
                <div className="form-grid-1-2">
                  <Field label="Language">
                    <select style={inputStyle} value={lang} onChange={e => setLang(e.target.value)}>
                      <option value="en">English</option>
                      <option value="te">Telugu</option>
                      <option value="hi">Hindi</option>
                    </select>
                  </Field>
                  <Field label="Custom URL Slug" hint={`Auto-fills based on client name.`}>
                    <input style={inputStyle} value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} placeholder={autoSlug} />
                  </Field>
                </div>
                <div style={{ padding: "16px", background: "var(--color-ash-gray)", border: "1px dashed var(--color-bone)", borderRadius: "8px", display: "flex", flexDirection: "column", gap: 8 }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-steel)" }}>GENERATED URL</span>
                  <span style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-ink)", wordBreak: "break-all" }}>{inviteUrl}</span>
                </div>
              </div>
            </BentoCard>

            <BentoCard title="Payment Details" icon={PaymentIcon}>
              <div className="form-grid-2">
                <Field label="Plan Tier">
                  <select style={inputStyle} value={planTier} onChange={e => { const v = e.target.value as "Basic" | "Premium" | "Custom" | "Fully Custom"; setPlanTier(v); setAmountPaid(PLAN_PRICES[v]); }}>
                    <option value="Basic">Basic</option>
                    <option value="Premium">Premium</option>
                    <option value="Custom">Custom</option>
                    <option value="Fully Custom">Fully Custom</option>
                  </select>
                </Field>
                <Field label="Amount Paid (₹)">
                  <input style={inputStyle} type="number" min="0" value={amountPaid} onChange={e => setAmountPaid(e.target.value)} placeholder={PLAN_PRICES[planTier]} />
                </Field>
                <Field label="Payment Date">
                  <input style={inputStyle} type="date" value={paidAt} onChange={e => setPaidAt(e.target.value)} />
                </Field>
              </div>
            </BentoCard>
          </div>
          
        </div>

        {error && (
          <div style={{ padding: "16px 24px", marginBottom: 24, background: "rgba(248,65,49,0.08)", border: "1px solid var(--color-vermillion)", borderRadius: "12px", color: "var(--color-vermillion)", fontFamily: "var(--font-body)", fontSize: 15 }}>
            {error}
          </div>
        )}

        <div className="action-btns">
          <button type="submit" className="submit-btn" disabled={saving} style={{ padding: "18px 48px", background: "var(--color-volt)", color: "var(--color-ink)", fontFamily: "var(--font-body)", fontWeight: 700, fontSize: 16, border: "none", borderRadius: "var(--radius-pill)", cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1, transition: "transform 0.1s" }}>
            {saving ? "Creating…" : "Create Client & Generate Credentials →"}
          </button>
          <Link href="/admin" className="cancel-btn" style={{ padding: "18px 32px", fontFamily: "var(--font-body)", fontSize: 15, fontWeight: 500, color: "var(--color-graphite)", textDecoration: "none", borderRadius: "var(--radius-pill)" }}>Cancel</Link>
        </div>
      </form>
    </div>
  );
}
