import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: "Affiliate Program — Earn with Smart Invites",
  description: "Join the Smart Invites affiliate program. Earn 20% commission on every digital invitation sold. Perfect for wedding photographers, event planners, and lifestyle bloggers in India.",
  alternates: { canonical: "/affiliate" },
  openGraph: {
    title: "Smart Invites Affiliate Program — Earn 20% Commission",
    description: "Earn money by referring customers to Smart Invites. Ideal for event planners and wedding professionals.",
    url: "/affiliate",
  },
};

export default function AffiliatePage() {
  return (
    <main style={{ backgroundColor: 'var(--color-bone)', minHeight: '100vh', paddingTop: '120px', paddingBottom: '120px' }}>
      <div className="wrap" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '40px', color: 'var(--color-charcoal)', textDecoration: 'none', fontWeight: 500 }}>
          ? Back to home
        </Link>
        <h1 style={{ fontSize: '48px', fontWeight: 700, letterSpacing: '-0.04em', color: 'var(--color-ink)', marginBottom: '40px' }}>
          Become an Affiliate
        </h1>
        <div style={{ color: 'var(--color-graphite)', fontSize: '18px', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <p>Join the Smart Invites Affiliate Program and earn a commission for every customer you refer to our platform.</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>How it Works</h2><p>1. Sign up for your unique affiliate link.<br/>2. Share Smart Invites on your blog, social media, or with clients.<br/>3. Earn a 20% commission on all premium template sales.</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>Who is this for?</h2><p>Event planners, wedding photographers, lifestyle bloggers, and anyone who loves premium design and wants to help others host beautiful events.</p><a href='#' style={{ display: 'inline-block', background: 'var(--color-vermillion)', color: '#fff', padding: '16px 32px', borderRadius: '40px', textDecoration: 'none', fontWeight: 600, marginTop: '24px', alignSelf: 'flex-start' }}>Apply Now</a>
        </div>
      </div>
    </main>
  );
}
