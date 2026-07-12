# Smart Invites — Firebase Setup Runbook (Executable)

> **Audience:** a developer *or a smaller AI model* that will implement this step by step.
> **Rule for the implementer:** do **one numbered step at a time**, run the "Verify" line, and only
> then move on. Do **not** invent fields — the data model in `SAAS_PLAN.md` is the single source of
> truth. Do **not** change any existing template component's props (`{ data }: { data: InviteData }`).
>
> **This project runs Next.js 16.2.9 (App Router, Turbopack).** Two things differ from older Next:
> 1. `middleware.ts` is now **`proxy.ts`** (already present at `src/proxy.ts`).
> 2. Before writing any Next-specific code, skim the matching file in
>    `node_modules/next/dist/docs/01-app/` (per `AGENTS.md`).

---

## 0. Prerequisites & decisions (do this first)

| Decision | Choice for this project | Why |
|---|---|---|
| Firebase plan | **Spark (free)** | Fits 10–50 invites/month. |
| Auth | Firebase Auth — **Email/Password** | Admin + client login. |
| DB | **Cloud Firestore** (native mode) | Documents + free tier. |
| Media | **Cloudinary** (already in `next.config.ts`) | Bigger free tier than FB Storage; avoids repo bloat. See AUDIT B5. |
| Admin identity | Allow-listed email in an env var (single admin) | Matches "single admin" scope. |
| SDK usage | **Admin SDK** in server routes; **Web SDK** only for client-side auth | Keeps Firestore writes server-side & secure. |

**Env vars to add to `.env.local` (and Vercel → Project → Settings → Environment Variables):**

```bash
# ── Firebase Admin SDK (server-only — NEVER prefix with NEXT_PUBLIC) ──
FIREBASE_PROJECT_ID=smart-invites-xxxx
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxx@smart-invites-xxxx.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# ── Firebase Web SDK (safe to expose; used only for client Auth) ──
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=smart-invites-xxxx.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=smart-invites-xxxx
NEXT_PUBLIC_FIREBASE_APP_ID=...

# ── Admin allow-list + existing secrets (keep these) ──
ADMIN_EMAIL=you@smartinvites.in
ADMIN_SECRET=<existing — keep for the cookie>
NEXT_PUBLIC_BASE_URL=https://smartinvite-app.vercel.app

# ── Cloudinary (media) ──
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=...
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=smart_invites_unsigned
```

> ⚠️ `FIREBASE_PRIVATE_KEY` contains `\n` escapes. In code, read it as
> `process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, "\n")`.

**Verify:** `.env.local` has all keys; none of the Admin keys start with `NEXT_PUBLIC_`.

---

## 1. Create the Firebase project (console, ~10 min)

1. Go to <https://console.firebase.google.com> → **Add project** → name `smart-invites`.
   Disable Google Analytics for the project (you already use GA4 on the site) unless you want it.
2. **Build → Firestore Database → Create database** → **Production mode** → region
   `asia-south1` (Mumbai, closest to Hyderabad users).
3. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable.**
4. **Project settings (gear) → Service accounts → Generate new private key.** Download the JSON.
   Copy `project_id`, `client_email`, `private_key` into the Admin env vars above.
5. **Project settings → General → Your apps → Web app (`</>`)** → register → copy the config into
   the `NEXT_PUBLIC_FIREBASE_*` env vars.

**Verify:** Firestore shows an empty database; Auth shows Email/Password "Enabled".

---

## 2. Install SDKs & create the two Firebase clients

```bash
npm install firebase firebase-admin
```

Create **`src/lib/firebase/admin.ts`** (server-only Admin SDK, singleton):

```ts
import { getApps, initializeApp, cert, type App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

let app: App;
function adminApp(): App {
  if (getApps().length) return getApps()[0]!;
  app = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, "\n"),
    }),
  });
  return app;
}

export const adminDb = () => getFirestore(adminApp());
export const adminAuth = () => getAuth(adminApp());
```

Create **`src/lib/firebase/client.ts`** (Web SDK, browser — only for Auth):

```ts
"use client";
import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
const app = getApps().length ? getApps()[0] : initializeApp(config);
export const clientAuth = getAuth(app);
```

**Verify:** `npm run build` compiles with no "module not found" errors.

---

## 3. Phase 1 — Move invite reads to Firestore (keep templates untouched)

**Goal:** `/invite/[template]/[slug]` reads from Firestore instead of the (broken) filesystem, and
still passes the **exact same `InviteData`** shape to templates. See AUDIT A1, B4.

3.1 Add the SaaS wrapper type to the model (see `SAAS_PLAN.md` §Data Model). The stored Firestore
document = `InviteData` **plus** `status`, `clientUid`, `paidAt`, `createdAt`, `updatedAt`,
`viewCount`, `rsvpCount`.

3.2 Rewrite **`src/lib/getInviteData.ts`** to read Firestore (replace `fs` entirely):

```ts
import { adminDb } from "@/lib/firebase/admin";
import type { InviteData } from "./types";
import { unstable_cache } from "next/cache"; // check node_modules/next docs for the current name

async function fetchInvite(slug: string): Promise<InviteData | null> {
  const snap = await adminDb().collection("invitations").doc(slug).get();
  if (!snap.exists) return null;
  const d = snap.data()!;
  if (d.status !== "active") return null;   // draft/expired never render publicly (AUDIT A8)
  return d as InviteData;
}

// Cache per-slug so guest views don't burn the read quota (AUDIT B4).
export const getInviteData = (slug: string) =>
  unstable_cache(() => fetchInvite(slug), ["invite", slug], {
    tags: [`invite:${slug}`],
    revalidate: 3600,
  })();
```

3.3 `getAllInviteSlugs()` → query `where("status","==","active")`, return `{template, slug}`.
`getAllInvites()` (admin) → return **all** statuses, no cache.
Delete `writeInviteData` (moves to the publish route, Phase 2).

3.4 **Caching & read budget (AUDIT B4):** every admin edit/publish must call
`revalidateTag(\`invite:${slug}\`)` so the public page refreshes; otherwise guests keep hitting
cache. Guests never trigger a Firestore read on a cache hit.

3.5 **Seed one document** so you can test: manually add `invitations/ram-priya` in the Firestore
console using the JSON from `src/data/customers/ram-priya.json`, adding `status: "active"`.

3.6 Fix AUDIT A4 in the same phase: for each of the 4 template slugs with no loader
(`wedding-amethyst-pearl`, `wedding-azure-gold`, `wedding-marigold-sage`, `engagement-classic`)
either add its `import` case in `src/lib/templates.ts` or remove it from `TEMPLATE_CATALOGUE`.

**Verify:** visit `/invite/wedding-royal/ram-priya` locally → the Royal template renders with
Ram & Priya's data. Set the doc's `status` to `draft` → page 404s. Every slug in the catalogue
either renders or is not selectable.

---

## 4. Phase 2 — Admin API routes (Firestore-backed)

**Goal:** the routes the UI already calls (AUDIT A3) exist and write to Firestore (AUDIT A2).
All live under `src/app/api/`. Every route is a `route.ts` exporting `POST`/`GET` (Next 16 —
see `node_modules/next/dist/docs/.../file-conventions/route.md`).

| Route | Method | Does |
|---|---|---|
| `api/admin/auth/route.ts` | POST | Compare `{password}` to `ADMIN_SECRET`; on match set `admin-auth` httpOnly cookie = `ADMIN_SECRET`. (Matches existing `proxy.ts`.) |
| `api/admin/logout/route.ts` | GET | Clear the `admin-auth` cookie, redirect `/admin/login`. |
| `api/admin/publish/route.ts` | POST | **Admin-gated.** Validate body → build the full invitation doc (status `draft`) → `adminDb().collection("invitations").doc(slug).set(doc)` → create the client Auth user (Phase 4) → `revalidateTag`. |
| `api/admin/status/route.ts` | POST | **Admin-gated.** `{slug, status}` → update `status` (`draft`→`active` on payment) + `paidAt` → `revalidateTag`. This is the "activate" button. |

**Gating helper** (`src/lib/adminGuard.ts`): read the `admin-auth` cookie in the route; if
`!== ADMIN_SECRET` return `NextResponse.json({error:"unauthorized"},{status:401})`. Do **not** rely
on `proxy.ts` alone to protect `/api` — add `/api/admin/:path*` to the proxy `matcher` **and** check
inside each route (defense in depth).

**Slug collision:** before `set()`, check `doc(slug).get().exists`; if it exists, reject with a
clear error (the current form has no such guard — a second `ram-priya` would silently overwrite).

**Verify:** log in at `/admin/login` with the password → cookie set → `/admin` loads. Create an
invite via `/admin/new` → a `draft` document appears in Firestore → it 404s publicly until you
POST `api/admin/status` to `active`.

---

## 5. Phase 3 — RSVP capture

**Goal:** guests submit the RSVP form → saved to Firestore → admin/client notified via EmailJS.

5.1 Store RSVPs in a **subcollection**: `invitations/{slug}/rsvps/{autoId}` with
`{ guestName, attending, guestCount, phone, customFieldValues, submittedAt }`. Subcollection (not a
top-level `rsvps` keyed by slug) keeps each invite's responses together and query-cheap.

5.2 `api/rsvp/route.ts` (POST, **public but rate-limited**): validate, write the RSVP, and
`adminDb().doc(\`invitations/${slug}\`).update({ rsvpCount: FieldValue.increment(1) })`.

5.3 Abuse guard: reject if `slug`'s invite isn't `active`; cap guestCount; basic honeypot field.
(Public write endpoints are the #1 way free Firestore quotas get drained by bots.)

5.4 EmailJS (client-side, 200 emails/mo free): fire from the browser **after** the API returns 200,
OR call the EmailJS REST API from the route. Keep the template ID/public key in
`NEXT_PUBLIC_EMAILJS_*` env vars.

**Verify:** submit the RSVP on a live invite → row appears in the subcollection, `rsvpCount`
increments, admin receives an email.

---

## 6. Phase 4 — Auth (admin + real client portal)

**Goal:** replace the fake `/login` (AUDIT A5) with real Firebase Auth and build `/dashboard`.

6.1 At **publish** time (Phase 2), create the client's Auth user with a **random** password
(AUDIT B7): `adminAuth().createUser({ email, password: randomPassword })`, then store `clientUid`
on the invitation doc and a `users/{uid}` doc `{ role:"client", slug, email }`.

6.2 `/login` (`src/app/login/page.tsx`): use the Web SDK `signInWithEmailAndPassword(clientAuth,…)`.
On success, exchange the ID token for a session cookie via `api/session/route.ts`
(`adminAuth().createSessionCookie(idToken,…)` → httpOnly cookie). Server components read the cookie.

6.3 `proxy.ts`: add a `/dashboard/:path*` matcher; if no valid session cookie → redirect `/login`.
(Keep the existing `/admin` password gate as-is, or migrate admin to Auth via `ADMIN_EMAIL` +
custom claim — optional.)

6.4 `/dashboard/page.tsx`: read the session cookie → get `uid` → find the invitation where
`clientUid == uid` → render status, live link (copy), RSVP table, and analytics (Phase 5).
Client can **view only** — no edit (matches the plan).

**Verify:** log in as the client with the emailed credentials → land on `/dashboard` showing only
*their* invite; logging in with a wrong password fails; a logged-out user hitting `/dashboard`
is redirected to `/login`.

---

## 7. Phase 5 — Analytics (counter-based, quota-safe)

**Goal:** track views without blowing the 1 MB doc limit or the write quota (AUDIT B3).

7.1 **Do NOT** append to an array. On each public view, `api/track/route.ts` (POST) does:

```ts
adminDb().doc(`invitations/${slug}`).update({
  viewCount: FieldValue.increment(1),
  [`views.byDay.${yyyymmdd}`]: FieldValue.increment(1),
  [`views.byDevice.${device}`]: FieldValue.increment(1),
  [`views.byCity.${city}`]: FieldValue.increment(1),
});
```

7.2 Call `api/track` client-side from the invite page (a tiny `"use client"` beacon), **not** from
the cached server render — otherwise a cache hit records no view and a cache miss double-counts.
Debounce so one page load = one increment.

7.3 Dashboard reads these maps to draw: total views, top cities, mobile vs desktop, views-over-time.
CSV download = build a data-URI from the RSVP subcollection client-side.

**Verify:** open an invite twice → `viewCount` is 2, `views.byDay.<today>` is 2; the dashboard chart
updates.

---

## 8. Phase 6 — Firestore security rules & hardening

Because all writes go through **Admin SDK server routes**, client-side Firestore access should be
**locked down**. Publish these rules (Firestore console → Rules):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    // Public may READ only active invitations; no client writes anywhere.
    match /invitations/{slug} {
      allow read: if resource.data.status == 'active';
      allow write: if false;                       // only Admin SDK (bypasses rules) writes
      match /rsvps/{id}   { allow read, write: if false; } // via api/rsvp only
      match /views/{id}   { allow read, write: if false; }
    }
    match /users/{uid} { allow read, write: if false; }
  }
}
```

Also: add `/api/admin/:path*` to `proxy.ts` matcher; confirm no Admin env var is `NEXT_PUBLIC_`;
set all env vars in Vercel for **Production + Preview**.

**Verify:** from a browser console, a direct client-SDK write to `invitations/*` is **denied**; the
public invite page (server-side Admin read) still works.

---

## 9. Definition of Done (whole migration)

- [ ] `/invite/*/*` renders from Firestore; draft/expired invites 404 (A1, A8).
- [ ] Every catalogue template either loads or is not selectable (A4).
- [ ] Admin can log in, create (draft), and activate an invite; all `/api/admin/*` routes exist (A3, A2).
- [ ] Guests submit RSVPs → subcollection + `rsvpCount` + email (Phase 3).
- [ ] Real client login → `/dashboard` shows only their invite (A5).
- [ ] Views tracked via counters, not arrays (B3); guest views are cache-served (B4).
- [ ] Firestore rules deny all client writes; Admin keys are server-only (Phase 8).
- [ ] `npm run build` passes; deployed to Vercel with all env vars set.

> Architecture rationale and the corrected data model live in [`SAAS_PLAN.md`](./SAAS_PLAN.md).
> The list of bugs this runbook fixes lives in [`AUDIT.md`](./AUDIT.md).
</content>
