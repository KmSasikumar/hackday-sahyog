# Sahyog — Spec (Kiro-style)

> Written spec-first, the way I work in Kiro: requirements → design → tasks, then build against it.
> I authored this spec before writing code and checked the finished app against every requirement.

## 1. Requirements

**Problem.** When someone in a neighbourhood needs help — food after flooding, blood for a surgery,
a ride to dialysis — the request usually travels through scattered WhatsApp forwards. Nobody knows
who is nearby, who is free, or whether the request was ever fulfilled. Willing volunteers exist;
coordination doesn't.

**Users.** (a) Requesters: individuals, RWAs, NGOs posting a need. (b) Volunteers offering time/skills.
(c) Coordinators who need to see what is open, overdue, and resolved.

### User stories & acceptance criteria

1. **Post a request.** As a requester, I can post a need with category (food / medical / shelter /
   transport / education / blood), urgency (critical / high / medium / low), area, and number of
   people affected. *AC: invalid input (short title, missing area/name, people < 1) is rejected with
   a clear message; a valid request appears immediately and survives reload.*
2. **Offer help.** As a volunteer, I can register with the categories I cover, my area, availability
   (available / busy / offline) and weekly capacity. *AC: I then appear in matches for my categories.*
3. **Transparent matching.** As a coordinator, I see volunteers ranked for a request with a 0–100
   score and its full breakdown — category fit 40, distance 30 (haversine, full marks at 0 km,
   zero at 15 km), availability 15, reliability 10, capacity 5. *AC: wrong-category and offline
   volunteers are excluded; closer volunteers outrank farther ones, all else equal.*
4. **Lifecycle.** Every request moves open → matched → in-progress → resolved (un-matching allowed).
   *AC: skipping stages or reopening a resolved request is impossible in logic and UI; every
   transition is timestamped in history.*
5. **Urgency deadlines (SLA).** Critical 2h, high 8h, medium 24h, low 72h. *AC: cards show time left,
   "due soon" under 25% remaining, and a breached badge once overdue; resolved never breaches.*
6. **Find requests fast.** Search by text; filter by category/status/urgency; sort by waiting
   longest (default — nobody waits unseen), most urgent, or newest.
7. **Impact analytics.** Live stats (open, in help, resolved + rate, people helped, volunteers
   available, avg. resolve time, overdue count), requests-by-category bars, status donut (SVG).
8. **Works anywhere, for everyone.** No build step, no backend; responsive; keyboard accessible
   (skip link, focus rings, labelled controls, aria-live toasts, native `<dialog>`).

## 2. Design

- **Warm light theme** (cream/terracotta/teal, serif display type) — deliberately human, not a
  dark ops dashboard: this is a community product people should trust at a stressful moment.
- **Pure logic core** (`logic.js`): scoring, lifecycle, SLA, filtering, stats, validation — no DOM,
  no storage. Same file runs in the browser and under `node --test`.
- **Thin UI layer** (`app.js`): renders from state, persists to `localStorage` (seeded demo data),
  all user text HTML-escaped.
- Design direction was critiqued against a Stitch-style layout pass (hero + "how matching works"
  card, stat strip, card grid) before building; final UI is hand-written CSS.

```mermaid
flowchart LR
  R[Requester] -->|posts need| UI[Sahyog UI<br/>index.html + app.js]
  V[Volunteer] -->|offers help| UI
  UI --> L[logic.js<br/>scoring · lifecycle · SLA · stats]
  UI <--> S[(localStorage<br/>seeded demo state)]
  L --> M[Ranked matches<br/>with score breakdown]
  M --> UI
```

## 3. Tasks (all done)

- [x] Domain logic + unit tests (matching, lifecycle, SLA, stats, filter, validation)
- [x] Request/volunteer forms with validation, toasts, persistence
- [x] Matching detail view with per-factor score bars; one-click match
- [x] Search/filter/sort, SLA + urgency badges, lifecycle stepper
- [x] Impact stats + SVG charts; volunteer directory
- [x] Headless-Chromium verification: create → reload → persists, zero console errors, screenshots
- [x] Deploy to GitHub Pages; README with architecture + AI-tools disclosure

## 4. Future work

Real backend + auth, phone/WhatsApp notifications, map view, verified NGO accounts,
reliability computed from actual completions, multi-language (Telugu/Hindi) UI.
