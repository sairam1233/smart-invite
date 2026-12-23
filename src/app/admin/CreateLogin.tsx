"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BASE_URL } from "@/lib/site";
import type { WaitingInvite } from "@/lib/getInviteData";

const button: React.CSSProperties = { padding: "14px 26px", minHeight: 48, border: "none", borderRadius: 40, background: "var(--color-volt)", color: "#fff", fontFamily: "var(--font-body)", fontSize: 15, fontWeight: 700, cursor: "pointer" };
const plain: React.CSSProperties = { ...button, background: "transparent", border: "1px solid #ddd", color: "#444", fontWeight: 500 };

/** One button for an invitation that has no client login yet: asks for a password, makes the login, switches the invitation on. */
export function CreateLogin({ invite }: { invite: WaitingInvite }) {
  const router = useRouter();
  const [step, setStep] = useState<"closed" | "ask" | "saving" | "done">("closed");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const email = `${invite.slug.replaceAll("-", ".")}@smartinvite.photomitra.com`;
  const message = `🌸 ${invite.title}\nInvitation: ${BASE_URL}/${invite.slug}\n\nSee your RSVP replies here: ${BASE_URL}/login\nLogin ID: ${email}\nPassword: ${password}`;

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim().length < 6) return setError("Please use 6 characters or more.");
    if (password !== password.trim()) return setError("Please remove the space at the start or end.");
    setStep("saving");
    setError("");
    try {
      const res = await fetch("/api/admin/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: invite.slug, template: invite.template, lang: invite.lang, clientName: invite.name, clientEmail: email, clientPassword: password, planTier: "Premium", activate: true }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || "Something went wrong.");
      setStep("done");
    } catch (err) {
      setError(`Not created. ${err instanceof Error ? err.message : ""}`);
      setStep("ask");
    }
  };

  return (
    <section style={{ background: "#fff", border: "2px solid var(--color-volt)", borderRadius: 20, padding: 24, marginBottom: 32, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
      <div>
        <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", color: "#111" }}>{invite.name}</h2>
        <p style={{ margin: "6px 0 0", fontFamily: "var(--font-body)", fontSize: 14, color: "#555", overflowWrap: "anywhere" }}>
          {step === "done" ? "Login created. RSVP replies are switched on." : "This invitation has no client login yet, so guests cannot send an RSVP."}
        </p>
      </div>

      {step === "closed" && <button style={button} onClick={() => setStep("ask")}>Create login</button>}

      {(step === "ask" || step === "saving") && (
        <form onSubmit={create} style={{ width: "100%", maxWidth: 440, display: "flex", flexDirection: "column", gap: 14 }}>
          <p style={{ margin: 0, fontFamily: "var(--font-body)", fontSize: 14, color: "#444", overflowWrap: "anywhere" }}>Login ID <b style={{ display: "block", fontSize: 13 }}>{email}</b></p>
          <label style={{ fontFamily: "var(--font-body)", fontSize: 14, fontWeight: 600, color: "#111" }}>
            Type a password for the client
            <input autoFocus value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} disabled={step === "saving"} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false}
              style={{ display: "block", width: "100%", boxSizing: "border-box", marginTop: 6, padding: 14, fontSize: 16, fontFamily: "var(--font-mono)", border: "1px solid #999", borderRadius: 10, color: "#111", background: "#fff" }} />
          </label>
          {error && <p role="alert" style={{ margin: 0, fontFamily: "var(--font-body)", fontSize: 14, color: "#c01c1c" }}>{error}</p>}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="submit" style={button} disabled={step === "saving"}>{step === "saving" ? "Creating…" : "Create login"}</button>
            <button type="button" style={plain} disabled={step === "saving"} onClick={() => { setStep("closed"); setError(""); }}>Cancel</button>
          </div>
        </form>
      )}

      {step === "done" && (
        <>
          <pre style={{ margin: 0, width: "100%", boxSizing: "border-box", padding: 16, background: "#f4f5f7", borderRadius: 12, fontFamily: "var(--font-body)", fontSize: 14, lineHeight: 1.6, color: "#222", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{message}</pre>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button style={button} onClick={() => navigator.clipboard.writeText(message).then(() => setCopied(true), () => setError("Could not copy. Please select the text above."))}>{copied ? "Copied" : "Copy message for the client"}</button>
            <button style={plain} onClick={() => router.refresh()}>Close</button>
          </div>
          <p style={{ margin: 0, fontFamily: "var(--font-body)", fontSize: 13, color: "#666" }}>Copy it now: the password is not shown again after you close this.</p>
          {error && <p role="alert" style={{ margin: 0, fontSize: 14, color: "#c01c1c" }}>{error}</p>}
        </>
      )}
    </section>
  );
}
