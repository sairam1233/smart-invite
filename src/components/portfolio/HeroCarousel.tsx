"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

import { FeatureShareCard, FeatureCustomizationCard, FeatureRsvpCard, FeatureMusicCard } from "./FeatureCards";

const WHEEL_RADIUS = 700;

const CARDS = [
  { angle: -49, component: <FeatureShareCard />, title: "Instant Sharing", sub: "WhatsApp & Instagram", zIndex: 2 },
  { angle: -14, component: <FeatureCustomizationCard />, title: "Easy Customization", sub: "Colors, Fonts & More", zIndex: 4 },
  { angle:  15, component: <FeatureRsvpCard />, title: "Real-time RSVPs", sub: "Live Guest Tracking", zIndex: 4 },
  { angle:  49, component: <FeatureMusicCard />, title: "Curated Music", sub: "Auto-play Soundtracks", zIndex: 2 },
];

export default function HeroCarousel() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const rawRotateX = useTransform(scrollYProgress, [0, 0.6], [0, 28]);
  const wheelRotateX = useSpring(rawRotateX, { stiffness: 80, damping: 20 });
  const wheelY = useTransform(scrollYProgress, [0, 0.6], [0, -60]);

  return (
    <>
      <div className="hero-carousel-root desktop-only" ref={containerRef}>
        <div className="hero-carousel-perspective">
          <motion.div
            className="hero-carousel-wheel"
            style={{ rotateX: wheelRotateX, y: wheelY, transformStyle: "preserve-3d" }}
          >
            {CARDS.map((card, i) => (
              <motion.div
                key={card.title}
                className="hero-wheel-card"
                style={{
                  rotate: card.angle,
                  zIndex: card.zIndex,
                  transformOrigin: "center var(--wheel-radius, 700px)",
                }}
                initial={{ opacity: 0, rotate: 0 }}
                animate={{ opacity: 1, rotate: card.angle }}
                transition={{
                  type: "spring",
                  stiffness: 55,
                  damping: 14,
                  delay: 0.15 + i * 0.1,
                  opacity: { duration: 0.4, delay: 0.1 + i * 0.1 },
                }}
                whileHover={{ scale: 1.04, zIndex: 10, transition: { duration: 0.2 } }}
              >
                <div
                  className="hero-wheel-card__inner"
                  style={{ transform: `rotate(${-card.angle}deg)` }}
                >
                  <div style={{ width: '100%', aspectRatio: '4/3' }}>
                    {card.component}
                  </div>
                  <div className="hero-wheel-card__label">
                    <p className="hero-wheel-card__title">{card.title}</p>
                    <p className="hero-wheel-card__sub">{card.sub}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      <div className="mobile-marquee-root mobile-only">
        <div className="mobile-marquee-track">
          {[...CARDS, ...CARDS].map((card, i) => (
            <div key={`${card.title}-${i}`} className="mobile-marquee-card">
              <div className="hero-wheel-card__inner">
                <div style={{ width: '100%', aspectRatio: '4/3' }}>
                  {card.component}
                </div>
                <div className="hero-wheel-card__label">
                  <p className="hero-wheel-card__title">{card.title}</p>
                  <p className="hero-wheel-card__sub">{card.sub}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
