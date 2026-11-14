"use client";

import { useState } from "react";
import type { InviteData } from "@/lib/types";
import { trackRsvpSubmit } from "@/lib/analytics";

interface Props {
  data: InviteData;
  className?: string;
  inputClassName?: string;
  buttonClassName?: string;
  labels?: {
    yourName: string;
    guestCount: string;
    willAttend: string;
    yes: string;
    no: string;
    sendRsvp: string;
    thanks: string;
  };
}

export default function RSVPForm({ data, className, inputClassName, buttonClassName, labels }: Props) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [attending, setAttending] = useState("");
  const [message, setMessage] = useState("");
  const [customFields, setCustomFields] = useState<Record<string, string>>({});

  const customConfig = data.features?.rsvpFields || [];

  const l = labels || {
    yourName: "Your Name",
    guestCount: "Number of guests",
    willAttend: "Will you attend?",
    yes: "Yes",
    no: "No",
    sendRsvp: "Send RSVP",
    thanks: "Thank you! We can't wait to celebrate with you.",
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: data.slug,
          guestName,
          attending: attending === "yes",
          guestCount: Number(guestCount) || (attending === "yes" ? 1 : 0),
          message,
          customFieldValues: customFields,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to submit RSVP");
      }
      setDone(true);
      trackRsvpSubmit(data.slug, attending === "yes");
    } catch (err: unknown) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return <p className="rsvp-thanks show" style={{ textAlign: "center", padding: "20px", fontWeight: 500, color: "inherit" }}>{l.thanks}</p>;
  }

  return (
    <form className={className || "rsvp-form"} onSubmit={submit}>
      {error && <p style={{ color: "red", fontSize: 13, marginBottom: 10 }}>{error}</p>}
      
      <input type="text" required className={inputClassName} placeholder={l.yourName} value={guestName} onChange={e => setGuestName(e.target.value)} />
      <input type="number" required={attending !== "no"} className={inputClassName} placeholder={l.guestCount} min="1" max="20" value={guestCount} onChange={e => setGuestCount(e.target.value)} />
      
      <select required className={inputClassName} value={attending} onChange={e => setAttending(e.target.value)}>
        <option value="">{l.willAttend}</option>
        <option value="yes">{l.yes}</option>
        <option value="no">{l.no}</option>
      </select>

      <textarea 
        rows={3} 
        className={inputClassName} 
        placeholder="A note for the couple... (optional)" 
        value={message} 
        onChange={e => setMessage(e.target.value)} 
      />

      {customConfig.map((field) => {
        if (field.type === "text" || field.type === "number") {
          return (
            <input 
              key={field.id}
              type={field.type} 
              required={field.required} 
              className={inputClassName} 
              placeholder={field.label} 
              value={customFields[field.id] || ""}
              onChange={e => setCustomFields({ ...customFields, [field.id]: e.target.value })}
            />
          );
        }
        if (field.type === "select") {
          return (
            <select 
              key={field.id} 
              required={field.required} 
              className={inputClassName} 
              value={customFields[field.id] || ""}
              onChange={e => setCustomFields({ ...customFields, [field.id]: e.target.value })}
            >
              <option value="">{field.label}</option>
              {field.options?.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          );
        }
        return null;
      })}

      <button type="submit" disabled={loading} className={buttonClassName || "rsvp-btn"}>
        {loading ? "Sending..." : l.sendRsvp}
      </button>
    </form>
  );
}
