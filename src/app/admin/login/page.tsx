"use client";

import { useState, Suspense, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { signInWithEmailAndPassword } from "firebase/auth";
import { clientAuth } from "@/lib/firebase/client";
import { useRouter, useSearchParams } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from(".admin-stagger", {
      y: 20,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: "power3.out",
      delay: 0.1
    });
  }, { scope: containerRef });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const userCredential = await signInWithEmailAndPassword(clientAuth, email, password);
      const idToken = await userCredential.user.getIdToken();

      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.role === "admin") {
          router.push(from || "/admin");
        } else {
          setError("Access denied. Administrator privileges required.");
          setLoading(false);
        }
      } else {
        setError("Failed to create session. Please try again.");
        setLoading(false);
      }
    } catch (err: any) {
      setLoading(false);
      if (err.code === "auth/invalid-credential" || err.code === "auth/user-not-found" || err.code === "auth/wrong-password") {
        setError("Invalid email or password.");
      } else {
        setError(err.message || "An error occurred during sign in.");
      }
    }
  };

  return (
    <div ref={containerRef} style={{ width: "100%", maxWidth: "400px" }}>
      
      <div className="admin-stagger" style={{ marginBottom: "var(--spacing-40)", textAlign: "center" }}>
        <h1 className="t-heading-sm" style={{ marginBottom: "var(--spacing-12)", color: "var(--color-concrete)" }}>
          Admin Portal
        </h1>
        <p className="t-body-sm" style={{ color: "var(--color-smoke)" }}>
          Sign in to access the Smart Invites control panel.
        </p>
      </div>

      {error && (
        <div className="admin-stagger" style={{ 
          padding: "var(--spacing-16)", 
          marginBottom: "var(--spacing-24)", 
          background: "rgba(248, 65, 49, 0.05)", 
          border: "1px solid var(--color-vermillion)", 
          borderRadius: "var(--radius-sm)", 
          color: "var(--color-vermillion)", 
          fontSize: "14px", 
          fontFamily: "var(--font-body)", 
          textAlign: "center" 
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-24)" }}>
        
        <div className="admin-stagger" style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-8)" }}>
          <label style={{ fontSize: "11px", fontFamily: "var(--font-mono)", textTransform: "uppercase", color: "var(--color-smoke)", letterSpacing: "0.05em" }}>
            Admin Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@smartinvites.com"
            required
            style={{
              padding: "16px 16px",
              background: "var(--color-charcoal)",
              border: "1px solid var(--color-graphite)",
              borderRadius: "var(--radius-sm)",
              color: "var(--color-concrete)",
              fontFamily: "var(--font-body)",
              fontSize: "16px",
              outline: "none",
              transition: "border-color 0.2s, background 0.2s"
            }}
            onFocus={(e) => { e.target.style.borderColor = "var(--color-volt)"; e.target.style.background = "var(--color-ink)"; }}
            onBlur={(e) => { e.target.style.borderColor = "var(--color-graphite)"; e.target.style.background = "var(--color-charcoal)"; }}
          />
        </div>

        <div className="admin-stagger" style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-8)" }}>
          <label style={{ fontSize: "11px", fontFamily: "var(--font-mono)", textTransform: "uppercase", color: "var(--color-smoke)", letterSpacing: "0.05em" }}>
            Password
          </label>
          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: "100%",
                padding: "16px 16px",
                paddingRight: "60px",
                background: "var(--color-charcoal)",
                border: "1px solid var(--color-graphite)",
                borderRadius: "var(--radius-sm)",
                color: "var(--color-concrete)",
                fontFamily: "var(--font-body)",
                fontSize: "16px",
                outline: "none",
                transition: "border-color 0.2s, background 0.2s"
              }}
              onFocus={(e) => { e.target.style.borderColor = "var(--color-volt)"; e.target.style.background = "var(--color-ink)"; }}
              onBlur={(e) => { e.target.style.borderColor = "var(--color-graphite)"; e.target.style.background = "var(--color-charcoal)"; }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: "16px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                color: "var(--color-smoke)",
                fontSize: "11px",
                fontFamily: "var(--font-mono)",
                textTransform: "uppercase",
                cursor: "pointer",
                padding: "4px"
              }}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <button className="admin-stagger btn-volt" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center", marginTop: "var(--spacing-12)", padding: "16px", fontSize: "16px" }}>
          {loading ? "Authenticating..." : "Sign In to Admin"}
        </button>
      </form>

      <div className="admin-stagger" style={{ marginTop: "var(--spacing-40)", textAlign: "center", fontSize: "14px", color: "var(--color-steel)", fontFamily: "var(--font-body)" }}>
        Not an admin? <Link href="/login" style={{ color: "var(--color-concrete)", fontWeight: 500, borderBottom: "1px solid var(--color-graphite)", paddingBottom: "2px" }}>Client Login</Link>
      </div>

    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--color-obsidian)", display: "flex", flexDirection: "column" }}>
      
      {/* Top Nav */}
      <nav style={{ padding: "var(--spacing-30) var(--spacing-40)", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "12px" }}>
          <Image src="/favicon-removebg-preview.png" alt="Smart Invites Logo" width={32} height={32} style={{ objectFit: "contain" }} />
          <div style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 700, letterSpacing: "-0.04em", color: "var(--color-concrete)" }}>
            Smart Invites
          </div>
        </Link>
      </nav>

      <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "var(--spacing-24)" }}>
        <Suspense fallback={<div style={{ textAlign: "center", fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--color-smoke)", textTransform: "uppercase" }}>Loading secure portal...</div>}>
          <AdminLoginForm />
        </Suspense>
      </main>

    </div>
  );
}
