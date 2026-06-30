import type { Metadata } from "next";
import PortfolioClient from "@/components/portfolio/PortfolioClient";

export const metadata: Metadata = {
  title: "Smart Invitations — Premium Digital Invitations for Every Celebration",
  description:
    "Smart Invitations crafts premium animated digital invitation websites for weddings, baby showers, birthdays and more. Share with one link — no app to install.",
};

export default function HomePage() {
  return <PortfolioClient />;
}
