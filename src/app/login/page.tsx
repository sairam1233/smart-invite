"use client";

import { useState, Suspense, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { signInWithEmailAndPassword, setPersistence, browserLocalPersistence } from "firebase/auth";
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
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  // Only same-site paths: "//evil.com" or "/\evil.com" would leave the site after login
  const fromParam = searchParams.get("from");
  const from = fromParam && /^\/(?![/\\])/.test(fromParam) ? fromParam : null;
  const formRef = useRef<HTMLFormElement>(null);

  useGSAP(() => {
    gsap.from(".login-stagger", {
      y: 20,
      opacity: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: "power3.out",
      delay: 0.6 // Slight delay to let the left side animate first
    });
  }, { scope: formRef });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await setPersistence(clientAuth, browserLocalPersistence);
      const userCredential = await signInWithEmailAndPassword(clientAuth, email, password);
      const idToken = await userCredential.user.getIdToken();

      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      if (res.ok) {
        const data = await res.json();
        router.push(from || (data.role === "admin" ? "/admin" : "/dashboard"));
      } else {
        setError("Failed to create session. Please try again.");
        setLoading(false);
      }
    } catch (err: unknown) {
      setLoading(false);
      const firebaseErr = err as { code?: string; message?: string };
      if (firebaseErr.code === "auth/invalid-credential" || firebaseErr.code === "auth/user-not-found" || firebaseErr.code === "auth/wrong-password") {
        setError("Invalid email or password.");
      } else {
        setError(firebaseErr.message || "An error occurred during sign in.");
      }
    }
  };

  const inputContainerStyle = {
    position: "relative" as const,
    display: "flex",
    alignItems: "center",
    background: "var(--color-concrete)",
    border: "1px solid var(--color-bone)",
    borderRadius: "12px",
    transition: "all 0.2s ease"
  };

  const inputElementStyle = {
    width: "100%",
    padding: "16px 16px 16px 48px",
    background: "transparent",
    border: "none",
    color: "var(--color-ink)",
    fontFamily: "var(--font-body)",
    fontSize: "15px",
    outline: "none",
  };

  const iconStyle = {
    position: "absolute" as const,
    left: "16px",
    color: "var(--color-steel)",
    pointerEvents: "none" as const
  };

  return (
    <form ref={formRef} onSubmit={handleLogin} style={{ width: "100%", maxWidth: "400px", display: "flex", flexDirection: "column", gap: "24px" }}>
      
      <div className="login-stagger" style={{ textAlign: "center", marginBottom: "8px" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "32px", fontWeight: 700, letterSpacing: "-0.04em", color: "var(--color-ink)", margin: "0 0 8px 0" }}>
          Welcome back
        </h1>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "15px", color: "var(--color-graphite)", margin: 0 }}>
          Sign in to manage your digital invitations.
        </p>
      </div>

      {error && (
        <div className="login-stagger" style={{ padding: "14px 16px", background: "rgba(248, 65, 49, 0.08)", border: "1px solid var(--color-vermillion)", borderRadius: "12px", color: "var(--color-vermillion)", fontSize: "14px", fontFamily: "var(--font-body)", display: "flex", alignItems: "center", gap: "8px" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          {error}
        </div>
      )}

      <div className="login-stagger" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <label style={{ fontSize: "12px", fontFamily: "var(--font-mono)", textTransform: "uppercase", color: "var(--color-steel)", letterSpacing: "0.05em", fontWeight: 600 }}>
            Email Address
          </label>
          <div style={inputContainerStyle} onFocus={(e) => { e.currentTarget.style.borderColor = "var(--color-volt)"; e.currentTarget.style.boxShadow = "0 0 0 4px rgba(255,81,56,0.15)"; }} onBlur={(e) => { e.currentTarget.style.borderColor = "var(--color-bone)"; e.currentTarget.style.boxShadow = "none"; }}>
            <svg style={iconStyle} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
              style={inputElementStyle}
            />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <label style={{ fontSize: "12px", fontFamily: "var(--font-mono)", textTransform: "uppercase", color: "var(--color-steel)", letterSpacing: "0.05em", fontWeight: 600 }}>
            Password
          </label>
          <div style={inputContainerStyle} onFocus={(e) => { e.currentTarget.style.borderColor = "var(--color-volt)"; e.currentTarget.style.boxShadow = "0 0 0 4px rgba(255,81,56,0.15)"; }} onBlur={(e) => { e.currentTarget.style.borderColor = "var(--color-bone)"; e.currentTarget.style.boxShadow = "none"; }}>
            <svg style={iconStyle} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
              style={{ ...inputElementStyle, paddingRight: "60px" }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{ position: "absolute", right: "12px", background: "none", border: "none", color: "var(--color-steel)", fontSize: "12px", fontFamily: "var(--font-mono)", textTransform: "uppercase", fontWeight: 600, cursor: "pointer", padding: "4px 8px", borderRadius: "6px" }}
              onMouseOver={(e) => e.currentTarget.style.background = "var(--color-ash-gray)"}
              onMouseOut={(e) => e.currentTarget.style.background = "none"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
      </div>

      <button className="login-stagger" type="submit" disabled={loading} style={{ 
        width: "100%", 
        padding: "16px", 
        background: "var(--color-obsidian)", 
        color: "var(--color-concrete)",
        fontFamily: "var(--font-body)",
        fontSize: "16px",
        fontWeight: 600,
        border: "none",
        borderRadius: "12px",
        cursor: loading ? "not-allowed" : "pointer",
        opacity: loading ? 0.7 : 1,
        transition: "transform 0.1s, opacity 0.2s, background 0.2s",
        marginTop: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px"
      }}
      onMouseOver={(e) => !loading && (e.currentTarget.style.background = "var(--color-charcoal)")}
      onMouseOut={(e) => !loading && (e.currentTarget.style.background = "var(--color-obsidian)")}
      onMouseDown={(e) => !loading && (e.currentTarget.style.transform = "scale(0.98)")}
      onMouseUp={(e) => !loading && (e.currentTarget.style.transform = "scale(1)")}
      onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.background = "var(--color-obsidian)"; }}
      >
        {loading ? (
          <>
            <svg style={{ animation: "spin 1s linear infinite" }} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="2" x2="12" y2="6"></line><line x1="12" y1="18" x2="12" y2="22"></line><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line><line x1="2" y1="12" x2="6" y2="12"></line><line x1="18" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line></svg>
            Signing In...
          </>
        ) : "Sign In →"}
      </button>
      
      <div className="login-stagger" style={{ textAlign: "center", marginTop: "16px" }}>
        <Link href="/" style={{ fontFamily: "var(--font-body)", fontSize: "14px", color: "var(--color-steel)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px", transition: "color 0.2s" }}
          onMouseOver={(e) => e.currentTarget.style.color = "var(--color-ink)"}
          onMouseOut={(e) => e.currentTarget.style.color = "var(--color-steel)"}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"></path><polyline points="12 19 5 12 12 5"></polyline></svg>
          Back to Home
        </Link>
      </div>

    </form>
  );
}

// Helper component to wrap letters for GSAP animation
function AnimatedText({ text, highlightText }: { text: string, highlightText?: string }) {
  // Break text into words
  const words = text.split(" ");
  return (
    <>
      {words.map((word, wordIndex) => {
        const isHighlight = highlightText && highlightText.includes(word);
        return (
          <span key={wordIndex} style={{ display: "inline-block", marginRight: "0.25em", overflow: "hidden" }}>
            <span 
              className="anim-word" 
              style={{ 
                display: "inline-block", 
                transform: "translateY(110%)",
                color: isHighlight ? "var(--color-volt)" : "inherit"
              }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </>
  );
}

export default function LoginPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // Reveal logo and subtle text
    gsap.from(".fade-up", {
      y: 20,
      opacity: 0,
      duration: 1,
      stagger: 0.15,
      ease: "power3.out",
    });

    // Reveal main headline words sequentially
    gsap.to(".anim-word", {
      y: "0%",
      duration: 0.8,
      stagger: 0.05,
      ease: "power3.out",
      delay: 0.2
    });

    // Animate the background glowing orb
    gsap.to(".orb-float", {
      x: "random(-100, 100)",
      y: "random(-100, 100)",
      duration: 10,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
    
    // Scale orb in
    gsap.from(".orb-float", {
      scale: 0.5,
      opacity: 0,
      duration: 2,
      ease: "power2.out"
    });

  }, { scope: containerRef });

  return (
    <div ref={containerRef} style={{ display: "flex", minHeight: "100vh", width: "100vw", background: "var(--color-concrete)", overflow: "hidden" }}>
      
      {/* ── Left Side (Branding & Graphic) - Hidden on Mobile ── */}
      <div style={{ 
        flex: "1.2",
        position: "relative",
        background: "var(--color-obsidian)", // Back to deep black for high contrast
        display: "none",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "60px",
        overflow: "hidden"
      }} className="desktop-split">
        
        {/* Animated GSAP Orange Theme Orb */}
        <div 
          className="orb-float" 
          style={{ 
            position: "absolute", 
            top: "10%", 
            left: "20%", 
            width: "500px", 
            height: "500px", 
            background: "radial-gradient(circle, rgba(255,81,56,0.15) 0%, transparent 70%)", // var(--color-volt) tint
            borderRadius: "50%", 
            filter: "blur(60px)",
            pointerEvents: "none"
          }} 
        />
        
        {/* Secondary softer orb */}
        <div 
          className="orb-float" 
          style={{ 
            position: "absolute", 
            bottom: "-10%", 
            right: "-20%", 
            width: "700px", 
            height: "700px", 
            background: "radial-gradient(circle, rgba(255,81,56,0.08) 0%, transparent 70%)",
            borderRadius: "50%", 
            filter: "blur(80px)",
            pointerEvents: "none",
            animationDelay: "-5s"
          }} 
        />

        {/* Logo Area */}
        <Link href="/" className="fade-up" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "12px", zIndex: 10, width: "fit-content" }}>
          <div style={{ background: "var(--color-concrete)", padding: "6px", borderRadius: "10px", display: "flex" }}>
            <Image src="/favicon-removebg-preview.png" alt="Logo" width={32} height={32} style={{ objectFit: "contain" }} />
          </div>
          <span style={{ fontFamily: "var(--font-display)", fontSize: "24px", fontWeight: 700, letterSpacing: "-0.04em", color: "var(--color-concrete)" }}>
            Smart Invites
          </span>
        </Link>

        {/* Hero Text */}
        <div style={{ zIndex: 10, maxWidth: "520px" }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px, 4vw, 56px)", fontWeight: 600, letterSpacing: "-0.03em", color: "var(--color-concrete)", lineHeight: 1.1, marginBottom: "24px" }}>
            <AnimatedText text="The premium way to manage your digital invitations." highlightText="premium way" />
          </h2>
          <p className="fade-up" style={{ fontFamily: "var(--font-body)", fontSize: "18px", color: "var(--color-smoke)", lineHeight: 1.5, maxWidth: "440px" }}>
            Access your RSVPs, manage guest lists, and track real-time analytics for your upcoming events beautifully.
          </p>
        </div>

        {/* Footer Area */}
        <div className="fade-up" style={{ zIndex: 10, fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--color-smoke)", opacity: 0.7 }}>
          © {new Date().getFullYear()} Smart Invites. All rights reserved.
        </div>
      </div>

      {/* ── Right Side (Form) ── */}
      <div style={{ 
        flex: "1", 
        display: "flex", 
        flexDirection: "column",
        alignItems: "center", 
        justifyContent: "center", 
        padding: "40px 24px",
        background: "var(--surface-canvas)",
        position: "relative"
      }}>
        
        {/* Mobile Header (Hidden on Desktop) */}
        <div className="mobile-header" style={{ position: "absolute", top: "24px", left: "24px", display: "none" }}>
          <Link href="/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "12px" }}>
            <Image src="/favicon-removebg-preview.png" alt="Logo" width={28} height={28} style={{ objectFit: "contain" }} />
            <span style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 700, letterSpacing: "-0.04em", color: "var(--color-ink)" }}>
              Smart Invites
            </span>
          </Link>
        </div>

        <Suspense fallback={<div style={{ textAlign: "center", fontFamily: "var(--font-body)", color: "var(--color-steel)" }}>Loading...</div>}>
          <LoginForm />
        </Suspense>

      </div>

      {/* Inject Media Query for Responsiveness */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (min-width: 900px) {
          .desktop-split { display: flex !important; }
          .mobile-header { display: none !important; }
        }
        @media (max-width: 899px) {
          .mobile-header { display: flex !important; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}
