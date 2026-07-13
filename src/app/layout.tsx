import type { Metadata } from "next";
import "./globals.css";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://smartinvite-app.vercel.app";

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
  alternates: {
    canonical: BASE_URL,
  },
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
  logo: `${BASE_URL}/favicon.png`,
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
  alternateName: "Smart Invites India",
  url: BASE_URL,
  description: "Premium animated digital invitations for weddings, baby showers, birthdays & celebrations in India.",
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

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Smart Invites",
  image: `${BASE_URL}/og-image.jpg`,
  url: BASE_URL,
  telephone: "+91-9676621199",
  priceRange: "₹699 - ₹2999",
  description:
    "Premium animated digital invitation service for weddings, baby showers, birthdays, and engagements in India.",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Hyderabad",
    addressRegion: "Telangana",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 17.385044,
    longitude: 78.486671,
  },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "09:00",
    closes: "21:00",
  },
  sameAs: [],
  servesCuisine: undefined,
  areaServed: [
    { "@type": "Country", name: "India" },
    { "@type": "City", name: "Hyderabad" },
    { "@type": "City", name: "Bengaluru" },
    { "@type": "City", name: "Mumbai" },
    { "@type": "City", name: "Delhi" },
    { "@type": "City", name: "Chennai" },
  ],
};

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Order a Digital Invitation from Smart Invites",
  description: "Order a premium animated digital invitation for your wedding, birthday, or celebration in 3 simple steps.",
  totalTime: "PT24H",
  estimatedCost: {
    "@type": "MonetaryAmount",
    currency: "INR",
    value: "699",
  },
  step: [
    {
      "@type": "HowToStep",
      name: "Choose Your Template",
      text: "Browse our collection of 50+ premium animated templates crafted for weddings, baby showers, birthdays, and engagements. Pick the one that matches your style.",
      position: 1,
    },
    {
      "@type": "HowToStep",
      name: "Share Your Details on WhatsApp",
      text: "Send us your names, event date, venue, and any custom details via WhatsApp at +91 9676621199. Our designers will personalise everything for you.",
      position: 2,
    },
    {
      "@type": "HowToStep",
      name: "Receive and Share Your Invitation",
      text: "Within 24 hours, receive your unique invitation link. Share it directly on WhatsApp, Instagram, or email. Track RSVPs in real time from your dashboard.",
      position: 3,
    },
  ],
};

const productListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Smart Invites Digital Invitation Packages",
  description: "Premium animated digital invitation packages for weddings and celebrations",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      item: {
        "@type": "Product",
        name: "Wedding Digital Invitation",
        description: "Premium animated wedding invitation with RSVP tracking, background music, and Google Maps integration.",
        image: `${BASE_URL}/og-image.jpg`,
        sku: "SI-WEDDING-001",
        brand: {
          "@type": "Brand",
          name: "Smart Invites",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          reviewCount: "128",
          bestRating: "5",
          worstRating: "1",
        },
        offers: {
          "@type": "Offer",
          price: "1499",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: BASE_URL,
          seller: { "@type": "Organization", name: "Smart Invites" },
        },
      },
    },
    {
      "@type": "ListItem",
      position: 2,
      item: {
        "@type": "Product",
        name: "Birthday Digital Invitation",
        description: "Animated birthday invitation website with music and RSVP tracking.",
        image: `${BASE_URL}/og-image.jpg`,
        sku: "SI-BIRTHDAY-001",
        brand: {
          "@type": "Brand",
          name: "Smart Invites",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.8",
          reviewCount: "94",
          bestRating: "5",
          worstRating: "1",
        },
        offers: {
          "@type": "Offer",
          price: "699",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: BASE_URL,
          seller: { "@type": "Organization", name: "Smart Invites" },
        },
      },
    },
    {
      "@type": "ListItem",
      position: 3,
      item: {
        "@type": "Product",
        name: "Baby Shower Digital Invitation",
        description: "Beautiful animated baby shower invitation with RSVP and music.",
        image: `${BASE_URL}/og-image.jpg`,
        sku: "SI-BABYSHOWER-001",
        brand: {
          "@type": "Brand",
          name: "Smart Invites",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          reviewCount: "67",
          bestRating: "5",
          worstRating: "1",
        },
        offers: {
          "@type": "Offer",
          price: "999",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: BASE_URL,
          seller: { "@type": "Organization", name: "Smart Invites" },
        },
      },
    },
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productListSchema) }}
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
