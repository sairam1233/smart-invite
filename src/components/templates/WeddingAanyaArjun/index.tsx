import type { InviteData } from "@/lib/types";

/**
 * Velvet curtain and palace walk. The invitation itself is the static page in public/templates/Aanya-Arjun-Premium;
 * it reads the words of the family's card from the data-invite attribute below (see content.js there).
 */
export default function WeddingAanyaArjun({ data }: { data: InviteData }) {
  const { slug, couple, assets, card, features } = data;
  return (
    <iframe
      src="/templates/Aanya-Arjun-Premium/index.html"
      title={`${couple.bride} & ${couple.groom} wedding invitation`}
      data-invite={JSON.stringify({ slug, assets, card, features })}
      allow="autoplay"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0, background: "#1d0a19" }}
    />
  );
}
