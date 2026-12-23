import type { InviteData } from "@/lib/types";

/**
 * The scroll-story invitations (Golden Mandir, Ganga Ghat, ...). Each one is a static page in public/templates/<folder>;
 * they share public/templates/kit, which reads the couple's details from the data-invite attribute below.
 */
export function scrollStory(folder: string, background: string) {
  return function ScrollStory({ data }: { data: InviteData }) {
    const { slug, couple, ceremony, venue, events, story, assets, features } = data;
    return (
      <iframe
        src={`/templates/${folder}/index.html`}
        title={`${couple.bride} & ${couple.groom} wedding invitation`}
        data-invite={JSON.stringify({ slug, couple, ceremony, venue, events, story, assets, features })}
        allow="autoplay"
        style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0, background }}
      />
    );
  };
}
