"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { InviteData, WeddingEvent } from "@/lib/types";
import "./styles.css";

// ─── Translation helper ───────────────────────────────────────────────────────
const T = {
  en: {
    together: "Together with their families",
    invited:  "You are cordially invited",
    open:     "Open Invitation",
    saveDate: "Save the Date",
    groom:    "The Groom",
    bride:    "The Bride",
    ourJourney: "Our Journey",
    ourStory:   "Our Story",
    counting:   "Counting Down",
    untilIDo:   "Until We Say I Do",
    days: "Days", hours: "Hours", mins: "Minutes", secs: "Seconds",
    aSurprise:  "A Little Surprise",
    scratch:    "Scratch to Reveal",
    scratchHint:"Scratch here",
    revealAgain:"Reveal Again",
    scratchNote:"Scratch the card to unveil our wedding date",
    celebrations:"The Celebrations",
    events:     "Wedding Events",
    where:      "Where",
    venue:      "The Venue",
    openMaps:   "Open in Maps",
    memories:   "Memories",
    moments:    "Moments",
    contact:    "Get in Touch",
    enquiries:  "For Enquiries",
    respond:    "Kindly Respond",
    joinUs:     "Will You Join Us?",
    yourName:   "Your name",
    guestCount: "Number of guests",
    willAttend: "Will you attend?",
    yes:        "Joyfully accept",
    no:         "Regretfully decline",
    note:       "A note for the couple...",
    sendRsvp:   "Send RSVP",
    thanks:     "Thank you! We can't wait to celebrate with you.",
    blessing:   "A Blessing",
    seeYou:     "See You There",
  },
  te: {
    together: "ఇరు కుటుంబాల సమక్షంలో",
    invited:  "మిమ్మల్ని సాదరంగా ఆహ్వానిస్తున్నాము",
    open:     "ఆహ్వానం తెరవండి",
    saveDate: "శుభ లేఖ",
    groom:    "వరుడు",
    bride:    "వధువు",
    ourJourney: "మా ప్రయాణం",
    ourStory:   "మా కథ",
    counting:   "ఎదురుచూపులు",
    untilIDo:   "శుభ ముహూర్తానికి",
    days: "రోజులు", hours: "గంటలు", mins: "నిమిషాలు", secs: "క్షణాలు",
    aSurprise:  "ఒక చిన్న ఆశ్చర్యం",
    scratch:    "గీసి చూడండి",
    scratchHint:"ఇక్కడ గీయండి",
    revealAgain:"మళ్ళీ చూడండి",
    scratchNote:"మా వివాహ తేదీని చూడటానికి కార్డును గీయండి",
    celebrations:"వేడుకలు",
    events:     "వివాహ వేడుకలు",
    where:      "ప్రదేశం",
    venue:      "వేదిక",
    openMaps:   "మ్యాప్‌లో చూడండి",
    memories:   "జ్ఞాపకాలు",
    moments:    "మధుర క్షణాలు",
    contact:    "సంప్రదించండి",
    enquiries:  "వివరాల కోసం",
    respond:    "దయచేసి తెలియజేయండి",
    joinUs:     "మీరు వస్తారా?",
    yourName:   "మీ పేరు",
    guestCount: "అతిథుల సంఖ్య",
    willAttend: "మీరు హాజరవుతారా?",
    yes:        "సంతోషంగా వస్తాను",
    no:         "క్షమించండి, రాలేను",
    note:       "నవదంపతులకు సందేశం...",
    sendRsvp:   "నిర్ధారించండి",
    thanks:     "ధన్యవాదాలు! మిమ్మల్ని కలవడానికి ఎదురుచూస్తున్నాము.",
    blessing:   "ఆశీర్వచనం",
    seeYou:     "కలుద్దాం",
  },
};

type Lang = "en" | "te";

// ─── Countdown hook ───────────────────────────────────────────────────────────
function useCountdown(dateStr: string, timeStr?: string) {
  const [time, setTime] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    const target = new Date(`${dateStr} ${timeStr ?? "00:00"}`);
    const tick = () => {
      const diff = target.getTime() - Date.now();
      if (diff <= 0) { setTime({ d: 0, h: 0, m: 0, s: 0 }); return; }
      setTime({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [dateStr, timeStr]);

  return time;
}

// ─── Scratch card hook ────────────────────────────────────────────────────────
function useScratch(enabled: boolean) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRef   = useRef<HTMLDivElement>(null);
  const hintRef   = useRef<HTMLDivElement>(null);
  const isDown    = useRef(false);
  const revealed  = useRef(false);

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const card   = cardRef.current;
    if (!canvas || !card) return;
    const ctx  = canvas.getContext("2d");
    if (!ctx) return;
    const rect = card.getBoundingClientRect();
    const dpr  = window.devicePixelRatio || 1;
    canvas.width  = rect.width  * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    g.addColorStop(0, "#e7c873"); g.addColorStop(0.5, "#caa24a"); g.addColorStop(1, "#9a7424");
    ctx.fillStyle = g; ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = "rgba(94,15,31,.18)";
    for (let y = 12; y < rect.height; y += 22)
      for (let x = 12; x < rect.width; x += 22) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalCompositeOperation = "destination-out";
    if (hintRef.current) hintRef.current.style.display = "block";
    revealed.current = false;
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) paint(); });
    }, { threshold: 0.2 });
    if (cardRef.current) io.observe(cardRef.current);
    return () => io.disconnect();
  }, [enabled, paint]);

  const pos = (e: MouseEvent | TouchEvent) => {
    const canvas = canvasRef.current!;
    const r = canvas.getBoundingClientRect();
    const p = "touches" in e ? e.touches[0] : e;
    return { x: p.clientX - r.left, y: p.clientY - r.top };
  };

  const scratchAt = (x: number, y: number) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
    if (hintRef.current) hintRef.current.style.display = "none";
  };

  const autoReveal = () => {
    if (revealed.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0;
    for (let i = 3; i < img.data.length; i += 200) if (img.data[i] === 0) clear++;
    if (clear / (img.data.length / 4 / 50) > 0.5) {
      revealed.current = true;
      canvas.style.transition = "opacity .7s ease";
      canvas.style.opacity = "0";
    }
  };

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onDown  = (e: MouseEvent | TouchEvent) => { isDown.current = true;  const p = pos(e); scratchAt(p.x, p.y); e.preventDefault(); };
    const onMove  = (e: MouseEvent | TouchEvent) => { if (!isDown.current) return; const p = pos(e); scratchAt(p.x, p.y); e.preventDefault(); };
    const onUp    = () => { if (!isDown.current) return; isDown.current = false; autoReveal(); };
    canvas.addEventListener("mousedown",  onDown);
    canvas.addEventListener("mousemove",  onMove);
    window.addEventListener("mouseup",   onUp);
    canvas.addEventListener("touchstart", onDown, { passive: false });
    canvas.addEventListener("touchmove",  onMove, { passive: false });
    canvas.addEventListener("touchend",   onUp);
    return () => {
      canvas.removeEventListener("mousedown",  onDown);
      canvas.removeEventListener("mousemove",  onMove);
      window.removeEventListener("mouseup",   onUp);
      canvas.removeEventListener("touchstart", onDown);
      canvas.removeEventListener("touchmove",  onMove);
      canvas.removeEventListener("touchend",   onUp);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  const reset = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.style.opacity = "1";
    const ctx = canvas.getContext("2d")!;
    ctx.globalCompositeOperation = "source-over";
    paint();
  };

  return { canvasRef, cardRef, hintRef, reset };
}

// ─── Music player hook ────────────────────────────────────────────────────────
function useMusicPlayer(src?: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!src) return;
    audioRef.current = new Audio(src);
    audioRef.current.loop = true;
    return () => { audioRef.current?.pause(); };
  }, [src]);

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) { audioRef.current.pause(); setPlaying(false); }
    else         { audioRef.current.play().catch(() => {}); setPlaying(true); }
  };

  return { playing, toggle };
}

// ─── Main template component ──────────────────────────────────────────────────
export default function WeddingRoyal({ data }: { data: InviteData }) {
  const lang = (data.lang === "te" ? "te" : "en") as Lang;
  const t    = T[lang];
  const { couple, ceremony, venue, events, story, contacts, assets, features } = data;

  // State
  const [isOpen,     setIsOpen]     = useState(false);
  const [siteVisible,setSiteVisible]= useState(false);
  const [siteLift,   setSiteLift]   = useState(false);
  const [rsvpDone,   setRsvpDone]   = useState(false);
  const [activeLang, setActiveLang] = useState<Lang>(lang);

  const t2 = T[activeLang]; // current UI language

  // Countdown
  const countdown = useCountdown(ceremony.date, ceremony.muhurtham ?? ceremony.time);

  // Scratch card
  const scratch = useScratch(features?.scratchCard ?? false);

  // Music
  const music = useMusicPlayer(features?.music ? assets?.music : undefined);

  // Scroll reveal
  useEffect(() => {
    if (!siteVisible) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.14 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [siteVisible]);

  const openEnvelope = () => {
    if (isOpen) return;
    setIsOpen(true);
    setSiteVisible(true);
    document.body.style.overflow = "hidden";
    setTimeout(() => { setSiteLift(true); }, 700);
    setTimeout(() => { document.body.style.overflow = "auto"; }, 1900);
  };

  const initials = `${couple.groom[0]}&${couple.bride[0]}`;
  const names    = `${couple.groom} & ${couple.bride}`;

  const pad = (n: number) => String(n).padStart(2, "0");

  // Featured event (wedding ceremony)
  const featuredEvent = events?.find((e) => e.featured);
  const otherEvents   = events?.filter((e) => !e.featured) ?? [];

  return (
    <div className={activeLang === "te" ? "lang-te" : "lang-en"}>
      {/* Google Fonts */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Great+Vibes&family=Jost:wght@300;400;500&family=Noto+Serif+Telugu:wght@400;600;700&family=Noto+Sans+Telugu:wght@300;400;500&display=swap');`}</style>

      {/* ── Envelope Intro ── */}
      <div className={`intro${isOpen ? " opening done" : ""}`} id="intro">
        <div className="env-wrap">
          <div className="envelope">
            <div className="env-body">
              <div className="env-letter">
                <span className="l-sub">{t2.together}</span>
                <span className="l-names">{names}</span>
                <span className="l-date">{ceremony.date}</span>
              </div>
            </div>
            <div className="env-flap">
              <svg viewBox="0 0 300 100" preserveAspectRatio="none">
                <polygon points="0,0 300,0 150,92" fill="#6c1228" stroke="#caa24a" strokeWidth="2"/>
                <polygon points="10,4 290,4 150,82" fill="none" stroke="rgba(202,162,74,.4)" strokeWidth="1"/>
              </svg>
            </div>
            <div className="env-seal">{initials}</div>
          </div>
          <div className="intro-cta">
            <span className="ic-line">{t2.invited}</span>
            <button className="open-btn" onClick={openEnvelope}>{t2.open}</button>
          </div>
        </div>
      </div>

      {/* ── Top Bar ── */}
      <header className="topbar">
        <span className="brand">{initials}</span>
        {features?.bilingual && (
          <div className="lang-toggle">
            <button className={`lang-seg${activeLang === "te" ? " active" : ""}`} onClick={() => setActiveLang("te")}>తెలుగు</button>
            <button className={`lang-seg${activeLang === "en" ? " active" : ""}`} onClick={() => setActiveLang("en")}>English</button>
          </div>
        )}
        {features?.music && assets?.music && (
          <button onClick={music.toggle} style={{ background: "none", border: "1px solid var(--gold)", borderRadius: "50%", width: 32, height: 32, color: "var(--gold-l)", cursor: "pointer", fontSize: "1rem" }}>
            {music.playing ? "⏸" : "♪"}
          </button>
        )}
      </header>

      {/* ── Gold Corner Frame ── */}
      <div className="frame" aria-hidden="true">
        <i className="fc tl"/><i className="fc tr"/>
        <i className="fc bl"/><i className="fc br"/>
      </div>

      {/* ── Site (revealed after envelope open) ── */}
      <main className={`site${siteVisible ? " show" : ""}${siteLift ? " lift" : ""}`} id="site" aria-hidden={!siteVisible}>

        {/* HERO */}
        <section className="hero">
          <div className="hero-arch">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="arch-img" src="/template-assets/royal/arch.svg" alt="" aria-hidden="true"/>
            {assets?.coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="couple-img" src={assets.coverImage} alt={`${couple.groom} and ${couple.bride}`}/>
            )}
          </div>
          <p className="hero-blessing">॥ Shubhamastu ॥</p>
          <p className="hero-label">{t2.saveDate}</p>
          <h1 className="hero-names">{names}</h1>
          <p className="hero-date">{ceremony.day ? `${ceremony.day} · ` : ""}{ceremony.date}</p>
          <p className="hero-venue">{venue.name} · {venue.address.split(",")[1]?.trim() ?? venue.address}</p>
          <div className="scroll-hint" aria-hidden="true"><span/></div>
        </section>

        {/* WELCOME */}
        <section className="section" id="welcome">
          <div className="sec-head reveal">
            <p className="sec-kicker">{t2.invited}</p>
            <h2 className="sec-title">{t2.joinUs}</h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="divider" src="/template-assets/royal/divider.svg" alt=""/>
          </div>
          <div className="panel reveal">
            <p className="welcome-text">
              {t2.together},<br/>we joyfully invite you to share in<br/>the celebration of our wedding<br/>as we begin our journey together.
            </p>
            <div className="families">
              <div className="fam">
                <p className="role">{t2.groom}</p>
                <h3>{couple.groom}</h3>
                {couple.groomParents && <p>{couple.groomParents}</p>}
              </div>
              <span className="fam-amp">&amp;</span>
              <div className="fam">
                <p className="role">{t2.bride}</p>
                <h3>{couple.bride}</h3>
                {couple.brideParents && <p>{couple.brideParents}</p>}
              </div>
            </div>
          </div>
        </section>

        {/* STORY */}
        {features?.story && story && story.length > 0 && (
          <section className="section alt" id="story">
            <div className="sec-head reveal">
              <p className="sec-kicker">{t2.ourJourney}</p>
              <h2 className="sec-title">{t2.ourStory}</h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="divider" src="/template-assets/royal/divider.svg" alt=""/>
            </div>
            <div className="timeline">
              {story.map((beat, i) => (
                <div key={i} className="tl-item reveal">
                  <span className="dot"/>
                  <p className="yr">{beat.year}</p>
                  <h3>{beat.title}</h3>
                  <p>{beat.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* COUNTDOWN */}
        {features?.countdown && (
          <section className="section" id="countdown">
            <div className="sec-head reveal">
              <p className="sec-kicker">{t2.counting}</p>
              <h2 className="sec-title">{t2.untilIDo}</h2>
            </div>
            <div className="cd-banner reveal">
              <div className="cd-unit"><span>{pad(countdown.d)}</span><label>{t2.days}</label></div>
              <i className="cd-sep">:</i>
              <div className="cd-unit"><span>{pad(countdown.h)}</span><label>{t2.hours}</label></div>
              <i className="cd-sep">:</i>
              <div className="cd-unit"><span>{pad(countdown.m)}</span><label>{t2.mins}</label></div>
              <i className="cd-sep">:</i>
              <div className="cd-unit"><span>{pad(countdown.s)}</span><label>{t2.secs}</label></div>
            </div>
          </section>
        )}

        {/* SCRATCH CARD */}
        {features?.scratchCard && (
          <section className="section alt" id="scratch">
            <div className="sec-head reveal">
              <p className="sec-kicker">{t2.aSurprise}</p>
              <h2 className="sec-title">{t2.scratch}</h2>
              <p className="sec-note">{t2.scratchNote}</p>
            </div>
            <div className="reveal">
              <div className="scratch-card" ref={scratch.cardRef} id="scratchCard">
                <div className="scratch-reveal">
                  <span className="sr-deco">{t2.saveDate}</span>
                  <span className="sr-day">{ceremony.day ?? ""}</span>
                  <span className="sr-date">{ceremony.date.split(" ")[0]}</span>
                  <span className="sr-month">{ceremony.date.split(" ").slice(1).join(" ")}</span>
                  <span className="sr-time">{t2.saveDate} · {ceremony.muhurtham ?? ceremony.time}</span>
                </div>
                <canvas className="scratch-canvas" ref={scratch.canvasRef} id="scratchCanvas"/>
                <div className="scratch-hint" ref={scratch.hintRef} id="scratchHint">{t2.scratchHint}</div>
              </div>
              <button className="reset-scratch" onClick={scratch.reset}>{t2.revealAgain}</button>
            </div>
          </section>
        )}

        {/* EVENTS */}
        {events && events.length > 0 && (
          <section className="section" id="events">
            <div className="sec-head reveal">
              <p className="sec-kicker">{t2.celebrations}</p>
              <h2 className="sec-title">{t2.events}</h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="divider" src="/template-assets/royal/divider.svg" alt=""/>
            </div>
            <div className="events">
              {otherEvents.map((ev, i) => <EventCard key={i} event={ev} lang={activeLang}/>)}
              {featuredEvent && <EventCard event={featuredEvent} lang={activeLang} featured/>}
            </div>
          </section>
        )}

        {/* VENUE */}
        <section className="section alt" id="venue">
          <div className="sec-head reveal">
            <p className="sec-kicker">{t2.where}</p>
            <h2 className="sec-title">{t2.venue}</h2>
          </div>
          <div className="panel venue-card reveal">
            <h3>{venue.name}</h3>
            <p>{venue.address}</p>
            {venue.mapUrl && (
              <a className="venue-btn" href={venue.mapUrl} target="_blank" rel="noopener noreferrer">{t2.openMaps}</a>
            )}
          </div>
        </section>

        {/* GALLERY */}
        {features?.gallery && assets?.gallery && assets.gallery.length > 0 && (
          <section className="section" id="gallery">
            <div className="sec-head reveal">
              <p className="sec-kicker">{t2.memories}</p>
              <h2 className="sec-title">{t2.moments}</h2>
            </div>
            <div className="gallery reveal">
              {assets.gallery.slice(0, 6).map((src, i) => (
                <div key={i} className={`g-item${i === 0 || i === 4 ? " tall" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${names} — photo ${i + 1}`} loading="lazy"/>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CONTACTS */}
        {contacts && contacts.length > 0 && (
          <section className="section alt" id="contact">
            <div className="sec-head reveal">
              <p className="sec-kicker">{t2.contact}</p>
              <h2 className="sec-title">{t2.enquiries}</h2>
            </div>
            <div className="contact-grid reveal">
              {contacts.map((c, i) => (
                <div key={i} className="contact-card">
                  <p className="c-role">{c.role}</p>
                  <h3>{c.name}</h3>
                  {c.phone && <a href={`tel:${c.phone}`}>{c.phone}</a>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* RSVP */}
        {features?.rsvp && (
          <section className="section" id="rsvp">
            <div className="sec-head reveal">
              <p className="sec-kicker">{t2.respond}</p>
              <h2 className="sec-title">{t2.joinUs}</h2>
            </div>
            <form className="rsvp-form reveal" onSubmit={(e) => { e.preventDefault(); setRsvpDone(true); }}>
              <input type="text"   required placeholder={t2.yourName}   aria-label={t2.yourName}/>
              <input type="number" required placeholder={t2.guestCount} aria-label={t2.guestCount} min="1"/>
              <select required aria-label={t2.willAttend}>
                <option value="">{t2.willAttend}</option>
                <option value="yes">{t2.yes}</option>
                <option value="no">{t2.no}</option>
              </select>
              <textarea rows={3} placeholder={t2.note} aria-label={t2.note}/>
              <button type="submit" className="rsvp-btn">{t2.sendRsvp}</button>
              {rsvpDone && <p className="rsvp-thanks show">{t2.thanks}</p>}
            </form>
          </section>
        )}

        {/* BLESSING */}
        <section className="section alt" id="blessing">
          <div className="blessing reveal">
            <p className="sec-kicker">{t2.blessing}</p>
            <p className="bl-deco">❖</p>
            <p className="bl-quote">
              Two hearts, one journey —<br/>
              blessed by family,<br/>
              united by love.
            </p>
            <p className="bl-from">With love & blessings from both families</p>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="footer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="f-deco" src="/template-assets/royal/divider.svg" alt=""/>
          <p className="f-bless">{t2.seeYou}</p>
          <p className="f-names">{names}</p>
          <p className="f-date">{ceremony.date.replace(/ /g, " · ")}</p>
          {couple.hashtag && <p className="f-tag">{venue.address.split(",").slice(-2).join(",").trim()} · {couple.hashtag}</p>}
        </footer>

      </main>
    </div>
  );
}

// ─── Event card sub-component ─────────────────────────────────────────────────
const EVENT_ICONS: Record<string, string> = {
  mehendi: "✿", haldi: "☀", sangeet: "♩", reception: "❤", wedding: "❖", default: "✦",
};

function EventCard({ event, featured }: { event: WeddingEvent; lang: Lang; featured?: boolean }) {
  const iconKey = Object.keys(EVENT_ICONS).find((k) => event.name.toLowerCase().includes(k)) ?? "default";
  return (
    <div className={`event reveal${featured ? " feature" : ""}`}>
      <div className="event-ic" aria-hidden="true">{EVENT_ICONS[iconKey]}</div>
      <div>
        <h3>{event.name}</h3>
        <p className="when">{event.date} · {event.time}</p>
        {event.note && <p>{event.note}</p>}
      </div>
    </div>
  );
}
