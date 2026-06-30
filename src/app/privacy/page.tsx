import React from 'react';
import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <main style={{ backgroundColor: 'var(--color-bone)', minHeight: '100vh', paddingTop: '120px', paddingBottom: '120px' }}>
      <div className="wrap" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '40px', color: 'var(--color-charcoal)', textDecoration: 'none', fontWeight: 500 }}>
          ? Back to home
        </Link>
        <h1 style={{ fontSize: '48px', fontWeight: 700, letterSpacing: '-0.04em', color: 'var(--color-ink)', marginBottom: '40px' }}>
          Privacy Policy
        </h1>
        <div style={{ color: 'var(--color-graphite)', fontSize: '18px', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <p>Last updated: 06-29-2026</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>1. Data Collection</h2><p>We collect information you provide directly to us when you create an account, make a purchase, or communicate with us.</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>2. Use of Information</h2><p>We use the information we collect to provide, maintain, and improve our services, as well as to process your transactions.</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>3. Data Sharing</h2><p>We do not share your personal information with third parties except as necessary to provide our services or as required by law.</p>
        </div>
      </div>
    </main>
  );
}
