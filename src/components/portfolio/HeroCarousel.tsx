"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import Image from "next/image";
import { TEMPLATES, Template } from "@/data/templates";
import TemplatePreview from "./TemplatePreview";

// left to right; public/showcase/<folder>.webp is a real screen of each invitation
const SHOWN = ["thar-desert", "lotus-lake-3d", "temple-3d", "palace-of-lights", "kerala-backwaters"]
  .flatMap((folder) => TEMPLATES.filter((t) => t.folder === folder));
const MIDDLE = 2;

function Phone({ t, i, scroll, onOpen }: { t: Template; i: number; scroll: MotionValue<number>; onOpen: () => void }) {
  const away = Math.abs(i - MIDDLE);
  const y = useTransform(scroll, [0, 1], [0, away * -70]); // the outer phones climb faster than the middle one
  return (
    <motion.div className="hero-phone" data-away={i - MIDDLE} style={{ y }}>
      <motion.button
        type="button"
        onClick={onOpen}
        aria-label={`Preview ${t.name}`}
        initial={{ opacity: 0, y: 120 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.5 + away * 0.12 }}
        whileHover={{ y: -12, transition: { duration: 0.25 } }}
      >
        <Image src={`/showcase/${t.folder}.webp`} alt={`${t.name} invitation on a phone`} width={560} height={1091} sizes="(max-width: 640px) 56vw, 260px" loading="eager" draggable={false} />
      </motion.button>
    </motion.div>
  );
}

export default function HeroCarousel() {
  const row = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({ target: row, offset: ["start 0.7", "end start"] });

  return (
    <>
      <div className="hero-phones" ref={row}>
        {SHOWN.map((t, i) => <Phone key={t.folder} t={t} i={i} scroll={scrollYProgress} onOpen={() => setOpen(i)} />)}
      </div>
      {open !== null && <TemplatePreview list={SHOWN} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
