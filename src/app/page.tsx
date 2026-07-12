import type { Metadata } from "next";
import PortfolioClient from "@/components/portfolio/PortfolioClient";

export const metadata: Metadata = {
  title: "Smart Invites — Digital Wedding & Celebration Invitations | Share via WhatsApp",
  description:
    "Smart Invites crafts premium animated digital invitation websites for weddings, baby showers, birthdays, engagements and housewarming. One link for all guests — no app to install. Starts at ₹699.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Smart Invites — Digital Wedding & Celebration Invitations",
    description:
      "Premium animated digital invitations. Share via WhatsApp. RSVP tracking included. Starts at ₹699.",
    url: "/",
  },
};

export default function HomePage() {
  return <PortfolioClient />;
}
