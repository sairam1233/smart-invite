import React from 'react';
import Link from 'next/link';

export default function ContactPage() {
  return (
    <main style={{ backgroundColor: 'var(--color-bone)', minHeight: '100vh', paddingTop: '120px', paddingBottom: '120px' }}>
      <div className="wrap" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '40px', color: 'var(--color-charcoal)', textDecoration: 'none', fontWeight: 500 }}>
          ? Back to home
        </Link>
        <h1 style={{ fontSize: '48px', fontWeight: 700, letterSpacing: '-0.04em', color: 'var(--color-ink)', marginBottom: '40px' }}>
          Contact Us
        </h1>
        <div style={{ color: 'var(--color-graphite)', fontSize: '18px', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <p>We'd love to hear from you. Whether you have a question about our templates, need custom design work, or just want to say hello.</p><div style={{ background: '#fff', padding: '32px', borderRadius: '16px', marginTop: '24px', border: '1px solid rgba(0,0,0,0.05)' }}><h3 style={{ color: 'var(--color-ink)', margin: '0 0 16px 0' }}>Get in Touch</h3><p style={{ margin: '0 0 8px 0' }}><strong>Email:</strong> hello@smartinvite.in</p><p style={{ margin: '0 0 8px 0' }}><strong>WhatsApp:</strong> +91 98765 43210</p><p style={{ margin: 0 }}><strong>Hours:</strong> Mon-Fri, 9am - 6pm (IST)</p></div>
        </div>
      </div>
    </main>
  );
}
