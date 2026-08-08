"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "./styles.css";
import type { InviteData } from "@/lib/types";

gsap.registerPlugin(ScrollTrigger);

export default function WeddingAanyaArjun({ data }: { data: InviteData }) {
  const { couple, ceremony, venue, story, events } = data;
  
  const containerRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const weddingMusicRef = useRef<HTMLAudioElement>(null);
  
  const [experienceOpened, setExperienceOpened] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  
  const reducedMotion = typeof window !== 'undefined' ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;
  
  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return;
    
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    // Initial setups
    gsap.set(".title-line > span", { yPercent: 110 });

    const lenis = new Lenis({
      duration: 1.08,
      easing: value => Math.min(1, 1.001 - Math.pow(2, -10 * value)),
      smoothWheel: true,
      wheelMultiplier: 0.86,
      touchMultiplier: 1.25
    });
    lenisRef.current = lenis;

    if (!experienceOpened) {
      lenis.stop();
    }
    
    lenis.on("scroll", ScrollTrigger.update);
    lenis.on("scroll", () => {
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? scrollTop / maxScroll : 0);
      setIsScrolled(scrollTop > window.innerHeight * 0.72);
    });

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // Setup ScrollTriggers for elements
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (gsap.utils.toArray(".reveal-up") as Element[]).forEach((element) => {
        gsap.to(element, {
          opacity: 1,
          y: 0,
          duration: reducedMotion ? 0.01 : 0.95,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 90%",
            toggleActions: "play none none none"
          }
        });
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (gsap.utils.toArray(".image-reveal") as Element[]).forEach((element) => {
        gsap.to(element, {
          opacity: 1,
          duration: reducedMotion ? 0.01 : 1.2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: element,
            start: "top 85%"
          }
        });
        const img = element.querySelector("img");
        if (img) {
          gsap.fromTo(img, 
            { scale: 1.15 },
            {
              scale: 1,
              duration: reducedMotion ? 0.01 : 1.8,
              ease: "power3.out",
              scrollTrigger: {
                trigger: element,
                start: "top 85%"
              }
            }
          );
        }
      });

      gsap.to(".reveal-scale", {
        opacity: 1,
        scale: 1,
        duration: reducedMotion ? 0.01 : 1.2,
        ease: "back.out(1.5)",
        scrollTrigger: {
          trigger: ".reveal-scale",
          start: "top 85%"
        }
      });
      
      // FAQ logic
      document.querySelectorAll(".faq-item button").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = btn.parentElement;
          if (!item) return;
          const content = item.querySelector<HTMLElement>("div");
          const isOpen = item.classList.contains("is-open");
          
          document.querySelectorAll(".faq-item.is-open").forEach((openItem) => {
            if (openItem !== item) {
              openItem.classList.remove("is-open");
              gsap.to(openItem.querySelector("div"), { height: 0, opacity: 0, duration: 0.4, ease: "power2.out" });
            }
          });
          
          if (isOpen) {
            item.classList.remove("is-open");
            gsap.to(content, { height: 0, opacity: 0, duration: 0.4, ease: "power2.out" });
          } else {
            item.classList.add("is-open");
            if (content) {
              gsap.set(content, { height: "auto" });
              const height = content.offsetHeight;
              gsap.fromTo(content, { height: 0, opacity: 0 }, { height, opacity: 1, duration: 0.5, ease: "power2.out" });
            }
          }
          setTimeout(() => ScrollTrigger.refresh(), 550);
        });
      });
    }, containerRef);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      ctx.revert();
    };
  }, [reducedMotion]);
  
  const revealHero = () => {
    const mobile = window.matchMedia("(max-width: 900px)").matches;
    const timeline = gsap.timeline();

    timeline
      .to(".hero-image-wrap", {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: reducedMotion ? 0.01 : 1.45,
        ease: "power4.inOut"
      }, 0)
      .to(".hero-image-wrap img", {
        scale: 1,
        duration: reducedMotion ? 0.01 : 2.2,
        ease: "power3.out"
      }, 0)
      .to(".title-line > span", {
        yPercent: 0,
        duration: reducedMotion ? 0.01 : 1.1,
        stagger: 0.12,
        ease: "power4.out"
      }, 0.25)
      .to(".title-amp", {
        opacity: 1,
        scale: 1,
        rotation: 0,
        duration: reducedMotion ? 0.01 : 0.75,
        ease: "back.out(1.8)"
      }, 0.58)
      .to([".hero-eyebrow", ".hero-meta", ".hero-intro"], {
        opacity: 1,
        y: 0,
        duration: reducedMotion ? 0.01 : 0.75,
        stagger: 0.11,
        ease: "power3.out"
      }, 0.72)
      .to(".circle-link", {
        opacity: 1,
        scale: 1,
        duration: reducedMotion ? 0.01 : 0.8,
        ease: "back.out(1.4)"
      }, 1.02);
  };

  const openExperience = () => {
    if (experienceOpened) return;
    setExperienceOpened(true);
    window.scrollTo(0, 0);
    
    // Begin Music
    if (weddingMusicRef.current) {
      weddingMusicRef.current.volume = 0;
      weddingMusicRef.current.play().then(() => {
        setMusicPlaying(true);
        gsap.to(weddingMusicRef.current, { volume: 0.34, duration: 2.8, ease: "power2.out" });
      }).catch(() => {
        setMusicPlaying(false);
      });
    }

    const duration = reducedMotion ? 0.01 : 2.35;
    const timeline = gsap.timeline({
      defaults: { ease: "power4.inOut" },
      onComplete: () => {
        document.body.classList.remove("is-locked");
        window.scrollTo(0, 0);
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true });
          lenisRef.current.start();
        }
        ScrollTrigger.refresh();
      }
    });

    timeline
      .to(".opening-card", { opacity: 0, yPercent: -7, scale: 0.94, duration: reducedMotion ? 0.01 : 0.5, ease: "power3.in" }, 0)
      .to(".sound-note", { opacity: 0, y: 10, duration: reducedMotion ? 0.01 : 0.35 }, 0)
      .to(".curtain-seam", {
        width: reducedMotion ? 2 : 32, opacity: 1, boxShadow: "0 0 35px rgba(255,238,230,.95), 0 0 95px rgba(255,215,205,.65)",
        duration: reducedMotion ? 0.01 : 0.55, ease: "power2.out"
      }, 0.05)
      .to(".curtain-panel-left", { xPercent: -96, scaleX: 0.32, skewY: -1.3, filter: "brightness(.72) blur(1px)", duration }, 0.38)
      .to(".curtain-panel-right", { xPercent: 96, scaleX: 0.32, skewY: 1.3, filter: "brightness(.72) blur(1px)", duration }, 0.38)
      .to(".curtain-seam", { width: "42vw", opacity: 0, duration: reducedMotion ? 0.01 : 1.35, ease: "power3.out" }, 0.45)
      .to(".curtain-valance", { yPercent: -10, scaleY: 0.96, filter: "drop-shadow(0 40px 45px rgba(0,0,0,.48)) brightness(.78)", duration }, 0.38)
      .to(".cinema-bar-top", { yPercent: -110, duration: reducedMotion ? 0.01 : 1, ease: "power3.inOut" }, 1.35)
      .to(".cinema-bar-bottom", { yPercent: 110, duration: reducedMotion ? 0.01 : 1, ease: "power3.inOut" }, 1.35)
      .to(".opening-reveal img", { scale: 1.04, duration: reducedMotion ? 0.01 : 3, ease: "power3.out" }, 0.45)
      .to("#opening", { autoAlpha: 0, duration: reducedMotion ? 0.01 : 0.65, ease: "power2.out" }, duration + 0.44)
      .to(".nav", { opacity: 1, yPercent: 0, duration: reducedMotion ? 0.01 : 0.8, ease: "power3.out" }, duration + 0.42)
      .to("#soundControl", { opacity: 1, y: 0, pointerEvents: "auto", duration: reducedMotion ? 0.01 : 0.6, ease: "power3.out" }, duration + 0.55)
      .call(revealHero, [], duration + 0.2);
  };

  const toggleSound = async () => {
    if (!weddingMusicRef.current) return;
    if (musicPlaying) {
      gsap.to(weddingMusicRef.current, {
        volume: 0,
        duration: 0.65,
        onComplete: () => weddingMusicRef.current?.pause()
      });
      setMusicPlaying(false);
      return;
    }
    try {
      await weddingMusicRef.current.play();
      gsap.to(weddingMusicRef.current, { volume: 0.34, duration: 0.85 });
      setMusicPlaying(true);
    } catch {
      setMusicPlaying(false);
    }
  };

  const navTo = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -64 });
    }
  };

  const brideFirst = couple.bride.split(" ")[0];
  const groomFirst = couple.groom.split(" ")[0];

  return (
    <div ref={containerRef} style={{ background: "var(--ivory)", color: "var(--ink)", minHeight: "100vh" }}>
      <div className="grain" aria-hidden="true"></div>
      <div className="scroll-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${scrollProgress})` }}></span>
      </div>

      <div className="opening" id="opening" style={{ display: experienceOpened ? "none" : "block" }}>
        <div className="opening-reveal" aria-hidden="true">
          <img src="/template-assets/wedding-aanya-arjun/couple-hero.webp" alt="" />
          <div className="opening-reveal-shade"></div>
        </div>

        <div className="curtain-lower">
          <div className="curtain-panel curtain-panel-left"></div>
          <div className="curtain-panel curtain-panel-right"></div>
          <div className="curtain-seam"></div>
        </div>
        <div className="curtain-valance"></div>
        <div className="cinema-bar cinema-bar-top"></div>
        <div className="cinema-bar cinema-bar-bottom"></div>

        <button className="opening-card" id="openInvitation" type="button" onClick={openExperience}>
          <span className="opening-kicker">Together with their families</span>
          <span className="opening-monogram">{brideFirst[0]} <i>&</i> {groomFirst[0]}</span>
          <span className="opening-names">{brideFirst} <i>&</i> {groomFirst}</span>
          <span className="opening-date">{ceremony.date}</span>
          <span className="opening-action"><b></b> Touch to open <b></b></span>
        </button>

        <p className="sound-note">Sound begins with your touch</p>
      </div>

      <audio ref={weddingMusicRef} id="weddingMusic" src="/template-assets/wedding-aanya-arjun/wedding-harp.mp3" preload="auto" loop></audio>

      <button className={`sound-control ${!musicPlaying ? "is-muted" : ""}`} id="soundControl" type="button" onClick={toggleSound}>
        <span className="sound-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span className="sound-label">{musicPlaying ? "Sound on" : "Sound off"}</span>
      </button>

      <nav className={`nav ${isScrolled ? "is-scrolled" : ""}`} aria-label="Wedding navigation">
        <a className="nav-mark" href="#home" onClick={(e) => navTo(e, "#home")}>{brideFirst[0]}&{groomFirst[0]}</a>
        <div className="nav-links">
          <a href="#story" onClick={(e) => navTo(e, "#story")}>Story</a>
          <a href="#events" onClick={(e) => navTo(e, "#events")}>Events</a>
          <a href="#venue" onClick={(e) => navTo(e, "#venue")}>Venue</a>
          <a href="#rsvp" onClick={(e) => navTo(e, "#rsvp")}>RSVP</a>
        </div>
        <a className="nav-rsvp" href="#rsvp" onClick={(e) => navTo(e, "#rsvp")}>Respond</a>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-ornament hero-ornament-left" aria-hidden="true">
            <svg viewBox="0 0 220 530" fill="none">
              <path d="M15 520C39 386 78 286 167 178C193 146 203 91 196 12" />
              <path d="M54 407c-42-2-64-23-67-64 40 3 64 25 67 64ZM90 325c-39-17-53-46-42-87 39 16 53 46 42 87ZM135 244c-28-30-29-62-3-96 29 29 30 61 3 96ZM177 166c-15-37-5-67 29-89 16 37 6 67-29 89Z" />
            </svg>
          </div>

          <div className="hero-type">
            <p className="eyebrow hero-eyebrow">A celebration of love</p>
            <h1 className="hero-title" aria-label={`${brideFirst} and ${groomFirst}`}>
              <span className="title-line"><span>{brideFirst}</span></span>
              <span className="title-amp">&</span>
              <span className="title-line title-line-right"><span>{groomFirst}</span></span>
            </h1>
            <div className="hero-meta">
              <span>{ceremony.day || "Wedding"}</span>
              <strong>{ceremony.date}</strong>
              <span>{venue.name.split(',')[0]}</span>
            </div>
            <p className="hero-intro">We found home in one another.<br/>Now, we would love to celebrate with you.</p>
            <a className="circle-link" href="#events" onClick={(e) => navTo(e, "#events")}>
              <span>Discover<br/>the celebration</span>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>
            </a>
          </div>

          <div className="hero-visual">
            <div className="hero-image-wrap">
              <img src="/template-assets/wedding-aanya-arjun/couple-hero.webp" alt={`${brideFirst} and ${groomFirst}`} />
              <span className="hero-image-caption">{couple.bride} & {couple.groom}</span>
            </div>
            <p className="hero-vertical">The beginning of always · {new Date().getFullYear()}</p>
          </div>

          <p className="hero-scroll">Scroll to enter <span></span></p>
        </section>

        <section className="invocation">
          <div className="invocation-symbol reveal-up">✦</div>
          <blockquote className="reveal-up">
            “Whatever our souls are made of,<br/>
            <em>his and mine are the same.</em>”
          </blockquote>
          <p className="reveal-up">Emily Brontë</p>
        </section>

        <section className="couple section-pad">
          <div className="section-heading split-heading">
            <div>
              <p className="eyebrow reveal-up">The two of us</p>
              <h2 className="display-heading reveal-up">One story.<br/><em>Two hearts.</em></h2>
            </div>
            <p className="heading-copy reveal-up">A perfect match meant to be. Somehow, the universe knew they belonged in the same story.</p>
          </div>

          <div className="portrait-grid">
            <article className="portrait-card bride-card image-reveal">
              <div className="portrait-media">
                <img src="/template-assets/wedding-aanya-arjun/bride.webp" alt="The bride" />
              </div>
              <div className="portrait-content">
                <p className="eyebrow">The bride</p>
                <h3>{couple.bride}</h3>
                <p>Dreamer · Designer · Keeper of memories</p>
              </div>
              <span className="portrait-number">01</span>
            </article>

            <div className="portrait-amp reveal-scale" aria-hidden="true">&</div>

            <article className="portrait-card groom-card image-reveal">
              <div className="portrait-media">
                <img src="/template-assets/wedding-aanya-arjun/groom.webp" alt="The groom" />
              </div>
              <div className="portrait-content">
                <p className="eyebrow">The groom</p>
                <h3>{couple.groom}</h3>
                <p>Optimist · Explorer · Maker of laughter</p>
              </div>
              <span className="portrait-number">02</span>
            </article>
          </div>
        </section>

        <section className="events section-pad" id="events">
          <div className="section-heading centered-heading">
            <p className="eyebrow reveal-up">Unforgettable days</p>
            <h2 className="display-heading reveal-up">The <em>celebration</em></h2>
            <p className="reveal-up">Come for the vows. Stay for the dancing.</p>
          </div>

          <div className="events-list">
            {(events || [
              { name: "Wedding Ceremony", date: ceremony.date, time: ceremony.time || "4:00 PM", note: "Join us as we tie the knot." }
            ]).map((ev, i) => (
              <article key={i} className="event-row reveal-up">
                <div className="event-index">0{i + 1}</div>
                <div className="event-date"><span></span><strong>{ev.date.split(" ")[0]}</strong><span>{ev.date.split(" ").slice(1).join(" ")}</span></div>
                <div className="event-main">
                  <p className="eyebrow">{ev.time}</p>
                  <h3>{ev.name}</h3>
                  <p>{ev.note}</p>
                </div>
                <div className="event-dress"><span>Attire</span><strong>Festive</strong></div>
              </article>
            ))}
          </div>
        </section>

        <section className="venue" id="venue">
          <div className="venue-image">
            <img src="/template-assets/wedding-aanya-arjun/venue.webp" alt="Wedding venue" />
            <div className="venue-shade"></div>
          </div>
          <div className="venue-copy">
            <p className="eyebrow reveal-up">The destination</p>
            <h2 className="display-heading reveal-up">{venue.name}</h2>
            <p className="reveal-up">{venue.address}</p>
            <div className="venue-actions reveal-up">
              {venue.mapUrl && (
                <a className="pill-button light-button" href={venue.mapUrl} target="_blank" rel="noreferrer">Open map <span>↗</span></a>
              )}
            </div>
          </div>
          <div className="venue-caption">Where the next chapter begins</div>
        </section>

        <section className="rsvp" id="rsvp">
          <div className="rsvp-copy">
            <p className="eyebrow reveal-up">Kindly reply soon</p>
            <h2 className="display-heading reveal-up">Will you<br/><em>join us?</em></h2>
            <p className="reveal-up">Your presence would mean the world. Please respond for every member of your household.</p>
            <div className="rsvp-signature reveal-up">With love, <span>{brideFirst[0]} & {groomFirst[0]}</span></div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p className="eyebrow">{ceremony.date}</p>
        <h2>{brideFirst} <em>&</em> {groomFirst}</h2>
        <p>See you by the lake.</p>
        <a href="#home" aria-label="Back to top" onClick={(e) => navTo(e, "#home")}>↑</a>
      </footer>
    </div>
  );
}
