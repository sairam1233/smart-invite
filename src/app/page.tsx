import type { Metadata } from "next";
import PortfolioClient from "@/components/portfolio/PortfolioClient";
import JsonLd from "@/components/seo/JsonLd";
import { FAQS } from "@/data/faqs";

export const metadata: Metadata = {
  title: "Digital Wedding Invitation Websites in India | Smart Invites",
  description:
    "Animated digital invitation websites for weddings, birthdays and baby showers. One WhatsApp link for all guests, with RSVP, music and maps. From ₹999.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Smart Invites — Digital Wedding & Celebration Invitations",
    description:
      "Premium animated digital invitations. Share via WhatsApp. RSVP tracking included. Starts at ₹999.",
    url: "/",
    siteName: "Smart Invites",
    locale: "en_IN",
    type: "website",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Smart Invites digital invitations" }],
  },
};

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://smartinvite-app.vercel.app";

const homeSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${BASE_URL}/#organization`,
      name: "Smart Invites",
      url: BASE_URL,
      logo: `${BASE_URL}/favicon.png`,
      description: "Animated digital invitation websites for weddings, baby showers, birthdays and more.",
      address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressRegion: "Telangana", addressCountry: "IN" },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+91-9618629730",
        contactType: "customer service",
        availableLanguage: ["English", "Telugu", "Hindi"],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      name: "Smart Invites",
      url: BASE_URL,
      inLanguage: "en-IN",
      publisher: { "@id": `${BASE_URL}/#organization` },
    },
    {
      "@type": "Service",
      name: "Digital wedding invitation website",
      serviceType: "Digital invitation design",
      provider: { "@id": `${BASE_URL}/#organization` },
      areaServed: { "@type": "Country", name: "India" },
      offers: { "@type": "Offer", price: "999", priceCurrency: "INR", url: BASE_URL, description: "Starting price" },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={homeSchema} />
      <PortfolioClient />
    </>
  );
}
