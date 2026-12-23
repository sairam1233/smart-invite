import type { Metadata } from 'next';
import React from 'react';
import SimplePageLayout from '@/components/shared/SimplePageLayout';

export const metadata: Metadata = {
  title: "Affiliate Program — Earn 20% Commission",
  description: "Join the Smart Invites affiliate program. Earn 20% commission on every digital invitation sold. Perfect for wedding photographers, event planners, and lifestyle bloggers in India.",
  alternates: { canonical: "/affiliate" },
  openGraph: {
    title: "Smart Invites Affiliate Program — Earn 20% Commission",
    description: "Earn money by referring customers to Smart Invites. Ideal for event planners and wedding professionals.",
    url: "/affiliate",
    images: [{ url: "/smart-invites-share.jpg", width: 1200, height: 630 }],
  },
};

export default function AffiliatePage() {
  return (
    <SimplePageLayout title="Become an Affiliate">
      <p>Join the Smart Invites Affiliate Program and earn a commission for every customer you refer to our platform.</p>
      
      <h2>How it Works</h2>
      <ol>
        <li>Sign up for your unique affiliate link.</li>
        <li>Share Smart Invites on your blog, social media, or with clients.</li>
        <li>Earn a 20% commission on all premium template sales.</li>
      </ol>
      
      <h2>Who is this for?</h2>
      <p>Event planners, wedding photographers, lifestyle bloggers, and anyone who loves premium design and wants to help others host beautiful events.</p>
      
      <a href="https://wa.me/919618629730" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', background: 'var(--color-volt)', color: 'var(--color-ink)', padding: '14px 28px', borderRadius: '100px', textDecoration: 'none', fontWeight: 600, marginTop: '24px', alignSelf: 'flex-start' }}>Apply on WhatsApp →</a>
    </SimplePageLayout>
  );
}
