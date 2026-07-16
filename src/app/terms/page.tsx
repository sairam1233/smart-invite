import React from 'react';
import Link from 'next/link';

export default function TermsPage() {
  return (
    <main style={{ backgroundColor: 'var(--color-bone)', minHeight: '100vh', paddingTop: '120px', paddingBottom: '120px' }}>
      <div className="wrap" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '40px', color: 'var(--color-charcoal)', textDecoration: 'none', fontWeight: 500 }}>
          ← Back to home
        </Link>
        <h1 style={{ fontSize: '48px', fontWeight: 700, letterSpacing: '-0.04em', color: 'var(--color-ink)', marginBottom: '40px' }}>
          Terms & Conditions
        </h1>
        <div style={{ color: 'var(--color-graphite)', fontSize: '18px', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <p>Last updated: {new Date().toLocaleDateString()}</p>
          
          <h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>1. Introduction</h2>
          <p>Welcome to Smart Invites. By accessing or using our website and services, you agree to be bound by these Terms and Conditions. Please read them carefully.</p>
          
          <h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>2. Use of Service</h2>
          <p>Our digital invitation templates are provided for personal, non-commercial use unless a specific commercial license is purchased. You may not resell or redistribute our designs.</p>
          
          <h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>3. Digital Delivery</h2>
          <p>All products are delivered digitally. Upon successful payment, you will receive access to your templates immediately or within the specified timeframe for custom designs.</p>
          
          <h2 style={{ color: 'var(--color-ink)', fontSize: '24px', fontWeight: 600, marginTop: '20px' }}>4. Modifications</h2>
          <p>We reserve the right to modify these terms at any time. Your continued use of the service constitutes acceptance of any changes.</p>
          
          <div style={{ marginTop: '40px', paddingTop: '40px', borderTop: '1px solid rgba(0,0,0,0.1)' }}>
            <p>If you have any questions about these Terms, please contact us at <a href="mailto:vinaysairam1233@gmail.com" style={{ color: 'var(--color-volt)', textDecoration: 'none', fontWeight: 600 }}>vinaysairam1233@gmail.com</a> or on WhatsApp at <a href="https://wa.me/919676621199" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-volt)', textDecoration: 'none', fontWeight: 600 }}>+91 96766 21199</a>.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
