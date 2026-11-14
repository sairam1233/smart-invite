"use client";

// Mangalmay — Maroon & Gold wedding invitation.
// Ported from public/templates/Mangalmay-Maroon-Gold (static showcase) into a
// data-driven React template: every client-facing string comes from invite.json.

import { useEffect, useRef, useState } from "react";
import type { InviteData } from "@/lib/types";
import RSVPForm from "@/components/shared/RSVPForm";
import "./styles.css";

const A = "/templates/Mangalmay-Maroon-Gold/assets";

// Optional per-client copy block (`"card": {...}` in invite.json)
interface CardCopy {
  mantra?: string;
  lead?: string;
  inviteNote?: string;
  note?: string; // short line under the details card, e.g. "Lunch follows"
  invitedBy?: string[];
  compliments?: string;
  footerPlace?: string;
}

type Remaining = { d: number; h: number; m: number; s: number; done: boolean };

function remaining(target: number): Remaining {
  const diff = target - Date.now();
  if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0, done: true };
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
    done: false,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Calendar-tile parts for the ceremony, always in Indian time (same on server & client). */
function dateTile(iso?: string) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const part = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o }).format(d);
  return { day: part({ day: "numeric" }), month: part({ month: "short" }), year: part({ year: "numeric" }), weekday: part({ weekday: "long" }) };
}

/** Google Calendar "add event" link. The end time is an assumption (+3h) since only the start is known. */
function calendarUrl(data: InviteData) {
  const start = data.ceremony.timestamp ? new Date(data.ceremony.timestamp) : null;
  if (!start || Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + 3 * 3600_000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `${data.couple.groom} & ${data.couple.bride} — Wedding`,
    dates: `${fmt(start)}/${fmt(end)}`,
    location: `${data.venue.name}, ${data.venue.address}`,
    details: data.ceremony.muhurtham ? `Sumuhurtham ${data.ceremony.time} · ${data.ceremony.muhurtham}` : "",
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

// Petal shower — fixed pseudo-random layout so every render is identical.
const PETALS = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  delay: ((i * 53) % 18) / 10,
  dur: 4.2 + ((i * 29) % 20) / 10,
  size: 10 + ((i * 17) % 9),
  drift: ((i * 41) % 60) - 30,
  kind: i % 3 === 0 ? "jasmine" : "marigold",
}));

/** Message shown in place of the countdown once the muhurtham has passed. */
function afterMuhurthamMessage(data: InviteData): string {
  // TODO(human): decide what guests see after the wedding time has passed.
  return "";
}

export default function WeddingMangalmay({ data }: { data: InviteData }) {
  const { couple, ceremony, venue, events = [], assets = {}, features = {} } = data;
  const card = (data.card ?? {}) as CardCopy;
  const mantra = card.mantra ?? "|| Shree Ganeshaya Namah ||";
  // "A · B · C" → separate words that wrap as whole words (no stray leading "·")
  const mantraWords = mantra.split("·").map((w) => <span key={w}>{w.trim()}</span>);
  // `"lead": ""` in invite.json hides the line (for cards that don't have one)
  const coverLead = card.lead ?? "With the blessings of our families";
  const heroLead = card.lead ?? "With the blessings of our beloved family and friends";

  const [opened, setOpened] = useState(false);
  const [introGone, setIntroGone] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [cd, setCd] = useState<Remaining | null>(null);
  const [petals, setPetals] = useState(false);
  const [shared, setShared] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Lock page scroll until the cover is opened
  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [opened]);

  // Scroll reveal
  useEffect(() => {
    const els = rootRef.current?.querySelectorAll<HTMLElement>(".mgm-reveal") ?? [];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("mgm-in"); io.unobserve(e.target); }
      }),
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Countdown (client-only to avoid hydration mismatch)
  useEffect(() => {
    if (!ceremony.timestamp) return;
    const target = new Date(ceremony.timestamp).getTime();
    if (Number.isNaN(target)) return;
    const tick = () => setCd(remaining(target));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [ceremony.timestamp]);

  // Paisley parallax
  useEffect(() => {
    const els = rootRef.current?.querySelectorAll<HTMLElement>("[data-par]") ?? [];
    let ticking = false;
    const run = () => {
      const vh = innerHeight;
      els.forEach((el) => {
        const sp = parseFloat(el.dataset.par || "0");
        const r = el.getBoundingClientRect();
        const off = r.top + r.height / 2 - vh / 2;
        el.style.transform = `translateY(${(-off * sp).toFixed(1)}px) rotate(${el.classList.contains("mgm-p2") ? 168 : -12}deg)`;
      });
      // gold reading-progress hairline
      const max = document.documentElement.scrollHeight - innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
      ticking = false;
    };
    const onScroll = () => { if (!ticking) { requestAnimationFrame(run); ticking = true; } };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  const openInvite = () => {
    setOpened(true);
    setTimeout(() => setIntroGone(true), 1100);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPetals(true);
      setTimeout(() => setPetals(false), 8000);
    }
    navigator.vibrate?.(12); // tiny haptic tick on Android
    const bgm = audioRef.current;
    if (bgm && features.music !== false) {
      bgm.volume = 0;
      bgm.play().then(() => {
        setPlaying(true);
        let v = 0;
        const f = setInterval(() => { v += 0.04; bgm.volume = Math.min(v, 0.6); if (v >= 0.6) clearInterval(f); }, 80);
      }).catch(() => { /* autoplay blocked; guest can tap the music button */ });
    }
  };

  const toggleMusic = () => {
    const bgm = audioRef.current;
    if (!bgm) return;
    if (bgm.paused) {
      bgm.volume = 0.6;
      bgm.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); // e.g. file failed to load
    }
    else { bgm.pause(); setPlaying(false); }
  };

  const shareInvite = async () => {
    const text = `${couple.groom} & ${couple.bride} — Wedding Invitation · ${ceremony.day ?? ""} ${ceremony.date}`.trim();
    const url = location.href;
    try {
      if (navigator.share) { await navigator.share({ title: text, text, url }); return; }
    } catch (err) {
      // Closing the share sheet is an AbortError — stop there. Any other failure falls back to WhatsApp.
      if (err instanceof DOMException && err.name === "AbortError") return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, "_blank", "noopener");
    setShared("Opening WhatsApp…");
  };

  const tile = dateTile(ceremony.timestamp);
  const calUrl = calendarUrl(data);
  const dateLine = [ceremony.day, ceremony.date].filter(Boolean).join(" · ");
  const doneMessage = cd?.done ? afterMuhurthamMessage(data) : "";

  return (
    <div className="mgm" ref={rootRef}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500&family=Jost:wght@300;400;500;600&display=swap');`}</style>

      {/* ============ OPENING COVER ============ */}
      {!introGone && (
        <div className={`mgm-intro${opened ? " mgm-done" : ""}`}>
          <div className="mgm-intro-card">
            <img className="mgm-ic-corner mgm-ic-tl" src={`${A}/corner.svg`} alt="" />
            <img className="mgm-ic-corner mgm-ic-tr" src={`${A}/corner.svg`} alt="" />
            <img className="mgm-ic-corner mgm-ic-bl" src={`${A}/corner.svg`} alt="" />
            <img className="mgm-ic-corner mgm-ic-br" src={`${A}/corner.svg`} alt="" />
            <div className="mgm-intro-inner">
              <img className="mgm-intro-ganesha" src={`${A}/ganesha.svg`} alt="Shree Ganesha" />
              <span className="mgm-intro-mantra">{mantraWords}</span>
              {coverLead && <span className="mgm-intro-bless">{coverLead}</span>}
              <span className="mgm-intro-sub">Wedding Invitation</span>
              <h1 className="mgm-intro-title mgm-foil">
                <span>{couple.groom}</span>
                <em>&amp;</em>
                <span>{couple.bride}</span>
              </h1>
              <span className="mgm-intro-date">{dateLine}</span>
              <button className="mgm-open-btn" onClick={openInvite}>Open Invitation</button>
            </div>
          </div>
        </div>
      )}

      <div className="mgm-progress" ref={progressRef} aria-hidden="true" />

      {petals && (
        <div className="mgm-petals" aria-hidden="true">
          {PETALS.map((p, i) => (
            <i
              key={i}
              className={`mgm-petal mgm-petal-${p.kind}`}
              style={{
                left: `${p.left}%`, width: p.size, height: p.size * 1.4,
                animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`,
                ["--drift" as string]: `${p.drift}px`,
              }}
            />
          ))}
        </div>
      )}

      {assets.music && features.music !== false && (
        <button className={`mgm-music-btn${playing ? " mgm-playing" : ""}`} onClick={toggleMusic} aria-label="Toggle music">
          <span className="mgm-eq"><i /><i /><i /><i /></span>
        </button>
      )}

      <div className="mgm-frame" aria-hidden="true">
        <img className="mgm-fc mgm-fc-tl" src={`${A}/corner.svg`} alt="" />
        <img className="mgm-fc mgm-fc-tr" src={`${A}/corner.svg`} alt="" />
        <img className="mgm-fc mgm-fc-bl" src={`${A}/corner.svg`} alt="" />
        <img className="mgm-fc mgm-fc-br" src={`${A}/corner.svg`} alt="" />
      </div>

      <main>
        {/* ============ HERO / INVITE ============ */}
        <section className="mgm-hero">
          <div className="mgm-paisley-float mgm-p1" data-par="0.18"><img src={`${A}/paisley.svg`} alt="" /></div>
          <div className="mgm-paisley-float mgm-p2" data-par="0.30"><img src={`${A}/paisley.svg`} alt="" /></div>
          <div className="mgm-hero-card mgm-reveal">
            <img className="mgm-hero-ganesha" src={`${A}/ganesha.svg`} alt="Shree Ganesha" />
            <p className="mgm-mantra">{mantraWords}</p>
            {heroLead && <p className="mgm-hero-lead">{heroLead}</p>}
            <p className="mgm-hero-body">
              {card.inviteNote ?? "We cordially invite you and your family to grace the auspicious wedding of"}
            </p>
            <h2 className="mgm-script-name">
              <span>{couple.groomFull ?? couple.groom}</span>
              <em>with</em>
              <span>{couple.brideFull ?? couple.bride}</span>
            </h2>
            <img className="mgm-divider mgm-flip" src={`${A}/divider.svg`} alt="" />
            <p className="mgm-hero-foot"><strong>{dateLine}</strong><br />{ceremony.time} · {venue.name}</p>
          </div>
        </section>

        {/* ============ THE COUPLE ============ */}
        <section className="mgm-section mgm-couple">
          <div className="mgm-head mgm-reveal">
            <span className="mgm-kicker">Two souls, one journey</span>
            <h2>The Couple</h2>
            <img className="mgm-divider" src={`${A}/divider.svg`} alt="" />
          </div>
          <div className="mgm-couple-grid">
            <article className="mgm-person mgm-reveal">
              {assets.groomPhoto && (
                <div className="mgm-portrait"><img src={assets.groomPhoto} alt={couple.groom} /><span className="mgm-ring" /></div>
              )}
              <h3>{couple.groomFull ?? couple.groom}</h3>
              {couple.groomParents && <p className="mgm-rel">{couple.groomParents}</p>}
              {couple.groomBio && <p className="mgm-bio">{couple.groomBio}</p>}
            </article>
            <span className="mgm-amp mgm-reveal">&amp;</span>
            <article className="mgm-person mgm-reveal mgm-d1">
              {assets.bridePhoto && (
                <div className="mgm-portrait"><img src={assets.bridePhoto} alt={couple.bride} /><span className="mgm-ring" /></div>
              )}
              <h3>{couple.brideFull ?? couple.bride}</h3>
              {couple.brideParents && <p className="mgm-rel">{couple.brideParents}</p>}
              {couple.brideBio && <p className="mgm-bio">{couple.brideBio}</p>}
            </article>
          </div>
        </section>

        {/* ============ CEREMONY DETAILS + COUNTDOWN ============ */}
        <section className="mgm-section mgm-details">
          <div className="mgm-head mgm-reveal">
            <span className="mgm-kicker">Sumuhurtham</span>
            <h2>When &amp; Where</h2>
            <img className="mgm-divider" src={`${A}/divider.svg`} alt="" />
          </div>
          <div className="mgm-detail-card mgm-reveal">
            {/* WHEN — calendar tile + time */}
            <div className="mgm-when">
              {tile ? (
                <div className="mgm-cal" aria-hidden="true">
                  <span className="mgm-cal-m">{tile.month}</span>
                  <b>{tile.day}</b>
                  <span className="mgm-cal-y">{tile.year}</span>
                </div>
              ) : null}
              <div className="mgm-when-text">
                <span className="mgm-dlabel">The Date</span>
                <strong>{tile?.weekday ?? ceremony.day}</strong>
                <span className="mgm-sr">{ceremony.date}</span>
                {ceremony.time && <span>{ceremony.time} · Sumuhurtham</span>}
                {ceremony.muhurtham && <span className="mgm-soft">{ceremony.muhurtham}</span>}
              </div>
            </div>
            <span className="mgm-dsep" />
            {/* WHERE */}
            <div className="mgm-where">
              <svg className="mgm-dicon" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.6" /></svg>
              <div>
                <span className="mgm-dlabel">The Venue</span>
                <strong>{venue.name}</strong>
                <span>{venue.address}</span>
              </div>
            </div>
          </div>
          {card.note && <p className="mgm-detail-note mgm-reveal">{card.note}</p>}

          {features.countdown !== false && cd && (
            cd.done ? (
              doneMessage ? <p className="mgm-cd-done">{doneMessage}</p> : null
            ) : (
              <div className="mgm-countdown" role="timer" aria-label="Time until the muhurtham">
                <span className="mgm-cd-label">Counting down to the muhurtham</span>
                <div className="mgm-cd-strip">
                  <div className="mgm-cd"><b>{pad(cd.d)}</b><span>Days</span></div>
                  <div className="mgm-cd"><b>{pad(cd.h)}</b><span>Hours</span></div>
                  <div className="mgm-cd"><b>{pad(cd.m)}</b><span>Min</span></div>
                  <div className="mgm-cd"><b>{pad(cd.s)}</b><span>Sec</span></div>
                </div>
              </div>
            )
          )}

          <div className="mgm-actions mgm-reveal">
            {venue.mapUrl && (
              <a className="mgm-btn-gold" href={venue.mapUrl} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 21 3l-8 18-2-8-8-2Z" /></svg>
                Directions
              </a>
            )}
            {calUrl && (
              <a className="mgm-btn-ghost" href={calUrl} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5" /></svg>
                Save the Date
              </a>
            )}
          </div>
        </section>

        {/* ============ WEDDING EVENTS ============ */}
        {/* A single event is already covered by the details card above */}
        {events.length > 1 && (
          <section className="mgm-section mgm-events">
            <div className="mgm-head mgm-reveal">
              <span className="mgm-kicker">Celebrations</span>
              <h2>Wedding Events</h2>
              <img className="mgm-divider" src={`${A}/divider.svg`} alt="" />
            </div>
            <div className="mgm-event-grid">
              {events.map((ev, i) => (
                <article key={ev.name + i} className={`mgm-event mgm-reveal${ev.featured ? " mgm-feature" : ""}`}>
                  <img className="mgm-ev-lotus" src={`${A}/lotus.svg`} alt="" />
                  {ev.featured && <span className="mgm-ev-tag">The Wedding</span>}
                  <h3>{ev.name}</h3>
                  <span className="mgm-ev-date">{ev.date} · {ev.time}</span>
                  {ev.note && <p>{ev.note}</p>}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ============ RSVP ============ */}
        {features.rsvp !== false && (
          <section className="mgm-section mgm-rsvp">
            <div className="mgm-head mgm-reveal">
              <span className="mgm-kicker">Will you join us?</span>
              <h2>RSVP</h2>
              <img className="mgm-divider" src={`${A}/divider.svg`} alt="" />
            </div>
            <div className="mgm-reveal">
              <RSVPForm
                data={data}
                className="mgm-rsvp-form"
                buttonClassName="mgm-btn-gold"
                labels={{
                  yourName: "Your name",
                  guestCount: "Number of guests",
                  willAttend: "Will you attend?",
                  yes: "Joyfully accept",
                  no: "Regretfully decline",
                  sendRsvp: "Send RSVP",
                  thanks: "Thank you! Your response has been noted. 🙏",
                }}
              />
            </div>
          </section>
        )}

        {/* ============ FOOTER ============ */}
        <footer className="mgm-footer">
          <img className="mgm-foot-kalash" src={`${A}/kalash.svg`} alt="" />
          {card.invitedBy && card.invitedBy.length > 0 && (
            <>
              <p className="mgm-foot-bless">Invited by</p>
              {card.invitedBy.map((n) => <p key={n} className="mgm-foot-invited">{n}</p>)}
            </>
          )}
          {card.compliments && (
            <>
              <p className="mgm-foot-bless mgm-foot-gap">With best compliments from</p>
              <p className="mgm-foot-fam">{card.compliments}</p>
            </>
          )}
          <img className="mgm-divider" src={`${A}/divider.svg`} alt="" />
          <p className="mgm-foot-names mgm-foil">{couple.groom} <em>weds</em> {couple.bride}</p>
          <p className="mgm-foot-date">{[ceremony.date, card.footerPlace].filter(Boolean).join(" · ")}</p>
          <button className="mgm-btn-ghost mgm-share" onClick={shareInvite}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>
            Share invitation
          </button>
          {shared && <p className="mgm-share-note" role="status">{shared}</p>}
        </footer>
      </main>

      {assets.music && <audio ref={audioRef} loop preload="none" src={assets.music} />}
    </div>
  );
}
