"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ClientRecord } from "@/lib/types";
import { TEMPLATE_CATALOGUE } from "@/lib/templates";
import Link from "next/link";

function generatePassword(len = 12): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#";
  return Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 11, fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--color-steel)" }}>{label}</label>
      {children}
      {hint && <p style={{ fontSize: 11, color: "var(--color-smoke)", margin: 0, lineHeight: 1.4 }}>{hint}</p>}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "var(--color-ash-gray)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-card)", padding: "24px 28px", marginBottom: 18 }}>
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)", margin: "0 0 18px" }}>{title}</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 14 }}>{children}</div>
    </div>
  );
}

export default function EditClientForm({ record }: { record: ClientRecord }) {
  const router = useRouter();
  const [saving, setSaving]         = useState(false);
  const [msg, setMsg]               = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [newPassword, setNewPassword]     = useState("");
  const [pwVisible, setPwVisible]         = useState(false);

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
    width: "100%", padding: "11px 14px", fontFamily: "var(--font-body)", fontSize: 14,
    background: "var(--color-concrete)", border: "1px solid var(--color-bone)",
    borderRadius: "var(--radius-input)", color: "var(--color-ink)", outline: "none",
    boxSizing: "border-box",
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
      setNewPassword("");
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
    if (!confirm(confirmMsg)) return;
    setStatusLoading(true); setMsg(null);
    const res = await fetch("/api/admin/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: record.slug, status }),
    });
    setStatusLoading(false);
    if (res.ok) router.refresh();
    else setMsg({ type: "err", text: "Failed to update status" });
  };

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://smartinvite-app.vercel.app";
  const inviteUrl = `${BASE_URL}/invite/${record.template}/${record.slug}`;

  const statusColor = record.status === "active" ? "#10b981" : record.status === "expired" ? "#ef4444" : "#f59e0b";

  return (
    <div style={{ width: "100vw", minHeight: "100vh", background: "var(--color-concrete)", overflowX: "clip" }}>

      {/* Nav */}
      <nav style={{ padding: "14px 40px", display: "flex", alignItems: "center", gap: 16, borderBottom: "1px solid var(--color-bone)", background: "var(--color-concrete)" }}>
        <Link href="/admin" style={{ padding: "6px 14px", fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-graphite)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", textDecoration: "none" }}>← Dashboard</Link>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)", margin: 0 }}>
          Edit: {record.clientName || record.slug}
        </h1>
        <span style={{ marginLeft: "auto", padding: "4px 12px", background: statusColor + "20", color: statusColor, border: `1px solid ${statusColor}`, borderRadius: "var(--radius-pill)", fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>
          {record.status}
        </span>
      </nav>

      {/* Status control bar */}
      <div style={{ background: "var(--color-ash-gray)", borderBottom: "1px solid var(--color-bone)", padding: "12px 40px", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-steel)" }}>
          Slug: <strong style={{ color: "var(--color-ink)" }}>/{record.slug}</strong>
        </span>
        <a href={inviteUrl} target="_blank" rel="noopener" style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-steel)", textDecoration: "none" }}>
          Preview ↗
        </a>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          {record.status !== "active" && (
            <button onClick={() => changeStatus("active")} disabled={statusLoading} style={{ padding: "8px 18px", background: "#10b981", color: "white", border: "none", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              ✓ Activate (Go Live)
            </button>
          )}
          {record.status === "active" && (
            <button onClick={() => changeStatus("draft")} disabled={statusLoading} style={{ padding: "8px 18px", background: "#f59e0b", color: "white", border: "none", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              Deactivate
            </button>
          )}
          {record.status !== "expired" && (
            <button onClick={() => changeStatus("expired")} disabled={statusLoading} style={{ padding: "8px 18px", background: "#ef4444", color: "white", border: "none", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              Mark Expired
            </button>
          )}
          {record.status === "expired" && (
            <button onClick={() => changeStatus("active")} disabled={statusLoading} style={{ padding: "8px 18px", background: "#10b981", color: "white", border: "none", borderRadius: "var(--radius-pill)", fontFamily: "var(--font-body)", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              Re-activate
            </button>
          )}
        </div>
      </div>

      <form onSubmit={save} style={{ maxWidth: 860, margin: "0 auto", padding: "36px 24px" }}>

        {msg && (
          <div style={{ padding: "12px 18px", marginBottom: 20, background: msg.type === "ok" ? "rgba(16,185,129,0.08)" : "rgba(248,65,49,0.08)", border: `1px solid ${msg.type === "ok" ? "#10b981" : "var(--color-vermillion)"}`, borderRadius: "var(--radius-input)", color: msg.type === "ok" ? "#10b981" : "var(--color-vermillion)", fontFamily: "var(--font-body)", fontSize: 14 }}>
            {msg.text}
          </div>
        )}

        {/* Analytics summary */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 20 }}>
          {[
            { label: "Total Views", value: record.viewCount ?? 0 },
            { label: "Total RSVPs", value: record.rsvpCount ?? 0 },
            { label: "Top City", value: record.views?.byCity ? Object.entries(record.views.byCity).sort((a,b) => b[1]-a[1])[0]?.[0] ?? "—" : "—" },
          ].map(s => (
            <div key={s.label} style={{ background: "var(--color-ash-gray)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-card)", padding: "16px 20px" }}>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-steel)", marginBottom: 6 }}>{s.label}</p>
              <p style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", color: "var(--color-ink)", margin: 0, lineHeight: 1 }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Invitation setup */}
        <Section title="Invitation Setup">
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
          <Field label="Invite JSON path (read-only)">
            <input readOnly style={{ ...inputStyle, background: "var(--color-bone)", color: "var(--color-steel)", fontFamily: "var(--font-mono)", fontSize: 12 }} value={`src/data/clients/${record.slug}/invite.json`} />
          </Field>
        </Section>

        {/* Client details */}
        <Section title="Client Details">
          <Field label="Full Name">
            <input style={inputStyle} value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Ram Kumar" />
          </Field>
          <Field label="Mobile">
            <input style={inputStyle} type="tel" value={clientMobile} onChange={e => setClientMobile(e.target.value)} placeholder="+91 9876543210" />
          </Field>
          <Field label="Email (read-only)" hint="To change email, use Firebase Console.">
            <input readOnly style={{ ...inputStyle, background: "var(--color-bone)", color: "var(--color-steel)" }} value={record.clientEmail} />
          </Field>
          <Field label="City">
            <input style={inputStyle} value={clientCity} onChange={e => setClientCity(e.target.value)} placeholder="Hyderabad" />
          </Field>
          <Field label="Address">
            <input style={inputStyle} value={clientAddress} onChange={e => setClientAddress(e.target.value)} placeholder="Jubilee Hills, Hyderabad 500033" />
          </Field>
        </Section>

        {/* Payment */}
        <Section title="Payment Details">
          <Field label="Plan Tier">
            <select style={inputStyle} value={planTier} onChange={e => setPlanTier(e.target.value as any)}>
              <option value="Basic">Basic — ₹699</option>
              <option value="Premium">Premium — ₹1,499</option>
              <option value="Custom">Custom — ₹3,499</option>
              <option value="Fully Custom">Fully Custom — ₹8,000+</option>
            </select>
          </Field>
          <Field label="Amount Paid (₹)">
            <input style={inputStyle} type="number" min="0" value={amountPaid} onChange={e => setAmountPaid(e.target.value)} />
          </Field>
          <Field label="Payment Date">
            <input style={inputStyle} type="date" value={paidAt} onChange={e => setPaidAt(e.target.value)} />
          </Field>
        </Section>

        {/* Reset password */}
        <Section title="Reset Client Password">
          <Field label="New Password" hint="Leave blank to keep current password. Copy before saving!">
            <div style={{ display: "flex", gap: 8 }}>
              <input
                style={{ ...inputStyle, flex: 1, fontFamily: "var(--font-mono)" }}
                type={pwVisible ? "text" : "password"}
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Leave blank to keep current"
              />
              <button type="button" onClick={() => setNewPassword(generatePassword())} style={{ padding: "11px 12px", background: "var(--color-bone)", border: "none", borderRadius: "var(--radius-input)", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-ink)", flexShrink: 0 }}>↻ Gen</button>
              <button type="button" onClick={() => setPwVisible(v => !v)} style={{ padding: "11px 12px", background: "var(--color-bone)", border: "none", borderRadius: "var(--radius-input)", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-ink)", flexShrink: 0 }}>{pwVisible ? "Hide" : "Show"}</button>
              {newPassword && <button type="button" onClick={() => navigator.clipboard.writeText(newPassword)} style={{ padding: "11px 12px", background: "var(--color-bone)", border: "none", borderRadius: "var(--radius-input)", cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--color-ink)", flexShrink: 0 }}>Copy</button>}
            </div>
          </Field>
        </Section>

        <div style={{ display: "flex", gap: 12 }}>
          <button type="submit" disabled={saving} style={{ flex: 1, padding: "14px 0", background: "var(--color-obsidian)", color: "var(--color-concrete)", fontFamily: "var(--font-body)", fontWeight: 700, fontSize: 15, border: "none", borderRadius: "var(--radius-pill)", cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1 }}>
            {saving ? "Saving…" : "💾 Save Changes"}
          </button>
          <Link href="/admin" style={{ padding: "14px 28px", fontFamily: "var(--font-body)", fontSize: 14, color: "var(--color-graphite)", border: "1px solid var(--color-bone)", borderRadius: "var(--radius-pill)", textDecoration: "none", display: "flex", alignItems: "center" }}>Cancel</Link>
        </div>
      </form>
    </div>
  );
}
