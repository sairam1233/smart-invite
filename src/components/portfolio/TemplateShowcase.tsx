"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { trackWhatsAppClick } from "@/lib/analytics";
import { waUrl } from "@/lib/site";
import { CATEGORIES, TEMPLATES, Template, templateCover } from "@/data/templates";
import TemplatePreview, { Arrow } from "./TemplatePreview";

const PLACES = [-2, -1, 0, 1, 2]; // the outer two wait unseen, so a card always slides in instead of popping up

function Card({ t, place, onClick }: { t: Template; place: number; onClick: () => void }) {
  return (
    <button
      type="button"
      className={`ts-card ts-card--${t.theme}`}
      data-place={place}
      style={{ backgroundColor: t.color }}
      onClick={onClick}
      tabIndex={place ? -1 : 0}
      aria-hidden={Math.abs(place) > 1}
      aria-label={place ? `Show ${t.name}` : `Preview ${t.name}`}
    >
      {t.cover && <Image className="ts-card__cover" src={t.cover} alt="" fill sizes="340px" draggable={false} />}
      <span className="ts-card__content">
        <span className="ts-card__pill">{t.label}</span>
        <span className="ts-card__title">{t.name}</span>
      </span>
      {!t.cover && (
        <span className="ts-card__img-wrap">
          <Image className="ts-card__img" src={templateCover(t)} alt="" fill sizes="310px" draggable={false} />
        </span>
      )}
      <span className="ts-card__open">Preview</span>
    </button>
  );
}

export default function TemplateShowcase() {
  const [cat, setCat] = useState("All");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);

  const list = cat === "All" ? TEMPLATES : TEMPLATES.filter((t) => t.cat === cat);
  const at = (i: number) => (i + list.length) % list.length;
  const go = (step: number) => setActive(at(active + step));

  // keep the chosen small picture in view (only the strip moves, never the page)
  useEffect(() => {
    const row = strip.current, chosen = row?.children[active] as HTMLElement | undefined;
    if (row && chosen) row.scrollTo({ left: chosen.offsetLeft - (row.clientWidth - chosen.clientWidth) / 2, behavior: "smooth" });
  }, [active, cat]);

  return (
    <section className="ts-section os-section" id="templates">
      <div className="wrap">
        <div className="ts-header os-reveal">
          <h2 className="ts-header__title">Choose your<br />perfect style</h2>
          <p className="ts-header__sub">Tap a design to see the real invitation.</p>
        </div>

        <div className="ts-tabs os-reveal d1">
          {CATEGORIES.map((c) => (
            <button key={c} type="button" className={`ts-tab${cat === c ? " ts-tab--active" : ""}`} aria-pressed={cat === c} onClick={() => { setCat(c); setActive(0); }}>
              {c}
            </button>
          ))}
        </div>

        <div
          className="ts-stage os-reveal d2"
          onKeyDown={(e) => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); }}
        >
          <motion.div
            className="ts-row"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.35}
            onPointerDownCapture={() => { dragged.current = false; }}
            onDragStart={() => { dragged.current = true; }}
            onDragEnd={(_, { offset, velocity }) => {
              const swipe = offset.x + velocity.x * 0.2;
              if (Math.abs(swipe) > 50) go(swipe < 0 ? 1 : -1);
            }}
          >
            {PLACES.map((place) => {
              const t = list[at(active + place)];
              return <Card key={t.folder} t={t} place={place} onClick={() => { if (!dragged.current) { if (place) go(place); else setOpen(true); } }} />;
            })}
          </motion.div>
          <button type="button" className="ts-arrow ts-arrow--back" onClick={() => go(-1)} aria-label="Previous template"><Arrow back /></button>
          <button type="button" className="ts-arrow" onClick={() => go(1)} aria-label="Next template"><Arrow /></button>
        </div>

        <p className="ts-now" aria-live="polite"><strong>{list[active].name}</strong> {active + 1} of {list.length}</p>

        <div className="ts-strip" ref={strip}>
          {list.map((t, i) => (
            <button key={t.folder} type="button" className="ts-thumb" aria-current={i === active} aria-label={`Show ${t.name}`} title={t.name} onClick={() => setActive(i)}>
              <Image src={templateCover(t)} alt="" fill sizes="64px" />
            </button>
          ))}
        </div>

        <div className="ts-cta">
          <Link href="/templates" className="btn-ink">See all {TEMPLATES.length} templates</Link>
          <a href={waUrl(list[active].name)} target="_blank" rel="noopener noreferrer" className="btn-ghost" onClick={() => trackWhatsAppClick(list[active].name)}>Order this one</a>
        </div>
      </div>

      {open && <TemplatePreview list={list} index={active} onIndex={setActive} onClose={() => setOpen(false)} />}
    </section>
  );
}
