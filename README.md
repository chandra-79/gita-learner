# Gita Learner

Read, recite and remember all 701 verses of the Bhagavad Gita. Static site, no build step for the app, works offline.
Home: https://gita-learner.chandralanka.com/

- **Read** one verse at a time, in Devanagari, Roman or nine other scripts, with Annie Besant's English (1922).
- **Recite** covers more of the verse at each step until only the first letters are left.
- **Review** brings learnt verses back after 1, 3, 7, 14, 30, 60 and 120 days.
- **Today** has a verse of the day, reading progress and calendar, saved and recently read verses, four reading plans, a quiz and the story of the Gita.
- **Search** in English, Sanskrit or plain Roman letters, or by number.

Notes, saved verses and the review list stay in the reader's browser. Saved verses and notes from the first version are brought over.

| Path | What it is |
|---|---|
| `app.js`, `style.css`, `look.js`, `index.html` | the app |
| `art.js` | the 18 chapter pictures and the progress lotus, drawn by code |
| `about.js` | the story of the Gita, the intro tour and the “see also” links |
| `strings.js` | interface words in 13 languages (drafts, except English) |
| `data/` | generated text; do not edit by hand |
| `tools/` | the source text and the program that makes `data/` |
| `docs/TEXT.md` | sources and every changed reading |
| `sw.js` | offline copy; change `VERSION` with each release |

`npm test` checks the text. `npm run build` remakes `data/`. `npm run dev` serves the site locally.

The site is published through a Cloudflare Worker, not GitHub Pages. The fonts are under the SIL Open Font License.
