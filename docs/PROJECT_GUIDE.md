# Smart Invites — Project Guide & New-Invitation Playbook

> Written 2026-11-14 from a read-through of the code at commit `b7390c4`.
> Where this disagrees with `docs/planning/*.md`, **this file reflects the actual code**.

---

## 1. What the product is

A Next.js 16 site (live at `smartinvite.photomitra.com` on Vercel (DNS in Cloudflare); the address is `SITE_URL` in `next.config.ts`, and `smartinvite-app.vercel.app` forwards to it; `smartinvite.in` is a different website) that sells hand-built animated
digital invitations (weddings, birthdays). Model: client pays over WhatsApp/UPI → admin
onboards them → developer builds the invite → guests open a link, RSVP and leave wishes →
the client logs in to a dashboard to see views, RSVPs and wishes.

**Stack:** Next.js 16.2.9 (App Router; `middleware.ts` is called `src/proxy.ts`), React 19.2,
TypeScript, GSAP, Framer Motion, Lenis, Firebase (Auth + Firestore via Admin SDK),
Vercel Analytics, EmailJS (optional RSVP emails).

---

**The gallery.** `src/data/templates.ts` is the one list behind the home page row, the public `/templates` page and the
sitemap pictures. A new design needs one line there plus a cover: `cover` for a full-picture card (keep the top quiet, the
name is printed over it), or `public/templates/<folder>/card.webp` (560 × 840) for a framed one. The web address used in
links and share pictures comes from `src/lib/site.ts`; the share picture is `public/smart-invites-share.jpg` (1200 × 630).

## 2. How one invitation is wired (the request path)

```
Guest opens  /invite/<template>/<slug>
   │
   ├─ src/app/invite/[template]/[slug]/page.tsx
   │     ├─ getClientRecord(slug)        → Firestore invitations/<slug>  (expired → "expired" page)
   │     ├─ getInviteData(slug)          → imports src/data/clients/<slug>/invite.json
   │     │                                 + merges status/viewCount/rsvpCount from Firestore
   │     ├─ loadTemplate(template)       → src/lib/templates.ts switch → React component
   │     ├─ generateMetadata()           → OG / WhatsApp preview (title, description, shareImage)
   │     └─ <ViewTracker slug>           → POST /api/track (views by day/device/city)
   │
   └─ Template component  (src/components/templates/<Name>/index.tsx)
         Either a native React template (WeddingRoyal, AanyaArjun…)
         or an IFRAME wrapper around a static HTML template in public/templates/<folder>/
```

### Firestore data (project `smart-invites-80e27`)

| Path | Written by | Holds |
|---|---|---|
| `invitations/{slug}` | `/api/admin/publish` (admin form) | client metadata, status `draft/active/expired`, counters `viewCount`, `rsvpCount`, `wishCount`, `views.byDay/byDevice/byCity` |
| `invitations/{slug}/rsvps/{id}` | `/api/rsvp` | guestName, attending, guestCount, message, location |
| `invitations/{slug}/wishes/{id}` | `/api/wishes` (GET/POST/DELETE) | name, message, location |
| `users/{uid}` | `/api/admin/publish` | `{ role, slug, email }` → links login to invite |

> ⚠️ `SAAS_PLAN.md` says the collection is `clients/{slug}`. **The code uses `invitations/{slug}`.**

All writes go through the Admin SDK on the server; `firestore.rules` blocks browser writes.

### API routes (`src/app/api/`)
| Route | Purpose |
|---|---|
| `admin/publish` | Create client: Firebase Auth user + `users/{uid}` + `invitations/{slug}` (status `draft`) |
| `admin/status` | Change status (draft → active → expired) |
| `admin/edit`, `admin/logout` | Edit client metadata / log out |
| `session` | Exchange Firebase ID token for session cookie |
| `rsvp` | Save RSVP (rate-limited 5/min/IP, honeypot), EmailJS notify |
| `wishes` | Guest blessings wall |
| `track` | View counters |
| `dev-timestamp` | Dev-only live-reload helper — **hard-coded to `baby-little-safari`** |

---

## 3. The reference build: Tara (`baby-little-safari`)

| Piece | File |
|---|---|
| Content JSON | `src/data/clients/tara/invite.json` |
| Registry entry | `src/lib/templates.ts` (`TEMPLATE_SLUGS`, `loadTemplate`, `TEMPLATE_CATALOGUE`) |
| React wrapper | `src/components/templates/BabyLittleSafari/index.tsx` → iframe `/templates/baby-little-safari/index.html?slug=tara` |
| Actual invitation | `public/templates/baby-little-safari/{index.html, css/style.css, js/main.js, assets/}` |
| Share image | `assets/baby-tara-share.jpg` (1200×630) |
| Live URL | `/invite/baby-little-safari/tara` |

**Important facts about how Tara was built:**

1. **The HTML is hard-coded for Tara.** Names, date, venue, timeline, gallery, footer and
   `<meta og:*>` tags are written directly into `index.html`. `public/.../data.json` and
   most of `invite.json` are **not read by the iframe** — `main.js` only reads `?slug=` to
   send RSVPs/wishes to the right Firestore doc.
2. Because of (1), a second client on the *same* safari template would show Tara's content.
   A new client therefore needs **either** its own copied template folder **or** the template
   must be made data-driven (render from `invite.json`).
3. Tara-specific text leaks into shared code (must be generalised before the next birthday):
   - `src/app/invite/[template]/[slug]/page.tsx` — OG description says *"Princess Tara's…
     CM Function Hall, Tanuku"* for **every** invite with a `child`; title says "1st Birthday
     Safari Expedition"; fallback image is `baby-tara-share.jpg`.
   - `src/app/dashboard/DashboardClient.tsx` ~line 290 — WhatsApp share text falls back to
     "Princess Tara" and "1st Birthday Safari Adventure".
   - `/api/rsvp`, `/api/wishes`, `/api/track` — unknown-location fallback is `"Tanuku, AP"`.
   - `/api/dev-timestamp` — only watches the safari folder.
4. Raw client photos live in `client-images-tara/` (git-ignored); optimised copies were
   placed in `public/templates/baby-little-safari/assets/`.

---

## 4. Playbook — adding a new invitation

1. **Collect from client:** template choice, slug, names, date/day/time (+ ISO timestamp for
   countdown), venue name/address/Google Maps link, event schedule, contacts, photos,
   music, share-image, client email/mobile/city, amount & plan tier.
2. **Template**
   - Existing React template → nothing to build, go to 3.
   - Static HTML template in `public/templates/<folder>/` → personalise (copy folder per
     client, or make it data-driven), then add a thin iframe wrapper in
     `src/components/templates/<Name>/index.tsx` passing `?slug=`.
   - `wedding-temple-3d` needs no copied folder: every detail comes from `invite.json` (add a `te` block for Telugu;
     see the sample in `public/templates/temple-3d/content.js` and `docs/planning/TEMPLE_3D_PLAN.md`).
   - `wedding-royal-pink-haveli` needs no copied folder either (sample: `/royal-pink-haveli`, words: `public/templates/royal-pink-haveli/content.js`).
     Parents come from `couple.brideParents` / `groomParents` ("Daughter of … & …"), one hanging card per entry in `events`, the item beside
     it follows the event's name (Wedding: kalash, Sangeet/Reception: dhol, others: flower bowl); `features.rsvp: true` shows the reply card.
   - `wedding-lotus-lake-3d` needs no copied folder either (sample: `/lotus-lake-3d`, words: `public/templates/lotus-lake-3d/content.js`).
     The boat stops once for each detail given: groom, bride, countdown, every entry in `events`, venue, photos (up to 6), blessings, RSVP. Leave one out and that stop is gone.
     `events[].photo` is one of our own (`stage`, `mehndi`, `muhurtham`, `reception`) or a picture address; without it the event's name decides. Add a `te` block and `lang: "te"` for Telugu.
   - Six scroll stories need no copied folder either: `golden-mandir`, `ganga-ghat`, `thar-desert`, `kerala-backwaters`, `palace-of-lights`, `himalaya` (sample: `/<folder>`).
     Shared engine and form: `public/templates/kit/`; each folder has its own `index.html`, `content.js` (sample words), `story.js` (its own effect) and `art/` (phones use `art/s/`). Wrapper: `src/components/templates/ScrollStory.tsx`.
     A part with no details (venue, families, photos, RSVP, countdown) disappears by itself. `kit.js` is used by all six: after changing it, look at all six again.
   - `floral-ceremony` (pushpalankarana / half-saree functions, English) needs no copied folder either: every word comes from the `card` block of `invite.json`
     (field names: the made-up sample at the top of `public/templates/floral-ceremony/invite.js`). It is in the admin forms but not in the public gallery.
     Set `meta.shareText` for functions that are not weddings; the client dashboard uses it as the WhatsApp message.
   - Register it in `src/lib/templates.ts` (all three places).
3. **Content:** `src/data/clients/<slug>/invite.json` (shape: `InviteData` in `src/lib/types.ts`).
4. **Assets:** compress photos (mobile-first, keep files small — Tara's `img1.jpg` is 11 MB
   and `img5.jpg` 7.5 MB, which slows loading); 1200×630 JPG share image; MP3 music.
5. **OG / WhatsApp preview:** set `assets.shareImage`; make sure `generateMetadata` text is
   generic (see §3.3).
6. **Client login:** deploy first (step 8). `/admin` then shows a box with a **Create login** button for every invitation in
   `src/data/clients` that has no client record: type a password and it makes the login and switches the invitation on.
   (Same result from a computer: `node scripts/create-client-login.js <slug> <login id>`.)
7. **Verify locally** (`npm run dev`) → open `/invite/<template>/<slug>`, submit a test RSVP
   and wish, check dashboard. Delete test data afterwards (see `scripts/clean-tara.ts`).
8. **Deploy:** push to `main` → Vercel builds. Check the WhatsApp preview on the live URL.

---

## 5. Access & environment (checked 2026-11-14)

| Item | Status |
|---|---|
| `.env.local` | Present, git-ignored. Has Firebase Admin creds, Firebase web config, `ADMIN_SECRET`, `NEXT_PUBLIC_BASE_URL`, `VERCEL_DEPLOY_HOOK`. **No EmailJS keys** (RSVP emails silently off). |
| Firebase CLI | v15.18.0, logged in (can deploy `firestore.rules`) |
| Firebase project | `smart-invites-80e27` (`.firebaserc`) |
| Firestore via Admin SDK | Credentials present; live read not yet tested |
| GitHub | `gh` logged in; remote `sairam1233/smart-invite` |
| Vercel CLI | v55 installed; `vercel whoami` hangs (not logged in / prompts). Deploys happen via git push. |
| Node | v20.19.6 |

---

## 6. Known issues / housekeeping (not fixed — note only)

- **Template CSS leaks between templates.** Next bundles every React template's CSS into one
  chunk for `/invite/[template]/[slug]`, so `WeddingRoyal` and `WeddingAanyaArjun` (unscoped
  `.hero`, `.section`, `.frame`…) style *every* invite. New React templates must use unique
  class names — `WeddingMangalmay` prefixes everything with `mgm-` under a `.mgm` root.

- **Fixed 2026-11-14 (dashboard QA):** `/admin` and `/admin/edit/*` now verify the admin session
  server-side (`isAdminSession()`); before, *any* cookie named `smartinvite-admin-session` exposed
  every client's email/mobile/amount. An invalid/revoked client cookie no longer loops
  `/dashboard ⇄ /login` (pages redirect to `/login?expired=1`, `proxy.ts` clears the cookies).
  RSVP "decline" no longer requires a guest count; `/api/rsvp` reads `"no"` strings correctly.
- **Fixed 2026-11-14 (security review):**
  - `/api/wishes` DELETE now needs the invitation owner's client session or an admin session
    (was open to anyone); POST rejects unknown/inactive slugs and reports real errors (no fake success).
  - `/api/rsvp`, `/api/wishes`, `/api/track` validate the slug (`src/lib/validate.ts`), trim/cap
    names and messages, sanitise locations, and write `views.byCity` via `FieldPath` / nested
    objects, so a "." in a city (or a spoofed `cf-ipcity` header) can't create stray fields.
    RSVP guest count is 1–20 for attendees, 0 for declines.
  - Stored XSS in `public/templates/baby-little-safari/js/main.js` (wish location, toast,
    RSVP confirmation) — guest text is now escaped.
  - Login `?from=` only accepts same-site paths (was an open redirect).
  - Removed the legacy `admin-auth` = `ADMIN_SECRET` cookie fallback in `adminGuard.ts`.
  - `firestore.rules`: `invitations/*` no longer browser-readable (held client email/mobile/amount).
    **Must be deployed separately:** `firebase deploy --only firestore:rules`.
  - Dashboard CSV escapes quotes and neutralises `= + - @` formulas; "Total Guests" counts attendees only.
  - Next.js 16.2.9 → 16.4.6 (critical RCE/SSRF/proxy-bypass advisories); `npm audit fix` for transitive deps.
- Still open: RSVPs also increment `views.byCity`, so "Top Locations" totals exceed "Total Views";
  `/api/track` returns 500 (not 404) for a slug with no Firestore doc; rate-limit keys on
  `x-forwarded-for` (fine on Vercel, spoofable elsewhere); 5 high `npm audit` items remain inside
  firebase-admin (grpc-js, uuid, ip-address) — need a firebase-admin major upgrade.
- **Stale invite content after edits:** `getInviteData` caches with `unstable_cache(["invite", slug],
  revalidate 3600)`; the key ignores `invite.json`, so after changing a JSON that was already
  deployed the old content can show for up to 1 h (locally: `rm -rf .next/cache/fetch-cache`).
  Fix idea: cache only the Firestore meta, not the bundled JSON.
- `DashboardClient.tsx` `useEffect(() => setWishList(wishes))` fails the new React lint rule
  (`set-state-in-effect`); harmless at runtime.
- `docs/planning/SAAS_PLAN.md` & `FIREBASE_SETUP.md` describe `clients/{}` and Cloudinary; code uses `invitations/{}` and `/public`.
- `scripts/verify-firebase.js` still prints wedding `couple` fields and checks `ram-priya`.
- `public/templates/Aanya-Arjun-Premium/node_modules/` is on disk (git-ignored) but heavy.
- Root one-off scripts (`refactor.js`, `replace_price.js`, `fix_previews.js`, `generate_previews.js`).

## 7. Working rules for this laptop

- Don't run long background processes; run `npm run dev` only when actually previewing, and stop it after.
- Avoid `npm run build` unless needed before a deploy (heavy).
- Never commit `.env.local` or the `client-images-*` folders.
