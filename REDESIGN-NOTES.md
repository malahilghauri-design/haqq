# Haqq redesign notes — 10 Dec 2026

Redesign after the user's review of the first screenshots: the old red/black
look was rejected as looking generated and like a thriller-movie subtitle.
Only the design changed. All verified content, all copy, and all
functionality are exactly as before.

## New palette (no red, no black)

- Page: soft blush `#FDF2F6` with faint pink and lavender radial washes
- Cards: white, soft pink borders `#FBE0EC`, pink-tinted soft shadows
- Primary pink `#E85D9B`, deep pink `#C7437F` for accents and buttons
- Soft lavender `#E9E4F8` / `#7C6BB5`, peach `#FFE3CE`, mint `#DFF3E6` as
  secondary pastels for the four track themes
- Text: deep plum `#5B2A4A` headings, `#4A2B3F` body, muted `#8A6B7E`
- Header: white sticky bar, pink pill navigation, pink gradient active tab
- Emergency bar: soft pink-to-lavender gradient with plum text
- Quick exit: deep plum (still stands out, no red)
- Discreet / Notes screen: unchanged, still plain and generic on purpose

## New logo

- Rounded gradient petal (pink to lavender) with the white Urdu letter ح
- "HAQQ" in deep plum, "حق" in deep pink, "KNOW YOUR RIGHTS" in muted plum
- Updated in all four places: `public/logo.svg`, `public/mark.svg`,
  `client/public/logo.svg`, `client/public/mark.svg` (identical files)

## Animated illustrations (the centrepiece)

New file `client/src/components/Illustrations.jsx` — four hand-drawn
flat-style SVG girls, consistent style (same face, hair, skin, blush),
each with a pastel arch background, floating sparkles and hearts, a gentle
float animation, and blinking eyes:

1. **GraduateGirl** (Education): graduation cap with pink tassel, plum gown
   with pink stole, holding a lavender book; floating book and sparkles.
2. **LawyerGirl** (Safety): plum blazer with pale pink lapels, holding the
   scales of justice in a raised hand and a book in the other; floating
   document and sparkles.
3. **HealthGirl** (Health): pink dress, stethoscope, ponytail with a pink
   band, holding a pink heart; floating plus sign, heart and sparkles.
4. **AdvocateGirl** (Advocacy, also the home hero): pink top, plum skirt,
   pink headband, one hand waving, the other holding a megaphone with
   sound arcs; floating stars and hearts.

Placement: hero on the home page (AdvocateGirl), one illustration on each
track card, and one in a gradient hero band at the top of each inner page
(Health, Education, Safety, Advocacy).

## Figma-quality polish

- Rounded cards (18–28px), soft pink shadows, hover lift on track cards
- Pill buttons and chips, gradient pink call-to-action buttons
- Pastel gradient hero bands per section (pink / lavender / peach / mint)
- Page fade-up entrance, hover transitions, blinking/floating/swaying
  illustration motion (pure CSS, no JavaScript animation libraries)
- System fonts only, offline-first, as before

## What did NOT change

- All files in `content/*.json` untouched (verified 10 Dec, mtimes 13:51–13:52)
- All copy, facts, numbers, helplines, laws and sources untouched
- All functionality: trilingual switch incl. RTL Urdu, discreet mode,
  quick exit, health Q&A retrieval, law checker, scholarship finder,
  barrier report
- `DEMO-VIDEO-SCRIPT.md` needed no change (it never described the old look)
- `DEVPOST.md`: only the logo/design bullet updated to the new look
- Nothing pushed to GitHub; the `haqq` repo is still empty

## Verification

- Production build: `npm run build --prefix client` succeeds (dist rebuilt)
- Tests: **33/33 pass** (`npm test`)
- All 10 screenshots regenerated in `screenshots/` with the new design
  (home, health, education, safety, advocacy, law checker, Islamic rights,
  discreet mode, Q&A answer, Roman Urdu) and the home and health pages
  were visually inspected: pink, soft, pretty, illustrations clearly visible
- One fix made after inspection: the hero logo's Urdu حق was overlapping
  "KNOW YOUR RIGHTS"; spacing corrected and the home screenshot retaken
