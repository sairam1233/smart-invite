# Baby Birthday Invitation V3 — "Leo is a Wild ONE" (Jungle Safari)

A **completely different** kids' 1st‑birthday invitation from the pastel‑sky version —
new **jungle‑safari** theme, new colours, new layout, new vectors, new images and a new
opening animation. Pure HTML/CSS/JS, no libraries, no build step. Fully responsive.

## Run
```bash
cd baby-jungle
python3 -m http.server 8000
# open http://localhost:8000
```

## What makes V3 different
| | Pastel version | This jungle version |
|---|---|---|
| Palette | sky‑blue + gold + pastels | jungle green + terracotta + mustard + cream |
| Fonts | Baloo 2 / Fredoka / Quicksand | Luckiest Guy / Chewy / Nunito |
| Opening | star badge → zoom away | **two leafy panels part** like foliage + leaf‑fall |
| Layout | single centered phone column | **full‑width, two‑column hero, zig‑zag rows, horizontal trail & photo strip** |
| Scroll motion | fade‑up | **slide‑in from alternating sides + pop** |
| Vectors | stars/moon/balloons/cake | **monstera/palm/fern leaves, lion, elephant, monkey, giraffe, sun, paw, vine** |
| Images | dreamy storybook baby | **safari‑explorer baby with jungle animals** |

## Flow & animations
1. **Opening** — dark foliage with a spinning sun + “A WILD ONE”; tap **Part the Leaves** →
   the two leaf panels swing apart, leaves flutter down, music starts, the site is revealed.
2. **Hero** — two‑column: copy + a circular safari photo flanked by a bobbing lion & monkey,
   leaves swaying in every corner, a sticky jungle‑vine bar on top.
3. **Countdown** — live wooden signpost tiles on a green band.
4. **Guest of Honour** — a zig‑zag photo/facts row.
5. **Expedition Details** — three signpost cards.
6. **Follow the Trail** — a **horizontal‑scroll** itinerary joined by a paw‑print path.
7. **Photo Safari** — a **horizontal snap** photo strip.
8. **Base Camp Location**, **A Note From the Wild** (gifts), **RSVP** (leaf‑fall on submit), **Footer**.

Sections slide in from the sides / pop as you scroll.

## Customize
| What | Where |
|------|-------|
| Baby name / age | `index.html` (opening, hero, facts, footer) |
| Date & time (drives countdown) | `script.js` → `PARTY_DATE` + date text in `index.html` |
| Facts / trail times / gift note | `index.html` (marked with `▼ … ▲` / inline) |
| Venue + map link | `index.html` → `.loc` |
| Photos | replace `assets/hero-baby.png`, `assets/g1–g4.png` |
| Colors | `styles.css` → `:root` |
| Music | replace `assets/music.mp3` |

## Files
`index.html` · `styles.css` · `script.js` · `gen_vec.py` (regenerates the SVG art)
· `assets/` (12 original SVG vectors, 5 safari images, music).

- All vector art is **original** procedural SVG (`gen_vec.py`) — QA'd individually.
- Safari images are AI‑generated illustrations (cohesive jungle set).
- Respects `prefers-reduced-motion`.

Placeholders: **Leo** · turning **ONE** · Sat 12 Dec 2026 · Green Valley Farm, Lonavala.
