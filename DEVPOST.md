# Devpost submission text for Haqq

## Title

Haqq: Know your rights. Learn. Stay safe. Be healthy.

## Tagline

One free app for Pakistani girls: your rights, your health, your education and your safety, in one place.

## The problem

A Pakistani girl's problems are connected, but every tool built for her handles only one of them.

- 22.8 million children aged 5 to 16 are out of school in Pakistan, and 53% of them are girls (UNICEF).
- Only 13% of girls are enrolled by grade 9, and about 59% drop out between grades 6 and 9 (The Lancet Regional Health Southeast Asia, 2022).
- 18.3% of women aged 20 to 24 were married before 18 (Pakistan Demographic and Health Survey 2017-18). Only 13% of married girls complete secondary education, compared with 44% of unmarried girls (UNICEF).
- About 60 million women of reproductive age live in Pakistan, and only about 4 million use sanitary napkins (UNICEF 2022). 55% of girls in a five-school survey missed class during their periods (The Lancet, 2022).
- More than 80% of women faced harassment in public places, yet 90.3% do not consider sexual harassment a crime (UN Women and INL Women's Safety Audit, 2021). The conviction rate for violence-against-women cases is around 2%.
- Pakistan ranked 148 of 148 on the World Economic Forum Global Gender Gap Index 2025, with a parity score of 56.7%.
- Female literacy is about 49% (Government of Pakistan, January 2025).

A girl who drops out is more likely to be married too young. A girl married too young does not finish school, does not know her rights, does not know the helplines, and cannot get health answers in her own language. The health app does not know the law. The scholarship site does not know the helpline. Nothing connects them.

## The solution

Haqq (Urdu "حق", meaning "right" and "truth") is one free app that covers all four hackathon tracks at once:

1. **Women's Health and Wellness.** A period and health guide in English, Roman Urdu and Urdu (cycle basics, safe cloth washing, anaemia and iron, pregnancy basics, danger signs), plus a Q and A that answers only from verified content and shows its source. Private, offline, no account.
2. **Education and Opportunity.** A girls' scholarship finder with deadline, eligibility, funding and official link, including the Scotland Pakistan Scholarships, HEC Need-Based Scholarship, PEEF and Honhaar, plus free programmes such as e-Learn She Earn and DigiSkills, short free learning paths, and a "stay in school" page with the real numbers and what to do if the family pressures marriage.
3. **Safety and Accessibility.** A helpline directory by province with one-tap calling (Punjab 1043, Sindh 1094, 1099, Police 15, Rescue 1122, FOSPAH, DRF Cyber Harassment Helpline and more), law cards in plain language with exact articles and sections (Constitution Articles 25, 25A, 26, 34, 35, 37; Penal Code Sections 509, 354, 354A, 366A, 506, 294), and a step-by-step "what to do if harassed" guide. Discreet mode and a quick exit button protect girls on shared phones.
4. **Advocacy and Social Impact.** A "Know your numbers" dashboard of verified statistics as shareable fact cards, a child-marriage law checker (pick your province, see the legal age and the exact law, including the new 2026 Punjab and 2025 ICT and Balochistan laws), an Islamic rights section with exact Quran and hadith references, and a "report a barrier" note saved only on her own phone.

## How it was built

- Frontend: React 18 + Vite 6. Backend: Node.js + Express 4, serving the API and the built frontend.
- All content lives in verified JSON files, one per section, with English, Roman Urdu and Urdu text, loaded into a SQLite database (13 statistics, 17 helplines, 28 law entries, 5 health topics, 6 health Q and A entries, 6 programmes, 4 scholarships, 2 learning paths, 10 Islamic rights sections). Every row keeps its source, and 14 headline laws link to their official source: the Constitution on sindhlaws.gov.pk, the Penal Code on pakistancode.gov.pk, and the Sindh and Balochistan child-marriage acts on their official sites.
- The AI assistant is a small floating button that opens a chat panel. It uses TF-IDF retrieval over the database (no local model, no download) and answers only from verified content, with sources shown, in English, Roman Urdu or Urdu. Out-of-scope questions are refused instead of answered. An optional free Groq key turns on LLM mode; without it the assistant answers from the database offline. The assistant also works offline in the app itself through the built-in Q and A when the server is unreachable.
- Privacy-first security: no accounts, no server-side storage of any girl's personal data, messages or identity, and the assistant chat is stateless. The server has security headers, rate limiting (60 requests a minute on the assistant), input validation that blocks SQL injection and prompt-injection attempts, and token-gated admin endpoints. An optional PIN lock (SHA-256 hash stored only on her own device) locks the app behind a plain generic passcode screen.
- No paid APIs, no accounts, no tracking. Offline-first: all content is bundled into the app, and nothing is stored anywhere except the user's own note in localStorage on her own device.
- Original Haqq logo: a soft pink and lavender SVG wordmark "HAQQ" plus Urdu "حق" with the Urdu letter ح in a rounded gradient petal. The app is designed in soft pink, blush, rose, warm cream and lavender with deep plum text, and every section has its own hand-drawn animated illustration of a girl: a graduate with a book for Education, a lawyer holding the scales of justice for Safety, a girl with a stethoscope for Health, and a girl with a megaphone for Advocacy.
- 75 automated tests pass: the assistant returns sourced answers in English and Roman Urdu and refuses out-of-scope questions, retrieval returns the right source for sample questions, the law checker returns the correct age and law for each province, helpline data has valid `tel:` numbers and no empty fields, the database row counts match the verified content, and the security tests cover admin auth, rate limiting, SQL and prompt-injection blocking.

## What makes it different

- **Four tracks in one.** Health, education, safety and advocacy are one connected problem for a Pakistani girl, so Haqq treats them as one app.
- **Every fact is cited.** Each statistic, law and helpline shows its source. Where a detail could not be verified, the app says so instead of guessing. No invented numbers, deadlines, laws or contacts.
- **Built for shared phones.** Discreet mode turns the app into a plain Notes screen, and quick exit jumps to a neutral screen instantly. No account, no history on a server, nothing uploaded. An optional PIN lock guards the app on a shared phone, and the server stores nothing about any girl.
- **A real assistant, not a demo.** The assistant answers from a real database of verified laws, helplines, health guidance and scholarships, with sources, and refuses what it cannot verify instead of guessing.
- **Citation-checked answers.** The health Q and A can only answer from the verified content in the app. It refuses anything outside that scope rather than guessing about a girl's health.
- **Her own language.** English, Roman Urdu and Urdu across the UI and key content, because health and law answers are useless if a girl cannot read them.

## What is next

Re-verify every helpline number before a public release, have a native Urdu speaker review the translations, and expand the verified Q and A content with a doctor-reviewed health section and a lawyer-reviewed law section.

## Disclaimer

Haqq gives general information only. It is not legal or medical advice. In an emergency call 15 or 1122.
