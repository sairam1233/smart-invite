"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TEMPLATE_CATALOGUE } from "@/lib/templates";
import Link from "next/link";

// ── Helpers ──────────────────────────────────────────────────────────────────

function generatePassword(len = 12): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 11, fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--color-steel)" }}>
        {label}
      </label>
      {children}
      {hint && <p style={{ fontSize: 11, color: "var(--color-smoke)", margin: 0, lineHeight: 1.4 }}>{hint}</p>}
    </div>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "var(--color-ash-gray)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-card)", padding: "28px 28px", marginBottom: 20 }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)", margin: 0 }}>{title}</h2>
        {subtitle && <p style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--color-steel)", margin: "4px 0 0" }}>{subtitle}</p>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
        {children}
      </div>
    </div>
  );
}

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
    Basic: "699", Premium: "1499", Custom: "3499", "Fully Custom": "8000",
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
    width: "100%", padding: "12px 14px", fontFamily: "var(--font-body)", fontSize: 14,
    background: "var(--color-concrete)", border: "1px solid var(--color-bone)",
    borderRadius: "var(--radius-input)", color: "var(--color-ink)", outline: "none",
    boxSizing: "border-box", transition: "border-color 0.2s",
  };

  // ── Success screen ──────────────────────────────────────────────────────────
  if (success) {
    return (
      <div style={{ width: "100vw", minHeight: "100vh", background: "var(--color-concrete)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{ maxWidth: 560, width: "100%", background: "var(--color-ash-gray)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-card)", padding: "40px 36px" }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ width: 56, height: 56, background: "var(--color-volt)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 26 }}>✓</div>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)", margin: "0 0 8px" }}>Client Created!</h1>
            <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-steel)", margin: 0 }}>Invitation is in <strong>Draft</strong> — activate after payment confirmed.</p>
          </div>

          {/* Credentials box */}
          <div style={{ background: "var(--color-concrete)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-input)", padding: 20, marginBottom: 20 }}>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-steel)", marginBottom: 14 }}>Client Login Credentials</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Dashboard URL", val: `${process.env.NEXT_PUBLIC_BASE_URL ?? "https://smartinvite-app.vercel.app"}/login` },
                { label: "Email", val: success.email },
                { label: "Password", val: success.password },
                { label: "Invite URL", val: success.url },
              ].map(({ label, val }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-steel)", minWidth: 100 }}>{label}</span>
                  <span style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--color-ink)", flex: 1, wordBreak: "break-all" }}>{val}</span>
                  <button onClick={() => navigator.clipboard.writeText(val)} style={{ padding: "4px 10px", fontFamily: "var(--font-mono)", fontSize: 11, background: "var(--color-bone)", border: "none", borderRadius: 4, cursor: "pointer", color: "var(--color-ink)", flexShrink: 0 }}>Copy</button>
                </div>
              ))}
            </div>
          </div>

          {/* Developer checklist */}
          <div style={{ background: "rgba(161,255,98,0.08)", border: "1px solid var(--color-volt)", borderRadius: "var(--radius-input)", padding: 16, marginBottom: 24 }}>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-volt)", marginBottom: 10 }}>Developer Checklist</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                `Create: src/data/clients/${success.slug}/invite.json`,
                `Add assets: public/customer-assets/${success.slug}/`,
                `Activate invitation after payment is confirmed`,
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontFamily: "var(--font-body)", fontSize: 13, color: "var(--color-graphite)" }}>
                  <span style={{ color: "var(--color-volt)", flexShrink: 0 }}>○</span>
                  <code style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{item}</code>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <Link href="/admin" style={{ flex: 1, padding: "13px 0", background: "var(--color-obsidian)", color: "var(--color-concrete)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 14, textAlign: "center", textDecoration: "none", borderRadius: "var(--radius-pill)" }}>← Back to Dashboard</Link>
            <button onClick={() => { setSuccess(null); setClientName(""); setClientEmail(""); setSlug(""); setClientMobile(""); setClientCity(""); setAmountPaid(""); setClientPassword(generatePassword()); }} style={{ flex: 1, padding: "13px 0", background: "var(--color-volt)", color: "var(--color-ink)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 14, border: "none", borderRadius: "var(--radius-pill)", cursor: "pointer" }}>+ Add Another</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: "100vw", minHeight: "100vh", background: "var(--color-concrete)", overflowX: "clip" }}>

      {/* Nav */}
      <nav style={{ padding: "14px 40px", display: "flex", alignItems: "center", gap: 16, borderBottom: "1px solid var(--color-bone)", background: "var(--color-concrete)" }}>
        <Link href="/admin" style={{ padding: "6px 14px", fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-graphite)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", textDecoration: "none" }}>← Dashboard</Link>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)", margin: 0 }}>New Invitation</h1>
      </nav>

      <form onSubmit={submit} style={{ maxWidth: 860, margin: "0 auto", padding: "40px 24px" }}>

        {/* ── Section 1: Invitation Setup ── */}
        <Section title="Invitation Setup" subtitle="Choose the template and URL for this invitation.">
          <Field label="Template">
            <select style={inputStyle} value={template} onChange={e => setTemplate(e.target.value)}>
              {TEMPLATE_CATALOGUE.map(t => <option key={t.slug} value={t.slug}>{t.name} — {t.price}</option>)}
            </select>
          </Field>
          <Field label="Language">
            <select style={inputStyle} value={lang} onChange={e => setLang(e.target.value)}>
              <option value="en">English</option>
              <option value="te">Telugu</option>
              <option value="hi">Hindi</option>
            </select>
          </Field>
          <Field label="URL Slug" hint={`Tip: use first-names like "ram-priya". Auto-fills from client name if left blank.`}>
            <input style={inputStyle} value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} placeholder={autoSlug} />
          </Field>
          {/* URL preview */}
          <div style={{ gridColumn: "1/-1", padding: "10px 14px", background: "var(--color-concrete)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-input)", display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-steel)", flexShrink: 0 }}>INVITE URL</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-graphite)", wordBreak: "break-all" }}>{inviteUrl}</span>
          </div>
        </Section>

        {/* ── Section 2: Client Details ── */}
        <Section title="Client Details" subtitle="This is stored in Firestore and used to generate login credentials.">
          <Field label="Client Full Name *">
            <input required style={inputStyle} value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Ram Kumar" />
          </Field>
          <Field label="Mobile Number">
            <input style={inputStyle} type="tel" value={clientMobile} onChange={e => setClientMobile(e.target.value)} placeholder="+91 9876543210" />
          </Field>
          <Field label="Email Address *" hint="Used to log into the client dashboard.">
            <input required style={inputStyle} type="email" value={clientEmail} onChange={e => setClientEmail(e.target.value)} placeholder="ram@example.com" />
          </Field>
          <Field label="Login Password *" hint="Show this to the client once. They can not reset it themselves.">
            <div style={{ display: "flex", gap: 8 }}>
              <input required style={{ ...inputStyle, flex: 1, fontFamily: "var(--font-mono)" }} value={clientPassword} onChange={e => setClientPassword(e.target.value)} />
              <button type="button" onClick={() => setClientPassword(generatePassword())} style={{ padding: "12px 14px", background: "var(--color-bone)", border: "none", borderRadius: "var(--radius-input)", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-ink)", flexShrink: 0, whiteSpace: "nowrap" }}>↻ Generate</button>
              <button type="button" onClick={() => navigator.clipboard.writeText(clientPassword)} style={{ padding: "12px 14px", background: "var(--color-bone)", border: "none", borderRadius: "var(--radius-input)", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-ink)", flexShrink: 0 }}>Copy</button>
            </div>
          </Field>
          <Field label="City">
            <input style={inputStyle} value={clientCity} onChange={e => setClientCity(e.target.value)} placeholder="Hyderabad" />
          </Field>
          <Field label="Full Address (optional)">
            <input style={inputStyle} value={clientAddress} onChange={e => setClientAddress(e.target.value)} placeholder="Jubilee Hills, Hyderabad 500033" />
          </Field>
        </Section>

        {/* ── Section 3: Payment ── */}
        <Section title="Payment" subtitle="Record payment details for this client.">
          <Field label="Plan Tier">
            <select style={inputStyle} value={planTier} onChange={e => { const v = e.target.value as any; setPlanTier(v); setAmountPaid(PLAN_PRICES[v]); }}>
              <option value="Basic">Basic — ₹699</option>
              <option value="Premium">Premium — ₹1,499</option>
              <option value="Custom">Custom — ₹3,499</option>
              <option value="Fully Custom">Fully Custom — ₹8,000+</option>
            </select>
          </Field>
          <Field label="Amount Paid (₹)" hint="Auto-filled from plan. Edit if a different amount was received.">
            <input style={inputStyle} type="number" min="0" value={amountPaid} onChange={e => setAmountPaid(e.target.value)} placeholder={PLAN_PRICES[planTier]} />
          </Field>
          <Field label="Payment Date">
            <input style={inputStyle} type="date" value={paidAt} onChange={e => setPaidAt(e.target.value)} />
          </Field>
        </Section>

        {error && (
          <div style={{ padding: "14px 20px", marginBottom: 20, background: "rgba(248,65,49,0.08)", border: "1px solid var(--color-vermillion)", borderRadius: "var(--radius-input)", color: "var(--color-vermillion)", fontFamily: "var(--font-body)", fontSize: 14 }}>
            {error}
          </div>
        )}

        <div style={{ display: "flex", gap: 14 }}>
          <button type="submit" disabled={saving} style={{ flex: 1, padding: "15px 0", background: "var(--color-obsidian)", color: "var(--color-concrete)", fontFamily: "var(--font-body)", fontWeight: 700, fontSize: 15, border: "none", borderRadius: "var(--radius-pill)", cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1 }}>
            {saving ? "Creating…" : "Create Client & Generate Credentials →"}
          </button>
          <Link href="/admin" style={{ padding: "15px 28px", fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-graphite)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", textDecoration: "none", display: "flex", alignItems: "center" }}>Cancel</Link>
        </div>
      </form>
    </div>
  );
}
