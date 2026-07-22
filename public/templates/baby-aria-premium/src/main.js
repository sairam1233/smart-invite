// Dependencies loaded via CDN: gsap, ScrollTrigger, Lenis
const ScrollTrigger = window.ScrollTrigger;
const LenisClass = window.Lenis || (window.lenis && window.lenis.Lenis) || window.Lenis;

gsap.registerPlugin(ScrollTrigger);


if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
window.scrollTo(0, 0);

const opening = document.querySelector("#opening");
const openInvitation = document.querySelector("#openInvitation");
const weddingMusic = document.querySelector("#weddingMusic");
const soundControl = document.querySelector("#soundControl");
const soundLabel = soundControl.querySelector(".sound-label");
const nav = document.querySelector(".nav");
const progress = document.querySelector(".scroll-progress span");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let experienceOpened = false;
let musicPlaying = false;

gsap.set(".title-line > span", { yPercent: 110 });

const lenis = new LenisClass({
  duration: 1.08,
  easing: value => Math.min(1, 1.001 - Math.pow(2, -10 * value)),
  smoothWheel: true,
  wheelMultiplier: .86,
  touchMultiplier: 1.25
});

lenis.stop();
lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add(time => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

function setMusicState(playing) {
  musicPlaying = playing;
  soundControl.classList.toggle("is-muted", !playing);
  soundControl.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  soundLabel.textContent = playing ? "Sound on" : "Sound off";
}

async function beginMusic() {
  weddingMusic.volume = 0;
  try {
    await weddingMusic.play();
    setMusicState(true);
    gsap.to(weddingMusic, { volume: .34, duration: 2.8, ease: "power2.out" });
  } catch {
    setMusicState(false);
  }
}

function revealHero() {
  const mobile = window.matchMedia("(max-width: 900px)").matches;
  const imageClip = mobile ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 0% 0%)";
  const timeline = gsap.timeline();

  timeline
    .to(".hero-image-wrap", {
      clipPath: imageClip,
      duration: reducedMotion ? .01 : 1.45,
      ease: "power4.inOut"
    }, 0)
    .to(".hero-image-wrap img", {
      scale: 1,
      duration: reducedMotion ? .01 : 2.2,
      ease: "power3.out"
    }, 0)
    .to(".title-line > span", {
      yPercent: 0,
      duration: reducedMotion ? .01 : 1.1,
      stagger: .12,
      ease: "power4.out"
    }, .25)
    .to(".title-amp", {
      opacity: 1,
      scale: 1,
      rotation: 0,
      duration: reducedMotion ? .01 : .75,
      ease: "back.out(1.8)"
    }, .58)
    .to([".hero-eyebrow", ".hero-meta", ".hero-intro"], {
      opacity: 1,
      y: 0,
      duration: reducedMotion ? .01 : .75,
      stagger: .11,
      ease: "power3.out"
    }, .72)
    .to(".circle-link", {
      opacity: 1,
      scale: 1,
      duration: reducedMotion ? .01 : .8,
      ease: "back.out(1.4)"
    }, 1.02);
}

function openExperience() {
  if (experienceOpened) return;
  experienceOpened = true;
  window.scrollTo(0, 0);
  beginMusic();

  const duration = reducedMotion ? .01 : 2.35;
  const timeline = gsap.timeline({
    defaults: { ease: "power4.inOut" },
    onComplete: () => {
      opening.style.display = "none";
      opening.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      window.scrollTo(0, 0);
      lenis.scrollTo(0, { immediate: true });
      lenis.start();
      ScrollTrigger.refresh();
    }
  });

  timeline
    .to(".opening-card", {
      opacity: 0,
      yPercent: -7,
      scale: .94,
      duration: reducedMotion ? .01 : .5,
      ease: "power3.in"
    }, 0)
    .to(".sound-note", {
      opacity: 0,
      y: 10,
      duration: reducedMotion ? .01 : .35
    }, 0)
    .to(".curtain-seam", {
      width: reducedMotion ? 2 : 32,
      opacity: 1,
      boxShadow: "0 0 35px rgba(255,238,230,.95), 0 0 95px rgba(255,215,205,.65)",
      duration: reducedMotion ? .01 : .55,
      ease: "power2.out"
    }, .05)
    .to(".curtain-panel-left", {
      xPercent: -96,
      scaleX: .32,
      skewY: -1.3,
      filter: "brightness(.72) blur(1px)",
      duration
    }, .38)
    .to(".curtain-panel-right", {
      xPercent: 96,
      scaleX: .32,
      skewY: 1.3,
      filter: "brightness(.72) blur(1px)",
      duration
    }, .38)
    .to(".curtain-seam", {
      width: "42vw",
      opacity: 0,
      duration: reducedMotion ? .01 : 1.35,
      ease: "power3.out"
    }, .45)
    .to(".curtain-valance", {
      yPercent: -10,
      scaleY: .96,
      filter: "drop-shadow(0 40px 45px rgba(0,0,0,.48)) brightness(.78)",
      duration
    }, .38)
    .to(".cinema-bar-top", {
      yPercent: -110,
      duration: reducedMotion ? .01 : 1,
      ease: "power3.inOut"
    }, 1.35)
    .to(".cinema-bar-bottom", {
      yPercent: 110,
      duration: reducedMotion ? .01 : 1,
      ease: "power3.inOut"
    }, 1.35)
    .to(".opening-reveal img", {
      scale: 1.04,
      duration: reducedMotion ? .01 : 3,
      ease: "power3.out"
    }, .45)
    .to(opening, {
      autoAlpha: 0,
      duration: reducedMotion ? .01 : .65,
      ease: "power2.out"
    }, duration + .44)
    .to(nav, {
      opacity: 1,
      yPercent: 0,
      duration: reducedMotion ? .01 : .8,
      ease: "power3.out"
    }, duration + .42)
    .to(soundControl, {
      opacity: 1,
      y: 0,
      pointerEvents: "auto",
      duration: reducedMotion ? .01 : .6,
      ease: "power3.out"
    }, duration + .55)
    .call(revealHero, [], duration + .2);
}

opening.addEventListener("click", openExperience);
openInvitation.addEventListener("click", openExperience);

soundControl.addEventListener("click", async () => {
  if (musicPlaying) {
    gsap.to(weddingMusic, {
      volume: 0,
      duration: .65,
      onComplete: () => weddingMusic.pause()
    });
    setMusicState(false);
    return;
  }

  try {
    await weddingMusic.play();
    gsap.to(weddingMusic, { volume: .34, duration: .85 });
    setMusicState(true);
  } catch {
    setMusicState(false);
  }
});

window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${maxScroll > 0 ? scrollTop / maxScroll : 0})`;
  nav.classList.toggle("is-scrolled", scrollTop > window.innerHeight * .72);
}, { passive: true });

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    lenis.scrollTo(target, { offset: -64 });
  });
});

gsap.utils.toArray(".reveal-up").forEach(element => {
  gsap.to(element, {
    opacity: 1,
    y: 0,
    duration: reducedMotion ? .01 : .95,
    ease: "power3.out",
    scrollTrigger: {
      trigger: element,
      start: "top 86%",
      once: true
    }
  });
});

gsap.utils.toArray(".reveal-scale").forEach(element => {
  gsap.to(element, {
    opacity: 1,
    scale: 1,
    rotation: 0,
    duration: reducedMotion ? .01 : .9,
    ease: "back.out(1.35)",
    scrollTrigger: {
      trigger: element,
      start: "top 84%",
      once: true
    }
  });
});

gsap.utils.toArray(".image-reveal").forEach(element => {
  const media = element.classList.contains("portrait-card")
    ? element.querySelector(".portrait-media")
    : element;
  const image = media.querySelector("img");

  gsap.to(media, {
    clipPath: "inset(0% 0% 0% 0%)",
    duration: reducedMotion ? .01 : 1.25,
    ease: "power4.inOut",
    scrollTrigger: {
      trigger: element,
      start: "top 85%",
      once: true
    }
  });

  if (image) {
    gsap.fromTo(image, { scale: 1.12 }, {
      scale: 1.02,
      duration: reducedMotion ? .01 : 1.7,
      ease: "power3.out",
      scrollTrigger: {
        trigger: element,
        start: "top 85%",
        once: true
      }
    });
  }
});

gsap.utils.toArray(".story-chapter").forEach(chapter => {
  gsap.from(chapter.children, {
    opacity: 0,
    y: 45,
    duration: reducedMotion ? .01 : .9,
    stagger: .12,
    ease: "power3.out",
    scrollTrigger: {
      trigger: chapter,
      start: "top 72%",
      end: "bottom 38%",
      toggleActions: "play none none reverse"
    }
  });
});

if (!reducedMotion) {
  gsap.to(".venue-image img", {
    yPercent: 10,
    ease: "none",
    scrollTrigger: {
      trigger: ".venue",
      start: "top bottom",
      end: "bottom top",
      scrub: true
    }
  });

  gsap.utils.toArray(".gallery-item img").forEach(image => {
    gsap.to(image, {
      yPercent: 6,
      ease: "none",
      scrollTrigger: {
        trigger: image.parentElement,
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });
  });
}

document.querySelectorAll(".event-plus").forEach(button => {
  button.addEventListener("click", () => {
    const row = button.closest(".event-row");
    const isOpen = row.classList.toggle("is-open");
    button.setAttribute("aria-expanded", String(isOpen));
  });
});

document.querySelectorAll(".faq-item button").forEach(button => {
  button.addEventListener("click", () => {
    const item = button.closest(".faq-item");
    const wasOpen = item.classList.contains("is-open");
    document.querySelectorAll(".faq-item.is-open").forEach(openItem => {
      openItem.classList.remove("is-open");
      openItem.querySelector("button").setAttribute("aria-expanded", "false");
    });
    if (!wasOpen) {
      item.classList.add("is-open");
      button.setAttribute("aria-expanded", "true");
    }
    window.setTimeout(() => ScrollTrigger.refresh(), 480);
  });
});

document.querySelector("#saveDate").addEventListener("click", () => {
  const calendar = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aria First Birthday//EN",
    "BEGIN:VEVENT",
    "UID:aria-first-birthday-2026",
    "DTSTAMP:20260711T000000Z",
    "DTSTART:20260815T053000Z",
    "DTEND:20260815T080000Z",
    "SUMMARY:Aria's 1st Birthday",
    "LOCATION:Little Stars Banquet Hall, Jubilee Hills, Hyderabad",
    "DESCRIPTION:Come twinkle with us to celebrate Aria turning ONE!",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
  const file = new Blob([calendar], { type: "text/calendar;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "aria-first-birthday.ics";
  link.click();
  URL.revokeObjectURL(link.href);
});

const partyDate = new Date("2026-08-15T11:00:00+05:30").getTime();

function updateCountdown() {
  const difference = Math.max(0, partyDate - Date.now());
  const values = {
    days: Math.floor(difference / 86400000),
    hours: Math.floor(difference / 3600000) % 24,
    minutes: Math.floor(difference / 60000) % 60,
    seconds: Math.floor(difference / 1000) % 60
  };

  Object.entries(values).forEach(([key, value]) => {
    const length = key === "days" ? 3 : 2;
    document.querySelector(`#${key}`).textContent = String(value).padStart(length, "0");
  });
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

document.querySelector("#rsvpForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  gsap.to(form, {
    opacity: 0,
    y: -15,
    duration: .45,
    onComplete: () => {
      form.style.display = "none";
      const success = document.querySelector("#rsvpSuccess");
      success.classList.add("is-visible");
      gsap.fromTo(success.children, {
        opacity: 0,
        y: 20
      }, {
        opacity: 1,
        y: 0,
        duration: .7,
        stagger: .1,
        ease: "power3.out"
      });
      ScrollTrigger.refresh();
    }
  });
});


if (!reducedMotion) {
  gsap.utils.toArray(".deco-balloon").forEach((el, i) => {
    gsap.to(el, {
      y: "+=22",
      rotation: i % 2 ? 4 : -4,
      duration: 3.4 + i * .5,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true
    });
  });
  gsap.utils.toArray(".deco-star").forEach((el, i) => {
    gsap.to(el, {
      scale: 1.25,
      opacity: .45,
      duration: 1.6 + i * .35,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true
    });
  });
  gsap.to(".deco-cloud", {
    x: "+=26",
    duration: 7,
    ease: "sine.inOut",
    repeat: -1,
    yoyo: true
  });
}

window.addEventListener("load", () => {
  document.body.classList.add("is-ready");
  ScrollTrigger.refresh();
});
