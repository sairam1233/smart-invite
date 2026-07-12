import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: "About Smart Invites — Our Story & Mission",
  description: "Smart Invites is a premium digital invitation platform based in India. We create beautiful animated wedding, birthday, and celebration invites shared via WhatsApp. Learn our story.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Smart Invites — Our Story & Mission",
    description: "Premium animated digital invitations for modern celebrations. Learn about the team behind Smart Invites.",
    url: "/about",
  },
};

export default function AboutPage() {
  return (
    <main style={{ backgroundColor: 'var(--color-bone)', minHeight: '100vh', paddingTop: '120px', paddingBottom: '120px' }}>
      <div className="wrap" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '40px', color: 'var(--color-charcoal)', textDecoration: 'none', fontWeight: 500 }}>
          ? Back to home
        </Link>
        <h1 style={{ fontSize: '48px', fontWeight: 700, letterSpacing: '-0.04em', color: 'var(--color-ink)', marginBottom: '40px' }}>
          About Us
        </h1>
        <div style={{ color: 'var(--color-graphite)', fontSize: '18px', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <p>Welcome to Smart Invites. We believe that every great celebration begins with an unforgettable invitation.</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>Our Mission</h2><p>We are on a mission to modernize how people invite their loved ones. By replacing boring paper cards with premium, cinematic, animated digital experiences, we help you set the perfect tone for your wedding, birthday, or event.</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>Design Philosophy</h2><p>Our templates are crafted with a brutalist, high-end editorial eye. We obsess over typography, spacing, and micro-interactions so you don't have to.</p>
        </div>
      </div>
    </main>
  );
}
