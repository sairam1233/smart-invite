import type { Metadata } from 'next';
import React from 'react';
import SimplePageLayout from '@/components/shared/SimplePageLayout';

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms for using Smart Invites and ordering a digital invitation: use of designs, digital delivery, payments and changes.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <SimplePageLayout title="Terms & Conditions">
      <p>Last updated: {new Date().toLocaleDateString()}</p>
      
      <h2>1. Introduction</h2>
      <p>Welcome to Smart Invites. By accessing or using our website and services, you agree to be bound by these Terms and Conditions. Please read them carefully.</p>
      
      <h2>2. Use of Service</h2>
      <p>Our digital invitation templates are provided for personal, non-commercial use unless a specific commercial license is purchased. You may not resell or redistribute our designs.</p>
      
      <h2>3. Digital Delivery</h2>
      <p>All products are delivered digitally. Upon successful payment, you will receive access to your templates immediately or within the specified timeframe for custom designs.</p>
      
      <h2>4. Modifications</h2>
      <p>We reserve the right to modify these terms at any time. Your continued use of the service constitutes acceptance of any changes.</p>
      
      <div className="sp-card">
        <p>If you have any questions about these Terms, please contact us at <a href="mailto:vinaysairam1233@gmail.com">vinaysairam1233@gmail.com</a> or on WhatsApp at <a href="https://wa.me/919618629730" target="_blank" rel="noopener noreferrer">+91 96186 29730</a>.</p>
      </div>
    </SimplePageLayout>
  );
}
