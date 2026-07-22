# Baby Birthday Invitation Website Template (Ages 1–2)

A cheerful, fully mobile-responsive birthday invitation website template for babies aged 1–2 years.

## Features
- **Opening-screen animation** — letter-pop title, bouncing cartoon baby, floating balloons, and an "Open Invitation" button with confetti burst.
- **Hero section animation** — staggered fade-up entrance, wiggling "ONE", twinkling stars, drifting clouds, floating balloons, bouncing teddy & duck.
- **Scroll-triggered animations** — every section reveals with a smooth fade-up as you scroll (IntersectionObserver).
- **Countdown timer** — live days/hours/minutes/seconds countdown to the party date.
- Sections: Opening screen, Hero, Countdown, Story ("One Year of Wonder"), Party Details, Gallery, RSVP form, Footer.
- Fully responsive (mobile-first breakpoints), respects `prefers-reduced-motion`.

## Structure
```
index.html        — all sections
css/style.css     — styles + animations
js/main.js        — opening screen, countdown, scroll reveals, confetti, RSVP
assets/           — 12 hand-made SVG vectors + 6 baby photos
screenshots/      — verified screenshots of every section and every vector asset
```

## Customization
- **Name / texts**: edit directly in `index.html`.
- **Party date**: change `PARTY_DATE` at the top of `js/main.js` and the date text in the countdown/details sections.
- **Photos**: replace `assets/photo1.jpg` … `photo6.jpg` with your own baby photos (any size; they are cropped automatically).
- **Colors**: tweak the CSS variables at the top of `css/style.css`.

## Run
Just open `index.html` in a browser, or serve the folder:
```
python3 -m http.server 8000
```

## Credits
Baby photos from Unsplash (free license). All vector graphics are original SVGs included in `assets/`.
