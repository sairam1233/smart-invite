import type { NextConfig } from "next";
import fs from "node:fs";
import path from "node:path";

/**
 * Short invite links: /harsha-preethika serves /invite/wedding-mangalmay/harsha-preethika
 * (the address bar keeps the short URL). Built from src/data/clients/<slug>/invite.json,
 * so every client with an invite.json gets one. These are "afterFiles" rewrites, which only
 * apply when no real page or public file matches — a slug can never hide /login, /dashboard…
 */
function clientInvites() {
  const dir = path.join(process.cwd(), "src", "data", "clients");
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory()) return [];
    try {
      const { slug, template } = JSON.parse(fs.readFileSync(path.join(dir, entry.name, "invite.json"), "utf8"));
      if (!/^[a-z0-9-]+$/.test(slug ?? "") || !/^[a-z0-9-]+$/.test(template ?? "")) return [];
      return [{ slug: slug as string, template: template as string }];
    } catch {
      return []; // folder without a valid invite.json
    }
  });
}

// The website's public address. To move to another domain: connect it in Vercel first, then change it here.
const SITE_URL = "https://smartinvite.photomitra.com";
const VERCEL_HOST = "smartinvite-app.vercel.app";
const isLive = process.env.VERCEL_ENV === "production"; // not on this computer, not in Vercel previews

const nextConfig: NextConfig = {
  // Wins over a NEXT_PUBLIC_BASE_URL saved in the Vercel dashboard.
  env: {
    ...(isLive ? { NEXT_PUBLIC_BASE_URL: SITE_URL } : {}),
    CLIENT_SLUGS: clientInvites().map((c) => c.slug).join(","), // read by the admin dashboard (server only)
  },
  images: {
    qualities: [75, 100],
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "picsum.photos" },
    ],
  },
  serverExternalPackages: ["firebase-admin", "geoip-lite"],
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex" }];
    return [
      { source: "/templates/:page(.*\\.html)", headers: noindex }, // samples with made-up couples
      { source: "/royal-pink-haveli", headers: noindex },
      { source: "/himalaya", headers: noindex },
      { source: "/palace-of-lights", headers: noindex },
      { source: "/kerala-backwaters", headers: noindex },
      { source: "/thar-desert", headers: noindex },
      { source: "/ganga-ghat", headers: noindex },
      { source: "/golden-mandir", headers: noindex },
      { source: "/lotus-lake-3d", headers: noindex },
      { source: "/customer-assets/:file*", headers: noindex }, // clients' own photos
    ];
  },
  // The free vercel.app address forwards to our own domain: links already shared keep working and Google
  // sees one website.
  async redirects() {
    if (!isLive) return [];
    return [{ source: "/:path((?!api/|_next/).*)", has: [{ type: "host", value: VERCEL_HOST }], destination: `${SITE_URL}/:path`, permanent: true }];
  },
  async rewrites() {
    // samples that open by the template's name
    return [
      { source: "/royal-pink-haveli", destination: "/templates/royal-pink-haveli/index.html" },
      { source: "/himalaya", destination: "/templates/himalaya/index.html" },
      { source: "/palace-of-lights", destination: "/templates/palace-of-lights/index.html" },
      { source: "/kerala-backwaters", destination: "/templates/kerala-backwaters/index.html" },
      { source: "/thar-desert", destination: "/templates/thar-desert/index.html" },
      { source: "/ganga-ghat", destination: "/templates/ganga-ghat/index.html" },
      { source: "/golden-mandir", destination: "/templates/golden-mandir/index.html" },
      { source: "/lotus-lake-3d", destination: "/templates/lotus-lake-3d/index.html" },
      ...clientInvites().map((c) => ({ source: `/${c.slug}`, destination: `/invite/${c.template}/${c.slug}` })),
    ];
  },
};

export default nextConfig;
