# AGENTS.md — LifeLedger Advanced Angular Dashboard

> Advanced admin dashboard for LifeLedger personal finance app · Angular 21 (Standalone Components) · Tailwind CSS v4 · Chart.js · Advanced dashboard widgets inspired by TailAdmin Free Angular

## Repo Map

```
src/
├── app/
│   ├── core/
│   │   ├── services/             # Core singleton services (auth, theme, language, api, bankroll, life, session)
│   │   ├── models/               # TypeScript interfaces (life.model, session.model, bankroll.model)
│   │   ├── i18n/                 # en.json, sw.json translations
│   │   └── util/                 # format.ts (money, tone, localDay, MOODS, errorText)
│   ├── shared/
│   │   └── chart/                # Chart.js wrapper component (bar | line | doughnut | pie)
│   ├── features/
│   │   ├── auth/                 # Login, Register
│   │   ├── dashboard/            # ADVANCED DASHBOARD (this doc)
│   │   │   ├── dashboard.component.ts/.html/.css
│   │   │   └── components/       # Dashboard sub-components (widgets)
│   │   │       ├── metrics/              # 4 metric cards (balance, income, expenses, savings)
│   │   │       ├── pulse-chart/          # 30-day finance trend (area lines + legend + tooltips)
│   │   │       ├── target-chart/         # Doughnut progress (monthly savings target)
│   │   │       ├── activity-chart/       # Pie/doughnut (income/expenses/savings share)
│   │   │       ├── recent-orders/        # Financial records table + status pills
│   │   │       └── life-modules/         # Quick strip cards (health, learning, social, time, goals)
│   │   ├── sessions/
│   │   ├── bankroll/
│   │   ├── finance/
│   │   ├── household/
│   │   ├── health/
│   │   ├── transport/
│   │   ├── business/
│   │   ├── learning/
│   │   ├── social/
│   │   ├── assets/
│   │   ├── time/
│   │   └── goals/
│   ├── app.component.ts          # Root component (sidebar, header, theme, language, links)
│   ├── app.config.ts             # Application configuration & providers
│   ├── app.routes.ts             # Application routing definitions
│   ├── app.html                  # Root layout (header, sidebar, router-outlet)
│   └── app.ts                    # Root component class (sidebar links array)
├── styles.css                    # Tailwind CSS v4 theme (@theme), global utility classes
├── main.ts                       # Angular bootstrap entry point
└── index.html                    # Root HTML document
```

## Stack

- **Angular 21** (`@angular/core`, `@angular/common`, `@angular/router`, `@angular/forms`)
- **Standalone Component Architecture**: All components are standalone without `NgModule`
- **Modern Angular Control Flow**: Built-in template control flow syntax (`@if`, `@else if`, `@else`, `@for (item of items; track item.id)`, `@switch`, `@case`, `@default`)
- **Tailwind CSS v4**: Configured with `@tailwindcss/postcss` and `@theme` tokens in `src/styles.css`. No `tailwind.config.js`.
- **TypeScript ~5.9**: Strict type safety throughout components, models, and services.
- **State Management**: Angular signals (`signal`, `computed`, `input()`) throughout the dashboard.
- **Charts**: **Chart.js** (`chart.js: ^4.6.3`) via reusable `ChartComponent` wrapper in `src/app/shared/chart/chart.component.ts`. Supported types: `'bar' | 'line' | 'doughnut' | 'pie'`.
- **Third-Party Libraries**:
  - **Chart.js**: Interactive charts and data visualizations (replaces ApexCharts from reference repo).
  - **Express**: Backend API server.
- **Scripts**:
  - `npm start` / `ng serve` — starts the development server on `http://localhost:4200/`.
  - `npm run build` / `ng build` — compiles the production bundle into `dist/`.
  - `npm test` / `ng test` — executes unit tests via Karma and Jasmine.

## Dashboard Structure

The dashboard is the app's home route (`/` redirects to `/dashboard`, auth-guarded via `requireAuth`). It follows an **advanced dashboard pattern** inspired by the TailAdmin Free Angular reference repo:

```
Dashboard Page (orchestrator)
├── Hero Header Banner (gradient, breadcrumb, action buttons)
├── Metrics Row (4 cards: Balance, Income 30d, Expenses 30d, Savings 30d)
├── Main Analytical Row (12-col grid):
│   ├── Pulse Chart (7/12) — 30-day area chart (Income, Expenses, Savings)
│   ├── Target Chart (5/12) — Doughnut progress (Monthly Savings Target)
│   └── Activity Chart (5/12) — Pie/doughnut (Activity Breakdown)
└── Bottom Row (12-col grid):
    ├── Recent Orders Table (7/12) — Latest Financial Records
    └── Life Modules Quick Strip (5/12) — Health, Learning, Social, Time, Goals
```

### Dashboard Component (`dashboard.component.ts`)

The orchestrator component injects `SessionService`, `BankrollService`, `LifeService`, `LanguageService`, `ThemeService`. Key computed signals:

- **`miniBars`** — 4 dynamic mini bar-chart strips (bankroll, cashFlow, business, outflow), baseline 8% when empty.
- **`pulseChart`** — 30-day finance trend with area chart datasets (Income, Expenses, Savings), dynamic y-axis max, theme-aware colors, custom tooltips, legend.
- **`sparkline`** — SVG sparkline from last 7 days of combined activity.
- **`metrics`** — Key metric cards data with change badges (+/− trend).
- **`targetProgress`** — Monthly target: savings vs 30% of income.
- **`recentRecords`** — Latest 6 financial records.

The `pulseChart` computed subscribes to `theme.dark` signal for theme-aware chart colors (dark/light variants).

### Routing

```ts
{
  path: 'dashboard',
  loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  canActivate: [requireAuth],
},
```

## Dashboard Components (Widgets)

### 1. Metrics Component (`components/metrics/`)
4 metric cards in a responsive grid (`sm:grid-cols-2 lg:grid-cols-4`):
- **Available Balance** — balance value with change badge
- **Income · 30d** — income value with gain badge
- **Expenses · 30d** — expenses value with loss badge
- **Savings · 30d** — savings value with gain badge

Each card: icon wrapper, label, value, change badge with colored dot (▲/▼), optional more-options button.

### 2. Pulse Chart Component (`components/pulse-chart/`)
30-day finance trend area chart:
- **Chart type**: Line with area fill (`fill: true`, `tension: 0` for straight curves like reference)
- **Datasets**: Income (primary blue), Expenses (secondary), Savings (green) — all filled areas
- **Legend**: Top, left-aligned, `usePointStyle: true`, colored dots
- **Tooltip**: Custom with colored squares, series name + value, category title
- **Theme-aware**: Text, grid, border, tooltip colors switch via `ThemeService.dark()`
- **Wrapper**: `max-w-full overflow-x-auto custom-scrollbar` + `min-width: 1000px` (like reference ApexCharts wrapper)
- **X axis**: Category type, rotated date labels (MM/DD)
- **Y axis**: Fixed 100K steps (100K, 200K, 300K, ...), dynamic max based on data magnitude

### 3. Target Chart Component (`components/target-chart/`)
Doughnut progress chart:
- **Chart type**: Doughnut with `cutout: '78%'`
- **Center overlay**: Big percent + "of monthly target" text
- **Progress bar**: Below chart, fills to percent value
- **Data**: Reached vs Remaining (primary vs hairline color)
- Shows `value / target` (e.g., TSh 850,000 / TSh 300,000)

### 4. Activity Chart Component (`components/activity-chart/`)
Pie/doughnut breakdown:
- **Chart type**: Doughnut with `cutout: '70%'`
- **Datasets**: Income (primary), Expenses (loss/red), Savings (gain/green)
- **Legend**: Bottom, `usePointStyle: true`, colored circles
- **Tooltip**: Percentage share of total

### 5. Recent Orders Component (`components/recent-orders/`)
Financial records table:
- **Columns**: Title, Type, Counterparty, Date, Status, Amount
- **Status pills**: Completed (blue), Pending (amber), Overdue/Cancelled (red)
- **Empty state**: "No financial records yet. Add one from the Finance page."
- **Link**: "View all records" → `/finance`

### 6. Life Modules Component (`components/life-modules/`)
Quick strip of 5 clickable cards (`sm:grid-cols-2 lg:grid-cols-5`):
- **Health & Wellness** — workouts count, water intake, sleep hours
- **Learning** — study minutes, books, courses
- **Social** — events, family visits
- **Time Today** — wake up time, social media minutes
- **Goals & Growth** — active goals, achieved goals

Each card: SVG icon, label, value, subtitle. Links to respective feature page.

## Styling Rules & Dark Mode

### Theme Tokens (`src/styles.css`)
- **Colors**: `primary` (#285882), `primary-deep` (#1f4668), `primary-wash` (#eaf1f7), `gain` (#285882), `loss` (#e11d48), `ink`, `ink-muted`, `surface`, `surface-soft`, `hairline`, `canvas`
- **Typography**: `--font-sans` = 'Raleway', system-ui
- **Scale**: `--radius-card: 8px`, `--shadow-card`, `--space-1` to `--space-12`

### Dark Mode
- `ThemeService` manages `dark` signal, toggles `.dark` class on `<html>`, saves to `localStorage`
- Chart colors are theme-aware via `this.theme.dark()` in `pulseChart` computed
- All styled elements include `dark:` variants or CSS variable fallbacks

### Card Pattern
```css
.elevated-card {
  background: var(--color-surface);
  border: 1px solid var(--color-hairline);
  border-radius: var(--radius-card);
  padding: 20px;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  height: 100%;
}
```

### Custom Scrollbar
Added to `src/styles.css`:
```css
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: var(--color-hairline-strong) var(--color-surface-soft);
}
.custom-scrollbar::-webkit-scrollbar { height: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: var(--color-surface-soft); }
.custom-scrollbar::-webkit-scrollbar-thumb { background: var(--color-hairline-strong); border-radius: 3px; }
```

## Conventions

### New Dashboard Component
- Create in `src/app/features/dashboard/components/<component-name>/`
- Files: `<component-name>.component.ts`, `.html`, optional `.css`
- Always declare `@Component({ standalone: true, imports: [...] })` and explicitly import all required modules
- Use `@Input()` with explicit TypeScript types and sensible default values
- Use modern Angular control flow: `@if`, `@else if`, `@else`, `@for (item of list; track item.id)`
- Wrap card sections in `.elevated-card` class
- Add `@reference '../../../styles.css';` at top of component CSS

### Chart Usage
```html
<app-chart [type]="'line'" [data]="chartData()" [options]="chartOptions()" />
```
- `ChartComponent` supports `'bar' | 'line' | 'doughnut' | 'pie'`
- Registers all Chart.js registerables on import
- Reactive via `effect()` — updates when `data()` or `options()` signals change
- Canvas is `width: 100%`, `height: 100%`, `min-height: 200px`

### Money Formatting
Use `money(value)` from `src/app/core/util/format.ts` — Tanzanian shilling (TSh), e.g. `TSh 190,000`, `TSh 9.0B`, `TSh 9.0M`, `TSh 9.0K`

## Don'ts

- Don't install new NPM dependencies without asking the user (Chart.js is already installed)
- Don't add multi-language translation libraries — keep text strings in English directly (i18n files exist for en/sw but dashboard uses English)
- Don't create `tailwind.config.js` — Tailwind CSS v4 configuration belongs in `src/styles.css`
- Don't use legacy Angular syntax (`*ngIf`, `*ngFor`, `*ngSwitch`) — use modern `@if`, `@for`, `@switch` control flow
- Don't hardcode arbitrary hex colors when theme tokens/CSS variables exist
- Don't write inline CSS `style="..."` attributes when Tailwind CSS tokens are available
- Don't forget `track` expression when using `@for` loops
- Don't put chart logic in templates — keep it in `computed()` signals in the component class
- Don't edit files in other projects (`backend/`, `free-angular-tailwind-dashboard-main/`) unless explicitly instructed

## Reference Inspiration

The advanced dashboard pattern was learned from `free-angular-tailwind-dashboard-main/` (TailAdmin Free Angular):
- Metric cards with change badges
- Responsive 12-col grid (`xl:col-span-7 / xl:col-span-5`)
- Area charts with gradients and custom tooltips
- Doughnut progress charts
- Data tables with status pills
- Breadcrumb + component card wrappers
- Theme-aware chart colors
- `min-w-[1000px]` chart wrapper with horizontal scroll

Key difference: LifeLedger uses **Chart.js** (already installed) instead of ApexCharts/ng-apexcharts, and **Angular signals** instead of RxJS subscriptions for chart data.