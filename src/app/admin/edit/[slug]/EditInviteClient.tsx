"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { InviteData, WeddingEvent } from "@/lib/types";
import { TEMPLATE_CATALOGUE } from "@/lib/templates";

const INPUT_STYLE = { padding: "11px 14px", border: "1.5px solid #e6ddc9", borderRadius: 10, fontSize: ".95rem", fontFamily: "inherit", outline: "none", width: "100%" };
const SELECT_STYLE = { ...INPUT_STYLE, background: "#fff" };

const FIELD = (label: string, children: React.ReactNode) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    <label style={{ fontSize: ".8rem", fontWeight: 600, color: "#6c6657", letterSpacing: ".1em", textTransform: "uppercase" as const }}>{label}</label>
    {children}
  </div>
);

const CARD = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div style={{ background: "#fff", borderRadius: 16, padding: "28px 26px", border: "1px solid #e6ddc9", marginBottom: 20 }}>
    <h2 style={{ fontFamily: '"Fraunces",serif', fontSize: "1.3rem", marginBottom: 20 }}>{title}</h2>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>{children}</div>
  </div>
);

const TOGGLE = (label: string, val: boolean, set: (v: boolean) => void) => (
  <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
    <input type="checkbox" checked={val} onChange={(e) => set(e.target.checked)} style={{ width: 17, height: 17 }} />
    <span style={{ fontSize: ".9rem" }}>{label}</span>
  </label>
);

interface Props {
  invite: InviteData;
}

export default function EditInviteClient({ invite }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [activating, setActivating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form state pre-filled from existing invite
  const [template, setTemplate] = useState(invite.template);
  const [lang, setLang] = useState(invite.lang ?? "te");
  const [groom, setGroom] = useState(invite.couple.groom ?? "");
  const [bride, setBride] = useState(invite.couple.bride ?? "");
  const [groomParents, setGroomParents] = useState(invite.couple.groomParents ?? "");
  const [brideParents, setBrideParents] = useState(invite.couple.brideParents ?? "");
  const [hashtag, setHashtag] = useState(invite.couple.hashtag ?? "");
  const [date, setDate] = useState(invite.ceremony.date ?? "");
  const [day, setDay] = useState(invite.ceremony.day ?? "");
  const [time, setTime] = useState(invite.ceremony.time ?? "7:00 PM");
  const [muhurtham, setMuhurtham] = useState(invite.ceremony.muhurtham ?? "");
  const [venueName, setVenueName] = useState(invite.venue.name ?? "");
  const [venueAddr, setVenueAddr] = useState(invite.venue.address ?? "");
  const [mapUrl, setMapUrl] = useState(invite.venue.mapUrl ?? "");
  const [events, setEvents] = useState<Partial<WeddingEvent>[]>(invite.events ?? [{ name: "Wedding Ceremony", date: "", time: "7:30 PM", featured: true }]);
  const [rsvp, setRsvp] = useState(invite.features?.rsvp ?? true);
  const [countdown, setCountdown] = useState(invite.features?.countdown ?? true);
  const [scratchCard, setScratchCard] = useState(invite.features?.scratchCard ?? true);
  const [music, setMusic] = useState(invite.features?.music ?? false);
  const [gallery, setGallery] = useState(invite.features?.gallery ?? true);
  const [story, setStory] = useState(invite.features?.story ?? false);
  const [bilingual, setBilingual] = useState(invite.features?.bilingual ?? true);

  const addEvent = () => setEvents((ev) => [...ev, { name: "", date: "", time: "", featured: false }]);
  const removeEvent = (i: number) => setEvents((ev) => ev.filter((_, idx) => idx !== i));
  const updateEvent = (i: number, key: keyof WeddingEvent, val: string | boolean) =>
    setEvents((ev) => ev.map((e, idx) => idx === i ? { ...e, [key]: val } : e));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(""); setSuccess("");

    // Build updated data keeping slug and existing SaaS metadata
    const updated: Partial<InviteData> = {
      slug: invite.slug,
      template,
      lang,
      couple: { groom, bride, groomParents, brideParents, hashtag: hashtag || `#${groom}Weds${bride}` },
      ceremony: { date, day, time, muhurtham },
      venue: { name: venueName, address: venueAddr, mapUrl },
      events: events.filter((e) => e.name) as WeddingEvent[],
      assets: invite.assets,
      features: { rsvp, countdown, scratchCard, music, gallery, story, bilingual },
    };

    const res = await fetch(`/api/admin/edit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });

    if (res.ok) {
      setSuccess("Saved! Changes are live.");
    } else {
      const { error: msg } = await res.json().catch(() => ({ error: "Unknown error" }));
      setError(msg ?? "Failed to save");
    }
    setSaving(false);
  };

  const activate = async () => {
    setActivating(true);
    setError(""); setSuccess("");
    const res = await fetch("/api/admin/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: invite.slug, status: "active" }),
    });
    if (res.ok) {
      setSuccess("✅ Invitation is now ACTIVE and visible to guests!");
    } else {
      setError("Failed to activate");
    }
    setActivating(false);
  };

  const deactivate = async () => {
    if (!confirm("This will make the invitation invisible to guests. Continue?")) return;
    const res = await fetch("/api/admin/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: invite.slug, status: "draft" }),
    });
    if (res.ok) router.refresh();
  };

  return (
    <div style={{ minHeight: "100dvh", background: "#f7f2e8", fontFamily: '"Outfit",system-ui,sans-serif' }}>
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Outfit:wght@400;500;600&display=swap" rel="stylesheet" />

      <header style={{ background: "#0a2c24", color: "#f7f2e8", padding: "16px 24px", display: "flex", alignItems: "center", gap: 16 }}>
        <a href="/admin" style={{ color: "rgba(247,242,232,.6)", fontSize: ".85rem", textDecoration: "none" }}>← Dashboard</a>
        <h1 style={{ fontFamily: '"Fraunces",serif', fontSize: "1.3rem", color: "#fff", margin: 0 }}>
          Edit: {invite.couple.groom} & {invite.couple.bride}
        </h1>
        <span style={{ marginLeft: "auto", padding: "4px 12px", borderRadius: 999, fontSize: ".72rem", fontWeight: 700, background: invite.status === "active" ? "#d4edda" : "#fff3cd", color: invite.status === "active" ? "#155724" : "#856404" }}>
          {(invite.status ?? "draft").toUpperCase()}
        </span>
      </header>

      {/* Status actions bar */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e6ddc9", padding: "12px 24px", display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: ".85rem", color: "#6c6657" }}>Slug: <strong>/{invite.slug}</strong></span>
        <span style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
          {invite.status !== "active" && (
            <button onClick={activate} disabled={activating} style={{ padding: "8px 18px", background: "#0a2c24", color: "#e7d2a0", border: "none", borderRadius: 8, fontWeight: 600, fontSize: ".85rem", cursor: "pointer" }}>
              {activating ? "Activating…" : "✓ Activate (make live)"}
            </button>
          )}
          {invite.status === "active" && (
            <button onClick={deactivate} style={{ padding: "8px 18px", background: "#fee2e2", color: "#c0392b", border: "none", borderRadius: 8, fontWeight: 600, fontSize: ".85rem", cursor: "pointer" }}>
              Deactivate
            </button>
          )}
        </span>
      </div>

      {error && <div style={{ background: "#fee2e2", color: "#c0392b", padding: "12px 24px", textAlign: "center" }}>{error}</div>}
      {success && <div style={{ background: "#d4edda", color: "#155724", padding: "12px 24px", textAlign: "center" }}>{success}</div>}

      <form onSubmit={save} style={{ maxWidth: 820, margin: "0 auto", padding: "36px 24px" }}>
        <CARD title="Template & Language">
          {FIELD("Template", <select style={SELECT_STYLE} value={template} onChange={(e) => setTemplate(e.target.value)}>
            {TEMPLATE_CATALOGUE.map((t) => <option key={t.slug} value={t.slug}>{t.name} — {t.price}</option>)}
          </select>)}
          {FIELD("Language", <select style={SELECT_STYLE} value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="en">English</option>
            <option value="te">Telugu</option>
            <option value="hi">Hindi</option>
          </select>)}
        </CARD>

        <CARD title="Couple Details">
          {FIELD("Groom name", <input style={INPUT_STYLE} required value={groom} onChange={(e) => setGroom(e.target.value)} />)}
          {FIELD("Bride name", <input style={INPUT_STYLE} required value={bride} onChange={(e) => setBride(e.target.value)} />)}
          {FIELD("Groom's parents", <input style={INPUT_STYLE} value={groomParents} onChange={(e) => setGroomParents(e.target.value)} />)}
          {FIELD("Bride's parents", <input style={INPUT_STYLE} value={brideParents} onChange={(e) => setBrideParents(e.target.value)} />)}
          {FIELD("Hashtag", <input style={INPUT_STYLE} value={hashtag} onChange={(e) => setHashtag(e.target.value)} />)}
        </CARD>

        <CARD title="Ceremony Details">
          {FIELD("Wedding date", <input style={INPUT_STYLE} required value={date} onChange={(e) => setDate(e.target.value)} />)}
          {FIELD("Day of week", <input style={INPUT_STYLE} value={day} onChange={(e) => setDay(e.target.value)} />)}
          {FIELD("Ceremony time", <input style={INPUT_STYLE} value={time} onChange={(e) => setTime(e.target.value)} />)}
          {FIELD("Muhurtham time", <input style={INPUT_STYLE} value={muhurtham} onChange={(e) => setMuhurtham(e.target.value)} />)}
        </CARD>

        <CARD title="Venue">
          {FIELD("Venue name", <input style={INPUT_STYLE} required value={venueName} onChange={(e) => setVenueName(e.target.value)} />)}
          {FIELD("Address", <input style={INPUT_STYLE} required value={venueAddr} onChange={(e) => setVenueAddr(e.target.value)} />)}
          {FIELD("Google Maps URL", <input style={INPUT_STYLE} value={mapUrl} onChange={(e) => setMapUrl(e.target.value)} />)}
        </CARD>

        <div style={{ background: "#fff", borderRadius: 16, padding: "28px 26px", border: "1px solid #e6ddc9", marginBottom: 20 }}>
          <h2 style={{ fontFamily: '"Fraunces",serif', fontSize: "1.3rem", marginBottom: 16 }}>Events</h2>
          {events.map((ev, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: 10, marginBottom: 10, alignItems: "end" }}>
              <input style={INPUT_STYLE} placeholder="Event name" value={ev.name ?? ""} onChange={(e) => updateEvent(i, "name", e.target.value)} />
              <input style={INPUT_STYLE} placeholder="Date" value={ev.date ?? ""} onChange={(e) => updateEvent(i, "date", e.target.value)} />
              <input style={INPUT_STYLE} placeholder="Time" value={ev.time ?? ""} onChange={(e) => updateEvent(i, "time", e.target.value)} />
              <button type="button" onClick={() => removeEvent(i)} style={{ padding: "11px 14px", background: "#fee2e2", border: "none", borderRadius: 10, color: "#c0392b", cursor: "pointer" }}>✕</button>
            </div>
          ))}
          <button type="button" onClick={addEvent} style={{ padding: "9px 18px", border: "1.5px dashed #e6ddc9", borderRadius: 10, background: "transparent", color: "#6c6657", cursor: "pointer", fontSize: ".88rem" }}>+ Add event</button>
        </div>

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

        <div style={{ display: "flex", gap: 12 }}>
          <button type="submit" disabled={saving} style={{ flex: 1, padding: "14px", background: "linear-gradient(135deg,#cfa75a,#b6883c)", color: "#2a2010", border: "none", borderRadius: 12, fontWeight: 700, fontSize: "1rem", cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit" }}>
            {saving ? "Saving…" : "💾 Save Changes"}
          </button>
          <a href="/admin" style={{ padding: "14px 22px", border: "1.5px solid #e6ddc9", borderRadius: 12, fontWeight: 600, fontSize: ".9rem", color: "#6c6657", textDecoration: "none", display: "flex", alignItems: "center" }}>Cancel</a>
        </div>
      </form>
    </div>
  );
}
