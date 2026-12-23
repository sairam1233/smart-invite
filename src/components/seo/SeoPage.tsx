import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import JsonLd from "./JsonLd";

interface Faq {
  q: string;
  a: string;
}

interface RelatedLink {
  label: string;
  href: string;
  description: string;
}

interface SeoPageProps {
  badge: string;
  headline: string;
  subheadline?: string;
  intro: string;
  /** Array of feature blocks */
  features: { icon: string; title: string; body: string }[];
  /** Long body paragraphs or JSX content */
  bodyContent: ReactNode;
  faqs: Faq[];
  relatedLinks?: RelatedLink[];
  ctaLabel?: string;
  ctaHref?: string;
  /** Replaces "Starts at ₹999…" under the buttons */
  priceNote?: string;
}

const WA = "https://wa.me/919618629730";

export default function SeoPage({
  badge,
  headline,
  subheadline,
  intro,
  features,
  bodyContent,
  faqs,
  relatedLinks,
  ctaLabel = "Order on WhatsApp →",
  ctaHref = WA,
  priceNote,
}: SeoPageProps) {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');

        .seo-page {
          font-family: 'Inter', system-ui, sans-serif;
          background: #f4f4f4;
          color: #201d1d;
          min-height: 100vh;
        }

        /* ── Nav ─────────────────────────────────────────── */
        .seo-nav {
          position: sticky; top: 0; z-index: 100;
          background: rgba(244,244,244,0.9);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(32,29,29,0.08);
          padding: 0 clamp(16px,5vw,48px);
          height: 64px;
          display: flex; align-items: center; justify-content: space-between;
          gap: 16px;
        }
        .seo-nav__left { display: flex; align-items: center; gap: 24px; }
        .seo-nav__link { font-size: 14px; color: #4f4c4c; text-decoration: none; font-weight: 500; white-space: nowrap; }
        .seo-nav__link:hover { color: #201d1d; }
        .seo-nav__logo { display: flex; align-items: center; gap: 8px; text-decoration: none; flex-shrink: 0; }
        .seo-nav__wordmark { font-family: 'Instrument Sans', sans-serif; font-size: 18px; font-weight: 700; color: #201d1d; letter-spacing: -0.04em; }
        .seo-nav__right { display: flex; align-items: center; gap: 16px; flex-shrink: 0; }
        .seo-nav__login { font-size: 14px; color: #4f4c4c; text-decoration: none; font-weight: 500; }
        .seo-nav__login:hover { color: #201d1d; }
        .seo-nav__cta { background: #FF5138; color: #fff; padding: 8px 20px; border-radius: 100px; font-size: 14px; font-weight: 600; text-decoration: none; transition: opacity .2s; white-space: nowrap; }
        .seo-nav__cta:hover { opacity: .88; }

        /* ── Hero ────────────────────────────────────────── */
        .seo-hero {
          padding: clamp(60px,10vw,120px) clamp(16px,5vw,48px) clamp(40px,6vw,80px);
          max-width: 1200px; margin: 0 auto; text-align: center;
        }
        .seo-badge {
          display: inline-block; margin-bottom: 20px;
          background: #201d1d; color: #f4f4f4;
          font-size: 11px; font-family: 'JetBrains Mono', monospace; letter-spacing: 0.08em; text-transform: uppercase;
          padding: 6px 14px; border-radius: 100px;
        }
        .seo-h1 {
          font-family: 'Instrument Sans', sans-serif;
          font-size: clamp(36px, 6vw, 72px);
          font-weight: 700; letter-spacing: -0.04em; line-height: 1.05;
          color: #201d1d; margin-bottom: 20px;
        }
        .seo-h1 span { color: #FF5138; }
        .seo-sub {
          font-size: clamp(17px, 2vw, 21px); color: #4f4c4c; line-height: 1.5;
          max-width: 60ch; margin: 0 auto 36px;
        }
        .seo-ctas { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-bottom: 16px; }
        .seo-btn-primary { background: #FF5138; color: #fff; padding: 14px 32px; border-radius: 100px; font-size: 16px; font-weight: 600; text-decoration: none; transition: opacity .2s; }
        .seo-btn-primary:hover { opacity: .88; }
        .seo-btn-ghost { border: 1.5px solid rgba(32,29,29,.25); color: #201d1d; padding: 14px 32px; border-radius: 100px; font-size: 16px; font-weight: 500; text-decoration: none; transition: background .2s; }
        .seo-btn-ghost:hover { background: rgba(32,29,29,.05); }
        .seo-price-note { font-size: 13px; color: #7a7a7a; margin-top: 8px; }

        /* ── Features grid ───────────────────────────────── */
        .seo-features-section {
          background: #201d1d; padding: clamp(60px,8vw,100px) clamp(16px,5vw,48px);
        }
        .seo-features-inner { max-width: 1200px; margin: 0 auto; }
        .seo-features-label { font-size: 11px; color: rgba(244,244,244,.5); letter-spacing: .1em; text-transform: uppercase; margin-bottom: 12px; }
        .seo-features-title { font-family: 'Instrument Sans', sans-serif; font-size: clamp(28px,4vw,48px); font-weight: 700; letter-spacing: -0.04em; color: #fff; margin-bottom: 48px; }
        .seo-features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; }
        .seo-feat {
          background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.1);
          border-radius: 16px; padding: 28px 24px;
        }
        .seo-feat__icon { font-size: 28px; margin-bottom: 12px; }
        .seo-feat__title { font-family: 'Instrument Sans', sans-serif; font-size: 18px; font-weight: 600; color: #fff; margin-bottom: 8px; }
        .seo-feat__body { font-size: 14px; color: rgba(244,244,244,.6); line-height: 1.55; }

        /* ── Body content (prose) ────────────────────────── */
        .seo-prose {
          max-width: 1200px; margin: 0 auto;
          padding: clamp(60px,8vw,100px) clamp(16px,5vw,48px);
        }
        .seo-prose h2 {
          font-family: 'Instrument Sans', sans-serif;
          font-size: clamp(24px,3vw,40px); font-weight: 700; letter-spacing: -0.04em;
          color: #201d1d; margin: 48px 0 16px;
        }
        .seo-prose h2:first-child { margin-top: 0; }
        .seo-prose h3 {
          font-family: 'Instrument Sans', sans-serif;
          font-size: clamp(20px,2.5vw,28px); font-weight: 600; letter-spacing: -0.03em;
          color: #201d1d; margin: 32px 0 12px;
        }
        .seo-prose p {
          font-size: 17px; color: #4f4c4c; line-height: 1.7; margin-bottom: 20px; max-width: 75ch;
        }
        .seo-prose ul { padding-left: 24px; margin-bottom: 20px; }
        .seo-prose li { font-size: 17px; color: #4f4c4c; line-height: 1.65; margin-bottom: 8px; }
        .seo-prose strong { color: #201d1d; font-weight: 600; }
        .seo-prose a { color: #FF5138; text-decoration: none; }
        .seo-prose a:hover { text-decoration: underline; }

        /* ── FAQ ─────────────────────────────────────────── */
        .seo-faq { background: #fff; }
        .seo-faq-inner { max-width: 800px; margin: 0 auto; padding: clamp(60px,8vw,100px) clamp(16px,5vw,48px); }
        .seo-faq-title { font-family: 'Instrument Sans', sans-serif; font-size: clamp(28px,4vw,48px); font-weight: 700; letter-spacing: -0.04em; color: #201d1d; margin-bottom: 48px; text-align: center; }
        .seo-faq-item { border-bottom: 1px solid rgba(32,29,29,.1); padding: 24px 0; }
        .seo-faq-q { font-size: 17px; font-weight: 600; color: #201d1d; margin-bottom: 10px; }
        .seo-faq-a { font-size: 16px; color: #4f4c4c; line-height: 1.6; }

        /* ── Related ─────────────────────────────────────── */
        .seo-related { max-width: 1200px; margin: 0 auto; padding: clamp(60px,8vw,100px) clamp(16px,5vw,48px); }
        .seo-related-title { font-family: 'Instrument Sans', sans-serif; font-size: clamp(22px,3vw,36px); font-weight: 700; letter-spacing: -0.04em; color: #201d1d; margin-bottom: 32px; }
        .seo-related-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px,1fr)); gap: 16px; }
        .seo-related-card {
          border: 1px solid rgba(32,29,29,.1); border-radius: 16px;
          padding: 24px; text-decoration: none; color: inherit;
          transition: border-color .2s, background .2s;
          background: #fff;
        }
        .seo-related-card:hover { border-color: #FF5138; background: rgba(255,81,56,.03); }
        .seo-related-card__label { font-size: 15px; font-weight: 600; color: #201d1d; margin-bottom: 6px; }
        .seo-related-card__desc { font-size: 13px; color: #7a7a7a; line-height: 1.45; }
        .seo-related-card__arrow { display: block; margin-top: 14px; font-size: 13px; color: #FF5138; font-weight: 600; }

        /* ── CTA band ────────────────────────────────────── */
        .seo-cta-band { background: #201d1d; padding: clamp(60px,8vw,100px) clamp(16px,5vw,48px); text-align: center; }
        .seo-cta-band h2 { font-family: 'Instrument Sans', sans-serif; font-size: clamp(28px,5vw,56px); font-weight: 700; letter-spacing: -0.04em; color: #fff; margin-bottom: 16px; }
        .seo-cta-band p { font-size: 18px; color: rgba(244,244,244,.65); max-width: 48ch; margin: 0 auto 36px; line-height: 1.5; }

        /* ── Footer ──────────────────────────────────────── */
        .seo-footer {
          background: #f4f4f4; border-top: 1px solid rgba(32,29,29,.08);
          padding: 32px clamp(16px,5vw,48px);
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 16px;
          font-size: 13px; color: #7a7a7a;
        }
        .seo-footer a { color: #4f4c4c; text-decoration: none; margin-left: 16px; }
        .seo-footer a:hover { color: #201d1d; }

        @media (max-width: 640px) {
          .seo-nav__left { display: none; }
        }
      `}</style>

      <div className="seo-page">
        {/* Nav */}
        <nav className="seo-nav">
          {/* Left — nav links */}
          <div className="seo-nav__left">
            <Link href="/templates" className="seo-nav__link">Templates</Link>
            <Link href="/#how" className="seo-nav__link" style={{ display: "none" }}>How it works</Link>
          </div>

          {/* Centre — logo */}
          <Link href="/" className="seo-nav__logo">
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
            <span className="seo-nav__wordmark">Smart Invites</span>
          </Link>

          {/* Right — login + CTA */}
          <div className="seo-nav__right">
            <Link href="/login" className="seo-nav__login">Login</Link>
            <a href={WA} target="_blank" rel="noopener noreferrer" className="seo-nav__cta">
              Get started
            </a>
          </div>
        </nav>

        {/* Hero */}
        <section className="seo-hero">
          <span className="seo-badge">{badge}</span>
          <h1 className="seo-h1" dangerouslySetInnerHTML={{ __html: headline }} />
          {subheadline && <h2 style={{ fontSize: "clamp(18px,2.5vw,26px)", fontWeight: 400, color: "#4f4c4c", marginBottom: 20, letterSpacing: "-0.02em" }}>{subheadline}</h2>}
          <p className="seo-sub">{intro}</p>
          <div className="seo-ctas">
            <a href={ctaHref} target={ctaHref.startsWith("http") ? "_blank" : undefined} rel={ctaHref.startsWith("http") ? "noopener noreferrer" : undefined} className="seo-btn-primary">{ctaLabel}</a>
            <Link href="/templates" className="seo-btn-ghost">Browse templates</Link>
          </div>
          <p className="seo-price-note">{priceNote ?? <>Starts at <strong>₹999</strong> (customizations charged extra) · Delivered within 24 hours · No app needed</>}</p>
        </section>

        {/* Features */}
        <section className="seo-features-section">
          <div className="seo-features-inner">
            <p className="seo-features-label">Features</p>
            <h2 className="seo-features-title">Everything included</h2>
            <div className="seo-features-grid">
              {features.map((f, i) => (
                <div key={i} className="seo-feat">
                  <div className="seo-feat__icon">{f.icon}</div>
                  <h3 className="seo-feat__title">{f.title}</h3>
                  <p className="seo-feat__body">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Prose content */}
        <div className="seo-prose">
          {bodyContent}
        </div>

        {/* FAQ */}
        <section className="seo-faq">
          <div className="seo-faq-inner">
            <h2 className="seo-faq-title">Frequently asked questions</h2>
            {faqs.map((faq, i) => (
              <div key={i} className="seo-faq-item">
                <h3 className="seo-faq-q">{faq.q}</h3>
                <p className="seo-faq-a">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Related pages */}
        {relatedLinks && relatedLinks.length > 0 && (
          <div className="seo-related">
            <h2 className="seo-related-title">You might also be looking for</h2>
            <div className="seo-related-grid">
              {relatedLinks.map((r, i) => (
                <Link key={i} href={r.href} className="seo-related-card">
                  <p className="seo-related-card__label">{r.label}</p>
                  <p className="seo-related-card__desc">{r.description}</p>
                  <span className="seo-related-card__arrow">Learn more →</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* CTA band */}
        <section className="seo-cta-band">
          <h2>Ready to create your<br />perfect invitation?</h2>
          <p>Send us a WhatsApp message with your details. We&apos;ll have your custom invitation live within 24 hours.</p>
          <div className="seo-ctas" style={{ justifyContent: "center" }}>
            <a href={WA} target="_blank" rel="noopener noreferrer" className="seo-btn-primary" style={{ background: "#FF5138" }}>
              Chat on WhatsApp →
            </a>
            <Link href="/templates" className="seo-btn-ghost" style={{ color: "rgba(244,244,244,.8)", borderColor: "rgba(244,244,244,.25)" }}>
              View all templates
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="seo-footer">
          <span>© {new Date().getFullYear()} Smart Invites · Hyderabad, India</span>
          <div>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/">Home</Link>
          </div>
        </footer>
      </div>
    </>
  );
}
