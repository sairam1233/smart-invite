# Baby Birthday Invitation Website — v2 "Sunny Carnival" (Ages 1–2)

A bigger, brighter second version of the baby birthday invitation template with a new teal/coral/sunshine color theme, background music, Google Maps, and extra sections.

## What's new in v2
- **New color theme** — "Sunny Carnival": teal, coral, and sunshine yellow (v1 was pink/blue pastel).
- **Bigger sections** — larger typography, taller padding, full-width alternating backgrounds.
- **Background music** 🎵 — an original music-box rendition of *Twinkle Twinkle Little Star* (generated for this template, no license issues). Starts when the invitation opens; floating toggle button to mute/unmute.
- **Google Maps** — embedded venue map + "Open in Google Maps" button.
- **Upgraded opening screen** — twinkling star field, spinning sun, drop-in badge, letter-pop title, shaking gift button, 6 floating balloons, confetti burst.
- **New sections**: Aarav's First Year (milestone timeline), Fun Facts, The Big Day Plan (party schedule), Wishes Wall (visitors add wishes; saved in localStorage).
- New vectors: sun, elephant, pinwheel, teal & coral balloons.

## All features
- Opening-screen animation, hero animation, scroll-triggered reveals, live countdown timer
- Sections: Opening screen, Hero, Countdown, Milestones timeline, Fun Facts, Party Details, Schedule, Gallery, Location (Google Maps), Wishes Wall, RSVP, Footer
- Fully mobile-responsive; respects `prefers-reduced-motion`

## Structure
```
index.html          — all sections
css/style.css       — theme + animations
js/main.js          — opening screen, music, countdown, reveals, wishes wall, confetti, RSVP
assets/             — 19 SVG vectors + 6 baby photos
assets/audio/       — twinkle-music-box.mp3 (original recording)
screenshots/        — verified screenshots of every section (desktop + mobile) and every vector
```

## Customization
- **Name / texts**: edit `index.html`.
- **Party date**: `PARTY_DATE` in `js/main.js` + the date text in countdown/details.
- **Venue / map**: change the address in the two Google Maps URLs in the Location section (`output=embed` iframe and the `maps/search` link).
- **Music**: replace `assets/audio/twinkle-music-box.mp3` with any mp3.
- **Photos**: replace `assets/photo1.jpg` … `photo6.jpg`.
- **Colors**: tweak the CSS variables at the top of `css/style.css`.

## Run
Open `index.html` in a browser, or serve:
```
python3 -m http.server 8000
```
Note: the Google Maps embed needs an internet connection.

## Credits
Baby photos from Unsplash (free license). All vectors and the music track are original.
