"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TEMPLATE_CATALOGUE } from "@/lib/templates";
import type { InviteData, WeddingEvent } from "@/lib/types";

const FIELD = (label: string, children: React.ReactNode) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    <label style={{ fontSize: ".8rem", fontWeight: 600, color: "#6c6657", letterSpacing: ".1em", textTransform: "uppercase" }}>{label}</label>
    {children}
  </div>
);

const INPUT_STYLE = { padding: "11px 14px", border: "1.5px solid #e6ddc9", borderRadius: 10, fontSize: ".95rem", fontFamily: "inherit", outline: "none", width: "100%" };
const SELECT_STYLE = { ...INPUT_STYLE, background: "#fff" };

export default function NewInvitationPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState("");

  // Form state
  const [clientEmail, setClientEmail] = useState("");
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

    const data: InviteData = {
      clientEmail,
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
    };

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
    <div style={{ background: "#fff", borderRadius: 16, padding: "28px 26px", border: "1px solid #e6ddc9", marginBottom: 20 }}>
      <h2 style={{ fontFamily: '"Fraunces",serif', fontSize: "1.3rem", marginBottom: 20 }}>{title}</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>{children}</div>
    </div>
  );

  const TOGGLE = (label: string, val: boolean, set: (v: boolean) => void) => (
    <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
      <input type="checkbox" checked={val} onChange={(e) => set(e.target.checked)} style={{ width: 17, height: 17 }}/>
      <span style={{ fontSize: ".9rem" }}>{label}</span>
    </label>
  );

  return (
    <div style={{ minHeight: "100dvh", background: "#f7f2e8", fontFamily: '"Outfit",system-ui,sans-serif' }}>
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Outfit:wght@400;500;600&display=swap" rel="stylesheet"/>

      <header style={{ background: "#0a2c24", color: "#f7f2e8", padding: "16px 24px", display: "flex", alignItems: "center", gap: 16 }}>
        <a href="/admin" style={{ color: "rgba(247,242,232,.6)", fontSize: ".85rem", textDecoration: "none" }}>← Dashboard</a>
        <h1 style={{ fontFamily: '"Fraunces",serif', fontSize: "1.3rem", color: "#fff", margin: 0 }}>New Invitation</h1>
      </header>

      <form onSubmit={submit} style={{ maxWidth: 820, margin: "0 auto", padding: "36px 24px" }}>

        <CARD title="Template & Language">
          {FIELD("Template", <select style={SELECT_STYLE} value={template} onChange={(e) => setTemplate(e.target.value)}>
            {TEMPLATE_CATALOGUE.map((t) => <option key={t.slug} value={t.slug}>{t.name} — {t.price}</option>)}
          </select>)}
          {FIELD("Language", <select style={SELECT_STYLE} value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="en">English</option>
            <option value="te">Telugu</option>
            <option value="hi">Hindi</option>
          </select>)}
          {FIELD("Custom URL slug", <input style={INPUT_STYLE} value={customSlug} onChange={(e) => setCustomSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))} placeholder={`${groom || "groom"}-${bride || "bride"}`}/>)}
          <div style={{ gridColumn: "1/-1", fontSize: ".82rem", color: "#6c6657", padding: "6px 14px", background: "#f0ebe0", borderRadius: 8 }}>
            URL: <strong>/invite/{template}/{slug}</strong>
          </div>
        </CARD>

        <CARD title="Couple Details">
          {FIELD("Client Email (for login)", <input style={INPUT_STYLE} type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="client@example.com"/>)}
          {FIELD("Groom name", <input style={INPUT_STYLE} required value={groom} onChange={(e) => setGroom(e.target.value)} placeholder="Ram"/>)}
          {FIELD("Bride name", <input style={INPUT_STYLE} required value={bride} onChange={(e) => setBride(e.target.value)} placeholder="Priya"/>)}
          {FIELD("Groom's parents", <input style={INPUT_STYLE} value={groomParents} onChange={(e) => setGroomParents(e.target.value)} placeholder="Son of Mr. & Mrs. ..."/>)}
          {FIELD("Bride's parents", <input style={INPUT_STYLE} value={brideParents} onChange={(e) => setBrideParents(e.target.value)} placeholder="Daughter of Mr. & Mrs. ..."/>)}
          {FIELD("Hashtag", <input style={INPUT_STYLE} value={hashtag} onChange={(e) => setHashtag(e.target.value)} placeholder={`#${groom || "Groom"}Weds${bride || "Bride"}`}/>)}
        </CARD>

        <CARD title="Ceremony Details">
          {FIELD("Wedding date", <input style={INPUT_STYLE} required value={date} onChange={(e) => setDate(e.target.value)} placeholder="20 August 2026"/>)}
          {FIELD("Day of week", <input style={INPUT_STYLE} value={day} onChange={(e) => setDay(e.target.value)} placeholder="Thursday"/>)}
          {FIELD("Ceremony time", <input style={INPUT_STYLE} value={time} onChange={(e) => setTime(e.target.value)} placeholder="7:00 PM"/>)}
          {FIELD("Muhurtham time", <input style={INPUT_STYLE} value={muhurtham} onChange={(e) => setMuhurtham(e.target.value)} placeholder="7:30 PM"/>)}
        </CARD>

        <CARD title="Venue">
          {FIELD("Venue name", <input style={INPUT_STYLE} required value={venueName} onChange={(e) => setVenueName(e.target.value)} placeholder="Sri Kalyana Mandapam"/>)}
          {FIELD("Address", <input style={INPUT_STYLE} required value={venueAddr} onChange={(e) => setVenueAddr(e.target.value)} placeholder="Jubilee Hills, Hyderabad, Telangana 500033"/>)}
          {FIELD("Google Maps URL", <input style={INPUT_STYLE} value={mapUrl} onChange={(e) => setMapUrl(e.target.value)} placeholder="https://maps.google.com/?q=..."/>)}
        </CARD>

        {/* Events */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "28px 26px", border: "1px solid #e6ddc9", marginBottom: 20 }}>
          <h2 style={{ fontFamily: '"Fraunces",serif', fontSize: "1.3rem", marginBottom: 16 }}>Events</h2>
          {events.map((ev, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: 10, marginBottom: 10, alignItems: "end" }}>
              <input style={INPUT_STYLE} placeholder="Event name" value={ev.name ?? ""} onChange={(e) => updateEvent(i, "name", e.target.value)}/>
              <input style={INPUT_STYLE} placeholder="Date (e.g. 20 Aug)" value={ev.date ?? ""} onChange={(e) => updateEvent(i, "date", e.target.value)}/>
              <input style={INPUT_STYLE} placeholder="Time" value={ev.time ?? ""} onChange={(e) => updateEvent(i, "time", e.target.value)}/>
              <button type="button" onClick={() => removeEvent(i)} style={{ padding: "11px 14px", background: "#fee2e2", border: "none", borderRadius: 10, color: "#c0392b", cursor: "pointer" }}>✕</button>
            </div>
          ))}
          <button type="button" onClick={addEvent} style={{ padding: "9px 18px", border: "1.5px dashed #e6ddc9", borderRadius: 10, background: "transparent", color: "#6c6657", cursor: "pointer", fontSize: ".88rem" }}>
            + Add event
          </button>
        </div>

        {/* Features */}
        <div style={{ background: "#fff", borderRadius: 16, padding: "28px 26px", border: "1px solid #e6ddc9", marginBottom: 24 }}>
          <h2 style={{ fontFamily: '"Fraunces",serif', fontSize: "1.3rem", marginBottom: 20 }}>Features</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {TOGGLE("RSVP form", rsvp, setRsvp)}
            {TOGGLE("Countdown timer", countdown, setCountdown)}
            {TOGGLE("Scratch card", scratchCard, setScratchCard)}
            {TOGGLE("Background music", music, setMusic)}
            {TOGGLE("Photo gallery", gallery, setGallery)}
            {TOGGLE("Our Story section", story, setStory)}
            {TOGGLE("Bilingual (Telugu/English)", bilingual, setBilingual)}
          </div>
        </div>

        {error && <p style={{ color: "#c0392b", marginBottom: 16, padding: "12px 16px", background: "#fee2e2", borderRadius: 10 }}>{error}</p>}

        <div style={{ display: "flex", gap: 12 }}>
          <button type="submit" disabled={saving}
            style={{ flex: 1, padding: "14px", background: "linear-gradient(135deg,#cfa75a,#b6883c)", color: "#2a2010", border: "none", borderRadius: 12, fontWeight: 700, fontSize: "1rem", cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit" }}>
            {saving ? "Saving…" : "✓ Publish Invitation"}
          </button>
          <a href="/admin" style={{ padding: "14px 22px", border: "1.5px solid #e6ddc9", borderRadius: 12, fontWeight: 600, fontSize: ".9rem", color: "#6c6657", textDecoration: "none", display: "flex", alignItems: "center" }}>
            Cancel
          </a>
        </div>

        <p style={{ fontSize: ".82rem", color: "#6c6657", marginTop: 14, textAlign: "center" }}>
          After publishing, manually add photos to <strong>public/customer-assets/{slug}/</strong>
        </p>
      </form>
    </div>
  );
}
