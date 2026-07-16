import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';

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
    <main style={{ backgroundColor: 'var(--color-bone)', minHeight: '100vh', paddingTop: '120px', paddingBottom: '120px' }}>
      <div className="wrap" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '40px', color: 'var(--color-charcoal)', textDecoration: 'none', fontWeight: 500 }}>
          ← Back to home
        </Link>
        <h1 style={{ fontSize: '48px', fontWeight: 700, letterSpacing: '-0.04em', color: 'var(--color-ink)', marginBottom: '40px' }}>
          Contact Us
        </h1>
        <div style={{ color: 'var(--color-graphite)', fontSize: '18px', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <p>We&apos;d love to hear from you. Whether you have a question about our templates, need custom design work, or just want to say hello.</p>
          <div style={{ background: '#fff', padding: '32px', borderRadius: '16px', marginTop: '24px', border: '1px solid rgba(0,0,0,0.05)' }}>
            <h3 style={{ color: 'var(--color-ink)', margin: '0 0 20px 0', fontSize: '22px', fontWeight: 700 }}>Get in Touch</h3>

            <p style={{ margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>✉️</span>
              <span>
                <strong>Email: </strong>
                <a href="mailto:vinaysairam1233@gmail.com" style={{ color: 'var(--color-volt)', textDecoration: 'none', fontWeight: 600 }}>
                  vinaysairam1233@gmail.com
                </a>
              </span>
            </p>

            <p style={{ margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>💬</span>
              <span>
                <strong>WhatsApp: </strong>
                <a href="https://wa.me/919676621199" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-volt)', textDecoration: 'none', fontWeight: 600 }}>
                  +91 96766 21199
                </a>
              </span>
            </p>

            <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>🕐</span>
              <span><strong>Hours:</strong> Mon–Sat, 9am – 8pm (IST)</span>
            </p>
          </div>

          <div style={{ background: '#fff', padding: '32px', borderRadius: '16px', border: '1px solid rgba(0,0,0,0.05)' }}>
            <h3 style={{ color: 'var(--color-ink)', margin: '0 0 16px 0', fontSize: '20px', fontWeight: 700 }}>📍 Location</h3>
            <p style={{ margin: 0 }}>Hyderabad, Telangana, India</p>
          </div>
        </div>
      </div>
    </main>
  );
}
