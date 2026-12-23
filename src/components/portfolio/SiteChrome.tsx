"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { trackWhatsAppClick } from "@/lib/analytics";
import { waUrl } from "@/lib/site";

export function SiteNav() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=Instrument+Sans:wght@400;500;600;700&family=Inter:wght@400;500;700&family=JetBrains+Mono:wght@400;700&display=swap"
        rel="stylesheet"
      />

      {/* ── Nav ── */}
      <nav className="os-nav">
        <div className="os-nav__left">
          <Link href="/templates" className="os-nav__link">Templates</Link>
          <Link href="/#how" className="os-nav__link">How it works</Link>
        </div>
        <Link href="/" className="os-nav__logo-link" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Image
            src="/favicon-removebg-preview.png"
            alt="Smart Invites logo"
            width={34}
            height={34}
            quality={100}
            sizes="68px"
            style={{ objectFit: "contain", flexShrink: 0 }}
            priority
          />
          <span className="os-nav__wordmark-text">
            <span className="os-nav__wordmark-invite">Smart</span><span className="os-nav__wordmark-aura"> Invites</span>
          </span>
        </Link>
        <div className="os-nav__right">
          <a href="/login" className="os-nav__link">Login</a>
          <a href={waUrl()} target="_blank" rel="noopener" className="btn-volt">Get started</a>
        </div>
      </nav>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="os-footer">
      <div className="wrap">
        <div className="os-footer__top">

          <div className="os-footer__col" style={{ paddingRight: "var(--spacing-40)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "var(--spacing-16)" }}>
              <Image
                src="/favicon-removebg-preview.png"
                alt="Smart Invites logo"
                width={48}
                height={48}
                quality={100}
                sizes="96px"
                style={{ objectFit: "contain", flexShrink: 0 }}
              />
              <h3 style={{ fontSize: "24px", fontWeight: 700, margin: 0 }}>Smart Invites</h3>
            </div>
            <p style={{ color: "var(--color-graphite)", lineHeight: 1.5 }}>
              Premium animated digital invitations for modern weddings and celebrations. Impress your guests instantly.
            </p>
          </div>
          <div className="os-footer__col">
            <h4>Company</h4>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/affiliate">Become an Affiliate</Link>
          </div>
          <div className="os-footer__col">
            <h4>Legal</h4>
            <Link href="/terms">Terms & Conditions</Link>
            <Link href="/privacy">Privacy Policy</Link>
          </div>
          <div className="os-footer__col">
            <h4>Support</h4>
            <Link href="/refund">Refund Policy</Link>
            <Link href="/shipping">Shipping & Delivery</Link>
          </div>
        </div>

        <div className="os-footer__actions">
          <a href="/login" className="btn-ink" style={{ borderRadius: "20px", padding: "10px 24px", whiteSpace: "nowrap" }}>Dashboard</a>
          <a href={waUrl()} target="_blank" rel="noopener" className="btn-vermillion" style={{ borderRadius: "20px", padding: "10px 24px", background: "var(--color-vermillion)", color: "#fff", whiteSpace: "nowrap" }} onClick={() => trackWhatsAppClick()}>Get Started</a>
          
          <a href="#" className="os-footer__social" aria-label="LinkedIn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
          </a>
          <a href="#" className="os-footer__social" aria-label="Instagram">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
          </a>
          <a href="#" className="os-footer__social" aria-label="X">
            <svg width="14" height="14" viewBox="0 0 1200 1227" fill="currentColor"><path d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z"/></svg>
          </a>
        </div>
      </div>
      <div style={{ perspective: "1000px" }}>
        <motion.div 
          className="os-footer__giant"
          initial={{ opacity: 0, y: "45%", rotateX: -45, scale: 0.9 }}
          whileInView={{ opacity: 1, y: "15%", rotateX: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: "bottom center" }}
        >
          SMART INVITES
        </motion.div>
      </div>
    </footer>
  );
}
