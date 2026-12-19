# Sahyog — Community Help & Relief Coordination

**Live:** https://kmsasikumar.github.io/hackday-sahyog/
**Built by me, Sasi Kumar Yadav, for Hackday 2.0 (19–20 Dec 2026).**

![Sahyog home](screenshots/01-home.png)

## The problem I picked

When someone in my neighbourhood needs help — cooked food after waterlogging, O+ blood for a
surgery tomorrow, a ride to dialysis three times a week — the request travels through scattered
WhatsApp forwards. Nobody knows who is nearby, who is actually free, or whether the need was ever
met. The volunteers exist. The coordination doesn't. I built Sahyog (सहयोग — "help, together") to
be that coordination layer.

## My solution

- **Ask for help** in under a minute: category (food, medical, shelter, transport, education,
  blood), urgency, area, how many people are affected.
- **Offer help** as a volunteer: what you can do, where you are, when you're available.
- **Transparent matching** — every request ranks nearby volunteers with a 0–100 score whose full
  breakdown anyone can inspect: category fit 40, distance 30, availability 15, reliability 10,
  capacity 5. No black box deciding who gets helped first.
- **A visible lifecycle** — open → matched → in-progress → resolved — with an urgency deadline on
  every request (critical 2h, high 8h, medium 24h, low 72h) so nothing silently goes stale.
- **Impact analytics** — people helped, resolution rate, average time to resolve, overdue count,
  plus category/status charts, so an NGO or RWA can see the whole picture at a glance.

![Matching detail with score breakdown](screenshots/03-match-detail.png)

## Architecture

Static, no-build, no backend — it runs anywhere, including a phone on a weak connection during
an actual emergency. All domain logic lives in one pure module that I unit-test in Node and load
unchanged in the browser.

```mermaid
flowchart LR
  R[Requester] -->|posts need| UI[Sahyog UI<br/>index.html + app.js + styles.css]
  V[Volunteer] -->|offers help| UI
  UI --> L[logic.js<br/>scoring · lifecycle · SLA · filter · stats]
  UI <--> S[(localStorage<br/>seeded demo state)]
  L --> M[Ranked matches<br/>with score breakdown]
  M --> UI
  T[node --test] --> L
```

| File | What it does |
|---|---|
| `index.html` | Semantic page: hero, stats, requests, impact, volunteers, dialogs |
| `styles.css` | Warm light theme, responsive grid, badges, lifecycle stepper |
| `logic.js` | Pure domain logic — matching score, lifecycle rules, SLA, stats (browser + Node) |
| `app.js` | Rendering, forms, persistence (localStorage, seeded), toasts |
| `tests/logic.test.js` | 9 unit tests over the logic core |
| `KIRO-SPEC.md` | My spec: requirements, design, tasks |

## Features

- Create request + offer-help forms with validation and instant feedback (toasts)
- Search, category/status/urgency filters; sort by waiting-longest, urgency, or newest
- One-click matching from the ranked list; lifecycle advance from card or detail view
- SLA badges (time left / due soon / breached), urgency + status badges, progress stepper
- SVG impact charts (category bars, status donut) computed live from state
- Persistence across reloads; one-click demo reset
- Accessible: skip link, focus-visible rings, labelled controls, aria-live toasts, native dialogs
- Fully responsive — verified at desktop and mobile widths

## Stack

Vanilla HTML/CSS/JavaScript. Zero dependencies, zero build step. Node's built-in test runner.
GitHub Pages hosting.

## Run it yourself

```bash
git clone https://github.com/KmSasikumar/hackday-sahyog.git
cd hackday-sahyog
python3 -m http.server 8000   # or just open index.html
node --test tests/logic.test.js
```

## How I built it — AI tools disclosure

I used AI tools openly, as the hackathon encourages, and I directed every step:

- **Kiro-style spec first:** I wrote the requirements/design/tasks spec in `KIRO-SPEC.md` before
  code and built against it, checking each acceptance criterion at the end.
- **Google Stitch-style design critique:** I explored the layout direction (warm light theme,
  hero + "how matching works" card, stat strip, card grid) as a design pass, then hand-wrote the
  final CSS to match the chosen direction — the shipped UI is my own code, not an export.
- **Codex-style build/test loop:** I generated and iterated the implementation with AI assistance,
  then verified it myself: 9/9 unit tests pass, and a headless-Chromium run creates a request
  through the real UI, reloads, and confirms it persisted with zero console errors
  (see `screenshots/`).

The product decisions — transparent scoring weights, urgency SLAs, "waiting longest first" as the
default sort — are mine, and I can defend every one of them.

## What's next

Real backend + accounts, WhatsApp/SMS notifications when you're matched, a map view, verified NGO
profiles, reliability computed from real completions, and Telugu/Hindi UI for the people who need
it most.

## Tools I used
- **Google Stitch:** Sahyog design system (warm editorial, terracotta/cream): https://stitch.google.com/projects/2952134973947375319
- **Kiro:** Build-with-spec session (requirements/design/tasks): https://app.kiro.dev/session/46f45e36-5da6-4341-8ca8-aff322e53449
- **Codex / Muse:** build, tests (9/9), headless verification.
