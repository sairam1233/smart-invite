import type { InviteData } from "@/lib/types";

/**
 * 3D temple wedding. The invitation itself is the static page in public/templates/temple-3d;
 * it reads the couple's details from the data-invite attribute below (see content.js there).
 * Optional `te` in invite.json holds the same details in Telugu; with `lang: "te"` the whole invitation is in Telugu.
 */
export default function WeddingTemple3D({ data }: { data: InviteData }) {
  const { slug, lang, couple, ceremony, venue, events, assets, te } = data;
  return (
    <iframe
      src="/templates/temple-3d/index.html"
      title={`${couple.groom} & ${couple.bride} wedding invitation`}
      data-invite={JSON.stringify({ slug, lang, couple, ceremony, venue, events, assets, te })}
      allow="autoplay"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0, background: "#2d4f9c" }}
    />
  );
}
