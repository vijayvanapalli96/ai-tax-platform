# AI Tax Platform — Case Study Prototype

A clickable prototype for an AI-powered client + CPA tax platform, built from scratch for the
AI Engineer case study. It covers all ten challenges in **one coherent app**, not ten separate demos.

**Live demo:** https://vijayvanapalli96.github.io/ai-tax-platform/
**Video walkthrough:** [walkthrough.mp4](https://github.com/vijayvanapalli96/ai-tax-platform/blob/main/walkthrough.mp4) (plays in the browser)

Use the avatar menu (top right) to switch between the six roles — start as **Dana (preparer)** for
the CPA dashboard, then **Sam (client)** for the first-run experience. The best single demo path:
Dashboard → Sam & Riley Chen → "Open return review" → click the **$2,400 charity** value.

## The core idea: one object model, ten facets

The ten challenges look like ten features, but they're all views into the same small set of
connected objects:

```
Return ─── Field ─── SourceDocument (page/region)
   │          │
   │          └── AIExtraction (value, confidence, transformation)
   ├── Task ── owner, due, status
   ├── Thread ── Message (internal | client-visible)
   └── Status ── stage, blockers, next action, owner
User ── Role(s): client, business owner, preparer, reviewer, admin, seasonal
```

Model those six objects once, and each challenge becomes either a **screen** or a
**cross-cutting system** — that's the whole simplicity strategy:

| # | Challenge | How it appears in the app |
|---|-----------|---------------------------|
| 01 | Source Document Traceability | **Return Review screen**: click any field → source doc opens side-by-side, exact region highlighted, transformation shown |
| 02 | Client & CPA Collaboration | **Threads attached to objects** (a doc, a field, a task) — never a generic inbox. Internal/client-visible toggle, "waiting on" ownership |
| 03 | Where to Start | **Client first-run view**: one primary action, everything else deferred; interface relaxes once onboarding completes |
| 04 | Getting Lost | **Router + linked-objects panel**: every object has a URL (deep-linkable), breadcrumbs, and a "connected items" rail; back always restores context |
| 05 | Role-Aware Experiences | **Role switcher in the header** (no real auth): same shell, nav and permissions adapt; includes the employee-with-a-personal-return case |
| 06 | Return Status & Progress | **One status pipeline component** rendered at two zoom levels: client sees plain-language stages, staff see substeps and blockers — same underlying truth |
| 07 | Actionable Dashboard | **CPA landing page**: a ranked "work on this next" queue driven by a small scoring function (deadline, blockers, waiting-time), not charts |
| 08 | Clickable vs. Editable | **A field-state design system** (`ai-generated / verified / editable / needs-approval / locked`) used by every screen — consistency comes free because there's only one Field component |
| 09 | Complexity Made Navigable | **Seeded generator produces ~300 documents/tasks/messages** so search, filters, and progressive disclosure are tested against real volume |
| 10 | Trustworthy AI | **One AI explanation pattern** everywhere: what it did → why → evidence (links to source) → confidence → suggested action → one-click correct. Corrections mark the field `verified` |

Challenges 04, 05, 06, 08, and 10 are cross-cutting systems; 01, 02, 03, 07, and 09 are the
screens that exercise them. Building any screen automatically demonstrates the systems.

## Keeping it simple (deliberately)

- **One static SPA** — React + Vite + TypeScript + Tailwind. No backend, no database, no auth.
- **One mock data layer** — `src/data/` holds hardcoded sample returns/docs/users plus a
  seeded deterministic generator for volume. Everything renders from it.
- **AI is a stub** — `fakeAI()` returns plausible JSON (extractions, confidence, warnings,
  recommendations). The UI treats it as real; the case study explicitly asks for this.
- **State is in the URL + React state** — deep linking (challenge 04) falls out of the router
  for free; no state library needed.
- **Deployed as static files** — GitHub Pages / Vercel, one command.

## What's real vs. simulated

| Real | Simulated |
|------|-----------|
| Every UI interaction: navigation, editing, approving, correcting, filtering, role switching | All AI output (extractions, confidence scores, recommendations) |
| Prioritization/ranking logic on the dashboard | Document OCR/parsing — source docs are static images/HTML with hardcoded highlight regions |
| Search and filtering over the generated dataset | Auth & permissions — the role switcher stands in for login |
| Status derivation from task/blocker data | Persistence — refresh resets to seed data (by design) |

## Running locally

```bash
npm install
npm run dev
```

## Repo layout

```
src/
  data/          # seed data + deterministic generator + fakeAI() stub
  components/    # Field (the affordance system), StatusPipeline, Thread, AIExplain, ...
  screens/       # Dashboard, ReturnReview, ClientHome (first-run), DocumentViewer
  routes.tsx     # every object gets a URL → deep linking
```
