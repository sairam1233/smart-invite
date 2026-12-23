import type { InviteData } from "@/lib/types";

/**
 * Royal Pink Haveli. The invitation itself is the static page in public/templates/royal-pink-haveli;
 * it reads the couple's details from the data-invite attribute below (see content.js there).
 */
export default function WeddingRoyalPinkHaveli({ data }: { data: InviteData }) {
  const { slug, couple, ceremony, venue, events, assets, features } = data;
  return (
    <iframe
      src="/templates/royal-pink-haveli/index.html"
      title={`${couple.bride} & ${couple.groom} wedding invitation`}
      data-invite={JSON.stringify({ slug, couple, ceremony, venue, events, assets, features })}
      allow="autoplay"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0, background: "#efe3d6" }}
    />
  );
}
