# Smart Invites — Full SaaS Product Plan (v3, revised architecture)

> **Constraint:** ~₹0 cost, startup scale (10–50 invitations/month).
> **Model:** Team manually builds invitations. Clients pay via WhatsApp + UPI. Clients view only.
> **Stack:** Next.js 16.2.9 (App Router, Turbopack), React 19.2, TypeScript, Framer Motion,
> GSAP, Lenis, Vercel Analytics + GA4. Firebase (Auth + Firestore). Media in `/public/customer-assets/`.
>
> **v3 change:** Invitation content lives in JSON files in the codebase. Firestore holds ONLY
> client metadata and analytics. Admin dashboard is simplified to ~10 fields.

---

## 1. The Big Insight — Why We Changed the Architecture

### The Problem With v2
v2 stored ALL invitation data in Firestore. Admin had to fill 20+ fields in a web form per client.
This is slow, error-prone, and limits customization (developer tweaks are impossible through a UI).

### The New Model (v3) — Hybrid Architecture

| Data Type | Where Stored | Why |
|---|---|---|
| Invitation **content** (names, dates, venue, events, story, assets) | **JSON file in codebase** `src/data/clients/[slug]/invite.json` | Developer controls quality; version-controlled; zero Firestore reads = free |
| Client **metadata** (email, mobile, address, payment) | **Firestore** `clients/{slug}` | Searchable, queryable, not committed to git |
| **Analytics** (views, RSVPs, city breakdown) | **Firestore** counters + subcollections | Real-time data that changes constantly |

---

## 2. The Full Flow (v3)

`
1. Client contacts on WhatsApp
        |
2. Admin opens /admin/new — fills ONLY ~10 client metadata fields:
   Template, Slug, Client Name, Mobile, Email, Auto-generated Password,
   City/Address, Amount Paid, Plan Tier
   → Creates Firebase Auth user + Firestore clients/{slug} doc
        |
3. Developer creates invitation content:
   src/data/clients/[slug]/invite.json   <- all invitation content
   public/customer-assets/[slug]/        <- photos, music, videos
        |
4. Admin activates in dashboard (draft -> active) after payment confirmed
        |
5. Invitation LIVE at /invite/[template]/[slug]
   (reads content from JSON file, checks status from Firestore)
        |
6. Guests open link -> view invitation -> submit RSVP
        |
7. Client logs in -> /dashboard -> views analytics + RSVPs
`

---

## 3. Data Architecture

### 3A. Firestore `clients/{slug}` document

`
clients/{slug}
  slug:           "ram-priya"
  template:       "wedding-royal"   <- which JSON file + template component to load
  status:         "draft"|"active"|"expired"

  -- CLIENT INFO --
  clientName:     "Ram Kumar"
  clientEmail:    "ram@gmail.com"
  clientMobile:   "+91 9876543210"
  clientCity:     "Hyderabad"
  clientAddress:  "Jubilee Hills, Hyderabad"
  clientUid:      "firebase-auth-uid"

  -- PAYMENT --
  amountPaid:     1499          <- in rupees
  planTier:       "Premium"     <- "Basic" | "Premium" | "Custom"
  paidAt:         "2026-07-15"

  -- TIMESTAMPS --
  createdAt, updatedAt, activatedAt

  -- ANALYTICS (counters only) --
  viewCount:      0
  rsvpCount:      0
  views:
    byDay:    { "20260715": 12 }
    byDevice: { "mobile": 28, "desktop": 6 }
    byCity:   { "Hyderabad": 18, "Visakhapatnam": 5 }
`

### 3B. Firestore `clients/{slug}/rsvps/{autoId}`

`
guestName, attending, guestCount, phone, customFieldValues, submittedAt
`

### 3C. Firestore `users/{uid}`

`
role: "admin"|"client", slug: "ram-priya", email
`

### 3D. `src/data/clients/[slug]/invite.json` (full format)

`json
{
  "slug": "ram-priya",
  "template": "wedding-royal",
  "lang": "te",
  "couple": {
    "groom": "Ram", "groomFull": "Ramesh Kumar",
    "groomParents": "Son of Mr. & Mrs. Ravi Kumar, Hyderabad",
    "bride": "Priya", "brideFull": "Priya Sharma",
    "brideParents": "Daughter of Mr. & Mrs. Suresh Sharma, Visakhapatnam",
    "hashtag": "#RamWedsPriya"
  },
  "ceremony": { "date": "20 August 2026", "day": "Thursday", "time": "7:00 PM", "muhurtham": "7:30 PM" },
  "venue": { "name": "Sri Kalyana Mandapam", "address": "Jubilee Hills, Hyderabad", "mapUrl": "https://..." },
  "events": [
    { "name": "Mehendi",   "date": "18 Aug", "time": "4:00 PM",  "note": "Henna & music" },
    { "name": "Haldi",     "date": "19 Aug", "time": "10:00 AM", "note": "Turmeric blessings" },
    { "name": "Sangeet",   "date": "19 Aug", "time": "7:00 PM",  "note": "Dance & songs" },
    { "name": "Wedding",   "date": "20 Aug", "time": "7:30 PM",  "note": "Sacred vows", "featured": true },
    { "name": "Reception", "date": "21 Aug", "time": "8:00 PM",  "note": "Dinner & celebration" }
  ],
  "story": [
    { "year": "2019", "title": "How We Met",     "body": "A chance meeting at a family function." },
    { "year": "2025", "title": "The Proposal",   "body": "Under a sky full of stars." },
    { "year": "2026", "title": "Forever Begins", "body": "Surrounded by loved ones." }
  ],
  "contacts": [
    { "role": "Groom's Family", "name": "Mr. Ravi Kumar",    "phone": "+91 90000 00001" },
    { "role": "Bride's Family", "name": "Mr. Suresh Sharma", "phone": "+91 90000 00002" }
  ],
  "assets": {
    "coverImage": "/customer-assets/ram-priya/cover.jpg",
    "groomPhoto": "/customer-assets/ram-priya/groom.jpg",
    "bridePhoto": "/customer-assets/ram-priya/bride.jpg",
    "music":      "/customer-assets/ram-priya/music.mp3",
    "gallery": [
      "/customer-assets/ram-priya/gallery/1.jpg",
      "/customer-assets/ram-priya/gallery/2.jpg",
      "/customer-assets/ram-priya/gallery/3.jpg"
    ]
  },
  "features": {
    "rsvp": true, "countdown": true, "scratchCard": true,
    "music": true, "gallery": true, "story": true, "bilingual": true
  },
  "meta": { "publishedAt": "2026-07-01", "expiresAt": "2026-09-20" }
}
`

---

## 4. How the Invitation Page Works (v3)

`/invite/[template]/[slug]`:
1. Import `src/data/clients/[slug]/invite.json` — all content from the JSON file.
2. Fetch Firestore `clients/{slug}` — check `status` only.
3. If status not `"active"` → `notFound()`.
4. Merge: content from JSON + status/counters from Firestore.
5. `loadTemplate(template)` → render the component.
6. Client beacon calls `/api/track` → Vercel geo headers → city counter increments.

---

## 5. Admin Dashboard — Simplified /admin/new (v3)

**Section 1: Invitation Setup**
- Template (dropdown from TEMPLATE_CATALOGUE)
- Slug / URL path (auto-preview shown)
- Language (en / te / hi)

**Section 2: Client Details**
- Client full name
- Mobile number
- Email address
- Password (auto-generated 12-char, shown once with copy button)
- City
- Full address

**Section 3: Payment**
- Amount Paid (₹)
- Plan Tier (Basic ₹699 / Premium ₹1499 / Custom ₹3499+)
- Payment Date

**On Submit:**
1. Create Firebase Auth user (email + generated password)
2. Save Firestore `clients/{slug}` with status: "draft"
3. Show success screen:
   - Invite URL to share with client
   - Login credentials (copy-to-clipboard)
   - Developer checklist: "Add src/data/clients/[slug]/invite.json + assets"

**What admin does NOT fill:**
- Couple names, ceremony details, venue, events, story, contacts
- These go directly in `invite.json` in the code by the developer

---

## 6. Client Dashboard (/dashboard) — v3

`
+-- Your Invitation -------------------------------------------+
| Status: ACTIVE     Link: [copy] [open in new tab]           |
| Template: Wedding Royal  Slug: ram-priya                     |
+--------------------------------------------------------------+

+-- Analytics -------------------------------------------------+
| Total Views: 42   Total RSVPs: 8   Mobile: 85%  Desktop: 15%|
|                                                              |
| Views by City:                                               |
| Hyderabad: 18  Visakhapatnam: 5  Chennai: 3  Mumbai: 2      |
|                                                              |
| Views Last 7 Days: [bar chart]                               |
+--------------------------------------------------------------+

+-- RSVP Responses --------------------------------------------+
| Name | Attending | Guests | Phone | Date        [Export CSV] |
+--------------------------------------------------------------+
`

---

## 7. Analytics — City Tracking (Free, No External API)

Vercel automatically injects these headers on every request:
- `x-vercel-ip-city`     — city name (e.g., "Hyderabad")
- `x-vercel-ip-country`  — country code (e.g., "IN")
- `x-vercel-ip-region`   — state/region

In `/api/track`:
`	s
const city = req.headers.get("x-vercel-ip-city") || "Unknown";
await db.doc(clients/).update({
  viewCount: FieldValue.increment(1),
  [iews.byCity.]: FieldValue.increment(1),
  [iews.byDay.]: FieldValue.increment(1),
  [iews.byDevice.]: FieldValue.increment(1),
});
`

Client dashboard shows city list with counts. India SVG map is a future enhancement.

---

## 8. Folder Structure (v3 target)

`
smartinvite-app/
├── src/
│   ├── app/
│   │   ├── invite/[template]/[slug]/page.tsx   CHANGE: reads from JSON + Firestore status
│   │   ├── admin/
│   │   │   ├── page.tsx                        CHANGE: reads from clients/{} collection
│   │   │   ├── new/page.tsx                    CHANGE: simplified to ~10 fields only
│   │   │   └── edit/[slug]/page.tsx            CHANGE: edit client metadata only
│   │   ├── dashboard/page.tsx                  CHANGE: add city list + CSV export + charts
│   │   ├── login/page.tsx                      DONE
│   │   └── api/
│   │       ├── admin/publish/route.ts          CHANGE: save to clients/{} collection
│   │       ├── admin/status/route.ts           CHANGE: update clients/{} collection name
│   │       ├── rsvp/route.ts                   CHANGE: check clients/{} not invitations/{}
│   │       ├── track/route.ts                  CHANGE: add Vercel geo city header
│   │       └── session/route.ts                DONE
│   ├── lib/
│   │   ├── types.ts                            CHANGE: add ClientRecord type
│   │   ├── getInviteData.ts                    CHANGE: read JSON + check Firestore status only
│   │   └── firebase/admin.ts, client.ts        DONE
│   └── data/
│       └── clients/                            NEW — replaces src/data/customers/
│           └── [slug]/invite.json
├── public/
│   └── customer-assets/[slug]/                 UNCHANGED — photos, music, videos per client
└── firestore.rules                             CHANGE: update to clients/{} collection
`

---

## 9. Build Order (5 Steps, ~1 day of work)

### Step 1 — Rename Firestore collection + update rules (30 min)
- Change `invitations/{slug}` → `clients/{slug}` everywhere
- Update firestore.rules
- Migrate existing ram-priya data manually in Firebase console

### Step 2 — Simplify /admin/new form (1–2 hours)
- Remove: couple, ceremony, venue, events, features, assets fields
- Keep: template, slug, lang, client name, mobile, email, auto-gen password, city, amount, tier
- Show success screen with credentials + developer checklist

### Step 3 — Update invitation data reading (1 hour)
- `getInviteData(slug)`: import JSON file + fetch Firestore status only
- Move `ram-priya.json` → `src/data/clients/ram-priya/invite.json`

### Step 4 — Add city analytics to /api/track (30 min)
- Read `x-vercel-ip-city` header
- Add to `views.byCity` Firestore counter

### Step 5 — Upgrade /dashboard (2–3 hours)
- Add city breakdown list
- Add views-by-day (last 7 days)
- Add mobile vs desktop split
- Add "Export CSV" button for RSVPs

---

## 10. Pricing Tiers (unchanged)

| Tier | Included | Price | Work |
|---|---|---|---|
| Basic | Standard template, vercel.app URL | ₹699 | 30 min |
| Premium | + branded subdomain name.smartinvites.in | ₹1499 | 45 min |
| Custom | Modified template, 1–2 changed sections | ₹3499 | 2–4 hrs dev |
| Fully Custom | New design, client's own domain | ₹8000+ | 1–2 days dev |

---

## 11. What NOT to Build

| Skip | Reason |
|---|---|
| Admin editing invitation content in UI | JSON files in code are faster and version-controlled |
| Self-serve template builder | You control quality |
| Automated payment gateway | WhatsApp + UPI at this scale |
| India SVG map in dashboard | Text city list is enough for now |
| Cloudinary | public/ folder + Vercel CDN is simpler and free at this scale |

---

## 12. Open Risks

1. **JSON file missing**: If Firestore record created but no invite.json exists yet → invite 404s.
   Admin success screen must make developer checklist obvious.
2. **Vercel geo headers**: Only work in production, not localhost. Fall back to "Unknown" in dev.
3. **Firestore rules**: Must be updated to `clients/{}` collection before going live.
