# ఆదిత్య & శ్రావణి — Telugu Wedding Invitation (Mobile)

A clean, traditional **white & gold** Telugu wedding invitation website.
Mobile-first, no build step, no dependencies — just open `index.html`.

**Live demo:** https://telugu-wedding-template.surge.sh

## Run locally
- Open `index.html`, or
- Serve the folder: `python3 -m http.server 8000` → `http://localhost:8000`
(Internet is used only for Google Fonts; everything else is self-contained.)

## Sections
1. **తలుపులు (Doors)** — clean white-gold doors; tap **తలుపు తెరవండి** to open.
2. **Hero** — kalasham (పూర్ణ కుంభం) with diyas, names, date.
3. **ఆహ్వానం (Invitation)** — blessing + both families.
4. **మా కథ (Our Story)** — first meeting / promise / forever.
5. **కౌంట్‌డౌన్** — live timer to the muhurtam.
6. **Scratch card** — scratch the gold foil to reveal the date.
7. **పెళ్లి కార్యక్రమాలు (Rituals)** — Nischitartham, Pellikoduku & Mangala Snanam, Kashi Yatra & Madhuparkam, Kalyanam/Saptapadi, Reception.
8. **వేదిక (Venue)** + Google Maps link.
9. **జ్ఞాపకాలు (Gallery)** — replace tiles with photos.
10. **సంప్రదించండి (Contact)** — family phone numbers.
11. **RSVP** form.
12. **మంగళాశాసనం (Shloka)** — blessing verse.
13. **Footer** — శుభమస్తు blessings.

Every screen sits inside a clean gold frame (corner + side-edge ornaments) with minimalist scroll-reveal animations.

## Customize
- **Names:** search `index.html` for `ఆదిత్య`, `శ్రావణి`, `Aditya`, `Sravani`.
- **Family names:** edit the `.invite-families` block in `index.html`.
- **Date:**
  - `script.js` → `WEDDING_DATE` (`new Date("2026-12-14T19:30:00+05:30")`)
  - Scratch text in `index.html` `.scratch-reveal`; footer `.footer-date`.
- **Rituals:** edit the `.event` blocks in the rituals section.
- **Contact:** edit `.contact-card` (names + `tel:` links).
- **Story / Shloka:** edit the `.story-card` and `.shloka-card` blocks.
- **Venue:** edit `.venue-card` (name, address, Maps `href`).
- **Photos:** replace each `<div class="g-item">…</div>` with `<img src="assets/your.jpg" alt="">`.
- **Colours:** all CSS variables at the top of `styles.css` (`:root`) — theme is white & gold.

## Traditional vector art (in `assets/`)
`kalasham.svg`, `corner.svg` (frame corner), `edge-side.svg` (side motif),
`divider.svg` (lotus divider), `diya.svg`. All clean gold linework you can recolour.
(Legacy `toranam.svg`, `mandala.svg`, `kolam-corner.svg`, `pattern.svg` are unused.)

## Files
- `index.html` · `styles.css` · `script.js` · `assets/`

## Re-deploy (optional)
`npx surge ./ your-name.surge.sh` — or drop the folder on Netlify / Vercel / GitHub Pages.
