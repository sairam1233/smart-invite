# Baby Birthday Invitation — v3 "A Night Under the Stars" (Ages 1–2)

A completely new invitation website — nothing shared with v1/v2: new color scheme, new layout, new design language, new animations, new vectors, new photos, new music.

## Design
- **Theme**: dreamy night sky — deep indigo, lavender, moon-gold and blush (v1 was pink/blue pastel, v2 was teal/coral carnival).
- **Fonts**: Fredoka + Nunito (previous versions used Baloo 2 + Quicksand).
- **Layout**: sticky top navigation, split hero (text left / circular moon-framed photo right), curved SVG wave dividers, alternating dark-night and cream sections, glassmorphism cards on dark, ticket-style details card, horizontally scrolling polaroid gallery.

## Animations (all new)
- **Opening screen**: typewriter line ("Twinkle twinkle little star…"), moon rising from below, word-by-word title, glowing "2" medallion, hot-air balloon drifting up, star field — closes with an **iris circle reveal** (not a fade).
- **Hero**: shooting stars flying across, mouse-parallax star field, floating hot-air balloon, rocking polar bear, spinning sparkles.
- **Scroll animations**: four reveal variants (fade-up, slide-left, slide-right, zoom).
- **Countdown**: circular SVG progress rings (days/hours/min/sec) instead of number boxes.
- **Letter section**: typewriter effect triggered on scroll.
- **Stardust burst**: golden stars + dust particles (not rectangle confetti).
- Swaying lanterns, bobbing wish lanterns, sticky rocket in the journey timeline.

## Sections
Opening → Hero → Countdown rings → Invitation letter → Meera's Journey (milestone path) → Polaroid gallery (drag/scroll) → Ticket details + notes → Venue with Google Maps embed + link → Wishes-to-the-stars lantern wall (localStorage) → RSVP → Footer.

## Music
`assets/audio/brahms-lullaby.mp3` — an original celesta-style rendition of Brahms' Lullaby (public-domain melody, generated for this template). Plays on opening; toggle in the nav (♪).

## Assets
13 brand-new SVG vectors: moon, sparkle, shooting star, hot-air balloon (with bunny), rocket, sleepy owl, toy giraffe, night cloud, sleeping-baby-on-moon, lantern, polar bear hugging star, carousel, star garland, milk bottle. 7 baby/family photos (all different from v1/v2, Unsplash/Pexels free license).

## Customization
- Name/date/texts: `index.html`; countdown date: `PARTY_DATE` in `js/main.js`.
- Venue map: edit the two Google Maps URLs in the Venue section.
- Photos: replace `assets/pic1.jpg` … `pic7.jpg`.
- Colors: CSS variables at the top of `css/style.css`.

## Run
Open `index.html`, or `python3 -m http.server 8000`. (Maps embed needs internet.)
