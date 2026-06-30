# Azure & Gold — A Temple Garden Wedding (v6)

Premium, clean English mobile wedding invitation. No navbar. Temple-style gold edge
ornaments, background music on open, scroll animations, scratch-to-reveal.

## Run
Open `index.html`, or for the music/map to work best:
```
python3 -m http.server 8128
# visit http://localhost:8128/
```
Tap **Open Invitation** — the music starts and the site reveals. Use the floating
round button (bottom-right) to mute/unmute.

## Edit the details
- Names / date / venue / events / story: edit the text in `index.html`.
- Countdown target date: `WEDDING_DATE` in `script.js`.
- Colors: CSS variables at the top of `styles.css` (`--blue`, `--slate`, `--gold`, …).
- Photos: replace files in `assets/img/` and `assets/gallery/`.
- Music: replace `assets/audio/wedding-theme.mp3` (royalty-free, Mixkit license).
- Film: replace `assets/video/film.mp4` and `film-poster.jpg`.

## Regenerate assets / PSD
- `python3 gen_edges.py` rebuilds the gold edge ornaments (SVG) in `assets/`.
- `python3 build_psd.py` re-renders the layered PSD (needs the local server running).

Placeholders: Aditya & Sravani · 14 Dec 2026 · Hyderabad.
