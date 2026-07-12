# Smart Invites — Full SaaS Product Plan

> **Constraint:** 100% free, startup scale (10–50 invitations/month).  
> **Model:** Team manually builds invitations. Clients pay via WhatsApp + UPI.

---

## The Big Picture — Full Flow

```
Client contacts on WhatsApp
        ↓
Admin creates invitation in Admin Dashboard
        ↓
System generates: Invite Link + Client Login credentials
        ↓
Admin sends both to client on WhatsApp
        ↓
Client pays via UPI → sends screenshot → Admin activates
        ↓
Invitation goes LIVE at smartinvite-app.vercel.app/invite/[template]/[slug]
        ↓
Guests open link → view invitation → submit RSVP form
        ↓
Client logs into portal → sees RSVP responses + view analytics
        ↓
Admin sees everything from admin dashboard
```

---

## Free Tech Stack — Zero Cost

| What | Tool | Free Tier | Why |
|------|------|-----------|-----|
| **Database** | Firebase Firestore | 50K reads/day, 20K writes/day | More than enough for 50 clients |
| **Authentication** | Firebase Auth | Free forever | Client + admin login |
| **Hosting** | Vercel | Free tier | Already in use |
| **Analytics** | Google Analytics GA4 | Free | Already set up |
| **RSVP Email Alerts** | EmailJS | 200 emails/month free | Notify on new RSVP |
| **Payments** | WhatsApp + UPI | Free | Manual confirmation |
| **Storage** | Firebase Storage | 1 GB free | Client photos/videos |

> **Total monthly cost: ₹0**  
> Upgrade to Firebase Blaze (pay-as-you-go) only when you cross 200+ clients/month — estimated cost then: ~₹300-500/month.

---

## The 3 Types of Clients (Critical for Planning)

```
Type A — Standard (80% of clients)
  → Fit your template structure perfectly
  → Need data filled: names, date, venue, photos
  → May want to HIDE 1-2 sections (love story, gallery they don't have)
  → Admin dashboard handles this completely

Type B — Semi-Custom (15% of clients)
  → Like your template but need 1 extra section
  → OR sections rearranged
  → Admin dashboard CANNOT handle this
  → Developer manually edits template code
  → Deploy to separate Vercel branch

Type C — Fully Custom (5% of clients)
  → Completely different design
  → New template built from scratch
  → Separate project, premium pricing
```

---

## Database Structure (Firestore)

### `clients` collection
```
clients/{clientId}:
  name: "Ananya Sharma"
  email: "ananya@gmail.com"
  phone: "+91 9876543210"
  status: "active" | "pending" | "expired"
  createdAt, paidAt
  templateFolder: "Amethyst-Pearl"
  slug: "ananya-rahul-dec2026"
```

### `invitations` collection
```
invitations/{slug}:
  clientId, templateFolder
  status: "draft" | "active" | "expired"
  
  person1Name, person2Name
  eventDate, eventTime
  venue, venueMapLink
  
  // Section show/hide flags (KEY FEATURE)
  sections:
    showHero: true
    showCountdown: true
    showLoveStory: false      ← client has no love story
    showGallery: false        ← client has no photos yet
    showFamilySection: true
    showVenueMap: true
    showRSVP: true
  
  // RSVP config
  rsvpEnabled: true
  rsvpDeadline: "10 December 2026"
  rsvpFields: ["name", "attending", "guestCount", "phone"]
  customFields: ["meal preference"]
  
  createdAt, activatedAt
```

### `rsvps` collection
```
rsvps/{rsvpId}:
  slug, guestName, attending
  guestCount, phone
  customFieldValues: { "meal preference": "Veg" }
  submittedAt, city, device
```

### `analytics` collection
```
analytics/{slug}:
  totalViews: 243
  views: [{ timestamp, city, country, device }]
```

### `users` collection
```
users/{uid}:
  role: "admin" | "client"
  clientId   ← only for clients
  email
```

---

## Client Onboarding — Step by Step

**Step 1 — WhatsApp**
Client messages on WhatsApp. You discuss template, details, price. Client confirms.

**Step 2 — Admin creates invitation (`/admin/new`)**
Fill in:
- Client name, email, phone
- Select template from dropdown
- Enter names, date, venue, map link
- Toggle which sections to show/hide
- Add any custom RSVP fields
- Click "Create Invitation"

**Step 3 — System auto-generates**
- Unique slug → invitation URL
- Firebase Auth account for client
- All Firestore documents

**Step 4 — Admin sends to client on WhatsApp**
```
Hi Ananya! 🎉 Your invitation is ready!

📎 Share this with guests:
https://smartinvite-app.vercel.app/invite/Amethyst-Pearl/ananya-rahul-dec2026

🔐 Your dashboard (see RSVPs + analytics):
https://smartinvite-app.vercel.app/login
Email: ananya@gmail.com
Password: SI@2026Ananya
```

**Step 5 — Client pays UPI → you activate**
Change `status: "draft"` → `"active"` in admin dashboard. Invitation goes live.

---

## How the Invitation Page Works

**URL:** `/invite/[templateFolder]/[slug]`

On load:
1. Next.js reads `slug` from URL
2. Fetches data from Firestore `invitations/{slug}`
3. Loads correct template component
4. Injects client data (names, date, venue) as props
5. Reads `sections` config → shows/hides sections accordingly
6. Records view in `analytics/{slug}` (city, device, timestamp)

> One dynamic page handles ALL clients. No separate HTML file per client.

---

## RSVP Form — How It Works

Guest fills form → submits → data saves to Firestore → EmailJS sends notification to admin + client → guest sees thank-you screen.

**Base RSVP fields (always):**
- Name
- Attending (Yes/No)
- Number of guests
- Phone number

**Optional fields (admin configures per client):**
- Meal preference
- Transport needed
- Song request
- Any custom text field

---

## Section Show/Hide System (Most Important Feature to Build First)

Every template needs to support conditional sections. Example in template code:

```tsx
// Template component reads sections config from Firestore
{invitation.sections.showLoveStory && (
  <LoveStorySection data={invitation.loveStory} />
)}

{invitation.sections.showGallery && (
  <GallerySection photos={invitation.photos} />
)}
```

Admin dashboard shows checkboxes per section. This solves 80% of client customization needs without any manual code editing.

---

## Client Portal (`/dashboard`)

After login, client sees:

**A. Invitation Status**
- Live invite link (one-click copy)
- Status: Active / Draft / Expired
- Days until event

**B. RSVP Responses**
- Total confirmed / declined count
- Table: Guest | Attending | Count | Phone | Date
- Download CSV button

**C. Analytics**
- Total views
- Top cities
- Mobile vs Desktop
- Views over time (chart)

> Clients CANNOT edit invitation themselves. They WhatsApp you for changes. You update in admin. Reflects instantly on live link.

---

## Admin Dashboard (`/admin`)

Single admin only (your login).

**Sections:**
- All clients table (name, template, event date, status, RSVPs, views)
- Create new invitation (`/admin/new`)
- Edit any invitation (`/admin/edit/[slug]`)
- View any client's full data
- Client credential management

---

## Subdomain Strategy

| Level | URL Format | For | Cost |
|---|---|---|---|
| Standard | `smartinvite-app.vercel.app/invite/[template]/[slug]` | All standard clients | Free |
| Branded | `rahul-ananya.smartinvites.in` | Premium clients | ₹800/yr for domain |
| Custom | `ananyarahul.com` | Fully custom clients | Client pays ~₹800-2000/yr |

**For branded subdomains:**
1. Buy `smartinvites.in` (~₹800/yr)
2. Set wildcard DNS: `*.smartinvites.in → Vercel`
3. Next.js middleware reads subdomain → routes to correct invitation automatically

---

## Semi-Custom & Custom Client Workflow

For Type B (semi-custom) clients who need a modified template:

```
git checkout -b clients/ananya-rahul-custom
# Edit the template — add new section, rearrange, etc.
git push origin clients/ananya-rahul-custom
# In Vercel: Add new project → connect to this branch
# Vercel deploys it at: ananya-rahul-custom.vercel.app
# OR attach client's custom domain
```

**Naming convention for branches:**
```
clients/[client-name]-[event-type]
Example: clients/ananya-rahul-wedding
         clients/pooja-birthday-2026
```

---

## Pricing Tiers

| Tier | Type | What's Included | Price | Your Work |
|---|---|---|---|---|
| **Basic** | A | Standard template, `vercel.app` URL, section show/hide | ₹699 | 10 min in admin |
| **Premium** | A | Standard + branded subdomain `name.smartinvites.in` | ₹1499 | 15 min in admin |
| **Custom** | B | Modified template, 1-2 extra/changed sections | ₹3499 | 2-4 hrs dev |
| **Fully Custom** | C | New template design, client's own domain | ₹8000+ | 1-2 days dev |

---

## Build Order (Recommended Sequence)

### Phase 1 — Foundation (Week 1-2)
- Set up Firebase project (free Spark plan)
- Connect Firebase to Next.js
- Make invitation page dynamic (`/invite/[template]/[slug]` reads from Firestore)
- Section show/hide system in templates

### Phase 2 — Admin Panel (Week 3-4)
- `/admin/new` — create invitation form with section toggles
- `/admin` — list all clients
- `/admin/edit/[slug]` — edit any invitation

### Phase 3 — RSVP (Week 4-5)
- RSVP form submits to Firestore
- EmailJS notifications on submission

### Phase 4 — Client Portal (Week 5-6)
- `/dashboard` after login
- RSVPs table
- Basic analytics display

### Phase 5 — Analytics (Week 6-7)
- View tracking (city, device, timestamp per view)
- Charts in client dashboard
- CSV download

### Phase 6 — Polish
- Mobile optimization
- Subdomain routing middleware
- Client credential management in admin

---

## What NOT to Build (Keep Simple)

| Skip | Reason |
|---|---|
| Self-serve template builder | Keeps quality high, you control output |
| Automated payment gateway | WhatsApp + UPI works at this scale |
| SMS notifications | WhatsApp is free and they're already there |
| Multiple admin accounts | Single admin is enough for now |
| Complex role permissions | Overkill at startup stage |

---

## Total Cost Breakdown

| Service | Monthly Cost |
|---|---|
| Firebase (Spark plan) | ₹0 |
| Vercel | ₹0 |
| EmailJS | ₹0 |
| Google Analytics | ₹0 |
| `smartinvites.in` domain (optional) | ₹67/month (₹800/yr) |
| **Total** | **₹0 — ₹67/month** |
