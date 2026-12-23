"use client";

import { useEffect, useRef } from "react";
import { trackTemplatePreview, trackWhatsAppClick } from "@/lib/analytics";
import { waUrl } from "@/lib/site";
import { Template, templateCover, templateLink } from "@/data/templates";

export const Arrow = ({ back }: { back?: boolean }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={back ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
  </svg>
);

interface Props {
  list: Template[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}

/** The live invitation in a phone, with next and previous. Closes with ✕, Escape or the phone's back button. */
export default function TemplatePreview({ list, index, onIndex, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const closed = useRef(onClose);
  const t = list[index];
  const go = (step: number) => onIndex((index + step + list.length) % list.length);
  const close = () => history.back(); // "popstate" below then closes it

  useEffect(() => { closed.current = onClose; });

  useEffect(() => {
    const page = document.documentElement;
    const back = () => closed.current();
    dialog.current?.showModal();
    page.style.overflow = "hidden";
    if (!history.state?.preview) history.pushState({ ...history.state, preview: true }, "");
    addEventListener("popstate", back);
    return () => { page.style.overflow = ""; removeEventListener("popstate", back); };
  }, []);

  // The invitation is always laid out as on a real phone (390 wide), then made smaller to fit the frame.
  useEffect(() => {
    const el = frame.current!;
    const fit = new ResizeObserver(() => el.style.setProperty("--fit", String(Math.min(1, el.clientWidth / 390))));
    fit.observe(el);
    return () => fit.disconnect();
  }, []);

  useEffect(() => { trackTemplatePreview(t.folder, t.name); }, [t]);

  return (
    <dialog
      ref={dialog}
      className="tp"
      aria-label={`Preview of ${t.name}`}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClose={onClose}
      onKeyDown={(e) => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); }}
    >
      <div className="tp-top">
        <p aria-live="polite"><strong>{t.name}</strong><span>{index + 1} of {list.length}</span></p>
        <button type="button" className="tp-round" onClick={close} aria-label="Close preview">✕</button>
      </div>

      <button type="button" className="tp-round tp-prev" onClick={() => go(-1)} aria-label="Previous template"><Arrow back /></button>
      {/* the cover shows until the invitation has drawn itself; the key gives each one a fresh frame, so "back" closes the preview */}
      <div ref={frame} className="tp-frame" style={{ backgroundColor: t.color, backgroundImage: `url("${templateCover(t)}")` }}>
        <iframe
          key={t.folder}
          src={templateLink(t)}
          title={`${t.name} invitation`}
          onLoad={(e) => e.currentTarget.contentWindow?.addEventListener("keydown", (k) => { if (k.key === "Escape") close(); })}
        />
      </div>
      <button type="button" className="tp-round tp-next" onClick={() => go(1)} aria-label="Next template"><Arrow /></button>

      <div className="tp-bar">
        <a className="tp-full" href={templateLink(t)} target="_blank" rel="noopener noreferrer" aria-label="Open full screen in a new tab">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 3h6v6M21 3l-8 8M9 21H3v-6M3 21l8-8" /></svg>
          <span>Full screen</span>
        </a>
        <a className="btn-volt" href={waUrl(t.name)} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick(t.name)}>Order on WhatsApp</a>
      </div>
    </dialog>
  );
}
