import type { InviteData } from "@/lib/types";

/**
 * Red envelope with a gold wax seal, then a walk through golden arches. The invitation itself is the static page in
 * public/templates/royal-stamp; it reads the words of the family's card from the data-invite attribute below (see content.js there).
 */
export default function WeddingRoyalStamp({ data }: { data: InviteData }) {
  const { slug, couple, ceremony, assets, card, features } = data;
  return (
    <iframe
      src="/templates/royal-stamp/index.html"
      title={`${couple.groom} & ${couple.bride} wedding invitation`}
      data-invite={JSON.stringify({ slug, ceremony, assets, card, features })}
      allow="autoplay"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0, background: "#2a060f" }}
    />
  );
}
