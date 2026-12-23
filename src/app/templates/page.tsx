import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { SiteFooter, SiteNav } from "@/components/portfolio/SiteChrome";
import TemplateGallery from "@/components/portfolio/TemplateGallery";
import { TEMPLATES, templateCover } from "@/data/templates";
import { BASE_URL, waUrl } from "@/lib/site";

const description =
  "See every Smart Invites design live: 3D temple, lotus lake, palace and desert weddings, modern and traditional cards, and baby celebrations. From ₹999.";

export const metadata: Metadata = {
  title: "Digital Invitation Templates — 3D, Modern & Traditional",
  description,
  alternates: { canonical: "/templates" },
  openGraph: {
    title: "Digital Invitation Templates by Smart Invites",
    description,
    url: "/templates",
    images: [{ url: "/smart-invites-share.jpg", width: 1200, height: 630, alt: "Three Smart Invites wedding invitations on phones" }],
  },
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: "Digital invitation templates",
      url: `${BASE_URL}/templates`,
      description,
      isPartOf: { "@id": `${BASE_URL}/#website` },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: TEMPLATES.length,
        itemListElement: TEMPLATES.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, image: `${BASE_URL}${templateCover(t)}` })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
        { "@type": "ListItem", position: 2, name: "Templates", item: `${BASE_URL}/templates` },
      ],
    },
  ],
};

export default function TemplatesPage() {
  return (
    <>
      <JsonLd data={schema} />
      <SiteNav />
      <main className="tg wrap">
        <header className="tg-head">
          <h1>Invitation templates</h1>
          <p>Tap a design to see the real invitation. We change the names, photos, dates and music for you.</p>
        </header>
        <TemplateGallery />
        <section className="tg-help">
          <h2>Not sure which one to choose?</h2>
          <p>Send us your date and the style you like. We will suggest a few.</p>
          <a href={waUrl()} target="_blank" rel="noopener noreferrer" className="btn-volt">Chat on WhatsApp</a>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
