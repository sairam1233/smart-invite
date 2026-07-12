"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TEMPLATE_CATALOGUE } from "@/lib/templates";
import type { InviteData, WeddingEvent } from "@/lib/types";
import Link from "next/link";

const FIELD = (label: string, children: React.ReactNode) => (
  <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-6)" }}>
    <label className="t-mono" style={{ color: "var(--color-steel)" }}>{label}</label>
    {children}
  </div>
);

export default function NewInvitationPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState("");

  // Form state
  const [clientEmail, setClientEmail] = useState("");
  const [clientPassword, setClientPassword] = useState("");
  const [clientMobile, setClientMobile] = useState("");
  const [template, setTemplate] = useState("wedding-royal");
  const [groom,    setGroom]    = useState("");
  const [bride,    setBride]    = useState("");
  const [groomParents, setGroomParents] = useState("");
  const [brideParents, setBrideParents] = useState("");
  const [date,     setDate]     = useState("");
  const [day,      setDay]      = useState("");
  const [time,     setTime]     = useState("7:00 PM");
  const [muhurtham,setMuhurtham]= useState("");
  const [venueName,setVenueName]= useState("");
  const [venueAddr,setVenueAddr]= useState("");
  const [mapUrl,   setMapUrl]   = useState("");
  const [lang,     setLang]     = useState("te");
  const [hashtag,  setHashtag]  = useState("");
  const [customSlug, setCustomSlug] = useState("");

  // Events
  const [events, setEvents] = useState<Partial<WeddingEvent>[]>([
    { name: "Wedding Ceremony", date: "", time: "7:30 PM", featured: true },
  ]);

  // Features
  const [rsvp,        setRsvp]        = useState(true);
  const [countdown,   setCountdown]   = useState(true);
  const [scratchCard, setScratchCard] = useState(true);
  const [music,       setMusic]       = useState(false);
  const [gallery,     setGallery]     = useState(true);
  const [story,       setStory]       = useState(false);
  const [bilingual,   setBilingual]   = useState(true);

  const slug = customSlug || `${groom}-${bride}`.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") || "new-invite";

  const addEvent = () => setEvents((ev) => [...ev, { name: "", date: "", time: "", featured: false }]);
  const removeEvent = (i: number) => setEvents((ev) => ev.filter((_, idx) => idx !== i));
  const updateEvent = (i: number, key: keyof WeddingEvent, val: string | boolean) =>
    setEvents((ev) => ev.map((e, idx) => idx === i ? { ...e, [key]: val } : e));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const data = {
      clientEmail,
      clientPassword,
      clientMobile,
      slug,
      template,
      lang,
      couple: { groom, bride, groomParents, brideParents, hashtag: hashtag || `#${groom}Weds${bride}` },
      ceremony: { date, day, time, muhurtham },
      venue: { name: venueName, address: venueAddr, mapUrl },
      events: events.filter((e) => e.name) as WeddingEvent[],
      assets: {
        coverImage:  `/customer-assets/${slug}/cover.jpg`,
        groomPhoto:  `/customer-assets/${slug}/groom.jpg`,
        bridePhoto:  `/customer-assets/${slug}/bride.jpg`,
        music:       music ? `/customer-assets/${slug}/music.mp3` : undefined,
        gallery:     gallery ? Array.from({ length: 6 }, (_, i) => `/customer-assets/${slug}/gallery/${i + 1}.jpg`) : [],
      },
      features: { rsvp, countdown, scratchCard, music, gallery, story, bilingual },
      meta: { publishedAt: new Date().toISOString().split("T")[0] },
    } as any;

    const res = await fetch("/api/admin/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      router.push("/admin");
    } else {
      const { error: msg } = await res.json().catch(() => ({ error: "Unknown error" }));
      setError(msg ?? "Failed to save");
      setSaving(false);
    }
  };

  const CARD = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div style={{ background: "var(--surface-card)", borderRadius: "var(--radius-card)", padding: "var(--spacing-30) var(--spacing-24)", border: "1px solid var(--color-bone)", marginBottom: "var(--spacing-24)" }}>
      <h2 className="t-heading-sm" style={{ fontSize: "28px", marginBottom: "var(--spacing-24)", color: "var(--color-ink)" }}>{title}</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "var(--spacing-16)" }}>{children}</div>
    </div>
  );

  const TOGGLE = (label: string, val: boolean, set: (v: boolean) => void) => (
    <label style={{ display: "flex", alignItems: "center", gap: "var(--spacing-10)", cursor: "pointer", padding: "var(--spacing-12)", background: "var(--color-concrete)", border: "1px solid var(--color-charcoal)", borderRadius: "var(--radius-input)", color: "var(--color-ink)", transition: "border-color 0.2s" }}
           onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--color-ink)"}
           onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--color-charcoal)"}>
      <input type="checkbox" checked={val} onChange={(e) => set(e.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--color-volt)" }}/>
      <span className="t-body-sm">{label}</span>
    </label>
  );

  return (
    <div style={{ width: "100vw", minHeight: "100vh", background: "var(--surface-canvas)", overflowX: "clip" }}>

      {/* Top Nav */}
      <nav style={{ padding: "var(--spacing-16) var(--spacing-40)", display: "flex", alignItems: "center", gap: "var(--spacing-16)", borderBottom: "1px solid var(--color-bone)", background: "var(--color-concrete)" }}>
        <Link href="/admin" className="btn-ghost" style={{ padding: "6px 14px", fontSize: "14px" }}>← Dashboard</Link>
        <h1 className="t-heading-sm" style={{ fontSize: "24px", color: "var(--color-ink)", margin: 0 }}>New Invitation</h1>
      </nav>

      <form onSubmit={submit} style={{ maxWidth: "860px", margin: "0 auto", padding: "var(--spacing-40) var(--spacing-24)" }}>

        <CARD title="Template & Language">
          {FIELD("Template", 
            <select className="os-input" value={template} onChange={(e) => setTemplate(e.target.value)}  >
              {TEMPLATE_CATALOGUE.map((t) => <option key={t.slug} value={t.slug}>{t.name} — {t.price}</option>)}
            </select>
          )}
          {FIELD("Language", 
            <select className="os-input" value={lang} onChange={(e) => setLang(e.target.value)}  >
              <option value="en">English</option>
              <option value="te">Telugu</option>
              <option value="hi">Hindi</option>
            </select>
          )}
          {FIELD("Custom URL slug", 
            <input className="os-input" value={customSlug} onChange={(e) => setCustomSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))} placeholder={`${groom || "groom"}-${bride || "bride"}`}  />
          )}
          <div style={{ gridColumn: "1/-1", padding: "var(--spacing-12) var(--spacing-16)", background: "var(--color-ash-gray)", border: "1px solid var(--color-charcoal)", borderRadius: "var(--radius-input)", display: "flex", alignItems: "center", gap: "8px" }}>
            <span className="t-mono" style={{ color: "var(--color-steel)" }}>URL:</span>
            <strong className="t-body-sm" style={{ color: "var(--color-ink)" }}>/invite/{template}/{slug}</strong>
          </div>
        </CARD>

        <CARD title="Couple Details">
          {FIELD("Groom name", <input className="os-input" required value={groom} onChange={(e) => setGroom(e.target.value)} placeholder="Ram"  />)}
          {FIELD("Bride name", <input className="os-input" required value={bride} onChange={(e) => setBride(e.target.value)} placeholder="Priya"  />)}
          {FIELD("Groom's parents", <input className="os-input" value={groomParents} onChange={(e) => setGroomParents(e.target.value)} placeholder="Son of Mr. & Mrs. ..."  />)}
          {FIELD("Bride's parents", <input className="os-input" value={brideParents} onChange={(e) => setBrideParents(e.target.value)} placeholder="Daughter of Mr. & Mrs. ..."  />)}
          {FIELD("Hashtag", <input className="os-input" value={hashtag} onChange={(e) => setHashtag(e.target.value)} placeholder={`#${groom || "Groom"}Weds${bride || "Bride"}`}  />)}
        </CARD>

        <CARD title="Ceremony Details">
          {FIELD("Wedding date", <input className="os-input" required value={date} onChange={(e) => setDate(e.target.value)} placeholder="20 August 2026"  />)}
          {FIELD("Day of week", <input className="os-input" value={day} onChange={(e) => setDay(e.target.value)} placeholder="Thursday"  />)}
          {FIELD("Ceremony time", <input className="os-input" value={time} onChange={(e) => setTime(e.target.value)} placeholder="7:00 PM"  />)}
          {FIELD("Muhurtham time", <input className="os-input" value={muhurtham} onChange={(e) => setMuhurtham(e.target.value)} placeholder="7:30 PM"  />)}
        </CARD>

        <CARD title="Venue">
          {FIELD("Venue name", <input className="os-input" required value={venueName} onChange={(e) => setVenueName(e.target.value)} placeholder="Sri Kalyana Mandapam"  />)}
          {FIELD("Address", <input className="os-input" required value={venueAddr} onChange={(e) => setVenueAddr(e.target.value)} placeholder="Jubilee Hills, Hyderabad"  />)}
          {FIELD("Google Maps URL", <input className="os-input" value={mapUrl} onChange={(e) => setMapUrl(e.target.value)} placeholder="https://maps.google.com/?q=..."  />)}
        </CARD>

        {/* Events */}
        <div style={{ background: "var(--surface-card)", borderRadius: "var(--radius-card)", padding: "var(--spacing-30) var(--spacing-24)", border: "1px solid var(--color-bone)", marginBottom: "var(--spacing-24)" }}>
          <h2 className="t-heading-sm" style={{ fontSize: "28px", marginBottom: "var(--spacing-20)", color: "var(--color-ink)" }}>Events</h2>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-16)" }}>
            {events.map((ev, i) => (
              <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: "var(--spacing-10)", alignItems: "center" }}>
                <input className="os-input" style={{ flex: "1 1 200px" }} placeholder="Event name" value={ev.name ?? ""} onChange={(e) => updateEvent(i, "name", e.target.value)}  />
                <input className="os-input" style={{ flex: "1 1 120px" }} placeholder="Date" value={ev.date ?? ""} onChange={(e) => updateEvent(i, "date", e.target.value)}  />
                <input className="os-input" style={{ flex: "1 1 100px" }} placeholder="Time" value={ev.time ?? ""} onChange={(e) => updateEvent(i, "time", e.target.value)}  />
                <button type="button" onClick={() => removeEvent(i)} className="btn-ink" style={{ padding: "14px 16px", borderRadius: "var(--radius-input)" }}>✕</button>
              </div>
            ))}
          </div>
          
          <button type="button" onClick={addEvent} className="btn-ghost" style={{ marginTop: "var(--spacing-20)", borderStyle: "dashed" }}>
            + Add event
          </button>
        </div>

        {/* Features */}
        <div style={{ background: "var(--surface-card)", borderRadius: "var(--radius-card)", padding: "var(--spacing-30) var(--spacing-24)", border: "1px solid var(--color-bone)", marginBottom: "var(--spacing-24)" }}>
          <h2 className="t-heading-sm" style={{ fontSize: "28px", marginBottom: "var(--spacing-20)", color: "var(--color-ink)" }}>Features</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "var(--spacing-12)" }}>
            {TOGGLE("RSVP form", rsvp, setRsvp)}
            {TOGGLE("Countdown timer", countdown, setCountdown)}
            {TOGGLE("Scratch card", scratchCard, setScratchCard)}
            {TOGGLE("Background music", music, setMusic)}
            {TOGGLE("Photo gallery", gallery, setGallery)}
            {TOGGLE("Our Story section", story, setStory)}
            {TOGGLE("Bilingual (Telugu/English)", bilingual, setBilingual)}
          </div>
        </div>

        <CARD title="Client Access">
          {FIELD("Client Mobile Number", <input className="os-input" type="tel" value={clientMobile} onChange={(e) => setClientMobile(e.target.value)} placeholder="+91 9876543210"  />)}
          {FIELD("Client Login Email", <input className="os-input" type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="client@example.com"  />)}
          {FIELD("Client Login Password", <input className="os-input" type="text" value={clientPassword} onChange={(e) => setClientPassword(e.target.value)} placeholder="Create a secure password"  />)}
          <p className="t-mono" style={{ gridColumn: "1/-1", color: "var(--color-steel)", fontSize: "11px", marginTop: "-8px" }}>
            * Leaving email/password blank means no client login will be created.
          </p>
        </CARD>

        {error && (
          <div style={{ padding: "var(--spacing-16)", marginBottom: "var(--spacing-24)", background: "rgba(248, 65, 49, 0.1)", border: "1px solid var(--color-vermillion)", borderRadius: "var(--radius-input)", color: "var(--color-vermillion)", fontFamily: "var(--font-body)" }}>
            {error}
          </div>
        )}

        <div style={{ display: "flex", gap: "var(--spacing-16)", flexWrap: "wrap" }}>
          <button type="submit" disabled={saving} className="btn-volt" style={{ flex: "1 1 200px", padding: "16px", fontSize: "16px", justifyContent: "center", borderRadius: "var(--radius-card)" }}>
            {saving ? "Saving…" : "Publish Invitation"}
          </button>
          <Link href="/admin" className="btn-ghost" style={{ flex: "0 1 120px", padding: "16px", justifyContent: "center", borderRadius: "var(--radius-card)" }}>
            Cancel
          </Link>
        </div>

        <p className="t-mono" style={{ color: "var(--color-steel)", marginTop: "var(--spacing-24)", textAlign: "center" }}>
          After publishing, manually add photos to public/customer-assets/{slug}/
        </p>
      </form>
    </div>
  );
}
