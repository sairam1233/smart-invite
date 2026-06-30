import React from 'react';
import Link from 'next/link';

export default function RefundPage() {
  return (
    <main style={{ backgroundColor: 'var(--color-bone)', minHeight: '100vh', paddingTop: '120px', paddingBottom: '120px' }}>
      <div className="wrap" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '40px', color: 'var(--color-charcoal)', textDecoration: 'none', fontWeight: 500 }}>
          ? Back to home
        </Link>
        <h1 style={{ fontSize: '48px', fontWeight: 700, letterSpacing: '-0.04em', color: 'var(--color-ink)', marginBottom: '40px' }}>
          Refund Policy
        </h1>
        <div style={{ color: 'var(--color-graphite)', fontSize: '18px', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <p>Last updated: 06-29-2026</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>1. Digital Products</h2><p>Due to the nature of digital goods, we generally do not offer refunds once a template has been accessed or downloaded.</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>2. Exceptions</h2><p>Refunds may be granted in cases where the file is corrupted, undelivered, or significantly deviates from its description.</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>3. Contact Us</h2><p>If you experience any issues, please contact our support team at hello@smartinvite.in within 7 days of purchase.</p>
        </div>
      </div>
    </main>
  );
}
