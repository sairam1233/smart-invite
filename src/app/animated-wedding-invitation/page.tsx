import type { Metadata } from "next";
import SeoPage from "@/components/seo/SeoPage";

export const metadata: Metadata = {
  title: "Animated Wedding Invitation — Cinematic Scroll Animations",
  description:
    "Premium animated wedding invitations with envelope reveals, parallax scrolling, and cinematic effects. Shareable on WhatsApp, no app needed. RSVP tracking included. From ₹1,499.",
  alternates: { canonical: "/animated-wedding-invitation" },
  keywords: [
    "animated wedding invitation",
    "animated digital wedding card",
    "animated wedding invitation India",
    "cinematic wedding invitation",
    "video wedding invitation India",
    "animated shaadi card",
    "wedding invitation with animation",
    "premium digital wedding invitation",
    "wedding invitation website",
  ],
  openGraph: {
    title: "Animated Wedding Invitation — Cinematic & Premium | Smart Invites",
    description:
      "Cinematic animated wedding invitations with envelope reveals, parallax scrolling and scroll animations. WhatsApp shareable. From ₹1,499.",
    url: "/animated-wedding-invitation",
    images: [{ url: "/smart-invites-share.jpg", width: 1200, height: 630 }],
  },
};

const features = [
  {
    icon: "🎬",
    title: "Envelope reveal opening",
    body: "Your invitation begins with a dramatic animated envelope that unseals as the guest scrolls — like opening a real card.",
  },
  {
    icon: "🌊",
    title: "Parallax scrolling",
    body: "Multiple layers of your photos and design elements move at different speeds as guests scroll, creating a cinematic 3D effect.",
  },
  {
    icon: "✨",
    title: "Staggered text animations",
    body: "Headlines, names, and details reveal word-by-word with smooth motion — making each section feel like a movie title card.",
  },
  {
    icon: "🎵",
    title: "Auto-playing music",
    body: "Your chosen background track starts playing when the invitation opens — setting the mood from the first second.",
  },
  {
    icon: "🌸",
    title: "Floral & particle effects",
    body: "Falling petals, gold particles, and animated decorative elements bring traditional motifs to life on screen.",
  },
  {
    icon: "📱",
    title: "Smooth on every phone",
    body: "All animations are optimised for mobile performance — smooth at 60fps even on older Android devices.",
  },
];

const faqs = [
  {
    q: "What is an animated wedding invitation?",
    a: "An animated wedding invitation is a digital invitation website where the design elements move and reveal themselves as the guest scrolls or when the page loads. Instead of a static card or PDF, guests experience a sequence of smooth animations — envelope openings, text reveals, photo transitions, and decorative effects — that bring the wedding card to life on their screen.",
  },
  {
    q: "How is an animated invitation different from a video wedding invitation?",
    a: "A video wedding invitation is typically a pre-rendered MP4 video file — like a short film. An animated wedding invitation from Smart Invites is a live website, which means it is interactive (guests can scroll, click, RSVP), it loads faster than a video on mobile data, and it includes features a video cannot have: RSVP forms, Google Maps links, and live music controls.",
  },
  {
    q: "What animations does Smart Invites use?",
    a: "We use envelope reveals (the invitation 'opens' on screen), parallax depth scrolling, word-by-word text animations, floral petal and gold particle effects, photo crossfades, and scroll-triggered reveals. Each template uses a different combination of these animations to match the wedding's aesthetic.",
  },
  {
    q: "Will the animations work on my guests' phones?",
    a: "Yes. All Smart Invites animations are built with hardware-accelerated CSS and GSAP (GreenSock Animation Platform) — the same animation library used by major streaming platforms. They run smoothly at 60fps on all phones, including older Android devices on slower internet connections.",
  },
  {
    q: "Can I have custom animations based on our wedding theme?",
    a: "Yes, for premium packages. Tell us your wedding theme — whether it is traditional Indian, modern minimal, floral romantic, or cinematic editorial — and we will select and customise animations that perfectly match your aesthetic.",
  },
  {
    q: "How much does an animated wedding invitation cost?",
    a: "Standard animated wedding invitations start at ₹999. Our premium cinematic packages — featuring envelope reveals, parallax scrolling, multiple event sections, and custom music — start at ₹1,499. Contact us on WhatsApp for a quote based on your specific requirements.",
  },
];

const body = (
  <>
    <h2>Why animated wedding invitations make a lasting impression</h2>
    <p>
      Your wedding invitation is the first experience guests have of your wedding. A static PDF or a printed card tells them the details. An <strong>animated wedding invitation</strong> from Smart Invites shows them the feeling — the excitement, the elegance, the joy — before the wedding day itself.
    </p>
    <p>
      When a guest opens your invitation and sees the envelope unfold on screen, the music begin to play, and your names reveal letter by letter — that moment creates genuine excitement. It tells your guests: this wedding is going to be special.
    </p>

    <h2>The animations we build — and why they work</h2>
    <p>
      Every animation in a Smart Invites wedding invitation has a purpose. Here is what each one does:
    </p>
    <ul>
      <li><strong>Envelope reveal:</strong> Creates the ritual of &ldquo;opening&rdquo; a wedding card on screen — deeply familiar and satisfying.</li>
      <li><strong>Parallax scrolling:</strong> Multiple design layers move at different speeds, creating genuine depth and a cinematic feel without requiring any video file.</li>
      <li><strong>Text stagger reveals:</strong> Names and headlines appear word-by-word — drawing attention and creating a theatrical reveal of the couple&apos;s names.</li>
      <li><strong>Scroll-triggered sections:</strong> Each section of the invitation (events, venue, RSVP) animates into view as the guest scrolls, maintaining engagement all the way through.</li>
      <li><strong>Particle and petal effects:</strong> Subtle falling gold particles or flower petals reinforce the wedding theme without distracting from the content.</li>
    </ul>

    <h2>Animated wedding invitation templates at Smart Invites</h2>
    <p>
      We offer several animation styles to match different wedding aesthetics:
    </p>
    <ul>
      <li><strong>Royal Cinematic:</strong> Bold serif typography, full-screen parallax, dramatic text reveals. Perfect for large, lavish weddings.</li>
      <li><strong>Traditional Gold:</strong> Gold borders, floral motifs, kalasam elements — with a classic envelope opening. Perfect for traditional Indian ceremonies.</li>
      <li><strong>Modern Editorial:</strong> Minimal, photography-led, asymmetric layouts with smooth scroll reveals. Perfect for contemporary weddings.</li>
      <li><strong>Botanical Bliss:</strong> Watercolour florals, gentle petal animations, romantic pastel palette. Perfect for garden and outdoor weddings.</li>
    </ul>

    <h2>How to share an animated invitation on WhatsApp</h2>
    <p>
      Once your animated invitation is ready, you receive a single web link. Share that link in any WhatsApp group, broadcast list, or chat. When a guest taps the link, the animated invitation opens directly in their browser — with all animations playing smoothly. No app required, no file download, no extra steps.
    </p>
    <p>
      The link also works on email, Instagram DM, SMS, and any other messaging platform you use.
    </p>
  </>
);

export default function AnimatedWeddingInvitationPage() {
  return (
    <SeoPage
      badge="🎬 Animated Wedding Invitations"
      headline='<span>Animated</span> Wedding Invitations<br/>That Feel Like Cinema'
      subheadline="Envelope Reveals · Parallax Scrolling · Music · RSVP"
      intro="Premium animated digital wedding invitations with cinematic scroll effects, envelope reveal openings, and auto-playing music. Your guests will talk about it. Share on WhatsApp instantly."
      features={features}
      bodyContent={body}
      faqs={faqs}
      relatedLinks={[
        {
          label: "3D Wedding Invitation",
          href: "/3d-wedding-invitation",
          description: "Guests walk through a real 3D South Indian temple.",
        },
        {
          label: "Digital Wedding Invitation India",
          href: "/digital-wedding-invitation",
          description: "Complete guide to digital wedding invitations in India.",
        },
        {
          label: "WhatsApp Wedding Card",
          href: "/whatsapp-wedding-card",
          description: "Share your invitation on WhatsApp — one link, all guests.",
        },
        {
          label: "Telugu Wedding Invitation",
          href: "/telugu-wedding-invitation",
          description: "Bilingual Telugu & English animated invitations.",
        },
        {
          label: "Digital Birthday Invitation",
          href: "/birthday-invitation",
          description: "Fun animated birthday invitations for all ages.",
        },
      ]}
      ctaLabel="See Animated Templates →"
      ctaHref="/templates"
    />
  );
}
