# Twinkle Twinkle — Baby 1st Birthday Invitation

A premium, playful **"Twinkle Twinkle Little Star"** 1st-birthday invitation
website. Pastel night-sky theme (periwinkle + cream + gold stars + blush/mint).
Plain HTML/CSS/JS — no build step, no dependencies.

## Run
```bash
cd baby-birthday
python3 -m http.server 8000
# open http://localhost:8000  (tap "Open Invitation" for confetti + music)
```

## Sections
1. **Opening** — twinkling starfield, bunting, floating balloons, a gold "ONE"
   badge, the baby's name and an "Open Invitation" button → confetti burst +
   music on open.
2. **Hero** — the star illustration in a framed card, clouds & balloons (parallax),
   headline, date/venue and an RSVP button.
3. **The Birthday Star** — photo + name + fun-fact cards (age, first word, loves…).
4. **Party Details** — When / Where / Theme cards, a live **countdown**, map button.
5. **Party Plan** — a star-dotted **timeline** (Welcome · Cake Smash · Games · Lunch).
6. **Our First Year** — a tilted-polaroid **gallery** grid.
7. **RSVP** — name, little-guests, attendance and a wish (confetti on submit).
8. **Footer** — bunting, ONE badge, "With love, the family".

## Generated art
- **Vectors** (`gen_baby.py` → `assets/*.svg`): stars, crescent moon, clouds,
  balloons (4 colours), bunting, star divider, and the decorative **ONE** badge.
  Re-run `python3 gen_baby.py` to regenerate.
- **Illustrations** (`assets/hero.jpg`, `g1`–`g6.jpg`): AI-generated soft
  storybook baby art. Swap in real photos any time.

## Where to edit things
| What | Where |
|------|-------|
| Baby name / copy / fun facts | `index.html` |
| Birthday date (countdown) | `script.js` → `target` |
| Date / venue / theme text | `index.html` (`.detail-cards`, hero, footer) |
| Photos | `assets/hero.jpg`, `assets/g1`–`g6.jpg` |
| Colours | `styles.css` → `:root` |
| Music | `assets/music.mp3` |
| Map link | `index.html` → "View Map" `href` |

Placeholders: **Aarav** · Sunday 12 July 2026 · The Garden Pavilion, Pune.
Gallery images are AI-generated illustrations — replace with real baby photos.
