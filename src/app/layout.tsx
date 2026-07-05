import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "InviteAura — Premium Digital Invitations for Every Celebration",
    template: "%s | InviteAura",
  },
  description: "InviteAura crafts premium animated digital invitation websites for weddings, baby showers, birthdays and more. Share with one simple link.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "https://inviteaura.com"),
  openGraph: {
    title: "InviteAura — Premium Digital Invitations",
    description: "Premium animated digital invitations. Make your first impression unforgettable.",
    url: "https://inviteaura.com",
    siteName: "InviteAura",
    images: [
      {
        url: "/og-image.jpg", // Placeholder for when they add an OG image to public/
        width: 1200,
        height: 630,
        alt: "InviteAura Digital Invitations",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "InviteAura — Premium Digital Invitations",
    description: "Premium animated digital invitations.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
