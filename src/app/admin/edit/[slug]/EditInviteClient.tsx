"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { InviteData, WeddingEvent } from "@/lib/types";
import { TEMPLATE_CATALOGUE } from "@/lib/templates";
import Link from "next/link";

const FIELD = (label: string, children: React.ReactNode) => (
  <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-6)" }}>
    <label className="t-mono" style={{ color: "var(--color-steel)" }}>{label}</label>
    {children}
  </div>
);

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
    <input type="checkbox" checked={val} onChange={(e) => set(e.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--color-volt)" }} />
    <span className="t-body-sm">{label}</span>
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
      setTimeout(() => router.refresh(), 1000);
    } else {
      setError("Failed to activate");
      setActivating(false);
    }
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
    <div style={{ width: "100vw", minHeight: "100vh", background: "var(--surface-canvas)", overflowX: "clip" }}>
      
      {/* Top Nav */}
      <nav style={{ padding: "var(--spacing-16) var(--spacing-40)", display: "flex", alignItems: "center", gap: "var(--spacing-16)", borderBottom: "1px solid var(--color-bone)", background: "var(--color-concrete)" }}>
        <Link href="/admin" className="btn-ghost" style={{ padding: "6px 14px", fontSize: "14px" }}>← Dashboard</Link>
        <h1 className="t-heading-sm" style={{ fontSize: "24px", color: "var(--color-ink)", margin: 0 }}>
          Edit: {invite.couple.groom} & {invite.couple.bride}
        </h1>
        <span className={invite.status === "active" ? "badge-volt" : "badge-ink"} style={{ marginLeft: "auto" }}>
          {(invite.status ?? "draft").toUpperCase()}
        </span>
      </nav>

      {/* Status actions bar */}
      <div style={{ background: "var(--surface-card)", borderBottom: "1px solid var(--color-bone)", padding: "12px 40px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span className="t-mono" style={{ color: "var(--color-steel)" }}>Slug: <strong style={{ color: "var(--color-ink)" }}>/{invite.slug}</strong></span>
        <span style={{ marginLeft: "auto", display: "flex", gap: "10px" }}>
          {invite.status !== "active" && (
            <button onClick={activate} disabled={activating} className="btn-volt" style={{ padding: "8px 18px" }}>
              {activating ? "Activating…" : "✓ Activate (make live)"}
            </button>
          )}
          {invite.status === "active" && (
            <button onClick={deactivate} className="btn-ink" style={{ padding: "8px 18px" }}>
              Deactivate
            </button>
          )}
        </span>
      </div>

      <div style={{ maxWidth: "860px", margin: "0 auto", padding: "var(--spacing-40) var(--spacing-24)" }}>
        {error && <div style={{ background: "rgba(248, 65, 49, 0.1)", color: "var(--color-vermillion)", border: "1px solid var(--color-vermillion)", padding: "12px 24px", textAlign: "center", borderRadius: "var(--radius-input)", marginBottom: "var(--spacing-24)" }}>{error}</div>}
        {success && <div style={{ background: "rgba(161, 255, 98, 0.1)", color: "var(--color-volt)", border: "1px solid var(--color-volt)", padding: "12px 24px", textAlign: "center", borderRadius: "var(--radius-input)", marginBottom: "var(--spacing-24)" }}>{success}</div>}

        <form onSubmit={save}>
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
          </CARD>

          <CARD title="Couple Details">
            {FIELD("Groom name", <input className="os-input" required value={groom} onChange={(e) => setGroom(e.target.value)}   />)}
            {FIELD("Bride name", <input className="os-input" required value={bride} onChange={(e) => setBride(e.target.value)}   />)}
            {FIELD("Groom's parents", <input className="os-input" value={groomParents} onChange={(e) => setGroomParents(e.target.value)}   />)}
            {FIELD("Bride's parents", <input className="os-input" value={brideParents} onChange={(e) => setBrideParents(e.target.value)}   />)}
            {FIELD("Hashtag", <input className="os-input" value={hashtag} onChange={(e) => setHashtag(e.target.value)}   />)}
          </CARD>

          <CARD title="Ceremony Details">
            {FIELD("Wedding date", <input className="os-input" required value={date} onChange={(e) => setDate(e.target.value)}   />)}
            {FIELD("Day of week", <input className="os-input" value={day} onChange={(e) => setDay(e.target.value)}   />)}
            {FIELD("Ceremony time", <input className="os-input" value={time} onChange={(e) => setTime(e.target.value)}   />)}
            {FIELD("Muhurtham time", <input className="os-input" value={muhurtham} onChange={(e) => setMuhurtham(e.target.value)}   />)}
          </CARD>

          <CARD title="Venue">
            {FIELD("Venue name", <input className="os-input" required value={venueName} onChange={(e) => setVenueName(e.target.value)}   />)}
            {FIELD("Address", <input className="os-input" required value={venueAddr} onChange={(e) => setVenueAddr(e.target.value)}   />)}
            {FIELD("Google Maps URL", <input className="os-input" value={mapUrl} onChange={(e) => setMapUrl(e.target.value)}   />)}
          </CARD>

          <div style={{ background: "var(--surface-card)", borderRadius: "var(--radius-card)", padding: "var(--spacing-30) var(--spacing-24)", border: "1px solid var(--color-bone)", marginBottom: "var(--spacing-24)" }}>
            <h2 className="t-heading-sm" style={{ fontSize: "28px", marginBottom: "var(--spacing-20)", color: "var(--color-ink)" }}>Events</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-16)" }}>
              {events.map((ev, i) => (
                <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: "var(--spacing-10)", alignItems: "center" }}>
                  <input className="os-input" style={{ flex: "1 1 200px" }} placeholder="Event name" value={ev.name ?? ""} onChange={(e) => updateEvent(i, "name", e.target.value)}   />
                  <input className="os-input" style={{ flex: "1 1 120px" }} placeholder="Date" value={ev.date ?? ""} onChange={(e) => updateEvent(i, "date", e.target.value)}   />
                  <input className="os-input" style={{ flex: "1 1 100px" }} placeholder="Time" value={ev.time ?? ""} onChange={(e) => updateEvent(i, "time", e.target.value)}   />
                  <button type="button" onClick={() => removeEvent(i)} className="btn-ink" style={{ padding: "14px 16px", borderRadius: "var(--radius-input)" }}>✕</button>
                </div>
              ))}
            </div>
            <button type="button" onClick={addEvent} className="btn-ghost" style={{ marginTop: "var(--spacing-20)", borderStyle: "dashed" }}>+ Add event</button>
          </div>

          <div style={{ background: "var(--surface-card)", borderRadius: "var(--radius-card)", padding: "var(--spacing-30) var(--spacing-24)", border: "1px solid var(--color-bone)", marginBottom: "var(--spacing-30)" }}>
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

          <div style={{ display: "flex", gap: "var(--spacing-16)", flexWrap: "wrap" }}>
            <button type="submit" disabled={saving} className="btn-volt" style={{ flex: "1 1 200px", padding: "16px", fontSize: "16px", justifyContent: "center", borderRadius: "var(--radius-card)" }}>
              {saving ? "Saving…" : "💾 Save Changes"}
            </button>
            <Link href="/admin" className="btn-ghost" style={{ flex: "0 1 120px", padding: "16px", justifyContent: "center", borderRadius: "var(--radius-card)" }}>Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
