import { notFound } from "next/navigation";
import { getInviteData, getAllInviteSlugs } from "@/lib/getInviteData";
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

  const { couple, ceremony, venue } = data;
  const title = `${couple.groom} & ${couple.bride} — Wedding Invitation`;
  const description = `Join us as ${couple.groom} and ${couple.bride} celebrate their wedding on ${ceremony.date} at ${venue.name}, ${venue.address}.`;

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
