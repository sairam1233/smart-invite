import { NextRequest, NextResponse } from "next/server";
import { writeInviteData } from "@/lib/getInviteData";
import type { InviteData } from "@/lib/types";

export async function POST(req: NextRequest) {
  // Verify admin cookie
  const cookie = req.cookies.get("admin-auth");
  if (cookie?.value !== (process.env.ADMIN_SECRET ?? "changeme")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let data: InviteData;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Validate required fields
  if (!data.slug || !data.template || !data.couple?.groom || !data.couple?.bride) {
    return NextResponse.json({ error: "Missing required fields: slug, template, groom, bride" }, { status: 400 });
  }

  // Sanitise slug
  data.slug = data.slug.toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-");

  try {
    writeInviteData(data);
  } catch (err) {
    console.error("Failed to write invite data:", err);
    return NextResponse.json({ error: "Failed to write data" }, { status: 500 });
  }

  // Trigger Vercel redeploy webhook (optional — set VERCEL_DEPLOY_HOOK in .env)
  const deployHook = process.env.VERCEL_DEPLOY_HOOK;
  if (deployHook) {
    fetch(deployHook, { method: "POST" }).catch(() => {});
  }

  return NextResponse.json({ ok: true, slug: data.slug, url: `/invite/${data.template}/${data.slug}` });
}
