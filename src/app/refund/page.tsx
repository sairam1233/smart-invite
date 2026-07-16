import React from 'react';
import Link from 'next/link';

export default function RefundPage() {
  return (
    <main style={{ backgroundColor: 'var(--color-bone)', minHeight: '100vh', paddingTop: '120px', paddingBottom: '120px' }}>
      <div className="wrap" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '40px', color: 'var(--color-charcoal)', textDecoration: 'none', fontWeight: 500 }}>
          ← Back to home
        </Link>
        <h1 style={{ fontSize: '48px', fontWeight: 700, letterSpacing: '-0.04em', color: 'var(--color-ink)', marginBottom: '40px' }}>
          Refund Policy
        </h1>
        <div style={{ color: 'var(--color-graphite)', fontSize: '18px', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <p>Last updated: {new Date().toLocaleDateString()}</p>

          <h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>1. Digital Products</h2>
          <p>Due to the nature of digital goods, we generally do not offer refunds once a template has been accessed or delivered. Each invitation is custom-built specifically for your event details.</p>

          <h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>2. Exceptions</h2>
          <p>Refunds may be granted in cases where:</p>
          <ul style={{ paddingLeft: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>The invitation was not delivered within the agreed timeframe (24 hours for standard orders)</li>
            <li>The delivered invitation significantly deviates from the agreed design or details</li>
            <li>A technical issue on our end prevents the invitation from functioning correctly</li>
          </ul>

          <h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>3. How to Request a Refund</h2>
          <p>
            If you experience any issues, please contact our support team within <strong>7 days of delivery</strong> via:
          </p>
          <ul style={{ paddingLeft: '24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <li>
              Email:{' '}
              <a href="mailto:vinaysairam1233@gmail.com" style={{ color: 'var(--color-volt)', textDecoration: 'none', fontWeight: 600 }}>
                vinaysairam1233@gmail.com
              </a>
            </li>
            <li>
              WhatsApp:{' '}
              <a href="https://wa.me/919676621199" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-volt)', textDecoration: 'none', fontWeight: 600 }}>
                +91 96766 21199
              </a>
            </li>
          </ul>

          <h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>4. Processing Time</h2>
          <p>Approved refunds will be processed within 5–7 business days to the original payment method.</p>
        </div>
      </div>
    </main>
  );
}
