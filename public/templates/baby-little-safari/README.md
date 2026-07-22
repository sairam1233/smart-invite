# Baby Birthday Invitation — v4 "Leo's Little Safari" (Ages 1–2)

A fourth fully unique version — nothing shared with v1/v2/v3: new color scheme, layout, design language, animations, vectors, photos and music.

## Design
- **Theme**: jungle safari adventure — earthy sand, deep jungle green, terracotta, coral and sunny yellow (v1 pastel pink/blue, v2 teal carnival, v3 dark night-sky).
- **Fonts**: Lilita One + Poppins (all previous versions used different pairs).
- **Layout**: left side-dot navigation, arch-shaped photo frames, zigzag section divider, scrolling marquee banner, alternating sand/jungle-green sections, wooden signpost details, safari-passport RSVP, arch masonry gallery.

## Animations (all new)
- **Opening screen**: two jungle curtains that **slide apart** like theatre curtains (v1 fade, v2 scale, v3 iris), bouncing lion cub, pop-in title, swinging rope-pull button, swaying vines.
- **Hero**: monkey swinging on the arch frame, tilting toucan, butterfly flying a looping path, breathing monstera leaves, stomping "ONE".
- **Marquee**: infinitely scrolling announcement banner.
- **Countdown**: wooden **flip cards** with a flip tick animation (v1/v2 boxes, v3 progress rings).
- **Scroll reveals**: pop/tilt/slide variants with bouncy easing.
- **Leaf confetti**: falling, swaying leaves (v1/v2 rectangles, v3 stardust).
- Driving jeep across the footer road, bobbing leaf wish notes, drum-beat music button.

## Sections
Curtain opening → Arch hero → Marquee → Flip countdown → Meet the Explorer (stamps) → Expedition Trail schedule → Arch gallery → Base Camp briefing (signpost + Google Maps embed/link) → Leaf wish wall (localStorage) → Safari Passport RSVP → Footer with driving jeep.

## Music
`assets/audio/safari-marimba.mp3` — an original marimba rendition of "Itsy Bitsy Spider" (public-domain melody, generated for this template). Starts on entry; toggle with the 🥁 button.

## Assets
15 brand-new SVG vectors: lion cub, monkey on vine, toucan, party hippo, butterfly, monstera leaf, safari jeep, paw print, tent, hanging vine, binoculars, jungle drum, snail, leaf-flag rope, baby explorer. 6 baby/family photos (all different from v1–v3, Pexels free license).

## Customization
- Name/date/texts: `index.html`; countdown date: `PARTY_DATE` in `js/main.js`.
- Venue map: edit the two Google Maps URLs in the Base Camp section.
- Photos: replace `assets/img1.jpg` … `img6.jpg`.
- Colors: CSS variables at the top of `css/style.css`.

## Run
Open `index.html`, or `python3 -m http.server 8000`. (Maps embed needs internet.)
