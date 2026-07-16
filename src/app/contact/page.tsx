import type { Metadata } from 'next';
import React from 'react';
import SimplePageLayout from '@/components/shared/SimplePageLayout';

export const metadata: Metadata = {
  title: "Contact Smart Invites — WhatsApp & Email Support",
  description: "Get in touch with Smart Invites for digital wedding invitations, birthday cards, and more. Chat on WhatsApp +91 9676621199 or email vinaysairam1233@gmail.com. Quick responses guaranteed.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Smart Invites",
    description: "Chat with us on WhatsApp for your digital invitation. Quick turnaround, premium design.",
    url: "/contact",
  },
};

export default function ContactPage() {
  return (
    <SimplePageLayout title="Contact Us">
      <p>We&apos;d love to hear from you. Whether you have a question about our templates, need custom design work, or just want to say hello.</p>
      
      <div className="sp-card">
        <h3 style={{ marginTop: 0 }}>Get in Touch</h3>
        
        <p style={{ margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>✉️</span>
          <span>
            <strong>Email: </strong>
            <a href="mailto:vinaysairam1233@gmail.com">
              vinaysairam1233@gmail.com
            </a>
          </span>
        </p>

        <p style={{ margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>💬</span>
          <span>
            <strong>WhatsApp: </strong>
            <a href="https://wa.me/919676621199" target="_blank" rel="noopener noreferrer">
              +91 96766 21199
            </a>
          </span>
        </p>

        <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>🕐</span>
          <span><strong>Hours:</strong> Mon–Sat, 9am – 8pm (IST)</span>
        </p>
      </div>

      <div className="sp-card">
        <h3 style={{ marginTop: 0 }}>📍 Location</h3>
        <p style={{ margin: 0 }}>Hyderabad, Telangana, India</p>
      </div>
    </SimplePageLayout>
  );
}
