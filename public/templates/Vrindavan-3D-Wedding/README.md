# Vrindavan — Emerald & Gold · A 3D Animated Wedding

An immersive, motion-rich wedding invitation in a premium **emerald-green,
ivory & antique-gold** palette. Pure HTML/CSS/JS (3D transforms, no libraries).

## Run
```bash
cd wedding-3d
python3 -m http.server 8000
# open http://localhost:8000
```

## What makes it 3D / animated
- **Opening:** an emerald scene with falling leaves and a gold **leaf-wreath
  monogram**; tap anywhere and the "camera" **pushes through in 3D**
  (translateZ + scale + fade) into the hero. Music fades in on enter.
- **Hero:** a multi-layer **parallax that reacts to your mouse** — botanical
  layers, a gold arch and the couple card all move at different depths (3D).
- **Tilt cards:** story / couple / event cards tilt in 3D toward the cursor.
- **Countdown:** flip-clock style **3D flip** digits.
- **Save the Date:** a real **3D flip card** (tap to flip front ↔ back).
- **Gallery:** a **3D coverflow** — click a photo or the ‹ › arrows.
- **Scroll reveals:** sections rise + un-rotate in 3D as they enter view.

## Sections (all new layouts)
Hero (3D parallax) · Invitation · **Our Story** (horizontal track) ·
**The Couple** (diagonal split) · **Countdown** (3D flip) ·
**The Celebrations** (event deck) · **Save the Date** (flip card) ·
**Moments** (coverflow) · **Guest Wishes** (live wishes wall) · RSVP · Footer.

## Art
- Couple + gallery images: `assets/couple.jpg`, `groom.jpg`, `bride.jpg`,
  `g1–g4.jpg` (emerald/gold themed).
- Botanical vectors (`gen_3d.py`): `wreath.svg`, `arch.svg`, `divider.svg`,
  `corner.svg`, `sprig-l/r.svg`, `leaf.svg`. Re-run `python3 gen_3d.py` to
  regenerate.

## Where to edit
| What | Where |
|------|-------|
| Names / story / parents / copy | `index.html` |
| Wedding date (countdown + flip card) | `script.js` → `target`, `index.html` |
| Event names / dates | `index.html` (`.deck`) |
| Photos | replace files in `assets/` |
| Colours | `styles.css` → `:root` (`--green`, `--gold`, …) |
| Music | `assets/music.mp3` |

Placeholders: Arjun & Meera · 12 December 2026 · Udaipur.
