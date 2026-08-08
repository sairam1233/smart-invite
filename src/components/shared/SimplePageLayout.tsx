import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

const WA = "https://wa.me/919618629730";

interface SimplePageLayoutProps {
  title: string;
  children: React.ReactNode;
}

export default function SimplePageLayout({ title, children }: SimplePageLayoutProps) {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');

        .sp-page {
          font-family: 'Inter', system-ui, sans-serif;
          background: var(--color-bone, #f4f4f4);
          color: var(--color-ink, #201d1d);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        /* ── Nav ─────────────────────────────────────────── */
        .sp-nav {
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
        .sp-nav__left { display: flex; align-items: center; gap: 24px; }
        .sp-nav__link { font-size: 14px; color: #4f4c4c; text-decoration: none; font-weight: 500; white-space: nowrap; }
        .sp-nav__link:hover { color: #201d1d; }
        .sp-nav__logo { display: flex; align-items: center; gap: 8px; text-decoration: none; flex-shrink: 0; }
        .sp-nav__wordmark { font-family: 'Instrument Sans', sans-serif; font-size: 18px; font-weight: 700; color: #201d1d; letter-spacing: -0.04em; }
        .sp-nav__right { display: flex; align-items: center; gap: 16px; flex-shrink: 0; }
        .sp-nav__login { font-size: 14px; color: #4f4c4c; text-decoration: none; font-weight: 500; }
        .sp-nav__login:hover { color: #201d1d; }
        .sp-nav__cta { background: #FF5138; color: #fff; padding: 8px 20px; border-radius: 100px; font-size: 14px; font-weight: 600; text-decoration: none; transition: opacity .2s; white-space: nowrap; }
        .sp-nav__cta:hover { opacity: .88; }

        /* ── Content ─────────────────────────────────────── */
        .sp-main {
          flex: 1;
          padding: clamp(60px, 8vw, 100px) clamp(16px, 5vw, 48px);
          max-width: 800px;
          margin: 0 auto;
          width: 100%;
        }
        
        .sp-title {
          font-family: 'Instrument Sans', sans-serif;
          font-size: clamp(36px, 6vw, 56px);
          font-weight: 700; 
          letter-spacing: -0.04em; 
          color: var(--color-ink, #201d1d); 
          margin-bottom: 40px;
          line-height: 1.1;
        }
        
        .sp-content {
          font-size: 18px; 
          line-height: 1.7;
          color: var(--color-graphite, #4f4c4c);
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        
        .sp-content p {
          margin: 0;
        }
        
        .sp-content h2 {
          font-family: 'Instrument Sans', sans-serif;
          color: var(--color-ink, #201d1d); 
          font-size: 28px; 
          font-weight: 600; 
          margin-top: 32px;
          margin-bottom: 0px;
          letter-spacing: -0.02em;
        }
        
        .sp-content h3 {
          font-family: 'Instrument Sans', sans-serif;
          color: var(--color-ink, #201d1d);
          font-size: 22px;
          font-weight: 600;
          margin-top: 24px;
          margin-bottom: 0px;
        }
        
        .sp-content ul, .sp-content ol {
          margin: 0;
          padding-left: 24px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .sp-content a {
          color: #FF5138;
          text-decoration: none;
          font-weight: 500;
        }
        
        .sp-content a:hover {
          text-decoration: underline;
        }
        
        .sp-card {
          background: #fff;
          padding: 32px;
          border-radius: 16px;
          border: 1px solid rgba(0,0,0,0.05);
          margin-top: 16px;
        }

        /* ── Footer ──────────────────────────────────────── */
        .sp-footer {
          background: #f4f4f4; border-top: 1px solid rgba(32,29,29,.08);
          padding: 32px clamp(16px,5vw,48px);
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 16px;
          font-size: 13px; color: #7a7a7a;
          margin-top: auto;
        }
        .sp-footer a { color: #4f4c4c; text-decoration: none; margin-left: 16px; }
        .sp-footer a:hover { color: #201d1d; }

        @media (max-width: 640px) {
          .sp-nav__left { display: none; }
        }
      `}</style>

      <div className="sp-page">
        {/* Nav */}
        <nav className="sp-nav">
          <div className="sp-nav__left">
            <Link href="/#templates" className="sp-nav__link">Templates</Link>
          </div>

          <Link href="/" className="sp-nav__logo">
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
            <span className="sp-nav__wordmark">Smart Invites</span>
          </Link>

          <div className="sp-nav__right">
            <Link href="/login" className="sp-nav__login">Login</Link>
            <a href={WA} target="_blank" rel="noopener noreferrer" className="sp-nav__cta">
              Get started
            </a>
          </div>
        </nav>

        {/* Main content */}
        <main className="sp-main">
          <h1 className="sp-title">{title}</h1>
          <div className="sp-content">
            {children}
          </div>
        </main>

        {/* Footer */}
        <footer className="sp-footer">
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
