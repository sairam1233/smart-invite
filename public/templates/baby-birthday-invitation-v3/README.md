# Baby Birthday Invitation — "Aarav turns ONE"

A **mobile‑first**, fully animated kids' birthday invitation (1st/2nd birthday).
Dreamy pastel sky theme with stars, balloons, clouds, cake, teddy & storybook
baby art. Pure HTML/CSS/JS — no libraries, no build step.

## Run
```bash
cd baby-invite
python3 -m http.server 8000
# open http://localhost:8000  (best viewed at a phone width)
```

## Flow & animations
1. **Opening screen** — twinkling starfield, rising balloons, party bunting, a
   gold **star badge (“ONE”)** + baby name; **tap “Open Invitation”** → confetti
   burst, music starts, and the screen zooms away to reveal the site.
2. **Hero** — glass card with the baby photo in a round frame, floating
   balloons/clouds/stars, name, date, RSVP button.
3. **Countdown** (right under the hero, as requested) — live days/hours/mins/secs
   on star‑topped cards.
4. **Our Little Star** — fun‑fact cards (turning age, first word, best friend, loves).
5. **Party Details** — When / Where / Theme cards.
6. **Party Plan** — star‑dotted schedule timeline.
7. **Our First Year** — gallery of storybook baby illustrations.
8. **Find Us** — venue + Open‑in‑Maps.
9. **Gifts note** · **RSVP** (confetti on submit) · **Footer**.

Scroll‑reveal animation on every section; floating/twinkle motion on the art.

## Sections research note
These are the sections most kids' 1st/2nd‑birthday invites use — opening tap
screen, hero, countdown, "about the star / fun facts", party details, schedule,
photo gallery, venue/map, gift note, RSVP, footer. All are included.

## Customize
| What | Where |
|------|-------|
| Baby name / age word (ONE/TWO) | `index.html` (opening + hero + facts + footer) |
| Party date & time (drives countdown) | `script.js` → `PARTY_DATE` + the date text in `index.html` |
| Fun facts / schedule / gifts note | `index.html` (marked with `▼ … ▲`) |
| Venue + map link | `index.html` → `.venue-sec` |
| Photos | replace `assets/hero-baby.png`, `assets/g1–g4.png` |
| Colors | `styles.css` → `:root` |
| Music | replace `assets/music.mp3` |

## Files
`index.html` · `styles.css` · `script.js` · `gen_vec.py` (regenerates the SVG art)
· `assets/` (all vectors, baby images, music).

- All vector art is **original** procedural SVG (`gen_vec.py`) — QA'd individually.
- Baby/gallery images are AI‑generated illustrations (cohesive pastel set).
- Respects `prefers-reduced-motion`.

Placeholders: **Aarav** · turning **ONE** · Sat 12 Dec 2026 · The Garden Pavilion, Pune.
