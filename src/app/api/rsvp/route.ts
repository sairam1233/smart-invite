import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldPath, FieldValue } from "firebase-admin/firestore";
import { getClientLocation } from "@/lib/geo";
import { cleanLocation, cleanText, isValidSlug } from "@/lib/validate";

// Simple in-memory rate limiting (IP-based)
const rateLimit = new Map<string, { count: number; expires: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = rateLimit.get(ip);

  if (record) {
    if (now > record.expires) {
      rateLimit.set(ip, { count: 1, expires: now + 60000 }); // 1 minute window
      return false;
    }
    if (record.count >= 5) {
      return true; // Limit exceeded
    }
    record.count += 1;
    return false;
  }

  rateLimit.set(ip, { count: 1, expires: now + 60000 });
  return false;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests, please try again later" }, { status: 429 });
  }

  try {
    const data = await req.json();
    const { slug, attending, guestCount, customFieldValues, honeypot, location, clientLocation } = data;
    const guestName = cleanText(data.guestName, 60);
    const message = cleanText(data.message, 500);

    // Honeypot field for basic bot protection
    if (honeypot) {
      return NextResponse.json({ success: true }); // Fake success for bots
    }

    if (!isValidSlug(slug) || !guestName) {
      return NextResponse.json({ error: "Missing slug or name" }, { status: 400 });
    }

    const db = adminDb();
    const inviteRef = db.collection("invitations").doc(slug);
    const snap = await inviteRef.get();

    if (!snap.exists || (snap.data()?.status !== "active" && process.env.NODE_ENV === "production")) {
      return NextResponse.json({ error: "Invitation not active or not found" }, { status: 404 });
    }

    // Automatically detect guest's location from IP / headers (or client precise location)
    const guestLocation =
      cleanLocation(location || clientLocation) ||
      cleanLocation(getClientLocation(req, slug === "tara" ? "Tanuku, AP" : "Unknown")) ||
      "Unknown";

    // Accept boolean or "yes"/"no" strings — Boolean("no") would be true.
    const isAttending = attending === true || String(attending).toLowerCase() === "yes";

    // Add RSVP to subcollection
    const rsvpRef = inviteRef.collection("rsvps").doc();
    await rsvpRef.set({
      guestName,
      attending: isAttending,
      // Declines count 0; attendees 1–20 (stops "guestCount: 9999" from skewing the dashboard)
      guestCount: isAttending ? Math.min(Math.max(Math.trunc(Number(guestCount)) || 1, 1), 20) : 0,
      message: message || null,
      location: guestLocation,
      customFieldValues: cleanCustomFields(customFieldValues),
      submittedAt: new Date().toISOString(),
    });

    // Increment RSVP count and update location counters
    // FieldPath (not a dotted string) so a "." in the city name stays one map key
    await inviteRef.update(
      "rsvpCount", FieldValue.increment(1),
      new FieldPath("views", "byCity", guestLocation), FieldValue.increment(1),
    );

    // Send EmailJS notification
    const emailjsServiceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const emailjsTemplateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const emailjsPublicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (emailjsServiceId && emailjsTemplateId && emailjsPublicKey) {
      try {
        await fetch("https://api.emailjs.com/api/v1.0/email/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            service_id: emailjsServiceId,
            template_id: emailjsTemplateId,
            user_id: emailjsPublicKey,
            template_params: {
              guest_name: guestName,
              attending: isAttending ? "Yes" : "No",
              guest_count: isAttending ? guestCount : 0,
              phone: "Removed per privacy policy",
              note: message || cleanText(customFieldValues?.note, 500) || "None",
              slug: slug,
            }
          })
        });
      } catch (emailErr) {
        console.error("[POST /api/rsvp] EmailJS Error:", emailErr);
        // Don't fail the RSVP submission if email fails
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("[POST /api/rsvp] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/** Keep at most 10 short string answers from the RSVP form's custom fields. */
function cleanCustomFields(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(value).slice(0, 10)) {
    const key = cleanText(k, 40).replace(/[^A-Za-z0-9_ -]/g, "");
    if (key) out[key] = cleanText(String(v ?? ""), 300);
  }
  return out;
}
