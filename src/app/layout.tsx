import type { Metadata } from "next";
import "./globals.css";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://smartinvite-app.vercel.app";

// ── Analytics IDs ───────────────────────────────────────────────────
// TODO: Replace GTM_CONTAINER_ID with your real container (e.g. GTM-XXXXXXX)
const GTM_CONTAINER_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "";
// TODO: Replace with your real Clarity project ID (e.g. abc123def)
const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? "";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  applicationName: "Smart Invites",
  title: {
    default: "Smart Invites — Premium Digital Invitations for Weddings & Celebrations",
    template: "%s | Smart Invites",
  },
  description:
    "Smart Invites creates premium animated digital invitation websites for weddings, baby showers, birthdays, engagements and more. Share with one WhatsApp link — no app needed.",
  keywords: [
    "smart invites",
    "digital wedding invitation",
    "animated invitation",
    "online invitation India",
    "WhatsApp wedding card",
    "digital invite",
    "wedding invitation website",
    "RSVP online",
    "digital invitation Hyderabad",
    "animated wedding card",
    "digital baby shower invitation",
    "online birthday invitation",
    "premium digital invitation",
    "smart invitations",
  ],
  authors: [{ name: "Smart Invites" }],
  creator: "Smart Invites",
  publisher: "Smart Invites",
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.png",
  },
  openGraph: {
    title: "Smart Invites — Premium Digital Invitations",
    description:
      "Premium animated digital invitations for weddings, baby showers, birthdays & more. Share via WhatsApp. RSVP tracking included.",
    siteName: "Smart Invites",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Smart Invites — Premium Digital Invitations",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: { card: "summary_large_image" }, // title, text and picture come from each page's openGraph
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "C11mFx8GFpv1UM_YJVaVLV1jD0CxaRJUKJvMXEQuk7w",
  },
};

import { Analytics } from "@vercel/analytics/react";
import Script from "next/script";

const GA_MEASUREMENT_ID = "G-YYG55P6XXE";


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <meta name="theme-color" content="#201d1d" />
        <link rel="manifest" href="/manifest.json" />

        {/* ── Google Tag Manager (HEAD) ────────────────────────────
            TODO: Set NEXT_PUBLIC_GTM_ID=GTM-XXXXXXX in .env.local
            and Vercel Environment Variables to activate.           */}
        {GTM_CONTAINER_ID && (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${GTM_CONTAINER_ID}');`,
            }}
          />
        )}
        {/* Initialize dataLayer immediately so events queued before GTM loads are captured */}
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer = window.dataLayer || [];` }} />
      </head>
      <body>
        {/* ── Google Tag Manager (BODY NOSCRIPT) ──────────────────── */}
        {GTM_CONTAINER_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_CONTAINER_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}

        {children}
        <Analytics />

        {/* ── GA4 — fires immediately; also receives events from GTM ── */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}', {
              page_path: window.location.pathname,
              send_page_view: true,
              anonymize_ip: true,
            });
          `}
        </Script>

        {/* ── Web Vitals → GA4 (Core Web Vitals affect SEO ranking) ─ */}
        <Script id="web-vitals" strategy="afterInteractive">
          {`
            (function() {
              var script = document.createElement('script');
              script.src = 'https://unpkg.com/web-vitals@3/dist/web-vitals.attribution.iife.js';
              script.onload = function() {
                webVitals.onCLS(function(m){gtag('event',m.name,{value:Math.round(m.value*1000),metric_id:m.id,metric_value:m.value,metric_delta:m.delta,metric_rating:m.rating});});
                webVitals.onINP(function(m){gtag('event',m.name,{value:Math.round(m.value),metric_id:m.id,metric_value:m.value,metric_delta:m.delta,metric_rating:m.rating});});
                webVitals.onLCP(function(m){gtag('event',m.name,{value:Math.round(m.value),metric_id:m.id,metric_value:m.value,metric_delta:m.delta,metric_rating:m.rating});});
              };
              document.head.appendChild(script);
            })();
          `}
        </Script>

        {/* ── Microsoft Clarity (Free heatmaps + session recordings) ─
            TODO: Set NEXT_PUBLIC_CLARITY_ID=<your-id> in .env.local
            Get your free ID at clarity.microsoft.com              */}
        {CLARITY_PROJECT_ID && (
          <Script id="microsoft-clarity" strategy="afterInteractive">
            {`
              (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");
            `}
          </Script>
        )}
      </body>
    </html>
  );
}
