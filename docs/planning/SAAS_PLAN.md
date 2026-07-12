# Smart Invites — Full SaaS Product Plan (v2, code-accurate)

> **Constraint:** ~₹0 cost, startup scale (10–50 invitations/month).
> **Model:** Team manually builds invitations. Clients pay via WhatsApp + UPI. Clients view only.
> **Stack (verified against the repo):** Next.js **16.2.9** (App Router, Turbopack), React 19.2,
> TypeScript, Framer Motion, GSAP, Lenis, Vercel Analytics + GA4. Firebase (Auth + Firestore) is
> being added now. Media via **Cloudinary** (already configured in `next.config.ts`).
>
> **Companion docs (read in this order):**
> 1. [`AUDIT.md`](./AUDIT.md) — bugs & plan-vs-code mismatches found during review. **Read first.**
> 2. **`SAAS_PLAN.md`** (this file) — architecture, data model, folder structure, phase plan.
> 3. [`FIREBASE_SETUP.md`](./FIREBASE_SETUP.md) — the step-by-step build runbook.
>
> **⚠️ v2 note:** v1 of this plan invented a schema (`person1Name`, `sections.showLoveStory`, …)
> that does **not** exist in the code. This version uses the **real** `InviteData` contract from
> `src/lib/types.ts`. If v1 and v2 disagree, v2 (and the code) win. See AUDIT §B1.

---

## 1. The Big Picture — Full Flow

```
Client contacts on WhatsApp
        ↓
Admin creates invitation in Admin Dashboard  (status = "draft")
        ↓
System generates: invite slug + URL + client login (Firebase Auth user)
        ↓
Admin sends invite link + dashboard credentials on WhatsApp
        ↓
Client pays via UPI → sends screenshot → Admin flips status "draft" → "active"
        ↓
Invitation LIVE at /invite/[templateSlug]/[slug]   (only "active" renders)
        ↓
Guests open link → view invitation → submit RSVP
        ↓
Client logs into /dashboard → sees RSVPs + analytics (view-only)
        ↓
Admin sees & edits everything from /admin
```

---

## 2. Free Tech Stack

| What | Tool | Free tier | Notes |
|------|------|-----------|-------|
| Database | **Firebase Firestore** | 50K reads / 20K writes / day | Public views are **cached** so they don't burn reads (AUDIT B4). |
| Auth | **Firebase Auth** (Email/Password) | Free | Admin + client login. Replaces the fake `/login` (AUDIT A5). |
| Hosting | **Vercel** | Free | Serverless FS is read-only → all writes via Admin SDK (AUDIT A2). |
| Media | **Cloudinary** | ~25 GB + CDN | Already in `next.config.ts`. Preferred over FB Storage (AUDIT B5). |
| Analytics (site) | GA4 | Free | Already installed (`G-YYG55P6XXE`). |
| Analytics (per-invite) | Firestore counters | — | `FieldValue.increment`, not arrays (AUDIT B3). |
| RSVP email alerts | EmailJS | 200 / month | Notify admin + client. |
| Payments | WhatsApp + UPI | Free | Manual activation. |

**Total: ₹0/month** (+ optional ₹800/yr for `smartinvites.in`).

---

## 3. The 3 Client Types (unchanged — still correct)

- **Type A — Standard (~80%)**: fit a template, fill data, toggle `features` on/off. 100% admin dashboard.
- **Type B — Semi-Custom (~15%)**: need a section added/rearranged → developer edits the template
  component on a `clients/<name>` branch, separate Vercel deploy.
- **Type C — Fully Custom (~5%)**: brand-new design, own domain, premium price.

---

## 4. Data Model (Firestore) — **matches `src/lib/types.ts` exactly**

The public invite page passes a stored document to templates as `{ data }: { data: InviteData }`.
**Do not rename these fields** — every template component reads them.

### `invitations/{slug}` — the core document

```ts
// = the existing InviteData interface (src/lib/types.ts) + SaaS metadata.
{
  // ── identity / routing ──
  slug: "ram-priya",                 // doc id; used in the URL
  template: "wedding-royal",         // MUST be a value in TEMPLATE_SLUGS (not a folder name — AUDIT B2)
  lang: "te",                        // "en" | "te" | "hi"

  // ── content (rendered by templates) ──
  couple:   { groom, groomFull?, groomParents?, bride, brideFull?, brideParents?, hashtag? },
  ceremony: { date, day?, time?, muhurtham? },
  venue:    { name, address, mapUrl? },
  events?:  [{ name, date, time, note?, featured? }],
  story?:   [{ year, title, body }],
  contacts?:[{ role, name, phone? }],
  assets?:  { coverImage?, groomPhoto?, bridePhoto?, music?, gallery?: string[] },  // Cloudinary URLs

  // ── section toggles (THIS is the "show/hide" system — it already exists) ──
  features?: { rsvp?, countdown?, scratchCard?, music?, gallery?, story?, bilingual? },

  // ── SaaS metadata (NEW — added by the Firebase migration) ──
  status:    "draft" | "active" | "expired",   // gates public rendering (AUDIT A8)
  clientUid: "firebase-auth-uid",               // owner of /dashboard
  createdAt, updatedAt, paidAt,                 // ISO strings / Firestore timestamps
  viewCount: 0,
  rsvpCount: 0,
  views?: { byDay: {...}, byDevice: {...}, byCity: {...} },  // counter maps (AUDIT B3)
  meta?: { publishedAt?, expiresAt? }
}
```

> **The section show/hide feature = the `features` object.** Admin toggles these booleans; templates
> already do `{data.features?.gallery && <Gallery/>}`. There is **no** separate `sections` object
> (that was a v1 mistake). To add a new toggle, add a field to `InviteFeatures` in `types.ts`.

### `invitations/{slug}/rsvps/{autoId}` — subcollection (AUDIT B3)

```ts
{ guestName, attending: boolean, guestCount, phone?, customFieldValues?: {...}, submittedAt }
```

### `users/{uid}` — role lookup

```ts
{ role: "admin" | "client", slug?: string, email }   // slug set for clients only
```

> **Why counters, not a `views: []` array, and why a `rsvps` subcollection:** a Firestore document
> is capped at **1 MB** and every write rewrites the whole doc. Arrays that grow per-view/per-RSVP
> eventually fail and waste the write quota. See AUDIT B3.

---

## 5. Target Folder & File Structure

Structure the new code so a smaller model can drop files into obvious places. **New** files are
marked ➕; existing files touched are marked ✎.

```
smartinvite-app/
├─ proxy.ts                          ✎  (currently src/proxy.ts — Next 16 renamed middleware→proxy)
├─ src/
│  ├─ proxy.ts                       ✎  keep here; add /dashboard + /api/admin matchers
│  ├─ app/
│  │  ├─ invite/[template]/[slug]/page.tsx   ✎ reads Firestore (via getInviteData), unchanged props
│  │  ├─ admin/
│  │  │  ├─ page.tsx                 ✎ list from Firestore; extract copy-button to client cmpt (AUDIT A7)
│  │  │  ├─ new/page.tsx             ✎ posts to /api/admin/publish (already does)
│  │  │  ├─ edit/[slug]/page.tsx     ➕ prefilled form (AUDIT A6)
│  │  │  └─ login/page.tsx           ✎ unchanged (password → /api/admin/auth)
│  │  ├─ login/page.tsx              ✎ real Firebase Auth (replaces the fake — AUDIT A5)
│  │  ├─ dashboard/                  ➕ client portal (view-only)
│  │  │  ├─ page.tsx                 ➕ status + link + RSVP table + analytics
│  │  │  └─ RsvpTable.tsx            ➕ "use client" — table + CSV export
│  │  └─ api/                        ➕ ALL of these are missing today (AUDIT A3)
│  │     ├─ admin/auth/route.ts      ➕ POST — set admin cookie
│  │     ├─ admin/logout/route.ts    ➕ GET  — clear cookie
│  │     ├─ admin/publish/route.ts   ➕ POST — write invite (draft) + create client user
│  │     ├─ admin/status/route.ts    ➕ POST — draft→active (the "activate" action)
│  │     ├─ rsvp/route.ts            ➕ POST — public, rate-limited, writes RSVP subcollection
│  │     ├─ track/route.ts           ➕ POST — increment view counters
│  │     └─ session/route.ts         ➕ POST — exchange Firebase idToken → session cookie
│  ├─ lib/
│  │  ├─ types.ts                    ✎ extend InviteData wrapper with status/clientUid/counters
│  │  ├─ templates.ts                ✎ add loaders for the 4 missing templates OR trim catalogue (AUDIT A4)
│  │  ├─ getInviteData.ts            ✎ Firestore + unstable_cache; delete writeInviteData (AUDIT A1/A2)
│  │  ├─ adminGuard.ts               ➕ cookie check helper for /api/admin/*
│  │  ├─ session.ts                  ➕ verify Firebase session cookie (server)
│  │  └─ firebase/
│  │     ├─ admin.ts                 ➕ Admin SDK singleton (server-only)
│  │     ├─ client.ts                ➕ Web SDK (browser, Auth only)
│  │     └─ invitations.ts           ➕ typed helpers: getInvite, listInvites, upsertInvite, setStatus
│  ├─ components/templates/…         ✎ (only if building the 4 missing templates)
│  └─ data/customers/ram-priya.json  ✎ becomes a seed/reference only; runtime source is Firestore
├─ firestore.rules                   ➕ security rules (Phase 6)
└─ .env.local                        ✎ add Firebase + Cloudinary keys (see FIREBASE_SETUP §0)
```

**Conventions for the implementer:**
- Server routes use the **Admin SDK** (`src/lib/firebase/admin.ts`); the browser only ever uses the
  **Web SDK** for Auth. Firestore is never written from the browser.
- All data access goes through `src/lib/firebase/invitations.ts` — no route calls Firestore directly.
- Every write that affects a public page ends with `revalidateTag(\`invite:${slug}\`)`.

---

## 6. Client Onboarding — Step by Step

1. **WhatsApp:** discuss template, details, price; client confirms.
2. **Admin creates invite (`/admin/new`):** pick template (from `TEMPLATE_SLUGS`), enter couple /
   ceremony / venue / events, toggle `features`, set custom slug. Saves as **`draft`**.
3. **System auto-generates:** slug + URL, a Firebase Auth user for the client, the Firestore doc.
4. **Admin sends on WhatsApp:**
   ```
   Hi Ananya! 🎉 Your invitation is ready.
   📎 Guests: https://smartinvite-app.vercel.app/invite/wedding-amethyst-pearl/ananya-rahul
   🔐 Your dashboard: https://smartinvite-app.vercel.app/login
   Email: ananya@gmail.com   Password: <random one-time password>   (AUDIT B7)
   ```
5. **Client pays UPI → Admin activates:** POST `/api/admin/status` `draft → active`. Live instantly.

---

## 7. How the Invitation Page Works

`/invite/[template]/[slug]`:
1. Read `template` + `slug` from the URL.
2. `getInviteData(slug)` → cached Firestore read; returns `null` unless `status === "active"`.
3. `loadTemplate(template)` → dynamic-imports the matching component.
4. Render `<TemplateComponent data={data} />` (unchanged prop contract).
5. A tiny client beacon calls `/api/track` once per load → increments view counters.
6. If data or component is missing → `notFound()`.

> One dynamic route serves all clients. Guest visits hit the cache, not Firestore (AUDIT B4).

---

## 8. RSVP — How It Works

Guest submits form → `POST /api/rsvp` (validates, checks invite is `active`, rate-limits) → writes
`invitations/{slug}/rsvps/{id}` + increments `rsvpCount` → EmailJS notifies admin + client →
guest sees a thank-you screen.

**Base fields (always):** Name · Attending (Yes/No) · Guest count · Phone.
**Optional (per client):** meal preference, transport, song request — stored in `customFieldValues`.

---

## 9. Client Portal (`/dashboard`) — view-only

After Firebase login, the client sees **only their** invite:
- **Status:** live link (copy), Active/Draft/Expired, days-until-event.
- **RSVPs:** confirmed/declined counts, table (Guest · Attending · Count · Phone · Date), CSV export.
- **Analytics:** total views, top cities, mobile vs desktop, views-over-time (from counter maps).

Clients **cannot edit**. They WhatsApp the admin; admin edits in `/admin`; the tag-based cache
revalidates the live link.

---

## 10. Admin Dashboard (`/admin`) — single admin

- All-invitations table (couple, template, date, **status**, RSVP count, views).
- Create (`/admin/new`), Edit (`/admin/edit/[slug]`), Activate (draft→active), copy link.
- Client credential management (resend/reset password via Firebase Auth).

---

## 11. Subdomain Strategy (uses `proxy.ts`, not middleware — AUDIT B6)

| Level | URL | For | Cost |
|---|---|---|---|
| Standard | `smartinvite-app.vercel.app/invite/[template]/[slug]` | All standard | Free |
| Branded | `rahul-ananya.smartinvites.in` | Premium | ₹800/yr domain |
| Custom | `ananyarahul.com` | Fully custom | Client pays |

For branded subdomains: buy `smartinvites.in`, set wildcard DNS `*.smartinvites.in → Vercel`, and in
**`src/proxy.ts`** read the subdomain from the `host` header and rewrite to the right slug. (Next 16:
this is a `proxy.ts` change, **not** a new `middleware.ts` file.)

---

## 12. Semi-Custom & Custom Workflow (Type B/C)

```
git checkout -b clients/ananya-rahul-wedding
# edit the template component — add/rearrange sections
git push origin clients/ananya-rahul-wedding
# Vercel: new project from this branch → ananya-rahul.vercel.app, or attach custom domain
```
Branch naming: `clients/[client-name]-[event-type]`.

---

## 13. Pricing Tiers (unchanged)

| Tier | Type | Included | Price | Your work |
|---|---|---|---|---|
| Basic | A | Standard template, `vercel.app` URL, feature toggles | ₹699 | 10 min |
| Premium | A | + branded subdomain `name.smartinvites.in` | ₹1499 | 15 min |
| Custom | B | Modified template, 1–2 changed sections | ₹3499 | 2–4 hrs dev |
| Fully Custom | C | New design, client's own domain | ₹8000+ | 1–2 days dev |

---

## 14. Build Order (executable — details in `FIREBASE_SETUP.md`)

Each phase has a **Definition of Done** = the "Verify" line in the runbook.

### Phase 0 — Stabilize (½ day) — do before anything else
- Fix data path so the app renders today (AUDIT A1), or jump straight to Phase 1.
- Build or hide the 4 templates with no loader (AUDIT A4).
- Extract the admin copy-link button into a client component (AUDIT A7).

### Phase 1 — Firestore reads (Week 1)
- Add Firebase SDKs + `admin.ts`/`client.ts`. Rewrite `getInviteData` to read Firestore + cache.
- Seed `ram-priya`. Gate public render on `status === "active"`.
- **DoD:** `/invite/wedding-royal/ram-priya` renders; draft 404s.

### Phase 2 — Admin API + write path (Week 2)
- Build `/api/admin/{auth,logout,publish,status}`; publish writes `draft` docs; add slug-collision guard.
- **DoD:** login → create draft → activate → renders. No `fs` writes anywhere (AUDIT A2/A3).

### Phase 3 — RSVP (Week 3)
- `/api/rsvp` → subcollection + `rsvpCount` + EmailJS; rate-limit + honeypot.
- **DoD:** RSVP appears in Firestore, counter increments, email arrives.

### Phase 4 — Auth + client portal (Week 4)
- Create client Auth users at publish; real `/login`; session cookie; `/dashboard` (view-only).
- **DoD:** client logs in, sees only their invite; logged-out `/dashboard` → `/login`.

### Phase 5 — Analytics (Week 5)
- `/api/track` counters; dashboard charts; CSV export.
- **DoD:** views counted once per load; charts render.

### Phase 6 — Harden & polish (Week 6)
- `firestore.rules` (deny all client writes); proxy matchers; subdomain routing; mobile pass; Vercel env vars.
- **DoD:** direct client-SDK write denied; build passes; deployed.

---

## 15. What NOT to Build (keep scope tight)

| Skip | Reason |
|---|---|
| Self-serve template builder | You control quality/output. |
| Automated payment gateway | WhatsApp + UPI is fine at this scale. |
| SMS notifications | WhatsApp is free and immediate. |
| Multiple admin accounts | Single admin suffices. |
| Complex RBAC | `admin`/`client` roles are enough. |
| Per-view analytics rows | Counter maps are cheaper and quota-safe (AUDIT B3). |

---

## 16. Cost Breakdown

| Service | Monthly |
|---|---|
| Firebase Spark | ₹0 |
| Vercel | ₹0 |
| Cloudinary (free tier) | ₹0 |
| EmailJS | ₹0 |
| GA4 | ₹0 |
| `smartinvites.in` (optional) | ~₹67 (₹800/yr) |
| **Total** | **₹0 – ₹67** |

Upgrade to Firebase Blaze only past ~200 clients/month (~₹300–500/mo estimated).

---

## 17. Open Risks / Watch-list

1. **Read quota under a viral invite** — caching mitigates; monitor Firebase usage weekly (AUDIT B4).
2. **Public write endpoints** (`/api/rsvp`, `/api/track`) are bot targets — keep rate-limits + honeypot.
3. **Cloudinary unsigned uploads** — restrict the preset to an allowed folder/size; rotate if abused.
4. **Admin auth is a shared password** — fine for one admin; migrate to Firebase Auth + custom claim
   if you ever add a second admin.
5. **Template/loader drift** — every entry in `TEMPLATE_CATALOGUE` must have a `loadTemplate` case
   (AUDIT A4). Add a test/lint check so this never regresses.
```
