import type { Metadata } from "next";
import "./globals.css";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://smartinvite-app.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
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
  alternates: {
    canonical: BASE_URL,
  },
  openGraph: {
    title: "Smart Invites — Premium Digital Invitations",
    description:
      "Premium animated digital invitations for weddings, baby showers, birthdays & more. Share via WhatsApp. RSVP tracking included.",
    url: BASE_URL,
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
  twitter: {
    card: "summary_large_image",
    title: "Smart Invites — Premium Digital Invitations",
    description:
      "Premium animated digital invitations for weddings & celebrations. Share via WhatsApp, RSVP tracking included.",
    images: ["/og-image.jpg"],
  },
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

/* ── JSON-LD Structured Data ───────────────────────────────────────── */
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Smart Invites",
  url: BASE_URL,
  logo: `${BASE_URL}/inviteaura-logo.png`,
  description:
    "Smart Invites creates premium animated digital invitation websites for weddings, baby showers, birthdays and more.",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+91-9676621199",
    contactType: "customer service",
    availableLanguage: ["English", "Telugu", "Hindi"],
    contactOption: "WhatsApp",
  },
  sameAs: [],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Smart Invites",
  url: BASE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${BASE_URL}/templates?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How long does it take to receive my digital invitation?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Instantly. Once you pick a template and provide your details, your custom link is generated and ready to share immediately.",
      },
    },
    {
      "@type": "Question",
      name: "Can I customize the colors, typography, and music?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Our designers ensure the animations remain flawless while adapting to your wedding's specific color palette and vibe.",
      },
    },
    {
      "@type": "Question",
      name: "Do my guests need to download an app to view the digital invitation?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No app required. The invitation is a responsive website that opens instantly in any mobile or desktop browser.",
      },
    },
    {
      "@type": "Question",
      name: "Can I track RSVPs through the digital invitation?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Absolutely. Every template includes an integrated RSVP form that pings you the moment a guest responds.",
      },
    },
    {
      "@type": "Question",
      name: "What if I need to make changes after the invitation is sent?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No problem. Since it's a live web link, any updates you make (like a venue change or time adjustment) will reflect instantly for all guests.",
      },
    },
  ],
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Digital Wedding Invitation",
  serviceType: "Digital Invitation Design",
  provider: {
    "@type": "Organization",
    name: "Smart Invites",
    url: BASE_URL,
  },
  description:
    "Premium animated digital wedding invitations with RSVP tracking, background music, and instant WhatsApp sharing.",
  areaServed: {
    "@type": "Country",
    name: "India",
  },
  offers: {
    "@type": "Offer",
    price: "699",
    priceCurrency: "INR",
    description: "Digital invitation starting at ₹699",
  },
};

import { Analytics } from "@vercel/analytics/react";
import Script from "next/script";

const GA_MEASUREMENT_ID = "G-YYG55P6XXE";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#201d1d" />
        <link rel="manifest" href="/manifest.json" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
        />
      </head>
      <body>
        {children}
        <Analytics />
        {/* Google Analytics GA4 */}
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
            });
          `}
        </Script>
      </body>
    </html>
  );
}
