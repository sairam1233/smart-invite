import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ timestamp: 0 });
  }

  try {
    const templateDir = path.join(process.cwd(), "public", "templates", "baby-little-safari");
    let maxMtime = 0;

    function scanDir(dir: string) {
      if (!fs.existsSync(dir)) return;
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          scanDir(fullPath);
        } else if (entry.isFile()) {
          const stats = fs.statSync(fullPath);
          if (stats.mtimeMs > maxMtime) {
            maxMtime = stats.mtimeMs;
          }
        }
      }
    }

    scanDir(templateDir);
    return NextResponse.json({ timestamp: Math.floor(maxMtime) });
  } catch {
    return NextResponse.json({ timestamp: Date.now() });
  }
}
