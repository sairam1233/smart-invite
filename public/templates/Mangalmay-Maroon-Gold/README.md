# Mangalmay — Maroon & Gold Wedding Invitation

A premium, mobile-first **maroon & gold festive Indian** wedding invitation
website. Plain HTML/CSS/JS — no build step, no dependencies.

## Run
```bash
cd wedding-mangal
python3 -m http.server 8000
# open http://localhost:8000  (tap "Open Invitation" to start music + reveals)
```

## Sections
1. **Opening cover** — paisley-framed maroon card with the Ganesha crest,
   "|| Shree Ganeshaya Namah ||", the *Mangalmay* script title, couple names and
   an "Open Invitation" button (animated reveal + music on open).
2. **Hero / Invitation** — recreates the reference card: Ganesha, blessing line,
   *Mangalmay*, the invitation note, the couple line and date/venue.
3. **The Couple** — bride & groom portraits with "son of / daughter of" lines.
4. **Ceremony Details** — date + venue cards, a live **countdown**, and a
   "View Map & Directions" button.
5. **Wedding Events** — Mehendi · Haldi · Sangeet · Vivah (featured) · Reception.
6. **RSVP** — name, guests, attendance and a note for the couple.
7. **Footer** — kalash, "With best compliments from THE … FAMILIES", couple
   script line and date.

## Generated gold vector ornaments (`gen_mangal.py`)
Procedural SVGs in `assets/`: `corner.svg` (paisley corner spray),
`ganesha.svg` (line-art crest), `divider.svg`, `paisley.svg`, `kalash.svg`,
`lotus.svg`. Re-run `python3 gen_mangal.py` to regenerate.

## Where to edit things
| What | Where |
|------|-------|
| Names / blessing / copy | `index.html` |
| Wedding date (countdown) | `script.js` → `target` |
| Date / venue text | `index.html` (`.detail-card`, hero foot, footer) |
| Couple photos | `assets/groom.jpg`, `assets/bride.jpg` |
| Colours | `styles.css` → `:root` (`--maroon`, `--gold`, …) |
| Music | `assets/music.mp3` |
| Map link | `index.html` → "View Map" `href` |

Placeholders: Aarav & Ananya · 12 Dec 2026 · The Royal Palace, Jaipur.
Couple portraits are AI-generated illustrations — swap in real photos as needed.
