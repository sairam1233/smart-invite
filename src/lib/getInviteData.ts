import path from "path";
import fs from "fs";
import type { InviteData } from "./types";

const DATA_DIR = path.join(process.cwd(), "data", "customers");

/**
 * Load invite data for a given slug.
 * Returns null if not found.
 */
export async function getInviteData(slug: string): Promise<InviteData | null> {
  try {
    const filePath = path.join(DATA_DIR, `${slug}.json`);
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as InviteData;
  } catch {
    return null;
  }
}

/**
 * List all customer slugs (for generateStaticParams).
 */
export async function getAllInviteSlugs(): Promise<
  { template: string; slug: string }[]
> {
  try {
    if (!fs.existsSync(DATA_DIR)) return [];
    const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".json"));
    const params: { template: string; slug: string }[] = [];

    for (const file of files) {
      const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf-8");
      const data = JSON.parse(raw) as InviteData;
      if (data.slug && data.template) {
        params.push({ template: data.template, slug: data.slug });
      }
    }
    return params;
  } catch {
    return [];
  }
}

/**
 * List all invites (for admin dashboard).
 */
export async function getAllInvites(): Promise<InviteData[]> {
  try {
    if (!fs.existsSync(DATA_DIR)) return [];
    const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".json"));
    return files.map((file) => {
      const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf-8");
      return JSON.parse(raw) as InviteData;
    });
  } catch {
    return [];
  }
}

/**
 * Write or overwrite a customer JSON file (used by admin API).
 */
export function writeInviteData(data: InviteData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const filePath = path.join(DATA_DIR, `${data.slug}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}
