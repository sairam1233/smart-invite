import type { Metadata } from 'next';
import React from 'react';
import SimplePageLayout from '@/components/shared/SimplePageLayout';

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "When Smart Invites refunds a digital invitation order, and how to ask for a refund.",
  alternates: { canonical: "/refund" },
};

export default function RefundPage() {
  return (
    <SimplePageLayout title="Refund Policy">
      <p>Last updated: {new Date().toLocaleDateString()}</p>

      <h2>1. Digital Products</h2>
      <p>Due to the nature of digital goods, we generally do not offer refunds once a template has been accessed or delivered. Each invitation is custom-built specifically for your event details.</p>

      <h2>2. Exceptions</h2>
      <p>Refunds may be granted in cases where:</p>
      <ul>
        <li>The invitation was not delivered within the agreed timeframe (24 hours for standard orders)</li>
        <li>The delivered invitation significantly deviates from the agreed design or details</li>
        <li>A technical issue on our end prevents the invitation from functioning correctly</li>
      </ul>

      <h2>3. How to Request a Refund</h2>
      <p>
        If you experience any issues, please contact our support team within <strong>7 days of delivery</strong> via:
      </p>
      <ul>
        <li>
          Email:{' '}
          <a href="mailto:vinaysairam1233@gmail.com">
            vinaysairam1233@gmail.com
          </a>
        </li>
        <li>
          WhatsApp:{' '}
          <a href="https://wa.me/919618629730" target="_blank" rel="noopener noreferrer">
            +91 96186 29730
          </a>
        </li>
      </ul>

      <h2>4. Processing Time</h2>
      <p>Approved refunds will be processed within 5–7 business days to the original payment method.</p>
    </SimplePageLayout>
  );
}
