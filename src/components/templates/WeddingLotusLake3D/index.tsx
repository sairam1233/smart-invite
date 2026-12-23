import type { InviteData } from "@/lib/types";

/**
 * Lotus Lake Temple. The invitation itself is the static page in public/templates/lotus-lake-3d;
 * it reads the couple's details from the data-invite attribute below (see content.js there).
 * Optional `te` in invite.json holds the same details in Telugu; with `lang: "te"` the whole invitation is in Telugu.
 */
export default function WeddingLotusLake3D({ data }: { data: InviteData }) {
  const { slug, lang, couple, ceremony, venue, events, assets, te } = data;
  return (
    <iframe
      src="/templates/lotus-lake-3d/index.html"
      title={`${couple.bride} & ${couple.groom} wedding invitation`}
      data-invite={JSON.stringify({ slug, lang, couple, ceremony, venue, events, assets, te })}
      allow="autoplay"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0, background: "#c99c97" }}
    />
  );
}
