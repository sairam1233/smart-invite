"use client";

import { useState } from "react";
import Image from "next/image";
import { CATEGORIES, TEMPLATES, templateCover, templateLink } from "@/data/templates";
import TemplatePreview from "./TemplatePreview";

/** Every template on one page, in groups. A tap opens the live invitation. */
export default function TemplateGallery() {
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const groups = CATEGORIES.slice(1).filter((c) => cat === "All" || c === cat);
  const list = TEMPLATES.filter((t) => groups.includes(t.cat));

  return (
    <>
      <div className="ts-tabs">
        {CATEGORIES.map((c) => (
          <button key={c} type="button" className={`ts-tab${cat === c ? " ts-tab--active" : ""}`} aria-pressed={cat === c} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>

      {groups.map((group) => (
        <section key={group} className="tg-group">
          <h2>{group}</h2>
          <ul className="tg-grid">
            {list.map((t, i) => t.cat === group && (
              <li key={t.folder}>
                <a
                  className="tg-card"
                  href={templateLink(t)}
                  onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); setOpen(i); } }}
                >
                  <span className="tg-card__pic" style={{ backgroundColor: t.color }}>
                    <Image src={templateCover(t)} alt={`${t.name} digital invitation template`} fill sizes="(max-width: 640px) 46vw, 276px" />
                  </span>
                  <h3>{t.name}</h3>
                  <span className="tg-card__open">Preview</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {open !== null && <TemplatePreview list={list} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
