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
  const { slug } = await params;
  const data = await getInviteData(slug);
  if (!data) return { title: "Invitation Not Found" };

  const { couple, ceremony, venue, child } = data;
  const title = child?.name
    ? `${child.name} — 1st Birthday Safari Invitation`
    : `${couple?.groom ?? "Celebration"} & ${couple?.bride ?? ""} — Wedding Invitation`;
  const description = child?.name
    ? `Join us for ${child.name}'s 1st Birthday Safari Celebration on ${ceremony?.date} at ${venue?.name}, ${venue?.address}.`
    : `Join us as ${couple?.groom} and ${couple?.bride} celebrate their wedding on ${ceremony?.date} at ${venue?.name}, ${venue?.address}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: data.assets?.coverImage ? [{ url: data.assets.coverImage }] : [],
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
