import type { Metadata } from 'next';
import React from 'react';
import SimplePageLayout from '@/components/shared/SimplePageLayout';

export const metadata: Metadata = {
  title: "Shipping & Delivery",
  description: "How your Smart Invites digital invitation is delivered: a link on WhatsApp, usually within 24 hours. Nothing is shipped.",
  alternates: { canonical: "/shipping" },
};

export default function ShippingPage() {
  return (
    <SimplePageLayout title="Shipping & Delivery">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      
      <h2>1. Instant Digital Delivery</h2>
      <p>All of our templates and invitations are delivered 100% digitally. As soon as your payment is confirmed, you will receive a WhatsApp message and an email with a link to access your invitation template. <strong>No physical items are shipped.</strong></p>
      
      <h2>2. Custom Orders & Turnaround Time</h2>
      <p>For custom design requests or personalised templates, delivery times vary depending on the complexity of the project. A typical turnaround is within 24 hours of receiving all your details (names, dates, photos). We deliver the final live link directly to your WhatsApp.</p>
      
      <h2>3. Missing Delivery</h2>
      <p>If you do not receive your delivery link within the agreed timeframe, please check your email spam folder, or contact our support team immediately.</p>
      
      <div className="sp-card">
        <p style={{ margin: 0 }}>
          <strong>Support:</strong> You can reach us on WhatsApp at <a href="https://wa.me/919618629730" target="_blank" rel="noopener noreferrer">+91 96186 29730</a> or email <a href="mailto:vinaysairam1233@gmail.com">vinaysairam1233@gmail.com</a>.
        </p>
      </div>
    </SimplePageLayout>
  );
}
