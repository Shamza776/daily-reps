# Daily reps

A small, installable web app that keeps me consistent while I prepare for AI engineering roles. Every weekday it gives three short tasks:

- **Build** (45 min): a hands-on AI engineering exercise
- **Code** (30 min): one LeetCode problem, grouped by pattern
- **Talk** (15 min): one interview question to answer out loud

It tracks a streak, shows the whole plan as a calendar, and has a mock interview screen that builds a feedback prompt you can paste into an AI assistant.

## The plan

43 practice days over two months (weekends and chosen days off are rest days and never break the streak):

| Week | Theme | Coding pattern |
|---|---|---|
| 1 | LLM APIs and prompting | Arrays and hashing |
| 2 | Embeddings and RAG | Two pointers, sliding window |
| 3 | Evals and reliability | Stacks, binary search |
| 4 | Agents and tool use | Linked lists, trees |
| 5 | Transformers and ML fundamentals | Graphs |
| 6 | Fine-tuning and serving | Heaps, intervals |
| 7 | LLMOps and AI system design | Dynamic programming |
| 8 | Capstone and mock interviews | Mixed review |
| + | Final review (3 days) | Redo hard problems |

The last day of each week is a ship day: push a small project to GitHub.

## Install on your phone

Open the GitHub Pages link for this repo on your phone, then:

- **Android (Chrome):** menu ⋮ → *Add to Home screen* / *Install app*
- **iPhone (Safari):** Share → *Add to Home Screen*

It opens full screen like a normal app and works offline.

## Updates

Every push to `main` redeploys to GitHub Pages through `.github/workflows/pages.yml`. The service worker (`sw.js`) fetches from the network first, so the installed app picks up the new version the next time it is opened online. No app store, no reinstall.

## Your data

Progress lives in your browser's local storage on that device. Nothing is sent anywhere. Use **Plan → Settings → Download backup** to save it and **Restore from file** on a new phone.

## Customise

- Curriculum, coding problems and interview questions: `js/plan.js`
- Start date and days off: in the app under **Plan → Settings** (defaults in `js/app.js`)
- Look and feel: `css/style.css`

## Run locally

It's plain HTML, CSS and JavaScript with no build step:

```sh
python3 -m venv .venv && source .venv/bin/activate
python -m http.server 8000
# open http://localhost:8000
```
