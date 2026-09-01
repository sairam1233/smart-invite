import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";
import { getClientLocation } from "@/lib/geo";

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
    const { slug, guestName, attending, guestCount, message, customFieldValues, honeypot, location, clientLocation } = data;

    // Honeypot field for basic bot protection
    if (honeypot) {
      return NextResponse.json({ success: true }); // Fake success for bots
    }

    if (!slug || !guestName) {
      return NextResponse.json({ error: "Missing slug or name" }, { status: 400 });
    }

    const db = adminDb();
    const inviteRef = db.collection("invitations").doc(slug);
    const snap = await inviteRef.get();

    if (!snap.exists || (snap.data()?.status !== "active" && process.env.NODE_ENV === "production")) {
      return NextResponse.json({ error: "Invitation not active or not found" }, { status: 404 });
    }

    // Automatically detect guest's location from IP / headers (or client precise location)
    const guestLocation = (location || clientLocation || "").trim() || getClientLocation(req, "Tanuku, AP");

    // Add RSVP to subcollection
    const rsvpRef = inviteRef.collection("rsvps").doc();
    await rsvpRef.set({
      guestName,
      attending: Boolean(attending),
      guestCount: Number(guestCount) || (attending ? 1 : 0),
      message: message || null,
      location: guestLocation,
      customFieldValues: customFieldValues || {},
      submittedAt: new Date().toISOString(),
    });

    // Increment RSVP count and update location counters
    await inviteRef.update({
      rsvpCount: FieldValue.increment(1),
      [`views.byCity.${guestLocation}`]: FieldValue.increment(1),
    });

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
              attending: attending ? "Yes" : "No",
              guest_count: guestCount,
              phone: "Removed per privacy policy",
              note: message || customFieldValues?.note || "None",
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
