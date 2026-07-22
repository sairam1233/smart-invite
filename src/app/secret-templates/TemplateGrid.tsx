"use client";

import { useState } from "react";
import styles from "./page.module.css";
import { Template } from "@/data/templates";

const CATEGORIES = ["All", "Modern", "Traditional", "Baby Shower"];

export default function TemplateGrid({ templates }: { templates: Template[] }) {
  const [activeCat, setActiveCat] = useState("All");
  const [copiedFolder, setCopiedFolder] = useState<string | null>(null);

  const filtered = activeCat === "All" ? templates : templates.filter(t => t.cat === activeCat);

  const copyLink = async (folder: string) => {
    try {
      const link = `${window.location.origin}/templates/${folder}/index.html`;
      await navigator.clipboard.writeText(link);
      setCopiedFolder(folder);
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
          Direct links to our static templates for easy sharing with clients.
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
        {filtered.map((t) => (
          <div key={t.folder} className={styles.card}>
            
            {/* Live Preview iframe wrapper */}
            <div className={styles.previewWrap} style={{ background: t.color }}>
              <iframe 
                src={`/templates/${t.folder}/preview.html`}
                className={styles.iframe}
                title={`${t.name} Preview`}
                tabIndex={-1}
                loading="lazy"
              />
              <div className={styles.iframeOverlay} />
            </div>

            <div className={styles.cardContent}>
              <div className={styles.cardHeader}>
                <h2 className={styles.name}>{t.name}</h2>
                <span className={styles.badge}>
                  {t.label}
                </span>
              </div>
              
              <button
                onClick={() => copyLink(t.folder)}
                className={`${styles.copyBtn} ${copiedFolder === t.folder ? styles.copyBtnCopied : ""}`}
              >
                {copiedFolder === t.folder ? (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                    </svg>
                    Copy Link
                  </>
                )}
              </button>
            </div>

          </div>
        ))}
      </div>

      {copiedFolder && (
        <div className={styles.toast}>
          Link copied to clipboard!
        </div>
      )}
    </div>
  );
}
