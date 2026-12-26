# Haqq

**Haqq (حق, meaning "right" and "truth"). Tagline: "Know your rights. Learn. Stay safe. Be healthy."**

One free app for Pakistani girls, covering all four InnovateHER Hackathon tracks in one place:

1. Women's Health and Wellness
2. Education and Opportunity
3. Safety and Accessibility
4. Advocacy and Social Impact

A Pakistani girl's problems are connected. She drops out, is married too young, does not know her rights or helplines, and cannot get health answers in her own language. Every existing tool handles only one of these. Haqq handles all four.

## What it does

- **Home:** hero with the Haqq logo and tagline, the four tracks, and key statistics with sources.
- **Health:** period and health guide in English, Roman Urdu and Urdu, plus a Q and A that answers only from verified content and shows its source. Private, offline, no account.
- **Education:** girls' scholarship finder with deadline, eligibility, funding and official link, free digital programmes, short free learning paths, and a "stay in school" page with the real numbers and what to do if the family pressures marriage.
- **Safety:** helpline directory by province with one-tap `tel:` calling, law cards in plain language with exact articles and sections, and a step-by-step "what to do if harassed" guide. Discreet mode and quick exit.
- **Advocacy:** "Know your numbers" dashboard of verified statistics as shareable fact cards, a child-marriage law checker (pick your province, see the legal age and the exact law), an Islamic rights section with exact references, and a "report a barrier" note saved only on her own phone.

## Safety features

- **Discreet mode:** one tap turns the whole app into a plain "Notes" look.
- **Quick exit:** always visible, instantly jumps to a neutral screen with no way back from inside the app.
- **Offline-first:** all content is bundled into the app. No network calls at runtime, no accounts, nothing uploaded.
- **Private:** the only thing ever stored is the user's own "report a barrier" note, in localStorage on her own device.

## Tech stack

- Frontend: React 18 + Vite 6
- Backend: Node.js + Express 4, serves the API and the built frontend
- Content: plain JSON files in `content/`, one per section, with English, Roman Urdu and Urdu text
- Retrieval: client-side TF-IDF over the verified content, with a refusal for out-of-scope questions
- Tests: Node's built-in test runner (`node --test`), no test framework needed

## Project layout

```
haqq/
  client/            React + Vite app (src/App.jsx, src/pages/, src/lib/)
  server/            Express server (server.js)
  content/           Verified content: statistics, helplines, laws,
                     health, education, islamic-rights, strings
  public/            Original Haqq logo (logo.svg) and mark (mark.svg)
  tests/             Retrieval, law checker and content tests
  screenshots/       Screenshots of every section
  README.md          This file
  RESEARCH-NOTES.md  Every source used, and what is still unverified
  DEVPOST.md         Devpost submission text
  DEMO-VIDEO-SCRIPT.md  2 to 3 minute demo video script
```

## How to run

Requirements: Node.js 18 or newer and npm.

```bash
# 1. Install dependencies (client and server)
npm run install:all

# 2. Run the tests
npm test

# 3. Build the frontend
npm run build

# 4. Start the server (serves the app at http://localhost:3000)
npm start
```

For development with hot reload instead of steps 3 and 4:

```bash
npm run dev
```

Then open http://localhost:5173.

## API

- `GET /api/health` returns `{ "status": "ok", "app": "haqq", "version": "1.0.0" }`
- `GET /api/content/:name` returns one verified content file as JSON. Allowed names: `statistics`, `helplines`, `laws`, `health`, `education`, `islamic-rights`, `strings`.

## Tests

`npm test` runs 75 tests in six files (rechecked 26 December 2026, all passing):

- `tests/retrieval.test.js` (17 tests): the Q and A returns the right source for 9 sample in-scope questions (plus one Roman Urdu question) and refuses 6 out-of-scope questions and empty questions.
- `tests/lawChecker.test.js` (10 tests): the law checker returns the correct minimum age and law for each of the five verified provinces, marks Gilgit-Baltistan and Azad Jammu and Kashmir as unverified, and returns null for an unknown province.
- `tests/content.test.js` (6 tests): every helpline has a valid `tel:` number and no empty fields, emergency numbers are present, every statistic and health item carries a source, no scholarship prints an unverified deadline, and no em dash or en dash appears in any user-facing content string.
- `tests/security.test.js` (19 tests), `tests/rag.test.js` (20 tests) and `tests/db.test.js` (3 tests): security headers and input rejection, sourced answers and refusals, and seeded verified sources.

## Language

The language switch (English / Roman Urdu / Urdu) changes the UI and key content. Content falls back to English where a translation is not provided. Urdu switches the page direction to right-to-left.

## Disclaimer

Haqq gives general information only. It is not legal or medical advice. In an emergency call 15 or 1122.

## Status

See `RESEARCH-NOTES.md` for sources and open verification items, `docs/CLAIMS_LEDGER.md` for claim evidence and `docs/EVALUATION-AND-USAGE.md` for evaluation, limits and reproducibility. No users, revenue, accuracy benchmark or real world impact is claimed. Translations are not native reviewed and some legal items remain unverified, as listed in `RESEARCH-NOTES.md`.

## Screenshots

<p align="center">
  <img src="screenshots/01-home.png" alt="Home" width="220">
  <img src="screenshots/02-health.png" alt="Health" width="220">
  <img src="screenshots/03-education.png" alt="Education" width="220">
  <img src="screenshots/04-safety.png" alt="Safety" width="220">
  <img src="screenshots/05-advocacy.png" alt="Advocacy" width="220">
</p>
<p align="center">
  <img src="screenshots/06-law-checker.png" alt="Law checker" width="220">
  <img src="screenshots/07-islamic-rights.png" alt="Islamic rights" width="220">
  <img src="screenshots/08-discreet-mode.png" alt="Discreet mode" width="220">
  <img src="screenshots/09-qa-answer.png" alt="Q and A answer" width="220">
  <img src="screenshots/10-roman-urdu.png" alt="Roman Urdu" width="220">
</p>
