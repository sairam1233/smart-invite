import type { Metadata } from 'next';
import React from 'react';
import SimplePageLayout from '@/components/shared/SimplePageLayout';

export const metadata: Metadata = {
  title: "About Us — Our Story & Mission",
  description: "Smart Invites is a premium digital invitation platform based in India. We create beautiful animated wedding, birthday, and celebration invites shared via WhatsApp. Learn our story.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Smart Invites — Our Story & Mission",
    description: "Premium animated digital invitations for modern celebrations. Learn about the team behind Smart Invites.",
    url: "/about",
    images: [{ url: "/smart-invites-share.jpg", width: 1200, height: 630 }],
  },
};

export default function AboutPage() {
  return (
    <SimplePageLayout title="About Us">
      <p>Welcome to Smart Invites. We believe that every great celebration begins with an unforgettable invitation.</p>
      
      <h2>Our Mission</h2>
      <p>We are on a mission to modernize how people invite their loved ones. By replacing boring paper cards with premium, cinematic, animated digital experiences, we help you set the perfect tone for your wedding, birthday, or event.</p>
      
      <h2>Design Philosophy</h2>
      <p>Our templates are crafted with a brutalist, high-end editorial eye. We obsess over typography, spacing, and micro-interactions so you don&apos;t have to.</p>
    </SimplePageLayout>
  );
}
