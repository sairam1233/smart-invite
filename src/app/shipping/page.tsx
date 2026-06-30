import React from 'react';
import Link from 'next/link';

export default function ShippingPage() {
  return (
    <main style={{ backgroundColor: 'var(--color-bone)', minHeight: '100vh', paddingTop: '120px', paddingBottom: '120px' }}>
      <div className="wrap" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '40px', color: 'var(--color-charcoal)', textDecoration: 'none', fontWeight: 500 }}>
          ? Back to home
        </Link>
        <h1 style={{ fontSize: '48px', fontWeight: 700, letterSpacing: '-0.04em', color: 'var(--color-ink)', marginBottom: '40px' }}>
          Shipping & Delivery
        </h1>
        <div style={{ color: 'var(--color-graphite)', fontSize: '18px', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <p>Last updated: 06-29-2026</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>1. Instant Delivery</h2><p>All of our templates are delivered digitally. As soon as your payment is confirmed, you will receive an email with a link to access your invitation template.</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>2. Custom Orders</h2><p>For custom design requests, delivery times vary depending on the complexity of the project. A typical turnaround is 3-5 business days.</p><h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>3. Missing Emails</h2><p>If you do not receive your delivery email within 15 minutes, please check your spam folder or contact support.</p>
        </div>
      </div>
    </main>
  );
}
