# Smart Invites — Session Change Log
**Date:** July 12, 2026  
**Repo:** https://github.com/sairam1233/smart-invite  
**Live Site:** https://smartinvite-app.vercel.app

---

## Context About This Folder

This `docs/planning/` folder was created to store all project planning, change logs, and architecture decisions for Smart Invites. There was no existing docs or planning folder in the project root — it was created fresh during this session. The folder should be kept updated as the project evolves.

**What lives here:**
- `CHANGES.md` — log of all code changes made per session
- `SAAS_PLAN.md` — full SaaS product architecture and roadmap

---

## Context About This Project

Smart Invites is a Next.js 16 (App Router) SaaS product deployed on Vercel. It is a premium animated digital invitation platform. The project uses:
- **Framework:** Next.js 16.2.9 with Turbopack
- **Deployment:** Vercel (auto-deploys on every `git push` to `main`)
- **Analytics:** Google Analytics GA4 (`G-YYG55P6XXE`)
- **Search Console:** Google Search Console verified — URL prefix method
  - Verification code: `C11mFx8GFpv1UM_YJVaVLV1jD0CxaRJUKJvMXEQuk7w`
- **WhatsApp number:** +91 9676621199
- **Repo:** github.com/sairam1233/smart-invite
- **Tech stack:** Next.js, TypeScript, Framer Motion, Vercel Analytics, Firebase (planned)

---

## All Changes Made This Session (July 12, 2026)

### 1. SEO & Metadata Overhaul
**File:** `src/app/layout.tsx`

- Added Google Search Console verification meta tag
- Added Google Analytics GA4 tracking script (`G-YYG55P6XXE`)
- Added `Organization` JSON-LD structured data schema
- Added `WebSite` JSON-LD schema
- Added `FAQPage` JSON-LD schema (AEO — Answer Engine Optimization for voice search)
- Added `Service` JSON-LD schema
- Added `LocalBusiness` JSON-LD schema (Hyderabad, phone: +91-9676621199, Mon-Sat 9am-9pm, price: ₹699-₹2999)
- Added `HowTo` JSON-LD schema (3-step ordering process)
- Added `ItemList`/`Product` JSON-LD schema (Wedding ₹1499, Birthday ₹699, Baby Shower ₹999)
- Added global metadata: title, description, 14 keywords, canonical URL, OpenGraph, Twitter card

### 2. Per-Page SEO Metadata
- `src/app/about/page.tsx` — title, description, canonical, OG
- `src/app/contact/page.tsx` — title with WhatsApp number, canonical, OG
- `src/app/affiliate/page.tsx` — title targeting event planners, canonical, OG

### 3. Sitemap & Robots
- `src/app/sitemap.ts` — all 9 routes with correct base URL
- `src/app/robots.ts` — blocks admin/private paths, allows all public pages

### 4. Favicon & Icons
- `src/app/icon.png` — wax seal logo (user's `favicon-removebg-preview.png`)
- `src/app/apple-icon.png` — same for iPhone home screen
- `public/favicon.png` — same, referenced in manifest
- `src/app/icon.svg` — **deleted** (replaced by PNG)
- `public/manifest.json` — updated to reference new favicon

### 5. OG Image
- `public/og-image.jpg` — social sharing preview image for WhatsApp/Facebook

### 6. Navbar & Footer Logo
**File:** `src/components/portfolio/PortfolioClient.tsx`

- Navbar: wax seal logo (34×34px) left of "Smart Invites" wordmark
- Footer: wax seal logo (48×48px) left of "Smart Invites" heading

### 7. Template Card Colors Fixed
**File:** `src/components/portfolio/TemplateShowcase.tsx`

Colors extracted directly from each template's HTML/CSS source files:

| Template | Old (Wrong) | New (Correct from source) |
|---|---|---|
| Amethyst & Pearl | `#6D28D9` bright purple | `#2a0c22` deep wine |
| Twinkle Baby | `#FCE7F3` light pink | `#0f1c3f` dark navy |
| Botanical Bliss | `#DCFCE7` light green | `#143b2d` forest green |
| Marigold & Sage | `#FEF08A` bright yellow | `#1b402e` dark green |
| Azure & Gold | `#1E3A8A` generic blue | `#1a2b56` exact navy |
| Mangalmay Maroon | `#831843` off-red | `#5a1320` exact maroon |
| Telugu Vivaham | `#9F1239` off | `#8b1c2b` exact crimson |
| Royal Maroon & Gold | `#450A0A` off | `#3c0915` exact deep maroon |
| Vrindavan 3D | `#064E3B` generic | `#143d2c` exact forest |

### 8. WhatsApp Number & Preview Modal Fix
**File:** `src/components/portfolio/TemplateShowcase.tsx`

- Fixed number: `919999999999` → `919676621199`
- Pre-filled WhatsApp message with template name + Bride/Name, Date, Venue fields
- Removed `background: #000` from preview iframe → `transparent`
- Changed floating CTA pill from dark opaque → frosted glass `rgba(255,255,255,0.12)`

### 9. Gitignore Fixed
**File:** `.gitignore`

Added:
```
public/templates/**/node_modules
public/templates/**/package-lock.json
```

### 10. Google Search Console Verification
- Verified using URL prefix method (HTML tag in `layout.tsx`)
- Sitemap submitted: `sitemap.xml` ✅
- Request Indexing: hit daily quota, retry next day

---

## Commits Made This Session

| Commit | Message |
|---|---|
| `fb5dcfa` | feat: add GA4 tracking, Search Console verification, full SEO metadata, sitemap, OG image |
| `558e443` | fix: update Google Search Console verification code to new URL-prefix property |
| `8f9cbf8` | feat: replace favicon with wax seal logo icon, add apple-icon, update manifest |
| `c2dcf27` | fix: replace AI-generated favicon with actual Smart Invites wax seal logo (transparent bg) |
| `7ceeeff` | feat: LocalBusiness+HowTo+Product schemas, page metadata for about/contact/affiliate, fix gitignore |
| `482a01a` | feat: add wax seal logo to navbar and footer alongside Smart Invites text |
| `c6e10e3` | fix: correct WhatsApp number to 919676621199, remove black bg from preview pill and iframe |
| `b8684a1` | fix: match all template card colors to exact HTML background colors from each template source |

---

## Planning Session — SaaS Architecture Review (July 12, 2026)

Full read-through of the code + original SaaS plan. No app code changed — planning docs only.

- **Added `docs/planning/AUDIT.md`** — verification report. Found 8 code bugs + 7 plan-vs-code
  mismatches. Critical: `getInviteData` reads the wrong folder (every invite 404s), `writeInviteData`
  can't work on Vercel, the entire `/api` folder is empty (admin login/publish/logout all 404),
  `loadTemplate` is missing 4 of 9 catalogue templates, and the v1 plan's Firestore schema
  (`person1Name`, `sections.*`) doesn't match the real `InviteData` contract.
- **Added `docs/planning/FIREBASE_SETUP.md`** — step-by-step, verify-as-you-go build runbook a
  smaller model can execute (project setup → SDKs → 6 phases → security rules → DoD).
- **Rewrote `docs/planning/SAAS_PLAN.md` to v2** — schema now matches `src/lib/types.ts` exactly
  (`couple`/`features`, not `sections`); added target folder/file structure; each phase now has a
  Definition of Done; corrected "middleware" → `proxy` (Next 16 rename), FB Storage → Cloudinary,
  analytics arrays → counter maps.

---

## Pending (User Action Required — Cannot Be Done via Code)

| Action | Priority | Time |
|---|---|---|
| Google Business Profile (business.google.com) | 🔥 Critical | 10 min |
| Request Indexing in Search Console (retry daily) | 🔥 High | 2 min |
| Instagram page @smartinvitesin | Medium | 5 min |
| JustDial free listing (justdial.com/free-listing) | Medium | 10 min |
| Buy `smartinvites.in` domain (~₹800/yr on GoDaddy) | Optional | 5 min |
