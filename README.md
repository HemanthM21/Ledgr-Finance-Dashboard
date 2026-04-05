# Ledgr — Personal Finance Dashboard

A **fintech-grade** personal finance dashboard built with **React 18 + Vite** and **vanilla CSS**.
Dark theme, animated counters, role-based access control, interactive charts, and full CRUD.

## Quick Start

```bash
npm install
npm run dev
# Open http://localhost:5173
```

## Features

### Dashboard
- Animated metric cards — Balance, Income, Expense, Savings Rate (custom `useCountUp` hook)
- Monthly bar chart — Income vs Expenses (Chart.js 4 via CDN)
- Spending doughnut chart — top 6 categories with legend
- Recent transactions feed with **"View all →"** navigation
- Admin quick-add button directly on the dashboard

### Transactions
- Search by description or category
- Filter by type (Income / Expense) and category
- **Date range filter** — from/to date pickers
- Sortable columns — Date, Description, Category, Type, Amount
- Live filtered totals (Income + Expense)
- **Export CSV** and **Export JSON** of filtered results
- Delete confirmation modal
- Empty-state with reset filters prompt

### Insights
- 6 KPI cards: Top Category, Best Month, Tightest Month, Savings Rate, Avg Transaction, Total Count
- Animated category progress bars with share percentages
- Monthly comparison chart with net labels
- Smart personalised observation callout

### Role-Based UI (RBAC)
| Feature              | Viewer | Admin |
|----------------------|:------:|:-----:|
| View all data        |  ✓   |  ✓  |
| Add transaction      |  ✗   |  ✓  |
| Edit transaction     |  ✗   |  ✓  |
| Delete transaction   |  ✗   |  ✓  |
| Export CSV / JSON    |  ✓   |  ✓  |
| Quick-add on Dashboard |  ✗   |  ✓  |

Switch role via the sidebar dropdown — persisted in `localStorage`.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 |
| Build tool | Vite |
| Styling | Vanilla CSS (CSS custom properties / variables) |
| Charts | Chart.js 4 (loaded via CDN) |
| Font | Inter (Google Fonts) |
| State | useReducer + React Context |
| Persistence | localStorage |

## State Management

- **`useReducer`** manages all transactions with four actions: `ADD`, `EDIT`, `DELETE`, `LOAD`
- **`useState`** handles role, active tab, filters (type / category / search / date range), and sidebar open state
- **`AppContext`** (React Context) distributes state and dispatchers globally — no prop drilling
- **`useCountUp`** — custom hook using `requestAnimationFrame` with cubic ease-out for metric card animations
- **`localStorage`** persists transactions and selected role between sessions

## Project Structure

```
src/
├── App.jsx                  # Root — reducer, context provider, layout shell
├── App.css                  # Layout, header, sidebar media queries
├── index.css                # Design system: tokens, components, utilities
├── main.jsx
├── context/
│   └── AppContext.js        # Context + useApp() hook
├── data/
│   └── mockData.js          # Seed transactions, categories, constants
├── hooks/
│   └── useCountUp.js        # Animated number hook
└── components/
    ├── Sidebar.jsx           # Navigation + role switcher
    ├── Header.jsx            # Page title + date chip + role badge
    ├── Dashboard.jsx         # Metric cards, charts, recent transactions
    ├── Transactions.jsx      # Full table, filters, export, CRUD actions
    ├── TransactionModal.jsx  # Add / Edit modal form
    └── Insights.jsx          # KPIs, category bars, monthly chart, smart insight
```
