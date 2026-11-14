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

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 100],
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "picsum.photos" },
    ],
  },
  serverExternalPackages: ["firebase-admin", "geoip-lite"],
  async rewrites() {
    return shortInviteLinks();
  },
};

export default nextConfig;
