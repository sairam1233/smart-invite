"use client";

import { useState } from "react";
import styles from "./page.module.css";
import { Template, templateLink } from "@/data/templates";

const CATEGORIES = ["All", "3D Experience", "Modern", "Traditional", "Baby Shower"];

export default function TemplateGrid({ templates }: { templates: Template[] }) {
  const [activeCat, setActiveCat] = useState("All");
  const [copiedFolder, setCopiedFolder] = useState<string | null>(null);

  const filtered = activeCat === "All" ? templates : templates.filter(t => t.cat === activeCat);

  const copyLink = async (t: Template) => {
    try {
      const link = `${window.location.origin}${templateLink(t)}`;
      await navigator.clipboard.writeText(link);
      setCopiedFolder(t.folder);
      setTimeout(() => setCopiedFolder(null), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Template Links</h1>
        <p className={styles.subtitle}>
          Direct links to our static templates for easy sharing and previewing with clients.
        </p>
      </header>

      {/* Category Tabs */}
      <div className={styles.tabs}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`${styles.tab} ${activeCat === cat ? styles.tabActive : ""}`}
            onClick={() => setActiveCat(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className={styles.grid}>
        {filtered.map((t) => {
          const templateUrl = templateLink(t);
          const isCopied = copiedFolder === t.folder;

          return (
            <div key={t.folder} className={styles.card}>
              
              {/* Live Preview iframe wrapper */}
              <div className={styles.previewWrap} style={{ background: t.color }}>
                {t.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element -- already a small webp
                  <img src={t.cover} alt={`${t.name} cover`} className={styles.iframe} style={{ objectFit: "cover", objectPosition: "center bottom" }} loading="lazy" />
                ) : (
                  <iframe 
                    src={`/templates/${t.folder}/preview.html`}
                    className={styles.iframe}
                    title={`${t.name} Preview`}
                    tabIndex={-1}
                    loading="lazy"
                  />
                )}
                <a 
                  href={templateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.iframeOverlay}
                  title={`Open ${t.name}`}
                  aria-label={`Open ${t.name}`}
                />
              </div>

              <div className={styles.cardContent}>
                <div className={styles.cardHeader}>
                  <h2 className={styles.name}>{t.name}</h2>
                  <span className={styles.badge}>
                    {t.label}
                  </span>
                </div>
                
                <div className={styles.btnGroup}>
                  {/* Bigger Open Link Button */}
                  <a
                    href={templateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.openBtn}
                    title={`Open ${t.name}`}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                      <polyline points="15 3 21 3 21 9"></polyline>
                      <line x1="10" y1="14" x2="21" y2="3"></line>
                    </svg>
                    <span>Open</span>
                  </a>

                  {/* Smaller Compact Copy Link Button */}
                  <button
                    type="button"
                    onClick={() => copyLink(t)}
                    className={`${styles.copyBtn} ${isCopied ? styles.copyBtnCopied : ""}`}
                    title="Copy direct link"
                    aria-label="Copy direct link"
                  >
                    {isCopied ? (
                      <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {copiedFolder && (
        <div className={styles.toast}>
          Link copied to clipboard!
        </div>
      )}
    </div>
  );
}
