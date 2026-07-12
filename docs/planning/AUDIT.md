# Smart Invites — Verification & Audit Report

> **Purpose:** This document is the result of a full read-through of the project code and the
> original `SAAS_PLAN.md`. It lists **real bugs in the current code** and **mismatches between the
> plan and the actual codebase**. Fix the 🔴 Critical items before building anything new — the
> app's core read/write path is currently broken.
>
> **Reviewed on:** 2026-07-12
> **Scope:** `src/lib/*`, `src/app/invite/**`, `src/app/admin/**`, `src/app/login`, `src/proxy.ts`,
> `src/data/customers/*`, `package.json`, `next.config.ts`, and the original plan.

---

## How to read this

| Symbol | Meaning |
|---|---|
| 🔴 | **Critical** — app is broken right now, or the plan would produce broken code. Fix first. |
| 🟠 | **High** — will break at scale, on Vercel, or causes data loss. Fix during Firebase migration. |
| 🟡 | **Medium** — correctness / consistency / quality problem. Fix opportunistically. |
| 🔵 | **Note** — not a bug, but a decision or fact the plan got wrong or omitted. |

Each item has: **What / Where / Why it matters / Fix**.

---

## A. Bugs in the current code (independent of Firebase)

### 🔴 A1 — Invite data is read from the wrong folder; every invite 404s

- **Where:** [`src/lib/getInviteData.ts:5`](../../src/lib/getInviteData.ts#L5)
- **What:** `const DATA_DIR = path.join(process.cwd(), "data", "customers");`
  points at **`<root>/data/customers`**, but the only data file actually lives in
  **`src/data/customers/ram-priya.json`**. The root-level `data/` folder does **not exist**.
- **Why it matters:** `getInviteData()` returns `null` → `/invite/[template]/[slug]` calls
  `notFound()` → **no invitation ever renders**. `getAllInvites()` returns `[]` → the admin
  dashboard shows "No invitations yet." The whole product is non-functional today.
- **Fix (interim, before Firebase):** change to `path.join(process.cwd(), "src", "data", "customers")`.
- **Fix (final):** this whole file is replaced by Firestore reads in Phase 1 — see
  `FIREBASE_SETUP.md`. Filesystem reads do not work on Vercel anyway (see A2).

### 🔴 A2 — `writeInviteData` writes to the filesystem; this cannot work on Vercel

- **Where:** [`src/lib/getInviteData.ts:65`](../../src/lib/getInviteData.ts#L65) (`fs.writeFileSync`)
- **What:** Publishing an invitation writes a JSON file to disk.
- **Why it matters:** Vercel's serverless filesystem is **read-only and ephemeral**. Even if the
  path were correct, a write in production either throws or is silently discarded on the next
  request/deploy. This is the single biggest reason the plan's move to Firestore is correct.
- **Fix:** replace with a Firestore write (`upsertInvitation`) — see `FIREBASE_SETUP.md` Phase 2.

### 🔴 A3 — The entire `/api` surface the UI calls does not exist

- **Where:** `src/app/api/` — **the folder contains no files.**
- **What the UI already calls:**
  - `src/app/admin/login/page.tsx` → `POST /api/admin/auth`
  - `src/app/admin/new/page.tsx` → `POST /api/admin/publish`
  - `src/app/admin/page.tsx` → link to `/api/admin/logout`
- **Why it matters:** Admin **login, publish, and logout all 404**. The admin panel cannot be
  used at all. `proxy.ts` guards `/admin`, but there's no route to *set* the auth cookie it checks.
- **Fix:** create these route handlers. In the Firebase plan they become
  `api/admin/auth`, `api/admin/logout`, `api/admin/publish`, `api/admin/status`,
  `api/rsvp`, `api/track` — all specified in `FIREBASE_SETUP.md`.

### 🔴 A4 — `loadTemplate` is missing 4 of the 9 registered templates

- **Where:** [`src/lib/templates.ts:26`](../../src/lib/templates.ts#L26) vs the catalogue at
  [`src/lib/templates.ts:46`](../../src/lib/templates.ts#L46)
- **What:** `TEMPLATE_CATALOGUE` advertises 9 templates and the admin "New" form lets you pick any
  of them, but `loadTemplate()`'s `switch` only handles **5**:
  `wedding-royal`, `wedding-mangalmay`, `wedding-midnight-blush`, `birthday-twinkle`,
  `wedding-aanya-arjun`.
  **Missing loaders:** `wedding-amethyst-pearl`, `wedding-azure-gold`, `wedding-marigold-sage`,
  `engagement-classic`.
- **Why it matters:** If admin creates an invite on any of those 4 templates, `loadTemplate`
  returns `null` → `notFound()`. A paying client gets a 404.
- **Fix:** either build the 4 missing template components and add their `import` cases, **or**
  remove/mark them "coming soon" in the catalogue so they can't be selected. Do not ship a
  dropdown that can produce a dead link. Tracked in `SAAS_PLAN.md` Phase 1.

### 🟠 A5 — Two unrelated auth systems; the client `/login` is a fake

- **Where:** [`src/app/login/page.tsx:19-24`](../../src/app/login/page.tsx#L19-L24) and
  [`src/proxy.ts`](../../src/proxy.ts)
- **What:**
  - **Admin** auth = a single shared password compared to `ADMIN_SECRET`, stored in an
    `admin-auth` cookie, checked by `proxy.ts`.
  - **Client** `/login` is a **dummy** — `setTimeout` then always shows "Account not found." It
    authenticates no one.
- **Why it matters:** The plan promises a real **client portal** (`/dashboard`) behind login. There
  is no client auth at all today, and `/dashboard` does not exist.
- **Fix:** adopt Firebase Auth for both roles (admin via custom claim / allow-listed email; client
  via email+password created at publish time). Specified in `FIREBASE_SETUP.md` Phase 4.

### 🟡 A6 — `/admin/edit/[slug]` is referenced but not built

- **Where:** Plan §"Admin Dashboard" lists `/admin/edit/[slug]`; the dashboard has only Preview /
  Copy-link buttons. The route does not exist.
- **Fix:** build it in Phase 2 (reuse the `/admin/new` form, prefilled). Listed in `SAAS_PLAN.md`.

### 🟡 A7 — Admin dashboard "Copy link" button in a Server Component

- **Where:** [`src/app/admin/page.tsx:88`](../../src/app/admin/page.tsx#L88) — `onClick={() => navigator.clipboard...}`
- **What:** `admin/page.tsx` is a Server Component (`force-dynamic`, `async`, no `"use client"`), but
  it attaches an `onClick` handler. In the App Router an event handler in a Server Component is a
  build/runtime error ("Event handlers cannot be passed to Client Component props").
- **Fix:** extract the row (or just the copy button) into a small `"use client"` component.

### 🟡 A8 — "Active/Expired" status is inferred from a date, not stored

- **Where:** [`src/app/admin/page.tsx:63`](../../src/app/admin/page.tsx#L63)
- **What:** Status is computed as `expiresAt < now ? Expired : Active`. There is no concept of
  `draft` (unpaid) — every invite is shown "Active" until it expires.
- **Why it matters:** The plan's core flow is *draft → client pays → activate*. That state does not
  exist in the data model. A non-paying client's invite is already live.
- **Fix:** add an explicit `status: "draft" | "active" | "expired"` field (Firestore) and gate the
  public invite page on `status === "active"`. In `SAAS_PLAN.md` schema.

---

## B. Plan-vs-code mismatches (the plan describes a different app than the one that exists)

### 🔴 B1 — The plan's Firestore schema does not match the real data contract

- **Where:** Original `SAAS_PLAN.md` §"Database Structure" vs [`src/lib/types.ts`](../../src/lib/types.ts)
- **What the plan invented that does NOT exist in code:**
  - `person1Name`, `person2Name` → code uses `couple.groom`, `couple.bride` (+ `groomParents`,
    `brideParents`, `hashtag`).
  - `sections.showHero / showCountdown / showLoveStory / showGallery / showFamilySection /
    showVenueMap / showRSVP` → **no such object exists.** The real toggles live in
    `features: { rsvp, countdown, scratchCard, music, gallery, story, bilingual }`.
  - `rsvpFields`, `customFields`, `rsvpDeadline` → not in the type; templates don't read them.
- **Why it matters:** If a weaker model implements the plan literally, it will build Firestore docs
  and admin forms around fields the templates **never read**, and drop the fields they **do** read.
  Nothing will render. **This is the most important correction in the rewrite.**
- **Fix:** the rewritten `SAAS_PLAN.md` uses the real `InviteData` shape verbatim and adds only the
  SaaS metadata (`status`, `clientUid`, timestamps, counters). See `SAAS_PLAN.md` §"Data Model".

### 🟠 B2 — `templateFolder` vs template **slug** confusion

- **Where:** Plan uses `templateFolder: "Amethyst-Pearl"` and URLs like
  `/invite/Amethyst-Pearl/...`. The app routes on the **template slug**
  (`wedding-amethyst-pearl`) via `loadTemplate`, and `TEMPLATE_SLUGS` is the source of truth.
- **Why it matters:** `public/templates/Amethyst-Pearl/` (a folder of standalone HTML previews) is a
  **different thing** from the React component slug `wedding-amethyst-pearl`. Mixing them produces
  broken links.
- **Fix:** the plan should consistently use the **slug** from `TEMPLATE_SLUGS`. The
  `public/templates/*` HTML folders are design sources / previews, not runtime routes.

### 🟠 B3 — Analytics as an unbounded array will hit Firestore's 1 MB document limit

- **Where:** Plan §"analytics collection": `views: [{ timestamp, city, country, device }]`.
- **Why it matters:** A single Firestore document is capped at **1 MB**. Appending one array entry
  per page view means (a) every write re-sends the whole array (read + write amplification, burning
  the 20K-writes/day free quota fast) and (b) a popular invite eventually exceeds 1 MB and
  **writes start failing**.
- **Fix:** store **aggregate counters** with `FieldValue.increment()` (total views, and maps like
  `byCity`, `byDevice`, `byDay`) instead of an array. If you ever need per-view rows, use a
  **subcollection** `invitations/{slug}/views/{id}`. Specified in `FIREBASE_SETUP.md` Phase 5.

### 🟠 B4 — Firestore free-tier read budget is not addressed

- **Where:** Plan claims "50K reads/day … more than enough."
- **Why it matters:** True for *admin* traffic, but the **public invite page** reads Firestore on
  every guest visit. One viral invite (a wedding link shared to a 300-person family WhatsApp group,
  opened repeatedly) can burn thousands of reads/day. Without caching you risk hitting the cap and
  the site 500s.
- **Fix:** cache invite documents with Next.js `revalidateTag` / ISR so guest views are served from
  cache, and only re-read Firestore when the admin edits. Concrete pattern in `FIREBASE_SETUP.md`
  Phase 1 ("Caching & read budget").

### 🟡 B5 — Media storage: plan says Firebase Storage, but Cloudinary is already wired up

- **Where:** [`next.config.ts`](../../next.config.ts) already allows `res.cloudinary.com` in
  `images.remotePatterns`. The plan proposes Firebase Storage (1 GB free).
- **Why it matters:** Photos/videos are the heaviest asset. Cloudinary's free tier (~25 GB storage +
  transformations + CDN) is far more generous than Firebase Storage's 1 GB, and the codebase is
  *already* configured for it. Committing client images into `public/customer-assets/` (current
  approach) also bloats the git repo and every Vercel deploy.
- **Fix:** use **Cloudinary** (unsigned upload preset) for client media; reserve Firebase Storage
  for nothing, or use it only if you prefer one vendor. Documented as the recommended path in
  `SAAS_PLAN.md` §"Media".

### 🟡 B6 — Plan says "Next.js middleware"; in Next 16 it is `proxy`

- **Where:** Plan §"Subdomain Strategy": "Next.js middleware reads subdomain…". The repo correctly
  already uses [`src/proxy.ts`](../../src/proxy.ts).
- **Why it matters:** Per the bundled docs, **"Starting with Next.js 16, Middleware is now called
  Proxy"** (`node_modules/next/dist/docs/01-app/01-getting-started/16-proxy.md`). A weaker model
  told to "add middleware.ts" will create a second, ignored file.
- **Fix:** the rewrite uses `proxy.ts` everywhere and adds subdomain routing inside the existing
  `proxy` function.

### 🟡 B7 — Passwords shown in the WhatsApp template are plaintext & weak

- **Where:** Plan §"Step 4": `Password: SI@2026Ananya` (name-derived, plaintext, over WhatsApp).
- **Why it matters:** Predictable per-client passwords + plaintext delivery is poor practice even at
  small scale. Firebase Auth stores a hash, but a guessable password (`SI@2026<Name>`) undermines it.
- **Fix:** generate a **random** initial password, send it once, and prefer a Firebase
  "email link / password reset" first-login flow. Noted in `FIREBASE_SETUP.md` Phase 4.

---

## C. Things the plan got right (keep these)

- 🔵 One dynamic route (`/invite/[template]/[slug]`) for all clients — correct and already built.
- 🔵 Manual (admin-built) invitations + WhatsApp/UPI payment — appropriate at 10–50/month.
- 🔵 "What NOT to build" list (no self-serve builder, no payment gateway) — good scope discipline.
- 🔵 Feature-flag driven sections — the *idea* is right; it just already lives in `features`, not a
  new `sections` object.
- 🔵 The 6-phase build order is a sound sequence; the rewrite keeps it but makes each phase
  executable with exact files and acceptance criteria.

---

## D. Fix priority (do in this order)

1. 🔴 A1 (data path) — one-line fix so the app renders **today** while Firebase is built.
2. 🔴 A4 (missing template loaders) — build or hide the 4 dead templates.
3. 🔴 B1 (schema) — lock the corrected data model **before** writing any Firestore code.
4. 🔴 A3 (missing API routes) — build them as Firestore-backed handlers (Phase 2).
5. 🟠 A2 (fs writes → Firestore), A5 (real auth), B3/B4 (analytics + caching), B5 (Cloudinary).
6. 🟡 A6, A7, A8, B2, B6, B7 — during their respective phases.

> Full step-by-step for #3–#5 lives in [`FIREBASE_SETUP.md`](./FIREBASE_SETUP.md).
> The corrected architecture and phase plan live in [`SAAS_PLAN.md`](./SAAS_PLAN.md).
</content>
</invoke>
