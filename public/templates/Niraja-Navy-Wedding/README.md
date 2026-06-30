# Niraja — Navy & White Traditional Wedding Invitation

A premium, traditional **navy-blue & ivory** wedding invitation with a
**clickable opening-doors** intro. Plain HTML/CSS/JS — no build step.

## Run
```bash
cd wedding-navy
python3 -m http.server 8000
# open http://localhost:8000
```

## Opening
Two navy double-doors with gold paneling. A gold **medallion** (initials
**A & A** + lotus symbol) sits where the doors meet near the bottom.
**Click the medallion or either door** — the doors swing open and music
fades in. There are no buttons anywhere.

## Sections
1. **Invitation** — crest, blessing line, names, date/venue (corner-bracket frame).
2. **The Couple** — bride & groom with parents' names.
3. **Countdown** — a snappy navy countdown band (no laggy animation).
4. **Wedding Events** — **Engagement** · Mehendi · Haldi · Sangeet · Muhurtham
   (featured) · Reception.
5. **The Venue** — address + live Google map + directions.
6. **Our Moments** — gallery placeholders (drop your photos into the `figure`s).
7. **RSVP** — name, guests, attendance, message.
8. **Footer** — crest + "With best compliments from the … families".

## Generated edge ornaments (`gen_navy.py`)
Clean gold linework in `assets/`: `corner.svg` (bracket), `crest.svg`,
`divider.svg`, `edge-side.svg`, `medallion.svg`, `lotus.svg`.
Re-run `python3 gen_navy.py` to regenerate.

## Where to edit things
| What | Where |
|------|-------|
| Names / copy / parents | `index.html` |
| Wedding date (countdown) | `script.js` → `target` |
| Event dates | `index.html` (`.event-grid`) |
| Venue + map | `index.html` (`.venue`, the `iframe` `src`) |
| Gallery photos | put `<img>` inside each `.grid figure` |
| Colours | `styles.css` → `:root` (`--navy`, `--gold`, …) |
| Music | `assets/music.mp3` |
| Medallion initials / symbol | `index.html` `.med-initials`, `assets/lotus.svg` |

Placeholders: Aadhav & Anika · 12 Dec 2026 · Udaipur.
