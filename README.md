# OpSuite

A lightweight operations management dashboard for small and medium businesses — attendance, leave, payroll, finance, invoices, customers, and reports, all in one place. Built for Malaysian SMEs with **English, Bahasa Malaysia, and 中文** support out of the box.

Everything runs in your browser. No backend. No database. Your data stays in `localStorage` on your machine — safe for learning and demos.

---

## Quick start (5 minutes)

You'll need [Node.js 20+](https://nodejs.org) installed. That's it.

```bash
# 1. Install dependencies
npm install

# 2. Start the app
npm run dev
```

Open the URL it prints (usually http://localhost:5173). On first load, an onboarding wizard walks you through setup. Done.

### Other commands

```bash
npm run build     # Build for production (output in dist/)
npm run preview   # Preview the production build locally
npm run lint      # Run ESLint
```

---

## What's inside

| Page | What it does |
| --- | --- |
| **Dashboard** | KPIs, charts, and AI-style insights at a glance |
| **Attendance** | Daily check-in/out, late tracking |
| **Leave Manager** | Leave requests with conflict detection |
| **Payroll** | Salary slips, EPF/SOCSO, PDF export |
| **Finance** | Income/expense tracking, cash flow |
| **Invoices** | Create, send, track invoices |
| **Customers** | CRM with spend history |
| **Reports** | Sales, commission, P&L, inventory — with AI summaries |
| **Company Profile** | Company info used across the app |
| **Settings** | Language (EN/MS/ZH), dark mode, reset data |

---

## Project structure

```
src/
├── App.jsx              # Top-level routes + onboarding trigger
├── main.jsx             # React entry (providers: i18n, toasts, tooltips)
├── store.js             # Zustand store — all app state lives here
├── data.js              # Seed/demo data (employees, invoices, etc.)
├── index.css            # Tailwind + design tokens (colors, dark mode)
├── pages/               # One file per page (Dashboard, Attendance, …)
├── components/          # Shared UI (KpiCard, ChartCard, SidebarLayout, …)
│   └── ui/              # shadcn/ui primitives (button, dialog, table, …)
├── i18n/                # Translations: en.js, ms.js, zh.js
└── lib/                 # Utilities (AI insights, PDF export, hooks)
```

**Tech:** React 19 · Vite · Tailwind 4 · shadcn/ui · Zustand · React Router · Recharts.

---

## Modifying with Claude Code

This project is designed to be a **vibe-coding playground**. Open the folder in Claude Code (or Cursor, or your editor) and just describe what you want. Claude already knows the structure from this README.

### Good first prompts to try

**Add a new field:**
> Add a "notes" field to each customer. Show it in the Customers table and in the "Add Customer" dialog. Translate the label in all three languages.

**Add a new page:**
> Create a new page called "Inventory" at `/inventory`. It should list products with stock levels, minimum stock, and cost. Add a sidebar link with a box icon. Pull the seed data from `src/data.js`.

**Change the theme:**
> Change the primary brand color from purple to teal. Make sure both light and dark mode still look good. The tokens are in `src/index.css`.

**Add a new language:**
> Add Tamil language support. Copy the structure from `src/i18n/ms.js`, translate the strings, and wire it up in `src/i18n/index.jsx` and the Settings page language selector.

**Tweak business logic:**
> The payroll page uses Malaysian EPF/SOCSO rates. Update the rates in `src/pages/Payroll.jsx` to match the 2026 values.

**Add a report:**
> Add a new report called "Top Customers by Revenue" to the Reports page. It should use data from the store's `customers` array and include an AI summary like the other reports.

### Tips for working with Claude

- **Be specific.** "Make the dashboard nicer" is vague. "Add a 3-column layout to the KPIs on the dashboard and make the cards use a gradient background" gives Claude something to work with.
- **Point to files.** If you know where the code lives, tell Claude: *"In `src/pages/Dashboard.jsx`, …"*.
- **Iterate.** Your first prompt won't be perfect. Look at the result, then say what to change.
- **Reset anytime.** Settings → Reset Data wipes localStorage and reloads the demo seed.

---

## Data & privacy

- **No backend, no network calls.** All state lives in browser `localStorage` on the device you run it on.
- **No secrets, no API keys.** The "AI insights" are rule-based — no external AI service is called. (If you add one later, put the key in a `.env` file; `.env` is already gitignored.)
- **Reference design.** `reference.html` is the original static HTML mockup this React app was built from — keep it for comparison or delete it, up to you.

---

## License

MIT — do what you want. Built for the Malaysian SME vibe-coding workshop.
