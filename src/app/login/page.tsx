"use client";

import { useState, Suspense, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { clientAuth } from "@/lib/firebase/client";
import { useRouter, useSearchParams } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from(".login-stagger", {
      y: 24,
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
    setMessage("");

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
          // Send admin to admin login, they should not use client login
          router.push("/admin");
        } else {
          router.push(from || "/dashboard");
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

  const handleResetPassword = async () => {
    if (!email) {
      setError("Please enter your email address first.");
      return;
    }
    setError("");
    try {
      await sendPasswordResetEmail(clientAuth, email);
      setMessage("Password reset email sent! Check your inbox.");
    } catch (err: any) {
      setError(err.message || "Failed to send reset email.");
    }
  };

  return (
    <div ref={containerRef} style={{ width: "100%", maxWidth: "420px" }}>
      
      <div className="login-stagger" style={{ marginBottom: "var(--spacing-40)", textAlign: "center" }}>
        <h1 className="t-heading-sm" style={{ marginBottom: "var(--spacing-8)", color: "var(--color-ink)", fontSize: "36px" }}>
          Welcome back
        </h1>
        <p className="t-body-sm" style={{ color: "var(--color-graphite)" }}>
          Sign in to your client dashboard to manage your invitations.
        </p>
      </div>

      {error && (
        <div className="login-stagger" style={{ padding: "var(--spacing-16)", marginBottom: "var(--spacing-24)", background: "rgba(248, 65, 49, 0.08)", border: "1px solid rgba(248, 65, 49, 0.3)", borderRadius: "var(--radius-card)", color: "var(--color-vermillion)", fontSize: "14px", fontFamily: "var(--font-body)", textAlign: "center" }}>
          {error}
        </div>
      )}
      
      {message && (
        <div className="login-stagger" style={{ padding: "var(--spacing-16)", marginBottom: "var(--spacing-24)", background: "rgba(161, 255, 98, 0.1)", border: "1px solid var(--color-volt)", borderRadius: "var(--radius-card)", color: "#2a5e1d", fontSize: "14px", fontFamily: "var(--font-body)", textAlign: "center" }}>
          {message}
        </div>
      )}

      <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-20)" }}>
        <div className="login-stagger" style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-6)" }}>
          <label style={{ fontSize: "12px", fontFamily: "var(--font-mono)", textTransform: "uppercase", color: "var(--color-steel)", letterSpacing: "0.05em" }}>
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="hello@example.com"
            required
            style={{
              padding: "16px",
              background: "var(--surface-canvas)",
              border: "1px solid var(--color-charcoal)",
              borderRadius: "var(--radius-input)",
              color: "var(--color-ink)",
              fontFamily: "var(--font-body)",
              fontSize: "16px",
              outline: "none",
              transition: "box-shadow 0.2s, border-color 0.2s"
            }}
            onFocus={(e) => { e.target.style.borderColor = "var(--color-volt)"; e.target.style.boxShadow = "0 0 0 3px rgba(161, 255, 98, 0.2)"; }}
            onBlur={(e) => { e.target.style.borderColor = "var(--color-charcoal)"; e.target.style.boxShadow = "none"; }}
          />
        </div>

        <div className="login-stagger" style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-6)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label style={{ fontSize: "12px", fontFamily: "var(--font-mono)", textTransform: "uppercase", color: "var(--color-steel)", letterSpacing: "0.05em" }}>
              Password
            </label>
            <button type="button" onClick={handleResetPassword} style={{ background: "none", border: "none", color: "var(--color-graphite)", fontSize: "12px", textDecoration: "underline", cursor: "pointer", padding: 0 }}>
              Forgot password?
            </button>
          </div>
          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: "100%",
                padding: "16px",
                paddingRight: "50px",
                background: "var(--surface-canvas)",
                border: "1px solid var(--color-charcoal)",
                borderRadius: "var(--radius-input)",
                color: "var(--color-ink)",
                fontFamily: "var(--font-body)",
                fontSize: "16px",
                outline: "none",
                transition: "box-shadow 0.2s, border-color 0.2s"
              }}
              onFocus={(e) => { e.target.style.borderColor = "var(--color-volt)"; e.target.style.boxShadow = "0 0 0 3px rgba(161, 255, 98, 0.2)"; }}
              onBlur={(e) => { e.target.style.borderColor = "var(--color-charcoal)"; e.target.style.boxShadow = "none"; }}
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
                color: "var(--color-steel)",
                fontSize: "12px",
                fontFamily: "var(--font-mono)",
                textTransform: "uppercase",
                cursor: "pointer",
                padding: 0
              }}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <button className="login-stagger btn-ink" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center", marginTop: "var(--spacing-8)", padding: "16px", fontSize: "16px", borderRadius: "var(--radius-input)" }}>
          {loading ? "Authenticating..." : "Sign In"}
        </button>
      </form>

      <div className="login-stagger" style={{ marginTop: "var(--spacing-30)", textAlign: "center", fontSize: "14px", color: "var(--color-graphite)", fontFamily: "var(--font-body)" }}>
        Are you an administrator? <Link href="/admin/login" style={{ color: "var(--color-ink)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: "4px" }}>Admin Portal</Link>
      </div>

    </div>
  );
}

export default function LoginPage() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--color-ash-gray)", display: "flex", flexDirection: "column" }}>
      
      {/* Top Nav (Minimal) */}
      <nav style={{ padding: "var(--spacing-30) var(--spacing-40)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "12px" }}>
          <Image src="/favicon-removebg-preview.png" alt="Smart Invites Logo" width={32} height={32} style={{ objectFit: "contain" }} />
          <div style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-ink)" }}>
            Smart Invites
          </div>
        </Link>
      </nav>

      <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "var(--spacing-24)" }}>
        <Suspense fallback={<div style={{ textAlign: "center", fontFamily: "var(--font-body)" }}>Loading...</div>}>
          <LoginForm />
        </Suspense>
      </main>

    </div>
  );
}
