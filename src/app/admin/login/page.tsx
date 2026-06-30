"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      router.push("/admin");
    } else {
      setError("Incorrect password.");
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100dvh", background: "#0a2c24", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: '"Outfit",system-ui,sans-serif', padding: "2rem" }}>
      <div style={{ background: "#fff", borderRadius: 20, padding: "48px 40px", maxWidth: 380, width: "100%", boxShadow: "0 32px 80px -24px rgba(0,0,0,.5)" }}>
        <h1 style={{ fontFamily: '"Fraunces",Georgia,serif', fontSize: "1.9rem", marginBottom: ".3rem" }}>Admin Login</h1>
        <p style={{ color: "#6c6657", fontSize: ".9rem", marginBottom: "2rem" }}>Smart Invitations · Dashboard</p>
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: "13px 16px", borderRadius: 10, border: "1.5px solid #e6ddc9", fontSize: "1rem", fontFamily: "inherit", outline: "none" }}
          />
          {error && <p style={{ color: "#c0392b", fontSize: ".85rem" }}>{error}</p>}
          <button type="submit" disabled={loading}
            style={{ padding: "13px", background: "linear-gradient(135deg,#cfa75a,#b6883c)", color: "#2a2010", border: "none", borderRadius: 10, fontWeight: 700, fontSize: ".9rem", cursor: "pointer", fontFamily: "inherit" }}>
            {loading ? "Logging in…" : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
