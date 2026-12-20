# VAULT

**Your money. *Understood.***

VAULT is a personal finance web application: net worth, transactions, analytics, budgets, savings goals, a simulated investment portfolio and a financial projection simulator. I'm building it as a software engineering portfolio project, in six phases.

> ⚠️ **Demo project.** All data is fictional. Virtual cards are simulations and cannot process payments. VAULT never asks for real banking credentials.

![Landing](docs/screenshots/landing.png)

## Status

| Phase | Scope | Status |
|---|---|---|
| 1 | Design system, landing page (3D card), navigation, dashboard | ✅ Done |
| 2 | FastAPI + PostgreSQL + Alembic, authentication, accounts, transactions API | Next |
| 3 | Analytics (incl. Sankey), budgets, savings goals, cards | Planned |
| 4 | Investment portfolio, Financial Time Machine | Planned |
| 5 | VAULT Intelligence (Pandas, Isolation Forest), Financial Constellation | Planned |
| 6 | E2E tests, i18n EN/FR, accessibility audit, PDF reports, docs | Planned |

Pages scheduled for later phases show an honest roadmap screen. They never show fake data or fake success messages.

### What works today

- **Landing page.** Editorial hero, a WebGL titanium card (React Three Fiber) with brushed metal, an engraved logo, a chip, embossed type, a cinematic entrance and mouse-following rotation. Scroll previews render live demo data.
- **App shell.** Collapsible sidebar, a bottom navigation bar on mobile, a command palette (`Ctrl+K`), keyboard shortcuts, privacy mode (`Shift+H`), dark/light theme (`Shift+L`) and a notification centre built from the data.
- **Overview.** Animated net worth with 1W → ALL ranges, an interactive crosshair and tooltip, a virtual card with 3D tilt, the monthly KPIs, recent transactions, the spending distribution, upcoming recurring payments, savings goals, and insights that explain themselves.
- **Transactions.** Search, filters (category, account, status, date range, transfers), sorting, add/edit/delete with Zod validation and undo, rule-based auto-categorisation, CSV import/export and a detail drawer.
- **Insights.** Deterministic observations, each with a "why".
- **Settings.** Theme, privacy and demo reset.

| Overview | Light mode |
|---|---|
| ![Overview](docs/screenshots/overview.png) | ![Light](docs/screenshots/overview-light.png) |

| Transaction drawer | Command palette |
|---|---|
| ![Drawer](docs/screenshots/transaction-drawer.png) | ![Palette](docs/screenshots/command-palette.png) |

## Tech stack

**Phase 1 (in this repo):** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion, React Three Fiber + Three.js + drei, Recharts, Zustand, Zod, Lucide, Geist / Geist Mono / Instrument Serif (self-hosted), Vitest, GitHub Actions.

**Planned:** FastAPI, SQLAlchemy, Pydantic, Alembic, PostgreSQL, Pandas, scikit-learn, TanStack Query, React Hook Form, D3.js (Sankey), Playwright, Docker Compose.

## Getting started

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
npm test           # financial calculation tests
npm run typecheck
npm run build
```

Requires Node 20+. Phase 1 needs no environment variables (see `.env.example` for what later phases will read).

## Architecture

```
frontend/src
├── app/                    # Routes (App Router)
│   ├── page.tsx            # Landing
│   └── (app)/              # Authenticated-style workspace: overview, transactions, …
├── components/
│   ├── brand/              # SVG logo + wordmark
│   ├── landing/            # Hero, 3D titanium card, scroll sections
│   ├── shell/              # Sidebar, top bar, command palette, roadmap pages
│   ├── charts/             # Net worth chart
│   ├── cards/              # CSS-3D virtual card
│   ├── transactions/       # Form with validation
│   └── ui/                 # Money, AnimatedMoney, Delta, Panel, Button…
└── lib/
    ├── money.ts            # Integer-cent helpers and formatting
    ├── dates.ts            # Time-zone-safe ISO date arithmetic
    ├── data/seed.ts        # Deterministic 13-month Paris dataset
    ├── finance/            # Pure business logic (balances, analytics, insights, projection, categorisation) + tests
    ├── store.ts            # Zustand store, persisted to localStorage
    └── useFinance.ts       # Single derived view consumed by every screen
```

UI components never compute money themselves. Every figure comes from `useFinance()`, which derives everything from one list of transactions. That's why adding a €42.50 grocery receipt immediately changes the net worth, the available balance, the KPIs, the category split and the budget.

## Financial calculations

- **Money** is stored as **integer cents**. Floats appear only during display formatting, and when a market price multiplies a quantity, where the result is rounded back to cents straight away.
- **Transfers** between the user's own accounts are stored as two legs that share a `transferGroupId`. They never count as income or expenses (this is tested).
- **Net worth** = cash accounts (opening balance + Σ amounts) + the portfolio value. Money entering the portfolio buys units of a *simulated* index at that day's level, and the account is valued at units × current level.
- **Savings rate** = (income − expenses) ÷ income. It is `null` when there is no income.
- **Recurring detection**: the same merchant in ≥ 3 distinct months, a median interval of 26–35 days, and every amount within 10 % of the median.
- **Compound growth**: `FV = P(1+r)^n + C((1+r)^n − 1)/r`, using a monthly rate `r = (1+annual)^(1/12) − 1`. The zero-rate case is handled explicitly (`FV = P + C·n`).
- **Insights** are deterministic rules. Each one returns a `why` string listing the exact numbers behind it, and none is emitted when the data can't support it.

The seed is generated by a seeded PRNG (mulberry32). The current account's opening balance is calibrated so that net worth on 20 Dec 2026 is exactly €24,860.50.

## Testing

24 Vitest tests cover money formatting, date arithmetic, dataset determinism and calibration, transfer neutrality, cash-flow summaries, recurring detection, categorisation, compound interest (including the zero-interest case), inflation adjustment, insights, and the CSV parser round-trip.

## Known limitations (Phase 1)

- There's no backend yet. Data persists in `localStorage`, so it's per browser.
- Authentication is not implemented. `/signin` says so explicitly.
- English only. French arrives in phase 6.
- The portfolio uses a simulated index, and it's labelled "sim." everywhere it appears.
- Recurring flags on new transactions are stored but don't generate future instances yet.

## License

MIT. Portfolio project by Malak El Abdellaoui.
