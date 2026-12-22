import type { NextConfig } from "next";
import fs from "node:fs";
import path from "node:path";

/**
 * Short invite links: /harsha-preethika serves /invite/wedding-mangalmay/harsha-preethika
 * (the address bar keeps the short URL). Built from src/data/clients/<slug>/invite.json,
 * so every client with an invite.json gets one. These are "afterFiles" rewrites, which only
 * apply when no real page or public file matches — a slug can never hide /login, /dashboard…
 */
function shortInviteLinks() {
  const dir = path.join(process.cwd(), "src", "data", "clients");
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory()) return [];
    try {
      const { slug, template } = JSON.parse(fs.readFileSync(path.join(dir, entry.name, "invite.json"), "utf8"));
      if (!/^[a-z0-9-]+$/.test(slug ?? "") || !/^[a-z0-9-]+$/.test(template ?? "")) return [];
      return [{ source: `/${slug}`, destination: `/invite/${template}/${slug}` }];
    } catch {
      return []; // folder without a valid invite.json
    }
  });
}

const VERCEL_HOST = "smartinvite-app.vercel.app";

const nextConfig: NextConfig = {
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
      { source: "/customer-assets/:file*", headers: noindex }, // clients' own photos
    ];
  },
  // Once NEXT_PUBLIC_BASE_URL is our own domain, the free vercel.app address forwards to it: links already
  // shared keep working and Google sees one website.
  async redirects() {
    const base = process.env.NEXT_PUBLIC_BASE_URL;
    if (!base || !base.startsWith("https://") || new URL(base).host === VERCEL_HOST) return [];
    return [{ source: "/:path((?!api/|_next/).*)", has: [{ type: "host", value: VERCEL_HOST }], destination: `${new URL(base).origin}/:path`, permanent: true }];
  },
  async rewrites() {
    return shortInviteLinks();
  },
};

export default nextConfig;
