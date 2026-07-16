import type { Metadata } from "next";
import SeoPage from "@/components/seo/SeoPage";

export const metadata: Metadata = {
  title: "Digital Birthday Invitation India — Animated, Instant, Affordable | Smart Invites",
  description:
    "Create a beautiful animated digital birthday invitation for any age. Share on WhatsApp instantly, no app needed. RSVP tracking, music & animated effects included. Starts at ₹699.",
  alternates: { canonical: "/birthday-invitation" },
  keywords: [
    "digital birthday invitation India",
    "birthday invitation online India",
    "animated birthday invitation",
    "birthday invitation WhatsApp",
    "digital birthday card India",
    "online birthday invitation",
    "birthday invite website India",
    "birthday party invitation digital",
    "kids birthday invitation digital India",
    "1st birthday invitation digital",
  ],
  openGraph: {
    title: "Digital Birthday Invitation India — Animated & Instant | Smart Invites",
    description:
      "Animated digital birthday invitations for kids and adults. Share on WhatsApp. RSVP tracking included. From ₹699.",
    url: "/birthday-invitation",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

const features = [
  {
    icon: "🎈",
    title: "Fun animations for all ages",
    body: "Confetti bursts, balloon floats, and party animations for kids. Elegant reveals for adult milestone birthdays.",
  },
  {
    icon: "📲",
    title: "Instant WhatsApp sharing",
    body: "Share one link in your party group — every guest can open it instantly. No app needed.",
  },
  {
    icon: "✅",
    title: "RSVP in one tap",
    body: "Guests confirm attendance directly from the invitation. Know exactly how many people are coming.",
  },
  {
    icon: "🎵",
    title: "Party music auto-plays",
    body: "Set the excitement before the party even begins. Your birthday invitation plays a party track when it opens.",
  },
  {
    icon: "📍",
    title: "Venue map built in",
    body: "Guests tap the location and Maps opens automatically. No more calls asking 'where exactly are you?'",
  },
  {
    icon: "✏️",
    title: "Edit anytime",
    body: "Venue changed or time shifted? Update the invitation and all shared links reflect the change instantly.",
  },
];

const faqs = [
  {
    q: "What is a digital birthday invitation?",
    a: "A digital birthday invitation is a beautifully designed website — like a premium birthday card — that opens on any phone or computer via one link. It includes animated visuals, party details, a venue map, RSVP form, and background music. You share it on WhatsApp instead of printing paper invites.",
  },
  {
    q: "How much does a digital birthday invitation cost in India?",
    a: "Smart Invites digital birthday invitations start at ₹699. This includes the animated design, RSVP tracking, background music, and Google Maps link. We deliver within 24 hours of receiving your details.",
  },
  {
    q: "Can I make a digital invitation for a 1st birthday party?",
    a: "Yes — 1st birthday invitations are very popular at Smart Invites. We create beautiful, colourful first birthday digital invitations with baby photos, fun animations, and all the party details. They look stunning when shared in WhatsApp family groups.",
  },
  {
    q: "Do you make digital birthday invitations for adults too?",
    a: "Absolutely. We create birthday invitations for all ages — kids parties, 18th birthdays, 21sts, 30ths, 50ths, and senior milestone celebrations. For adult milestones, we use more elegant, sophisticated designs rather than cartoon themes.",
  },
  {
    q: "How do I share a digital birthday invitation on WhatsApp?",
    a: "Once your invitation is ready, you receive a web link. Copy and paste it into any WhatsApp group, broadcast list, or individual chat. When guests tap it, the animated birthday invitation opens directly in their phone browser. No app needed, no file download.",
  },
  {
    q: "Can I add the birthday child's photos to the invitation?",
    a: "Yes — photos are a key part of every Smart Invites invitation. Share your photos on WhatsApp when you place your order and our designers will incorporate them beautifully into the animation.",
  },
  {
    q: "How long does it take to get my digital birthday invitation?",
    a: "We deliver your custom digital birthday invitation within 24 hours of receiving your details. For most clients, it is ready within a few hours. If you have an urgent party, let us know and we will prioritise your order.",
  },
];

const body = (
  <>
    <h2>Why digital birthday invitations are the smart choice in India</h2>
    <p>
      Planning a birthday party in India means coordinating dozens — sometimes hundreds — of guests. Printing physical invitations is expensive, slow, and wasteful. A <strong>digital birthday invitation</strong> from Smart Invites lets you invite everyone instantly with a single WhatsApp message.
    </p>
    <p>
      Our animated birthday invitations are beautiful enough to excite guests before the party even begins — with confetti animations, fun music, and colourful designs that immediately set the celebratory tone. And because they are websites (not images or PDFs), they include a real RSVP form, a Google Maps link, and can be updated anytime if any details change.
    </p>

    <h2>Types of birthday invitations we create</h2>
    <ul>
      <li><strong>Kids birthday invitations:</strong> Cartoon themes, bright colours, confetti and balloon animations. Perfect for 1st birthdays, toddler parties, and school-age celebrations.</li>
      <li><strong>Teen birthday invitations:</strong> Cool, trendy designs with music-forward aesthetics. Neon, dark mode, pop-art styles available.</li>
      <li><strong>Adult milestone invitations:</strong> Elegant designs for 18th, 21st, 25th, 30th, 40th, 50th, 60th birthdays. Sophisticated typography, minimal animations.</li>
      <li><strong>Senior birthday celebrations:</strong> Classic, warm, and welcoming designs. Easy to read and open on any phone, including older smartphones.</li>
    </ul>

    <h2>What&apos;s included in every digital birthday invitation</h2>
    <p>
      Every Smart Invites birthday invitation includes:
    </p>
    <ul>
      <li>Custom animated design matching your chosen theme</li>
      <li>Birthday person&apos;s name, age, date, time, and venue</li>
      <li>Your photos incorporated into the design</li>
      <li>Google Maps link for the venue</li>
      <li>RSVP form so guests can confirm attendance</li>
      <li>Background music (party tracks for kids, elegant music for adults)</li>
      <li>Unlimited sharing — send to as many guests as you like</li>
      <li>Ability to edit after sending if any details change</li>
    </ul>

    <h2>Digital birthday invitation vs printed card in India</h2>
    <p>
      For a birthday party with 100 guests, printed invitations cost ₹2,000–₹8,000 including printing and delivery. A Smart Invites digital birthday invitation costs ₹699 total and reaches all 100 guests in seconds via WhatsApp. It also looks far more impressive than a printed card — guests share it with their friends as a preview of how good the party will be.
    </p>

    <h2>How to order a digital birthday invitation</h2>
    <p>
      Message us on WhatsApp at +91 9676621199 with the birthday person&apos;s name, age, party date, time, venue, and any photos. Our designers will create your custom animated invitation and send you the link within 24 hours. Share it in your WhatsApp groups — done.
    </p>
  </>
);

export default function BirthdayInvitationPage() {
  return (
    <SeoPage
      badge="🎂 Digital Birthday Invitations"
      headline='<span>Birthday Invitations</span><br/>They&apos;ll Love Before the Party'
      subheadline="Animated · WhatsApp Shareable · RSVP Tracking · All Ages"
      intro="Create a stunning animated digital birthday invitation delivered within 24 hours. Share on WhatsApp, know who's coming, and set the excitement before the party even starts. From ₹699."
      features={features}
      bodyContent={body}
      faqs={faqs}
      relatedLinks={[
        {
          label: "Digital Wedding Invitation India",
          href: "/digital-wedding-invitation",
          description: "Animated digital wedding invitations with RSVP and music.",
        },
        {
          label: "WhatsApp Wedding Card",
          href: "/whatsapp-wedding-card",
          description: "Share your wedding invite on WhatsApp with one link.",
        },
        {
          label: "Animated Wedding Invitation",
          href: "/animated-wedding-invitation",
          description: "Cinematic animated wedding invitations with envelope reveals.",
        },
      ]}
      ctaLabel="Order Birthday Invitation →"
    />
  );
}
