"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import HeroCarousel from "./HeroCarousel";
import TemplateShowcase from "./TemplateShowcase";
import { trackWhatsAppClick } from "@/lib/analytics";

/* ─── WhatsApp helper ──────────────────────────────────────────── */
const WA_NUMBER = "919618629730";
function waUrl(template?: string) {
  const msg = template
    ? `Hi Smart Invites! 🎉\n\nI'd like to order the *${template}* template.\n\n👰 Bride's Name:\n🤵 Groom's Name:\n📅 Wedding Date:\n📍 Venue:\n🎨 Color Theme:\n📸 Photos ready? (Yes/No):\n\nPlease share pricing and next steps. Thank you!`
    : `Hi Smart Invites! 👋\n\nI'd like to order a digital invitation.\n\n🎊 Event Type (Wedding/Birthday/etc.):\n👤 Name(s):\n📅 Event Date:\n📍 Venue:\n💰 Budget:\n\nLooking forward to hearing from you!`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}

/* ─── Data ─────────────────────────────────────────────────────── */
const TAGS = ["Wedding", "Baby Shower", "Birthday", "Engagement", "Housewarming", "Telugu", "Bilingual", "Animated", "RSVP", "Music"];

const FEATURES = [
  { mono: "Animation",  icon: "✦", title: "Beautifully animated",  body: "Opening reveals, parallax, and popup transitions that feel premium on every device.",                 featured: false },
  { mono: "RSVP",       icon: "◎", title: "RSVP tracking",         body: "Guests reply in one tap. You see who's coming in real time — no phone calls.",                        featured: false },
  { mono: "Music",      icon: "♪", title: "Background music",      body: "Set the mood with a curated soundtrack that auto-plays on open. Every template has a custom score.",  featured: true  },
  { mono: "Mobile",     icon: "⊡", title: "Mobile-first",          body: "Designed for the phone screen where 96% of your guests will open it.",                                featured: false },
  { mono: "Sharing",    icon: "⇗", title: "Share instantly",        body: "One link for WhatsApp, Instagram, or SMS. No app needed, no download.",                               featured: false },
  { mono: "Custom",     icon: "◈", title: "Fully personalised",    body: "Names, dates, photos, music, and colours — all unique to your celebration.",                           featured: false },
];

const TEMPLATES_SHOWCASE = [
  { name: "Wedding Royal",     sub: "TRADITIONAL · ₹1,499", img: "https://picsum.photos/seed/royal/400/533" },
  { name: "Midnight & Blush",  sub: "MODERN · ₹1,999",      img: "https://picsum.photos/seed/midnight/400/533" },
  { name: "Amethyst & Pearl",  sub: "ROMANTIC · ₹1,999",     img: "https://picsum.photos/seed/amethyst/400/533" },
];

const REVIEWS = [
  {
    quote: "We shared the link the night before the wedding and by morning had 180 RSVPs sorted — no group chats, no missed replies. Every single guest mentioned how beautiful it looked.",
    name: "Ananya & Aditya Sharma",
    role: "Wedding · Hyderabad",
    avatar: "https://picsum.photos/seed/av1/96/96",
    stars: 5,
  },
  {
    quote: "The RSVP dashboard alone saved me hours of back-and-forth calls. I could see exactly who confirmed, who was pending — even on the morning of the event.",
    name: "Priya Ramachandran",
    role: "Baby Shower · Bengaluru",
    avatar: "https://picsum.photos/seed/av2/96/96",
    stars: 5,
  },
  {
    quote: "Our guests were genuinely impressed. Several aunties who had never interacted with a digital invite before opened it on their own and shared it with their friends. That says everything.",
    name: "Rohan & Meera Kulkarni",
    role: "Wedding · Pune",
    avatar: "https://picsum.photos/seed/av3/96/96",
    stars: 5,
  },
  {
    quote: "We were skeptical about going fully digital, but Smart Invites made it feel luxurious. The music, the animation, the RSVP — everything worked seamlessly on every phone.",
    name: "Kavya Nair",
    role: "Engagement · Kochi",
    avatar: "https://picsum.photos/seed/av4/96/96",
    stars: 5,
  },
];

const PROCESS_STEPS = [
  { n: "01.", themeClass: "os-process-card--01", title: "Select",  body: "Browse 50+ premium animated templates crafted for modern weddings." },
  { n: "02.", themeClass: "os-process-card--02", title: "Customize", body: "Provide your names, dates, and photos. Our designers take over from here." },
  { n: "03.", themeClass: "os-process-card--03", title: "Share", body: "Send your custom link via WhatsApp or email. Track RSVPs instantly." },
];

const FAQS = [
  { q: "How long does it take to receive my invitation?", a: "Instantly. Once you pick a template and provide your details, your custom link is generated and ready to share immediately." },
  { q: "Can I customize the colors, typography, and music?", a: "Yes. Our designers ensure the animations remain flawless while adapting to your wedding's specific color palette and vibe." },
  { q: "Do my guests need to download an app to view it?", a: "No app required. The invitation is a responsive website that opens instantly in any mobile or desktop browser." },
  { q: "Can I track RSVPs through the digital invitation?", a: "Absolutely. Every template includes an integrated RSVP form that pings you the moment a guest responds." },
  { q: "What if I need to make changes after it's sent?", a: "No problem. Since it's a live web link, any updates you make (like a venue change or time adjustment) will reflect instantly for all guests." },
  { q: "How much does a digital wedding invitation cost in India?", a: "Smart Invites digital wedding invitations start at ₹999 for a standard animated package and go up to ₹2,999 for premium cinematic packages with bilingual content and custom music. All packages include unlimited sharing and RSVP tracking." },
  { q: "Can I send the invitation as a WhatsApp card?", a: "Yes. You receive a single web link that you can paste into any WhatsApp group, broadcast list, or individual chat. Guests open the animated invitation directly in their phone browser — no app, no file download." },
  { q: "Do you make Telugu wedding digital invitations?", a: "Yes — we specialise in bilingual Telugu and English digital wedding invitations. We include muhurtham timings, multiple ceremony sections (Pellikoduku, Pellikuthuru, Reception), and traditional design elements in both scripts." },
  { q: "What cities in India do you serve?", a: "Smart Invites is a fully digital service — we work with couples across all of India including Hyderabad, Bengaluru, Mumbai, Delhi, Chennai, Pune, Visakhapatnam, Vijayawada and more. Everything is delivered digitally within 24 hours regardless of location." },
  { q: "Can you make a digital birthday invitation?", a: "Absolutely. We create animated digital birthday invitations for all ages — from colourful kids birthday parties to elegant adult milestone celebrations. Each includes RSVP tracking, music, and a venue map." },
];

const TOP_TAGS = [
  "NEW TEMPLATES ADDED",
  "BROWSE THE SMART INVITES COLLECTION",
  "SEAMLESS RSVP TRACKING",
  "PREMIUM ANIMATIONS",
  "CUSTOM MUSIC",
];

function FaqItem({ q, a, index }: { q: string, a: string, index: number }) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      style={{ borderBottom: "1px solid rgba(0,0,0,0.1)", overflow: "hidden" }}
    >
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "var(--spacing-24) 0", background: "transparent", border: "none", cursor: "pointer", textAlign: "left", color: "var(--color-ink)" }}
      >
        <span style={{ fontSize: "var(--text-body)", fontWeight: 600, letterSpacing: "-0.02em" }}>{q}</span>
        <motion.div animate={{ rotate: isOpen ? 45 : 0 }} transition={{ type: "spring", stiffness: 200, damping: 20 }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <p style={{ paddingBottom: "var(--spacing-24)", margin: 0, fontSize: "16px", color: "var(--color-graphite)", lineHeight: 1.6, maxWidth: "60ch" }}>
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ─── Testimonial Section (Dynamic) ───────────────────────────── */
function TestimonialSection() {
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1); // 1 = forward, -1 = backward

  // Auto-advance every 5 seconds
  useEffect(() => {
    const t = setInterval(() => {
      setDir(1);
      setActive((prev) => (prev + 1) % REVIEWS.length);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  function go(idx: number) {
    setDir(idx > active ? 1 : -1);
    setActive(idx);
  }

  const primary = REVIEWS[active];
  const secondary = REVIEWS[(active + 1) % REVIEWS.length];

  const variants = {
    enter: (d: number) => ({ opacity: 0, x: d * 40, scale: 0.97 }),
    center: { opacity: 1, x: 0, scale: 1 },
    exit: (d: number) => ({ opacity: 0, x: d * -40, scale: 0.97 }),
  };

  return (
    <section className="os-section" id="reviews">
      <div className="wrap">
        <motion.div
          className="os-section__head"
          style={{ alignItems: "flex-start", textAlign: "left", marginBottom: "var(--spacing-40)" }}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="os-section__mono" style={{ color: "var(--color-graphite)", justifyContent: "flex-start", fontSize: "11px" }}>
            <span className="dot" style={{ background: "var(--color-volt)" }} />REVIEWS
          </p>
          <h2 className="t-heading-lg" style={{ color: "var(--color-ink)", marginTop: "var(--spacing-12)" }}>Kind words</h2>
        </motion.div>

        {/* Main featured review */}
        <div style={{ position: "relative", overflow: "hidden" }}>
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={`primary-${active}`}
              className="os-testimonial"
              custom={dir}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <blockquote className="os-testimonial__quote">
                &ldquo;{primary.quote}&rdquo;
              </blockquote>
              <div className="os-testimonial__author">
                <div className="os-testimonial__avatar">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={primary.avatar} alt={primary.name} />
                </div>
                <div>
                  <p className="os-testimonial__name">{primary.name}</p>
                  <p className="os-testimonial__role">{primary.role}</p>
                </div>
                <span className="badge-volt" style={{ marginLeft: "auto" }}>★ 5.0</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Dot indicators */}
        <div style={{ display: "flex", justifyContent: "center", gap: "8px", margin: "var(--spacing-20) 0 var(--spacing-16)" }}>
          {REVIEWS.map((_, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              aria-label={`Review ${i + 1}`}
              style={{
                width: i === active ? "24px" : "8px",
                height: "8px",
                borderRadius: "1600px",
                background: i === active ? "var(--color-ink)" : "rgba(32,29,29,0.2)",
                border: "none",
                cursor: "pointer",
                padding: 0,
                transition: "all 0.3s cubic-bezier(0.16,1,0.3,1)",
              }}
            />
          ))}
        </div>

        {/* Secondary review card */}
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ overflow: "hidden" }}>
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div
                key={`secondary-${active}`}
                custom={dir}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
                className="os-testimonial-sec"
              >
                <p className="os-testimonial-sec__quote">
                  &ldquo;{secondary.quote}&rdquo;
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-12)" }}>
                  <div className="os-testimonial__avatar" style={{ width: 40, height: 40 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={secondary.avatar} alt={secondary.name} />
                  </div>
                  <span style={{ fontSize: "16px", fontWeight: 600, color: "var(--color-ink)" }}>{secondary.name}</span>
                  <span style={{ fontSize: "14px", color: "var(--color-steel)" }}>{secondary.role}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Component ────────────────────────────────────────────────── */
export default function PortfolioClient() {


  /* Scroll reveal */
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    document.querySelectorAll(".os-reveal, .os-reveal-scale").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      {/* Google Fonts */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=Instrument+Sans:wght@400;500;600;700&family=Inter:wght@400;500;700&family=JetBrains+Mono:wght@400;700&display=swap"
        rel="stylesheet"
      />


      {/* ── Nav ── */}
      <nav className="os-nav">
        <div className="os-nav__left">
          <a href="#templates" className="os-nav__link">Templates</a>
          <a href="#how" className="os-nav__link">How it works</a>
        </div>
        <a href="#top" className="os-nav__logo-link" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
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
        </a>
        <div className="os-nav__right">
          <a href="/login" className="os-nav__link">Login</a>
          <a href={waUrl()} target="_blank" rel="noopener" className="btn-volt">Get started</a>
        </div>
      </nav>

      <main>
        {/* ══════════════════════════════════════════════════════════
           HERO
           ══════════════════════════════════════════════════════════ */}
        <section className="os-hero" id="top">
          <div className="wrap">
            {/* Badge */}
            <div className="os-hero__badge">
              <span className="badge-volt">✱ New templates added</span>
            </div>

            {/* Headline — word-by-word stagger reveal */}
            <h1 className="os-hero__headline t-display">
              {["Invitations", "that", "feel", "like"].map((word, i) => (
                <span className="word-wrap" key={i}>
                  <span className="word-inner">{word}</span>
                </span>
              ))}
              {" "}
              <span className="word-wrap">
                <span className="word-inner" style={{ color: "var(--color-volt)" }}>celebrations.</span>
              </span>
            </h1>

            {/* Sub-text */}
            <p className="os-hero__sub">
              Premium animated websites for weddings, birthdays, and baby showers.
              Your guests open a link — the magic begins.
            </p>

            {/* CTAs */}
            <div className="os-hero__cta">
              <a href={waUrl()} target="_blank" rel="noopener" className="btn-volt">Get started →</a>
              <a href="#templates" className="btn-ghost">Browse templates</a>
            </div>

            {/* Card fan — true Ferris-wheel arc */}
            <HeroCarousel />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
           MARQUEE
           ══════════════════════════════════════════════════════════ */}
        <div className="os-marquee" aria-hidden="true">
          <div className="os-marquee__track">
            {[...Array(2)].map((_, rep) => (
              <span key={rep} style={{ display: "contents" }}>
                {TAGS.map((tag, i) => (
                  <span key={`${rep}-${i}`} style={{ display: "contents" }}>
                    <span className="os-marquee__tag">{tag}</span>
                    <span className="os-marquee__sep">✦</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════
           FEATURES
           ══════════════════════════════════════════════════════════ */}
        <section className="os-section" id="features">
          <div className="wrap">
            <div className="os-section__head os-reveal">
              <p className="os-section__mono"><span className="dot" />Features</p>
              <h2 className="t-heading-sm">Everything your<br/>invite needs</h2>
            </div>
            <div className="os-features">
              {FEATURES.map((f, i) => (
                <div
                  key={i}
                  className={`os-feat os-reveal d${Math.min(i % 3, 3)}${f.featured ? " os-feat--featured" : ""}`}
                >
                  <div className="os-feat__top">
                    <span className="os-feat__icon">{f.icon}</span>
                    <p className="os-feat__mono"><span className="dot" />{f.mono}</p>
                  </div>
                  <h3 className="os-feat__title">{f.title}</h3>
                  <p className="os-feat__body">{f.body}</p>
                  {f.featured && (
                    <div className="os-feat__badge">Most loved</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
           TEMPLATE SHOWCASE
           ══════════════════════════════════════════════════════════ */}
        <TemplateShowcase />

        {/* ══════════════════════════════════════════════════════════
           TESTIMONIAL
           ══════════════════════════════════════════════════════════ */}
        <TestimonialSection />

        {/* ══════════════════════════════════════════════════════════
           COMPARISON
           ══════════════════════════════════════════════════════════ */}
        <section className="os-section" id="comparison" style={{ background: "rgba(32,29,29,0.02)", borderTop: "1px solid rgba(32,29,29,0.05)" }}>
          <div className="wrap">
            <motion.div 
              className="os-section__head" 
              style={{ textAlign: "center", marginBottom: "var(--spacing-60)" }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="os-section__mono" style={{ justifyContent: "center" }}><span className="dot" style={{ background: "var(--color-volt)" }} />Why Go Digital?</p>
              <h2 className="t-heading-sm">Paper vs Digital Invitations</h2>
            </motion.div>

            <div className="os-pillars">
              {/* Paper Pillar */}
              <motion.div 
                className="os-pillar os-pillar--paper"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <h3 className="os-pillar__title">Paper Invites</h3>
                <div className="os-pillar__price">₹5,000+</div>
                <div className="os-pillar__sub">Up to ₹50,000 depending on guest count.</div>
                
                <ul className="os-pillar__list">
                  <li className="os-pillar__item"><span className="os-pillar__icon">✕</span> 2–4 weeks delivery time</li>
                  <li className="os-pillar__item"><span className="os-pillar__icon">✕</span> No interactive features</li>
                  <li className="os-pillar__item"><span className="os-pillar__icon">✕</span> No RSVP dashboard</li>
                  <li className="os-pillar__item"><span className="os-pillar__icon">✕</span> Cannot be edited after printing</li>
                  <li className="os-pillar__item"><span className="os-pillar__icon">✕</span> Static (No background music)</li>
                  <li className="os-pillar__item"><span className="os-pillar__icon">✕</span> No Google Maps integration</li>
                </ul>
              </motion.div>

              {/* Digital Pillar */}
              <motion.div 
                className="os-pillar os-pillar--digital"
                initial={{ opacity: 0, scale: 0.96, y: 30 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
              >
                <h3 className="os-pillar__title">Smart Invites Digital</h3>
                <div className="os-pillar__price">Starts at ₹999</div>
                <div className="os-pillar__sub">One-time flat fee (customizations charged extra). Unlimited shares.</div>

                <ul className="os-pillar__list">
                  {[
                    "Instant delivery",
                    "Beautiful scroll animations",
                    "Real-time RSVP inbox",
                    "Editable anytime, anywhere",
                    "Curated background music",
                    "Interactive Google Maps link",
                    "100% Eco-friendly"
                  ].map((feat, i) => (
                    <motion.li 
                      key={i}
                      className="os-pillar__item"
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.5, delay: 0.3 + (i * 0.05) }}
                    >
                      <span className="os-pillar__icon">✓</span> {feat}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </div>
        </section>



        {/* ══════════════════════════════════════════════════════════
           HOW IT WORKS
           ══════════════════════════════════════════════════════════ */}
        <section className="os-section" id="how">
          <div className="wrap">
            <div className="os-section__head os-reveal">
              <p className="os-section__mono"><span className="dot" />Process</p>
              <h2 className="t-heading-sm">Ready in three steps</h2>
            </div>
            <div className="os-process">
              {PROCESS_STEPS.map((s, i) => (
                <motion.div 
                  key={i} 
                  className={`os-process-card ${s.themeClass}`}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.15 }}
                >
                  <p className="os-process-card__num">{s.n}</p>
                  <h3 className="os-process-card__title">{s.title}</h3>
                  <p className="os-process-card__body">{s.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
           FAQ SECTION
           ══════════════════════════════════════════════════════════ */}
        <section className="os-section" id="faq" style={{ paddingBottom: "var(--spacing-80)" }}>
          <div className="wrap" style={{ maxWidth: "800px" }}>
            <div className="os-section__head os-reveal" style={{ textAlign: "center", marginBottom: "var(--spacing-60)" }}>
              <p className="os-section__mono" style={{ justifyContent: "center" }}><span className="dot" />Support</p>
              <h2 className="t-heading-sm">Frequently asked questions</h2>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 0, borderTop: "1px solid rgba(0,0,0,0.1)" }}>
              {FAQS.map((faq, i) => (
                <FaqItem key={i} q={faq.q} a={faq.a} index={i} />
              ))}
            </div>
            
            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              style={{ textAlign: "center", marginTop: "var(--spacing-40)" }}
            >
              <p style={{ color: "var(--color-graphite)" }}>
                Have another question? <a href={waUrl()} target="_blank" rel="noopener" style={{ color: "var(--color-vermillion)", fontWeight: 600, textDecoration: "none" }}>Chat with us</a>
              </p>
            </motion.div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
           SEO ANCHOR SECTION — keyword-rich internal links
           Helps Google understand what we do beyond just the brand name
           ══════════════════════════════════════════════════════════ */}
        <section style={{ background: "#fff", borderTop: "1px solid rgba(32,29,29,0.06)" }}>
          <div className="wrap" style={{ padding: "var(--spacing-80) 0" }}>
            <div className="os-section__head os-reveal" style={{ marginBottom: "var(--spacing-64)", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
              <p className="os-section__mono"><span className="dot" />Invitation types</p>
              <h2 className="t-heading-sm">What we create for you</h2>
              <p style={{ maxWidth: "60ch", color: "var(--color-graphite)", marginTop: 16, fontSize: 18, lineHeight: 1.6 }}>
                From animated digital wedding invitations shared on WhatsApp to bilingual Telugu ceremony cards — every invitation is a custom website, not a PDF or image file.
              </p>
            </div>

            <style dangerouslySetInnerHTML={{__html: `
              .bento-grid {
                display: grid;
                grid-template-columns: 1fr;
                gap: 24px;
                margin-bottom: 64px;
              }
              @media (min-width: 800px) {
                .bento-grid {
                  grid-template-columns: repeat(3, 1fr);
                }
                .bento-item-0 { grid-column: span 2; }
                .bento-item-1 { grid-column: span 1; }
                .bento-item-2 { grid-column: span 1; }
                .bento-item-3 { grid-column: span 1; }
                .bento-item-4 { grid-column: span 1; }
              }
            `}} />

            <div className="bento-grid">
              {[
                {
                  href: "/digital-wedding-invitation",
                  icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>,
                  title: "Digital Wedding Invitation",
                  body: "Animated invitation websites for Indian weddings. Share on WhatsApp with one link. RSVP tracking and music included. Starts at ₹999.",
                  tag: "Most popular",
                },
                {
                  href: "/whatsapp-wedding-card",
                  icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>,
                  title: "WhatsApp Wedding Card",
                  body: "Share your entire animated wedding invitation on WhatsApp in one link. Works on every phone, no app needed.",
                  tag: null,
                },
                {
                  href: "/animated-wedding-invitation",
                  icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M3 5h4"/></svg>,
                  title: "Animated Wedding Invitation",
                  body: "Cinematic envelope reveals, parallax scrolling, and auto-playing music — your guests will feel the excitement before the wedding.",
                  tag: "Premium",
                },
                {
                  href: "/telugu-wedding-invitation",
                  icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>,
                  title: "Telugu Wedding Invitation",
                  body: "Bilingual Telugu & English digital invitations with muhurtham timings, Pellikoduku, Pellikuthuru and all traditional sections.",
                  tag: null,
                },
                {
                  href: "/birthday-invitation",
                  icon: <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>,
                  title: "Digital Birthday Invitation",
                  body: "Animated birthday invitations for all ages — kids parties, milestone birthdays, and adult celebrations. Delivered within 24 hours.",
                  tag: null,
                },
              ].map((item, i) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  className={`bento-item-${i}`}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  whileHover="hover"
                  style={{
                    display: "flex", flexDirection: "column", textDecoration: "none", color: "inherit",
                    border: "1px solid rgba(32,29,29,0.06)", borderRadius: 24,
                    padding: "32px", background: "#fff",
                    boxShadow: "0 12px 32px -12px rgba(0,0,0,0.04)",
                    position: "relative", overflow: "hidden",
                  }}
                >
                  <motion.div 
                    style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,81,56,0.03) 0%, rgba(255,81,56,0) 100%)", opacity: 0 }}
                    variants={{ hover: { opacity: 1 } }}
                    transition={{ duration: 0.3 }}
                  />
                  
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24, position: "relative", zIndex: 1 }}>
                    <motion.div 
                      variants={{ 
                        hover: { 
                          y: -8, 
                          rotate: [-4, 4, -2, 0], 
                          scale: 1.15,
                          color: "#FF5138",
                          transition: { duration: 0.6, ease: "easeOut" }
                        } 
                      }}
                      style={{ color: "var(--color-ink)", transformOrigin: "bottom left" }}
                    >
                      {item.icon}
                    </motion.div>
                    {item.tag && (
                      <motion.span 
                        variants={{ hover: { scale: 1.05 } }}
                        style={{ fontSize: 11, fontFamily: "var(--font-mono)", background: "#FF5138", color: "#fff", padding: "4px 12px", borderRadius: 100, letterSpacing: "0.05em", fontWeight: 600 }}
                      >
                        {item.tag}
                      </motion.span>
                    )}
                  </div>
                  <h3 style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em", color: "var(--color-ink)", marginBottom: 12, position: "relative", zIndex: 1 }}>{item.title}</h3>
                  <p style={{ fontSize: 15, color: "var(--color-graphite)", lineHeight: 1.6, marginBottom: 24, position: "relative", zIndex: 1, flex: 1, maxWidth: i === 0 ? "80%" : "100%" }}>{item.body}</p>
                  
                  <motion.div 
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 14, color: "#FF5138", fontWeight: 600, position: "relative", zIndex: 1, marginTop: "auto" }}
                    variants={{ hover: { x: 4 } }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    Learn more 
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  </motion.div>
                </motion.a>
              ))}
            </div>

            <p style={{ margin: "0 auto", textAlign: "center", fontSize: 15, color: "var(--color-graphite)", maxWidth: "800px", lineHeight: 1.65 }}>
              Smart Invites creates <strong>digital invitation websites</strong> — not PDFs or images — for <strong>weddings, birthdays, baby showers, engagements, and housewarmings</strong> across India.
              We serve couples in <strong>Hyderabad, Bengaluru, Mumbai, Delhi, Chennai, Pune, Visakhapatnam, Vijayawada</strong> and all major cities.
              Every invitation includes animated scroll effects, background music, RSVP tracking, and a Google Maps link.
              Delivered within 24 hours via WhatsApp. <br/><br/>
              <a href={waUrl()} target="_blank" rel="noopener" style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#fff", background: "#FF5138", textDecoration: "none", fontWeight: 600, padding: "10px 24px", borderRadius: "100px" }}>
                Order now <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </a>
            </p>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
           CTA BAND
           ══════════════════════════════════════════════════════════ */}
        <section className="os-section" style={{ paddingBottom: "var(--spacing-80)" }}>
          <div className="wrap">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={{
                hidden: { opacity: 0, y: 40, scale: 0.98 },
                visible: { 
                  opacity: 1, 
                  y: 0, 
                  scale: 1,
                  transition: { 
                    duration: 0.8, 
                    ease: [0.16, 1, 0.3, 1],
                    staggerChildren: 0.15 
                  } 
                }
              }}
              style={{
                background: "var(--color-ink)",
                color: "var(--surface-canvas)",
                textAlign: "center",
                padding: "clamp(60px, 8vw, 100px) clamp(20px, 4vw, 40px)",
                borderRadius: "var(--radius-full)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                boxShadow: "0 24px 48px -12px rgba(0,0,0,0.15)"
              }}
            >
              <motion.div 
                variants={{
                  hidden: { opacity: 0, y: 20, scale: 0.8 },
                  visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", damping: 12, stiffness: 100 } }
                }}
              >
                <p className="os-section__mono" style={{ color: "var(--color-volt)", justifyContent: "center", marginBottom: "var(--spacing-20)" }}>
                  <span className="dot" />READY?
                </p>
              </motion.div>

              <div style={{ overflow: "hidden", marginBottom: "var(--spacing-16)" }}>
                <motion.h2 
                  className="t-heading-sm" 
                  style={{ color: "#fff", margin: 0 }}
                  variants={{
                    hidden: { y: "100%", opacity: 0 },
                    visible: { y: "0%", opacity: 1, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
                  }}
                >
                  Your celebration deserves a beautiful invitation
                </motion.h2>
              </div>

              <motion.p 
                style={{ fontSize: "var(--text-body)", color: "rgba(244,244,244,0.65)", maxWidth: "42ch", margin: "0 auto var(--spacing-40)" }}
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1, transition: { duration: 1 } }
                }}
              >
                Send us a message on WhatsApp. We&apos;ll have your invitation live within 24 hours.
              </motion.p>

              <motion.div 
                style={{ display: "flex", gap: "var(--spacing-16)", justifyContent: "center", flexWrap: "wrap" }}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { type: "spring", damping: 15, stiffness: 150 } }
                }}
              >
                <motion.a 
                  href={waUrl()} 
                  target="_blank" 
                  rel="noopener" 
                  className="btn-wa"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{ borderRadius: "100px", display: "inline-flex", alignItems: "center", gap: "8px", padding: "14px 28px", fontWeight: 600 }}
                  onClick={() => trackWhatsAppClick()}
                >
                  <svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.8 14.06c-.24.68-1.42 1.32-1.95 1.36-.5.04-.97.22-3.27-.68-2.76-1.09-4.5-3.92-4.64-4.1-.13-.18-1.1-1.47-1.1-2.8 0-1.33.7-1.98.95-2.25.24-.27.53-.34.7-.34.18 0 .35 0 .5.01.16.01.38-.06.59.45.24.59.81 2.03.88 2.18.07.15.12.32.02.5-.09.18-.14.29-.27.45-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.27.71 1.17 1.53 1.9 1.05.94 1.94 1.23 2.21 1.37.27.14.43.12.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.22.61-.13.25.09 1.6.75 1.87.89.27.14.45.2.52.32.07.11.07.64-.17 1.32z"/></svg>
                  Chat on WhatsApp
                </motion.a>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link 
                    href="/#templates" 
                    className="btn-ghost" 
                    style={{ color: "rgba(244,244,244,0.9)", borderColor: "rgba(244,244,244,0.3)", borderRadius: "100px", padding: "14px 28px" }}
                  >
                    Browse templates →
                  </Link>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ══════════════════════════════════════════════════════════
         FOOTER
         ══════════════════════════════════════════════════════════ */}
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
    </>
  );
}
