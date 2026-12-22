# 3D Temple invitation: design and plan

Date: 2026-12-22. Status: in progress, local only (nothing committed or deployed).

## Goal
A premium wedding invitation to sell to many couples, and the first design in a new
**3D Experience** category that later 3D samples can join. Guest experience comes first:
easy to understand, quick to open, smooth on phones, important details easy to find.

## Decided by the owner
- **Changed 2026-12-22 after seeing it:** the flat details page looked too static. Everything now happens inside the 3D temple.
- Realistic HD pictures and real movement. No flat SVG artwork.
- Sections: families, events, venue map, RSVP, music on/off, countdown, couple photos, blessings wall.
- Not chosen, so not built: add to calendar, share button.
- Category name: "3D Experience". Language: English with a Telugu switch.
- No text on the temple door. No dark/diya opening. Do not copy the reference video.

## Approaches considered
| Approach | Trade-off |
|---|---|
| 3D journey, then details page (built, rejected) | Details quick to find, but looked static |
| **Everything inside 3D (chosen)** | Always moving; the guest scrolls to reach the venue and RSVP |
| Pre-made video | Smooth, but every couple needs a new video |

## Guest journey
1. Sky, names and lanterns (first picture in well under a second)
2. Gopuram, muggu, doors open, pillared hall
3. Light the lamp: the wedding date appears
4. The silk curtain opens: the two families
5. Events: large garlanded pictures that turn towards the guest
6. Flower mandapam with fire: venue and map button
7. Couple photos swaying on marigold strings
8. Back up into the sky: blessings are glowing lanterns; a new blessing releases a new lantern

RSVP and blessing forms open as a silk card over the moving scene, because typing needs a normal box.
No menu and no language button (removed at the owner's request). The music button sits at the bottom right. Without 3D, a plain page shows the same details.

## How it is built
- `public/templates/temple-3d/`: the invitation (HTML, CSS, JavaScript, Three.js).
- `src/components/templates/WeddingTemple3D/index.tsx`: thin full-screen wrapper, as for `BabyLittleSafari`.
  It hands the couple's `invite.json` to the page, so **a new order needs only new details, not new code**.
- Opened directly from the gallery, the page shows built-in sample details. RSVP and blessings then
  clearly say it is a sample and save nothing.
- For a real client they use the existing `/api/rsvp` and `/api/wishes`.
- Category added to `src/data/templates.ts`, `TemplateShowcase.tsx`, `secret-templates/TemplateGrid.tsx`;
  template registered in `src/lib/templates.ts`.
- Only the scene near the guest is drawn, to stay smooth and save battery.
- If 3D is not available on a phone, the simple page still shows every detail.

## Checks before it is called done
- Laptop and phone sizes: every section viewed, no sideways scrolling, no console errors
- Opening still quick; 3D part still smooth
- English, and Telugu for a client with `lang: "te"`; long names; missing optional details (no photos, no music)
- RSVP and blessings: sample mode, and errors shown clearly
- Reduced-motion setting, keyboard use, readable contrast
- Type check and lint on changed files; existing designs still open

## Before the first client uses it
- Licences in `CREDITS.md` confirmed for paid use. The invitation shows no credits (owner's choice), so the CC BY list must be on a public Smart Invites page, or those models replaced, before the first client goes live
- Telugu wording checked by a Telugu reader
- Tested on a real phone
