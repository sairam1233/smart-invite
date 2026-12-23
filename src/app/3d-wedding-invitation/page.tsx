import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SeoPage from "@/components/seo/SeoPage";

const SHARE = "/templates/temple-3d/share.jpg";

export const metadata: Metadata = {
  title: "3D Wedding Invitation Website — South Indian Temple",
  description:
    "A 3D wedding invitation your guests can walk through: a sky of lanterns, a South Indian temple, your families, events, venue map, RSVP and blessings.",
  alternates: { canonical: "/3d-wedding-invitation" },
  openGraph: {
    title: "3D Wedding Invitation — Walk Through a South Indian Temple",
    description: "Your guests float down from a sky of lanterns and walk into a 3D temple. Opens from one WhatsApp link.",
    url: "/3d-wedding-invitation",
    images: [{ url: SHARE, width: 1200, height: 630, alt: "3D South Indian temple with sky lanterns" }],
  },
};

const features = [
  { icon: "🏮", title: "A sky of lanterns", body: "The invitation opens in the clouds, with your names among floating lanterns." },
  { icon: "🛕", title: "A real 3D temple", body: "Scrolling moves the guest down to the gopuram, over the muggu and through the carved doors." },
  { icon: "🪔", title: "Light the lamp", body: "Guests light the lamp inside the temple to reveal your wedding date." },
  { icon: "🌼", title: "Families and events", body: "Your photos, families, ceremonies and countdown hang on silk banners between marigold garlands." },
  { icon: "📍", title: "Map and RSVP", body: "The venue opens in Google Maps, and guests tell you in a few taps if they are coming." },
  { icon: "🙏", title: "Blessings in the sky", body: "Each guest's blessing rises on its own lantern at the end, for everyone to read." },
];

const faqs = [
  { q: "What is a 3D wedding invitation?", a: "It is a wedding invitation website built as a real 3D place. Instead of reading a flat card, your guests scroll to move through it: from the sky, to the temple, to your families, events and venue." },
  { q: "Do guests need an app or a special phone?", a: "No. It opens from a normal link in the phone's browser. Phones get a lighter version of the scene, and a phone that cannot show 3D gets a simple page with all the same details." },
  { q: "Can the invitation be in Telugu?", a: "Yes. We can prepare the whole invitation in Telugu or in English." },
  { q: "What can be changed for our wedding?", a: "Your names, families, photos, events, dates, venue, map and music." },
  { q: "How do I send it to my guests?", a: "You get one link. Paste it in a WhatsApp chat, group or broadcast list, and guests tap to open it." },
  { q: "How do I order one?", a: "Open the live sample first. If you like it, message us on WhatsApp with your names, date and venue, and we will tell you the price and the delivery time." },
];

const body = (
  <>
    <Image
      src={SHARE}
      alt="3D South Indian temple gopuram with palm trees and sky lanterns, from a Smart Invites wedding invitation"
      width={1200}
      height={630}
      sizes="(max-width: 1200px) 100vw, 1104px"
      style={{ width: "100%", height: "auto", borderRadius: 16, marginBottom: 48 }}
    />
    <h2>A wedding invitation your guests walk through</h2>
    <p>
      Most digital invitations are a card or a video. This one is a place. Your guests start among sky lanterns, come down in front of a South Indian temple, and walk in to meet your families. They move at their own speed, simply by scrolling.
    </p>
    <h2>What your guests see, step by step</h2>
    <ul>
      <li><strong>The sky:</strong> your names, with lanterns floating around them.</li>
      <li><strong>The temple:</strong> the gopuram, the muggu on the path and the carved wooden doors opening.</li>
      <li><strong>The lamp:</strong> guests light it to see your wedding date.</li>
      <li><strong>The courtyard:</strong> both families, the countdown, Haldi, Mehndi, Muhurtham and Reception.</li>
      <li><strong>The mandapam:</strong> your venue, with a button for Google Maps, and your photos.</li>
      <li><strong>The sky again:</strong> RSVP, and blessings from your guests on lanterns.</li>
    </ul>
    <h2>Choose your place</h2>
    <p>The temple is one of nine 3D designs. Each one is a different place in India:</p>
    <ul>
      <li><strong>3D Temple Wedding:</strong> a South Indian temple under a sky of lanterns.</li>
      <li><strong>Lotus Lake Temple:</strong> a boat ride to a lake temple, from sunrise to moonlight.</li>
      <li><strong>Golden Mandir:</strong> a temple among yellow flowers and hills.</li>
      <li><strong>Ganga Ghat:</strong> boats, old steps and evening aarti by the river.</li>
      <li><strong>Thar Desert:</strong> a fort, camels and a night under the stars.</li>
      <li><strong>Kerala Backwaters:</strong> palms, still water and a houseboat.</li>
      <li><strong>Palace of Lights:</strong> a palace glowing at night, with fireworks.</li>
      <li><strong>Himalaya:</strong> snow peaks above the clouds.</li>
      <li><strong>Royal Pink Haveli:</strong> a pink palace in the mountains, under hanging flowers.</li>
    </ul>
    <p><Link href="/templates">See all the templates</Link></p>
    <h2>Who it is for</h2>
    <p>
      It suits Telugu and South Indian weddings, temple weddings, and any family that wants a traditional setting in a new form. If you prefer something simpler, our other animated wedding invitations are quicker to look through.
    </p>
  </>
);

export default function ThreeDWeddingInvitationPage() {
  return (
    <SeoPage
      badge="3D Wedding Invitation"
      headline="<span>3D</span> Wedding Invitation<br/>Your Guests Walk Through"
      subheadline="Sky Lanterns · South Indian Temple · RSVP · Blessings"
      intro="From a sky full of lanterns to the doors of a South Indian temple, your guests walk into your wedding by scrolling. One WhatsApp link, no app needed."
      features={features}
      bodyContent={body}
      faqs={faqs}
      relatedLinks={[
        { label: "Telugu Wedding Invitation", href: "/telugu-wedding-invitation", description: "Telugu and English digital wedding invitations." },
        { label: "Animated Wedding Invitation", href: "/animated-wedding-invitation", description: "Envelope openings, scrolling effects and music." },
        { label: "Digital Wedding Invitation India", href: "/digital-wedding-invitation", description: "Everything about digital wedding invitations in India." },
        { label: "WhatsApp Wedding Card", href: "/whatsapp-wedding-card", description: "One link for every guest on WhatsApp." },
      ]}
      ctaLabel="Open the live 3D sample →"
      ctaHref="/templates/temple-3d/index.html"
      priceNote="Made for each couple · Ask us on WhatsApp for the price · No app needed"
    />
  );
}
