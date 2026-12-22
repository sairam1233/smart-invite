"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { trackWhatsAppClick, trackTemplatePreview } from "@/lib/analytics";

const CATEGORIES = ["All", "3D Experience", "Modern", "Traditional", "Baby Shower"];

import { TEMPLATES, Template } from "@/data/templates";

function CardContent({ t }: { t: Template }) {
  const isLight = t.theme === "light";
  const textColor = isLight ? "#1a1a1a" : "#ffffff";
  const pillBg = isLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.12)";
  
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- already a small webp */}
      {t.cover && <img className="ts-card__cover" src={t.cover} alt={`${t.name} digital invitation`} draggable={false} />}
      <div className="ts-card__content" style={{ color: textColor }}>
        <div className="ts-card__pill" style={{ background: pillBg }}>
          {t.label} <strong>TEMPLATE</strong>
        </div>
        <div className="ts-card__asterisk">*</div>
        <h3 className="ts-card__title">{t.name}</h3>
        <p className="ts-card__desc">
          Click to open interactive preview.
        </p>
      </div>
      {!t.cover && <div className="ts-card__img-wrap" style={{ position: 'relative', overflow: 'hidden', background: t.color }}>
        <iframe 
          src={`/templates/${t.folder}/preview.html`}
          style={{ 
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%', 
            height: '100%', 
            border: 'none',
            display: 'block',
            pointerEvents: 'none'
          }}
          title={`${t.name} Thumbnail`}
          tabIndex={-1}
          loading="eager"
        />
        {/* Invisible overlay to catch all clicks so the card can still be swiped/clicked */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 10 }} />
      </div>}

    </>
  );
}

export default function TemplateShowcase() {
  const [activeCat, setActiveCat] = useState("All");
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  const filtered = activeCat === "All" ? TEMPLATES : TEMPLATES.filter(t => t.cat === activeCat);
  const len = filtered.length;
  
  // Safe indexing in case filtered is empty
  const current = len > 0 ? filtered[activeIdx % len] : null;
  const prev = len > 0 ? filtered[(activeIdx - 1 + len) % len] : null;
  const next = len > 0 ? filtered[(activeIdx + 1) % len] : null;

  const handleCat = (cat: string) => {
    setActiveCat(cat);
    setActiveIdx(0);
  };

  const go = (delta: number) => {
    setDirection(delta);
    setActiveIdx((activeIdx + delta + len) % len);
  };

  return (
    <section className="ts-section os-section" id="templates">
      <div className="wrap" style={{ maxWidth: 1200 }}>
        {/* Header */}
        <div className="ts-header os-reveal">
          <h2 className="ts-header__title">Choose your<br/>perfect style</h2>
          <p className="ts-header__sub">
            Preview it live, then order on WhatsApp:
          </p>
        </div>

        {/* Category tabs */}
        <div className="ts-tabs os-reveal d1">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`ts-tab${activeCat === cat ? " ts-tab--active" : ""}`}
              onClick={() => handleCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Card stage */}
        <div className="ts-stage os-reveal d2">
          
          {/* Dotted curve background */}
          <div className="ts-stage__curve">
            <svg viewBox="0 0 1000 200" preserveAspectRatio="none">
              <path d="M0 200 Q 500 -50 1000 200" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="2" strokeDasharray="6 12" />
            </svg>
          </div>

          {/* Left peek */}
          <div 
            className="ts-card ts-card--left" 
            onClick={() => go(-1)}
            style={{ backgroundColor: prev?.color }}
          >
            {prev && <CardContent t={prev} />}
          </div>

          {/* Center card */}
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current ? current.name + activeCat : 'empty'}
              className="ts-card ts-card--center"
              style={{ backgroundColor: current?.color, cursor: 'pointer' }}
              custom={direction}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: d > 0 ? 120 : -120, scale: 0.9, rotate: d > 0 ? 5 : -5 }),
                center: { opacity: 1, x: 0, scale: 1, rotate: 0 },
                exit: (d: number) => ({ opacity: 0, x: d > 0 ? -120 : 120, scale: 0.9, rotate: d > 0 ? -5 : 5 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(e, { offset, velocity }) => {
                const swipe = offset.x + velocity.x * 0.2;
                if (swipe < -60) go(1);
                else if (swipe > 60) go(-1);
              }}
              onClick={() => setPreviewTemplate(current)}
            >
              {current && <CardContent t={current} />}
            </motion.div>
          </AnimatePresence>

          {/* Right peek */}
          <div 
            className="ts-card ts-card--right" 
            onClick={() => go(1)}
            style={{ backgroundColor: next?.color }}
          >
            {next && <CardContent t={next} />}
          </div>

        </div>

        {/* Dot nav */}
        <div className="ts-dots os-reveal d3">
          {filtered.map((_, i) => (
            <button
              key={i}
              className={`ts-dot${i === activeIdx % len ? " ts-dot--active" : ""}`}
              onClick={() => { setDirection(i > activeIdx ? 1 : -1); setActiveIdx(i); }}
              aria-label={`Template ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* ── Preview Modal Overlay ── */}
      <AnimatePresence>
        {previewTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0,0,0,0.9)",
              zIndex: 9999,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "24px",
              padding: "24px"
            }}
          >
            <style>{`
              .ts-preview-frame {
                width: 100%;
                height: 100%;
                max-width: 100%;
                max-height: 100%;
                border-radius: 0;
                border: none;
                background: transparent;
                position: relative;
                overflow: hidden;
                box-shadow: 0 24px 64px rgba(0,0,0,0.5);
                flex-shrink: 1;
              }
              .ts-preview-title { display: none; }
              .ts-preview-bar { gap: 8px; padding: 8px; }
              .ts-preview-bar a { min-height: 44px; padding: 0 14px; font-size: 13px; white-space: nowrap; }
              .ts-preview-full {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                border: 1px solid rgba(255,255,255,0.55);
                border-radius: 100px;
                color: #fff;
                font-weight: 600;
                text-decoration: none;
                transition: background 0.15s ease;
              }
              .ts-preview-full:hover { background: rgba(255,255,255,0.16); }
              .ts-preview-full:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
              .ts-preview-full svg { display: none; }
              @media (min-width: 768px) {
                .ts-preview-frame {
                  max-width: 340px;
                  max-height: 700px;
                  border-radius: 40px;
                  border: 8px solid #222;
                }
                .ts-preview-title { display: block; }
                .ts-preview-bar { gap: 12px; padding: 12px 12px 12px 24px; }
                .ts-preview-bar a { padding: 0 24px; font-size: 15px; }
                .ts-preview-full svg { display: block; }
              }
            `}</style>
            
            {/* Close Button */}
            <button
              onClick={() => setPreviewTemplate(null)}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "rgba(0,0,0,0.5)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: "50%",
                width: "44px",
                height: "44px",
                fontSize: "20px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backdropFilter: "blur(8px)",
                zIndex: 10000
              }}
            >
              ✕
            </button>

            {/* Device Frame Mockup */}
            <motion.div
              className="ts-preview-frame"
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
            >
              <iframe 
                src={`/templates/${previewTemplate.folder}/index.html`}
                style={{ width: "100%", height: "100%", border: "none" }}
                title={`Preview of ${previewTemplate.name}`}
              />
            </motion.div>

            {/* Floating Action Pill */}
            <motion.div 
              className="ts-preview-bar"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 150, delay: 0.1 }}
              style={{
              display: "flex",
              alignItems: "center",
              background: "rgba(255,255,255,0.12)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              borderRadius: "100px",
              border: "1px solid rgba(255,255,255,0.25)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              zIndex: 10,
              width: "max-content",
              maxWidth: "100%",
              flexShrink: 0
            }}>
              <span className="ts-preview-title" style={{ color: "#fff", fontWeight: 500, fontSize: "15px", whiteSpace: "nowrap" }}>
                {previewTemplate.name}
              </span>
              <a
                href={`/templates/${previewTemplate.folder}/index.html`}
                target="_blank"
                rel="noopener noreferrer"
                className="ts-preview-full"
              >
                Open full website
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 3h6v6M21 3l-11 11M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                </svg>
              </a>
              <a 
                href={`https://wa.me/919618629730?text=${encodeURIComponent(`Hi Smart Invites! 🎉\n\nI'd like to order the *${previewTemplate.name}* template.\n\n👰 Bride's Name:\n🤵 Groom's Name:\n📅 Wedding Date:\n📍 Venue:\n🎨 Color Theme:\n📸 Photos ready? (Yes/No):\n\nPlease share pricing and next steps. Thank you!`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-volt"
                onClick={() => trackWhatsAppClick(previewTemplate.name)}
              >
                Order on WhatsApp
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
