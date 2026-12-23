// The website's public address (live, next.config.ts sets NEXT_PUBLIC_BASE_URL to the same one).
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://smartinvite.photomitra.com";

/** WhatsApp chat with the order details ready to fill in. */
export function waUrl(template?: string) {
  const msg = template
    ? `Hi Smart Invites! 🎉\n\nI'd like to order the *${template}* template.\n\n👰 Bride's Name:\n🤵 Groom's Name:\n📅 Wedding Date:\n📍 Venue:\n🎨 Color Theme:\n📸 Photos ready? (Yes/No):\n\nPlease share pricing and next steps. Thank you!`
    : `Hi Smart Invites! 👋\n\nI'd like to order a digital invitation.\n\n🎊 Event Type (Wedding/Birthday/etc.):\n👤 Name(s):\n📅 Event Date:\n📍 Venue:\n💰 Budget:\n\nLooking forward to hearing from you!`;
  return `https://wa.me/919618629730?text=${encodeURIComponent(msg)}`;
}
