import type { Metadata } from 'next';
import React from 'react';
import SimplePageLayout from '@/components/shared/SimplePageLayout';

export const metadata: Metadata = {
  title: "Privacy Policy — Smart Invites",
  description: "Read Smart Invites' privacy policy. We are committed to protecting your personal data and keeping your invitation details secure.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <SimplePageLayout title="Privacy Policy">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      
      <h2>1. Data Collection</h2>
      <p>We collect information you provide directly to us when you create an account, make a purchase, or communicate with us.</p>
      
      <h2>2. Use of Information</h2>
      <p>We use the information we collect to provide, maintain, and improve our services, as well as to process your transactions.</p>
      
      <h2>3. Data Sharing</h2>
      <p>We do not share your personal information with third parties except as necessary to provide our services or as required by law.</p>
    </SimplePageLayout>
  );
}
