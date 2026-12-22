import { notFound } from "next/navigation";
import { getInviteData, getAllInviteSlugs, getClientRecord } from "@/lib/getInviteData";
import { loadTemplate } from "@/lib/templates";
import { ViewTracker } from "@/components/ViewTracker";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ template: string; slug: string }>;
}

// ─── Static params (SSG) ────────────────────────────────────────────────────
export async function generateStaticParams() {
  const slugs = await getAllInviteSlugs();
  return slugs.map(({ template, slug }) => ({ template, slug }));
}

// ─── Per-page metadata ───────────────────────────────────────────────────────
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { template, slug } = await params;
  const data = await getInviteData(slug);
  if (!data) return { title: "Invitation Not Found" };

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://smartinvite-app.vercel.app";
  const { couple, ceremony, venue, child, assets, meta } = data;

  const title = meta?.title ? meta.title : child?.name
    ? `${child.displayName || child.name}'s 1st Birthday Safari Expedition 🦁🎂`
    : `${couple?.groom ?? "Celebration"} & ${couple?.bride ?? ""} — Wedding Invitation`;

  const description = meta?.description ? meta.description : child?.name
    ? `You're warmly invited to celebrate Princess Tara's 1st Birthday Safari Adventure on ${ceremony?.date || "Sunday, 6 September 2026"} at ${venue?.name || "CM Function Hall, Tanuku"}! RSVP, event schedule & blessings inside 🎟️✨`
    : `Join us as ${couple?.groom} and ${couple?.bride} celebrate their wedding on ${ceremony?.date} at ${venue?.name}, ${venue?.address}.`;

  const rawImage =
    assets?.shareImage ||
    assets?.coverImage ||
    `/templates/${template}/assets/baby-tara-share.jpg`;

  const imageUrl = rawImage.startsWith("http") ? rawImage : `${BASE_URL}${rawImage.startsWith("/") ? "" : "/"}${rawImage}`;
  const pageUrl = `${BASE_URL}/${slug}`; // short link (rewrite in next.config.ts)

  return {
    title,
    description,
    metadataBase: new URL(BASE_URL),
    alternates: {
      canonical: pageUrl,
    },
    // Private family pages: robots.ts only blocks /invite/, not the short /<slug> links
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      url: pageUrl,
      siteName: child?.displayName || "Smart Invites",
      title,
      description,
      images: [
        {
          url: imageUrl,
          secureUrl: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default async function InvitePage({ params }: Props) {
  const { template, slug } = await params;

  // Check client record first to handle expired gracefully (not 404)
  const record = await getClientRecord(slug);

  if (record?.status === "expired") {
    return (
      <div style={{
        width: "100vw", minHeight: "100vh",
        background: "#fafaf9",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "Georgia, serif",
        padding: 24,
      }}>
        <div style={{ textAlign: "center", maxWidth: 480 }}>
          <div style={{ fontSize: 48, marginBottom: 20 }}>🕊️</div>
          <h1 style={{ fontSize: 28, fontWeight: 400, color: "#1a1a1a", marginBottom: 12, letterSpacing: "-0.02em" }}>
            This invitation has expired
          </h1>
          <p style={{ fontSize: 16, color: "#666", lineHeight: 1.6, margin: 0 }}>
            The celebration has passed. We hope you were able to join us and share in the joy of this special occasion.
          </p>
        </div>
      </div>
    );
  }

  const [data, TemplateComponent] = await Promise.all([
    getInviteData(slug),
    loadTemplate(template),
  ]);

  if (!data || !TemplateComponent) {
    notFound();
  }

  return (
    <>
      <ViewTracker slug={slug} />
      <TemplateComponent data={data} />
    </>
  );
}
