import type { InviteData } from "@/lib/types";

/**
 * Pushpalankarana (floral adornment) ceremony: the Botanical Bliss look with painted roses, carved doors and a laptop layout.
 * The page is static (public/templates/floral-ceremony); it reads the family's words from data-invite (see invite.js there).
 * It is not in src/data/templates.ts, so the public gallery does not show it.
 */
export default function FloralCeremony({ data }: { data: InviteData }) {
  const { slug, card, ceremony, assets, features, meta } = data;
  return (
    <iframe
      src="/templates/floral-ceremony/index.html"
      title={meta?.title ?? "Floral ceremony invitation"}
      data-invite={JSON.stringify({ slug, card, ceremony, assets, features })}
      allow="autoplay"
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0, background: "#143b2d" }}
    />
  );
}
