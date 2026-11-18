# OpSuite

A lightweight, browser-only operations dashboard that puts attendance, leave, payroll, finance, invoices, customers, and reports in one place.

OpSuite is an all-in-one operations management app built for small and medium businesses — with English, Bahasa Malaysia, and 中文 support out of the box. Everything runs in the browser with no backend and no database, so your data stays on your machine in `localStorage`, making it ideal for learning, demos, and quick prototyping.

## Features

- **Dashboard** with KPI cards, charts, and rule-based "AI" insights generated from your data
- **Attendance** tracking with daily clock-in/clock-out and late detection
- **Leave Manager** for leave requests, including conflict detection
- **Payroll** with salary slips, Malaysian EPF/SOCSO calculations, and PDF export
- **Finance** for income and expense tracking, cash flow, and expense breakdowns by category
- **Invoices** to create, track, and export invoices to PDF
- **Customers** CRM with spend history
- **Reports** for sales, commission, P&L, and inventory, each with an AI-style summary
- **Company Profile** that feeds shared details (name, SSM reg no., address) across the app
- **Settings** for language (EN / MS / ZH), dark mode, and resetting demo data
- **Trilingual interface** with English, Bahasa Malaysia, and Chinese translations
- **Onboarding wizard** that guides setup on first launch
- **Offline-first** — all state is persisted to browser `localStorage`; no network calls or API keys required

## Tech Stack

- **Framework:** Next.js 16 (App Router) with React 19
- **Build tool:** Next.js (Turbopack)
- **Language:** JavaScript (JSX, ES modules)
- **State management:** Zustand (with `persist` middleware to `localStorage`)
- **UI components:** shadcn/ui on Base UI primitives
- **Styling:** Tailwind CSS 4 (via `@tailwindcss/postcss`), `tw-animate-css`, DM Sans and Plus Jakarta Sans fonts (loaded from Google Fonts)
- **Icons:** Lucide React
- **Charts:** Recharts
- **PDF export:** html2pdf.js
- **Extras:** canvas-confetti
- **Linting:** ESLint 9

## Getting Started

### Prerequisites

- Node.js 20+

### Installation

```bash
npm install
```

### Running Locally

```bash
npm run dev
```

Then open http://localhost:3000 in your browser. On first load, an onboarding wizard walks you through setup.

Other available commands:

```bash
npm run build     # Build for production (output in .next/)
npm start         # Serve the production build locally
npm run lint      # Run ESLint
```

## Project Structure

- `app/` — Next.js routes: `layout.jsx` (page shell + metadata) and one `page.jsx` per screen (`/`, `/attendance`, `/leave`, `/payroll`, `/finance`, `/invoices`, `/customers`, `/reports`, `/company`, `/settings`); unknown addresses go back to `/`
- `next.config.mjs` / `postcss.config.mjs` — Next.js config and Tailwind CSS v4 via PostCSS
- `src/components/AppShell.jsx` — providers (i18n, toasts, tooltips), onboarding trigger and the sidebar layout; renders in the browser only, since all data lives in `localStorage`
- `src/store.js` — Zustand store holding all app state, persisted to `localStorage`
- `src/data.js` — Seed/demo data (employees, customers, invoices, finance, etc.)
- `src/screens/` — The screen components (Dashboard, Attendance, Leave, Payroll, Finance, Invoices, Customers, Reports, Company Profile, Settings) and `index.jsx` with the sidebar menu
- `src/components/` — Shared UI (KpiCard, ChartCard, SidebarLayout, TopBar, OnboardingWizard) plus `ui/` shadcn primitives
- `src/i18n/` — Translations: `en.js`, `ms.js`, `zh.js` and the i18n provider
- `src/lib/` — Utilities for AI insights, leave logic, and PDF export
- `src/index.css` — Tailwind setup and design tokens (colors, dark mode)
- `reference.html` — Original static HTML mockup the React app was built from

## Notes

- This project was built as a demo for the Malaysian SME vibe-coding workshop and is designed to be an easy playground to extend.
- The "AI insights" are rule-based templates that analyze your local data — no external AI service is called and no API keys are needed.
- All data lives in browser `localStorage` only. There is no backend, database, or network call. Use Settings → Reset Data to wipe local data and reload the demo seed.
- Licensed under MIT.
