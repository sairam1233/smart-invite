/**
 * analytics.ts — Typed conversion event helpers for Smart Invites
 *
 * Usage:
 *   import { trackEvent } from "@/lib/analytics";
 *   trackEvent("whatsapp_click", { template: "wedding-royal" });
 *
 * All events are fired to GA4 (via gtag) and optionally GTM dataLayer.
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

type EventName =
  | "whatsapp_click"      // User clicks "Order on WhatsApp" or "Chat on WhatsApp"
  | "template_preview"    // User opens a template preview
  | "rsvp_submit"         // Guest submits an RSVP response
  | "copy_invite_link"    // Client copies their invite link
  | "view_pricing"        // User scrolls to / clicks pricing section
  | "get_started_click"   // Hero CTA clicked
  | "share_intent";       // User taps share button on an invite

type EventParams = Record<string, string | number | boolean>;

/**
 * Fire a custom event to GA4 via gtag.
 * Safe to call server-side rendered pages (checks for window).
 */
export function trackEvent(event: EventName, params?: EventParams): void {
  if (typeof window === "undefined") return;

  // GA4 via gtag
  if (typeof window.gtag === "function") {
    window.gtag("event", event, {
      event_category: "engagement",
      ...params,
    });
  }

  // GTM dataLayer push (works even before GTM is loaded due to initialization in layout)
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event, ...params });
  }
}

/**
 * Track a WhatsApp order click.
 * @param templateName - The name of the template being ordered (or undefined for general order)
 */
export function trackWhatsAppClick(templateName?: string): void {
  trackEvent("whatsapp_click", {
    template: templateName ?? "general",
    conversion: true,
  });
}

/**
 * Track a template preview being opened.
 */
export function trackTemplatePreview(templateSlug: string, templateName: string): void {
  trackEvent("template_preview", {
    template_slug: templateSlug,
    template_name: templateName,
  });
}

/**
 * Track an RSVP form submission from a guest.
 */
export function trackRsvpSubmit(inviteSlug: string, attending: boolean): void {
  trackEvent("rsvp_submit", {
    invite_slug: inviteSlug,
    attending,
  });
}

/**
 * Track when a client copies their invite link from the dashboard.
 */
export function trackCopyLink(inviteSlug: string): void {
  trackEvent("copy_invite_link", { invite_slug: inviteSlug });
}
