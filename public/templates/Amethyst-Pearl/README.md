# Amethyst & Pearl — A Royal Mughal Wedding (v7)

A premium, mobile-first, fully animated wedding invitation website in a deep
**purple/magenta Mughal** theme with pearl-white filigree and champagne-gold
accents. Built as plain HTML/CSS/JS — no build step, no dependencies.

## Run it
```bash
cd wedding-purple
python3 -m http.server 8000
# open http://localhost:8000  (use a server — the arch clip-path & music need http, not file://)
```
Tap **Open Invitation** → the cusped arch opens, music fades in, and the site reveals.

## What's inside
- **Opening cover** — a cusped *Mughal mehrab* arch framing the bride & groom
  names, a sub-name line, date and the Open Invitation button. Arch-open reveal animation.
- **No navbar** — only a floating music on/off button (bottom-right) with an equalizer animation.
- **Background music** — `assets/audio/wedding-theme.mp3` (Mixkit "Possible Dreams",
  royalty-free). Autoplays on open, fades in, **ducks down while the film plays**, mute toggle.
- **Advanced interactions**
  - *Parallax* — mandala layers drift at different speeds while scrolling.
  - *Pop-up modals* — tap any **Wedding Event** card for a detail pop-up.
  - *Lightbox* — tap any **Gallery** photo for a full-screen viewer (prev/next/esc).
  - *Scroll-reveal* — every section fades up via IntersectionObserver.
- **14 sections** — Hero · Invitation · Countdown · Our Story · The Couple ·
  Our Families · Wedding Events · Our Film · Gallery · The Venue (map) · RSVP ·
  Blessing · Footer.

## Procedural vectors (clean, no glitches)
All ornaments are generated mathematically by `gen_purple.py` (run
`python3 gen_purple.py` to regenerate into `assets/`):
- `arch-body.svg` / `arch-frame.svg` / `arch-white.svg` — the cusped multifoil arch
- `mandala-gold/white/plum/small.svg` — radial mandalas
- `divider.svg` — ornamental section divider
- `arch-path.txt` — the raw arch path (used for the SVG clip-path in the hero & cover)

## Customise
| What | Where |
|------|-------|
| Names / sub-names | `index.html` (`.names`, `.subnames`) |
| Date | `script.js` → `WEDDING_DATE` (and text in `index.html`) |
| Events | `script.js` → `EVENTS` array |
| Venue / map | `.venue` section in `index.html` |
| Photos | `assets/img/`, `assets/gallery/` |
| Film | `assets/video/film.mp4` |
| Music | `assets/audio/wedding-theme.mp3` |
| Colours | `styles.css` → `:root` variables |

Placeholders: **Aditya & Sravani**, 14 December 2026, Hyderabad.
