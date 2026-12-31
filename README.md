# Daily reps

A small, installable web app that keeps me consistent while I prepare for AI engineering roles. Every weekday it gives three short tasks:

- **Build** (45 min): a hands-on AI engineering exercise
- **Code** (30 min): one LeetCode problem, grouped by pattern
- **Talk** (15 min, weekly): one interview question to answer out loud

It also includes:

- **Hints and reading** for every task: a hint for each build task, a reading list for each week, a nudge for each coding problem and tips on structuring each type of interview answer.
- **Learned something else**: did background reading or a course instead of the day's task? Say it (voice typing in Chrome and Edge) or type it, then tick it. It counts as practice that day and keeps the streak. You can go back and tick earlier days too. The day's own tasks stay in Catch up.
- **Catch up**: tasks you don't finish are never lost. They're saved in a Catch up list, and one is suggested each day as optional extra work. Doing one counts as practice that day.
- **Weekly interview prep**: the Talk task is on the first practice day of each week. Mock is there anytime.
- **Optional quiz with rewards**: a gentle daily nudge of 5 to 10 questions, with no streak to lose. Quick 5, Go for 10, or Keep going with no limit. 290 questions (`js/learn.js`, `js/quizbank.js`, `js/quizbank2.js`), and you never get a repeat while there are unseen ones. Each answer has an Ask Claude button from a bank of 120 questions (`js/learn.js` and `js/quizbank.js`), mixing the current week with review of past mistakes. Missed questions come back at the end of the lesson. You earn XP, combo bonuses, levels, a daily XP goal, a quiz streak, badges and confetti. All of it is worked out from per-day records, so it syncs too.
- **Mock interviews**: speak your answer (voice typing in Chrome and Edge) or type it, then copy a ready-made feedback prompt into Claude.
- **A journal**: a note for each day, collected in the Journal tab, where you can search them and export them as Markdown.
- A streak, a calendar of the whole plan, and optional sign-in so progress syncs across devices.

## The plan

60 practice days, from Mon 21 Dec 2026 to Tue 16 Mar 2027. Weekends and chosen days off are rest days and never break the streak (if you learn something on one anyway, it adds a day):

| Week | Theme | Coding pattern |
|---|---|---|
| 1 | LLM APIs and prompting | Arrays and hashing |
| 2 | Embeddings and RAG | Two pointers, sliding window |
| 3 | Evals and reliability | Stacks, binary search |
| 4 | Agents and tool use | Linked lists, trees |
| 5 | Transformers and ML fundamentals | Graphs |
| 6 | Fine-tuning and serving | Heaps, intervals |
| 7 | LLMOps and AI system design | Dynamic programming |
| 8 | Multimodal and voice | Backtracking |
| 9 | Shipping AI to production | Greedy |
| 10 | Advanced RAG and multi-agent | Advanced graphs |
| 11 | Capstone and mock interviews | Mixed review |
| 12 | Final review (5 days) | Redo hard problems |

The last day of each week is a ship day: push a small project to GitHub.

## Install on your phone

Open the GitHub Pages link for this repo on your phone, then:

- **Android (Chrome):** menu ⋮ → *Add to Home screen* / *Install app*
- **iPhone (Safari):** Share → *Add to Home Screen*

It opens full screen like a normal app and works offline.

## Updates

Every push to `main` redeploys to GitHub Pages through `.github/workflows/pages.yml`. The service worker (`sw.js`) fetches from the network first, so the installed app picks up the new version the next time it is opened online. No app store, no reinstall.

## Your data and sync

Progress is always saved on the device first, so the app works offline. Signing in under **Plan → Sync across devices** (an emailed sign-in link, no password) also saves it to your own account and keeps your phone and laptop in step. For each day, the most recent change wins, so ticking tasks on two devices doesn't overwrite either one.

Without signing in, nothing leaves the device. **Plan → Settings → Download backup** and **Restore from file** still work either way.

### Setting up sync (for your own copy)

Sync uses a free [Supabase](https://supabase.com) project:

1. In the Supabase SQL Editor, run `supabase/schema.sql`. It creates one `progress` row per person, protected by row-level security.
2. Under Authentication → URL Configuration, set the Site URL to your GitHub Pages address and add it to the Redirect URLs.
3. Put your project URL and publishable key in `js/config.js`. The publishable key is meant to be public, because row-level security does the protecting.

Supabase's built-in email only sends to members of your Supabase team, two emails an hour. To let anyone sign in, add a custom SMTP provider (Authentication → Emails → SMTP Settings) or turn on GitHub sign-in (`GITHUB_LOGIN` in `js/config.js`).

## Customise

- Curriculum, coding problems and interview questions: `js/plan.js`
- Reading links, hints and quiz questions: `js/learn.js`
- Start date and days off: in the app under **Plan → Settings** (defaults in `js/app.js`)
- Sync settings: `js/config.js`, sync logic: `js/sync.js`, database: `supabase/schema.sql`
- Look and feel: `css/style.css`

## Run locally

It's plain HTML, CSS and JavaScript with no build step:

```sh
python3 -m venv .venv && source .venv/bin/activate
python -m http.server 8000
# open http://localhost:8000
```
