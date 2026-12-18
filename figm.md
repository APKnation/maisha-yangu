# LifeLedger — Complete Figma Design Specification (`figm.md`)

> Paste this specification into Figma (or a Figma AI / Wireframe plugin) to generate the complete multi-page UI, design system, and prototype connectivity for **LifeLedger**.

---

## 1. Design System & Tokens

### Color Palette (Exact Production Hex Codes)
| Token | Hex / Value | Usage |
| --- | --- | --- |
| **Primary Brand** | `#285882` | Primary buttons, active sidebar pill, links, positive/income values, chart bars & wave series, hero banner start |
| **Primary Deep / Hover** | `#1f4668` | Button hover, hero banner end, link hover |
| **Primary Wash** | `#eaf1f7` | Hover background on links/actions, active subtle pills |
| **App Canvas** | `#f4f7fb` | Main page background |
| **Card Surface** | `#ffffff` | All cards, forms, tables, sidebar |
| **Surface Soft** | `#f8fafc` | Table row hover, button hover, sidebar footer |
| **Border / Hairline** | `#d6e2ef` | All card borders, input borders, table dividers, badges |
| **Border Hover** | `#bfd1e5` | Card hover border |
| **Ink (Headings)** | `#0f172a` | `h1`–`h6`, KPI values |
| **Ink Body** | `#1e293b` | Body text, form labels, table text |
| **Ink Muted** | `#64748b` | Subtitles, table headers, stat labels, timestamps |
| **Loss / Expense / Alert** | `#e11d48` (and `#ff5252` → `#f43f5e` spark card) | Expenses, outflows, overdue/cancelled pills, error alerts |
| **Warning / Pending** | `#f59e0b` | Pending status pill, secondary chart bar |
| **Sky Accent** | `#0ea5e9` | Secondary inflow/savings chart series |
| **Slate Dark** | `#334155` | Spark card bottom summary bar |

### Typography
- **Font Family**: `Raleway` (`400` Regular, `500` Medium, `600` SemiBold, `700` Bold)
- **Display Scale**: `65px` Bold (`line-height: 1.15`, `letter-spacing: -0.02em`)
- **Page Title (`h1`)**: `41px` Bold (`line-height: 1.25`, `#0f172a`)
- **Card Title (`h2`)**: `18px` Bold (`#0f172a`)
- **Body**: `16px` Regular (`line-height: 1.7`, `#1e293b`)
- **Stat Label**: `12px` Bold Uppercase (`letter-spacing: 0.04em`, `#64748b`)
- **Stat Value**: `24px` Bold (`tabular-nums`, `#0f172a`)

### Spacing, Radius & Elevation
- **Spacing Scale (px)**: `4, 8, 12, 16, 20, 24, 28, 32, 40, 48`
- **Border Radius**: `8px` on all cards, buttons, inputs, and badges (`12px` on auth container)
- **Card Border**: `1px solid #d6e2ef`
- **Card Shadow**: `rgba(0, 222, 255, 0.008) 0px 0px 0.631972px -0.105329px, 0 2px 10px rgba(15, 23, 42, 0.04)`

### Shared UI Components
- **Primary Button**: Background `#285882`, text `#ffffff`, `8px` radius, `Raleway 700 14px`, `+` prefix on Add/Create actions, inline `14px` spinner when saving/loading.
- **Secondary Button**: Background `#ffffff`, border `1px solid #d6e2ef`, text `#1e293b`, `8px` radius.
- **Table Row Actions**: Both **Edit** and **Delete** use `#285882` text with `#eaf1f7` hover pill.
- **App Shell**:
  - **Left Sidebar (`240px`, fixed, `#ffffff`, right border `#e2e8f0`)**:
    - Top Brand Bar (`56px`, gradient `#285882 → #1f4668`): `LifeLedger` in white.
    - Section Label: `NAVIGATION` (`11px` Bold `#285882`).
    - 15 Nav Links, each with label on left + right chevron arrow (`›`) on right. Active state: `#285882` fill, `#ffffff` text.
    - Bottom Footer (`border-top: #e2e8f0`, `#f8fafc`): User Name (`14px` Bold), User Email (`12px` Muted), and `Sign out ›` button.
  - **Main Content Area**: `padding-left: 240px` on desktop, max-width `1200px` centered, `24px` gap between cards.

---

## 2. Page-by-Page Screen Specifications (17 Screens)

### Screen 1: Login (`/login`)
- **Layout**: Centered split-screen card (`max-width: 1024px`, `min-height: 580px`, `12px` radius, `1px solid #d6e2ef`, `#ffffff`) on `#f4f7fb` canvas.
- **Left Column (50%)**: Full-cover image `/life.jpg` with dark bottom gradient overlay (`rgba(15,23,42,0.75)` → transparent) and a frosted-glass quote card (`LL · LifeLedger Workspace`).
- **Right Column (50%, centered form, `max-width: 384px`)**:
  - Heading: `Welcome Back!` (`30px` Bold `#0f172a`), subtitle `Let’s get you signed in securely.`
  - Input: `Email` (`Enter Your Email Address`)
  - Input: `Password` (`Your Password` + eye toggle icon)
  - Primary Button (full width, `#285882`): `Login →` (with right arrow icon; spinner on submit)
  - Footer Link: `Don’t Have an Account? Sign Up` (links to `/register`)

### Screen 2: Register (`/register`)
- **Layout**: Identical centered split-screen card with `/life.jpg` on Left Column.
- **Right Column (50%, centered form)**:
  - Heading: `Create Account`, subtitle `Start organizing your finances, health & daily goals.`
  - Inputs: `Full Name`, `Email`, `Password` (with eye toggle)
  - Primary Button (full width, `#285882`): `Register →` (with right arrow icon)
  - Footer Link: `Already have an account? Log in` (links to `/login`)

### Screen 3: Dashboard (`/dashboard`)
- **Hero Banner**: Full-width gradient `#285882 → #1f4668` (`padding: 28px 28px 56px`), Title `Dashboard Overview`, subtitle `Welcome back, {User} · LifeLedger Control Center`, breadcrumb `Home › Dashboard`, quick-action buttons `+ Finance` (links to `/finance`) and `+ Log Session` (links to `/sessions`).
- **4-Column Mini Bar Chart Card** (overlapping hero bottom by `-36px`, `#ffffff`, `8px` radius):
  1. `Poker Bankroll` → 7 vertical bars (`#285882`) + `▲ TSh ...` (links to `/bankroll`)
  2. `30d Net Cash Flow` → 7 vertical bars (`#0ea5e9`) + `▲ TSh ...` (links to `/finance`)
  3. `Business Profit & Loss` → 7 vertical bars (`#285882`) + `▲ TSh ...` (links to `/business`)
  4. `Household & Transport` → 7 vertical bars (`#e11d48`) + `▼ TSh ...` (links to `/household`)
- **Middle Analytical Row (2/3 + 1/3)**:
  - **Left (2/3)**: `Finance & Activity Pulse` — Multi-series smooth SVG wave area chart (`#285882` Income, `#e11d48` Expenses, `#0ea5e9` Savings) over last 10 active dates.
  - **Right (1/3)**: Coral/Red Sparkline Card (`#ff5252 → #f43f5e` top with 7-day activity sparkline + `#334155` dark bottom showing `Total Assets` & `Work Today`).
- **Latest Financial Records Table Card**: Columns `Title | Type | Counterparty | Date | Status (pill: #285882 completed / #f59e0b pending / #e11d48 overdue) | Amount`. Link `View all records` → `/finance`.
- **Bottom 5-Card Domain Strip**: `Health & Wellness` (`/health`), `Learning` (`/learning`), `Social` (`/social`), `Time Today` (`/time`), `Goals & Growth` (`/goals`).

### Screen 4: Sessions (`/sessions`)
- **Header Card**: `Sessions` + subtitle + `+ New session` button.
- **Toggleable Form Card**: `Date`, `Game` (`Cash`/`Tournament`), `Stakes`, `Buy-in`, `Cash-out`, `Duration (min)`, `Location`, `Notes`, `Save session` button.
- **Table Card**: Filter tabs (`All`, `Cash`, `Tournament`), table with `Edit` / `Delete` actions (`#285882`).

### Screen 5: Bankroll (`/bankroll`)
- **Header Card**: `Bankroll` + `+ Add transaction` button.
- **3 KPI Cards**: `Current balance`, `Cash in minus out`, `Session results`.
- **Toggleable Form Card**: `Deposit` / `Withdrawal` switcher, `Amount`, `Date`, `Category`, `Method`, `Notes`, `+ Record deposit` / `Update transaction`.
- **Table Card**: `Transactions` table with `Edit` / `Delete` actions (`#285882`).

### Screen 6: Statistics (`/stats`)
- **Header & Filter Card**: `Statistics`, date presets (`7d`, `30d`, `90d`, `365d`), `From` / `To` date inputs, `Apply` button with spinner.
- **4 KPI Cards**: `Bankroll Net Flow`, `Finance Net Cash Flow`, `Poker Result · ROI`, `Business Profit & Loss`.
- **2 Chart Cards (Side-by-Side)**:
  - `Daily Inflow vs Outflow` (Chart.js grouped bar chart: `#285882` Inflow vs `#e11d48` Outflow).
  - `Domain Financial Breakdown` (Chart.js bar chart comparing Finance Income/Expenses, Bankroll In/Out, Business Sales, Household, Transport).
- **2 Summary Table Cards**: `Mood & Session Results` + `Bankroll & Life Summary`.

### Screen 7: Daybook (`/daybook`)
- **Header Card**: `Daybook` + `+ Log today` / `Edit today` button.
- **Toggleable Form Card**: `Date`, Mood selector (`1 Terrible` .. `5 Great`), `Notes`, `Save entry`.
- **Weekly Insight Card**: Week start date picker + 4 KPI cards (`Entries`, `Average mood`, `Trend`, `Session results`) + 7-day table.
- **Recent Entries Card**: Table with `Edit` / `Delete`.

### Screen 8: Financial Management (`/finance`)
- **Header Card**: `Financial Management` + `+ New record` button.
- **4 KPI Cards**: `Net Cash Flow`, `Income`, `Expenses & Bills`, `Savings · Poker Bankroll`.
- **Toggleable Form Card**: `Date`, `Type` (`purchase`, `expense`, `savings`, `income`, `debt`, `loan`, `bill`, `transfer`), `Title`, `Amount`, `Method`, `Counterparty`, `Linked Financial Goal` dropdown, `Notes`, `+ Save record` / `Update record`.
- **Table Card**: Type filter dropdown + table with inline `Status` dropdown (`pending`, `completed`, `overdue`, `cancelled`), `From: {linkedModule}` badge, and `Edit` / `Delete`.

### Screen 9: Food & Household (`/household`)
- **Header Card**: `Food & Household` + Tab switcher (`Logs`, `Inventory (N)`) + `+ Add log` / `+ Add item`.
- **4 KPI Cards**: `Total Household Cost`, `Food & Cooking`, `Utilities (Water/Power/Gas)`, `Stock Alerts`.
- **Forms**:
  - `Logs` form: `Date`, `Category` (`food_purchase`, `meal`, `cooking_cost`, `household_goods`, `water_usage`, `electricity_usage`, `cooking_gas`), `Title`, `Cost`, `Quantity`, `Link Inventory Item`, checkbox `Also record in Finance`.
  - `Inventory` form: `Name`, `Category`, `Quantity`, `Unit`.
- **Tables**: Logs table (`Edit` / `Delete`) and Inventory table with inline `-` / `+` stock buttons, status badge, and `Edit` / `Delete`.

### Screen 10: Health & Wellness (`/health`)
- **Header Card**: `Health & Wellness` + `+ Log health entry`.
- **4 KPI Cards**: `Workouts`, `Water Intake`, `Avg Sleep · Weight`, `Medical Cost`.
- **Form Card**: `Date`, `Category` (`exercise`, `sleep`, `water_intake`, `weight`, `hospital_appointment`, `medication`, `body_condition`), `Title`, `Value`, `Unit`, `Cost`, `Body Condition`, `Linked Health Goal`, checkbox `Record cost in Finance`.
- **Table Card**: `Health Logs` with `Edit` / `Delete`.

### Screen 11: Transport & Travel (`/transport`)
- **Header Card**: `Transport & Travel` + `+ Add transport log`.
- **4 KPI Cards**: `Total Transport Cost`, `Fuel Cost`, `Distance Traveled`, `Fares · Maintenance`.
- **Form Card**: `Date`, `Category` (`fare`, `fuel`, `parking`, `trip`, `distance`, `vehicle_maintenance`), `Vehicle`, `Title`, `Distance (km)`, `Cost`, `Linked Vehicle Asset` dropdown, checkbox `Record cost in Finance`.
- **Table Card**: `Transport History` with `Edit` / `Delete`.

### Screen 12: Work & Business (`/business`)
- **Header Card**: `Work & Business` + Tabs (`Activities`, `Projects`, `Clients`) + `+ Add new`.
- **4 KPI Cards**: `Net Business Profit`, `Sales · Payments`, `Purchases`, `Projects · Work Time`.
- **Forms & Tables**:
  - `Activities`: `task`, `sale`, `purchase`, `payment_received`, `work_log`, `Project` link, checkboxes `Sync to Finance` & `Sync to Time`.
  - `Projects`: `Title`, `Client` link, `Budget`, inline status dropdown (`planned`, `ongoing`, `completed`, `on_hold`).
  - `Clients`: `Name`, `Phone`, `Company`.
  - All 3 tables support `Edit` / `Delete`.

### Screen 13: Learning & Education (`/learning`)
- **Header Card**: `Learning & Education` + `+ Add learning log`.
- **4 KPI Cards**: `Study Time`, `Books · Courses`, `Lessons Completed`, `Skills · Exams`.
- **Form Card**: `Date`, `Category` (`book`, `course`, `study_session`, `lesson`, `skill`, `exam_assignment`), `Title`, `Status`, `Study Minutes`, `Progress (%)`, `Educational Goal`, checkbox `Sync study time to Time Management`.
- **Table Card**: Inline `Status` dropdown, clickable `Progress %` (+25% step), `Edit` / `Delete`.

### Screen 14: Relationships & Social (`/social`)
- **Header Card**: `Relationships & Social` + Tabs (`Activities`, `Contacts`) + `+ Add new`.
- **4 KPI Cards**: `Activities`, `Events Attended`, `Support & Contributions`, `Gifts Given / Received`.
- **Forms & Tables**:
  - `Activities`: `family_visit`, `friend_contact`, `help_support`, `contribution`, `gift_given`, `gift_received`, `event`, `Contact` link, `Amount`, checkbox `Sync amount to Finance`.
  - `Contacts`: `Name`, `Relationship`, `Phone`.
  - Both tables support `Edit` / `Delete`.

### Screen 15: Asset Management (`/assets`)
- **Header Card**: `Asset Management` + Tabs (`Assets`, `Maintenance`) + `+ Add new`.
- **4 KPI Cards**: `Total Current Value`, `Purchase Value`, `Active · Damaged`, `Maintenance Cost`.
- **Forms & Tables**:
  - `Assets`: `Name`, `Category` (`device_equipment`, `phone_computer`, `furniture`, `land_house`, `vehicle`, `other`), `Status` (inline dropdown: `active`, `damaged`, `in_repair`, `disposed`), `Purchase Value`, `Current Value`, checkbox `Record purchase in Finance`.
  - `Maintenance`: `Asset` link, `Date`, `Description`, `Cost` (auto-syncs to Finance).
  - Both tables support `Edit` / `Delete`.

### Screen 16: Time Management (`/time`)
- **Header Card**: `Time Management` + `+ Add time entry`.
- **4 KPI Cards**: `Wake-up Time`, `Work · Rest Today`, `Social Media Today`, `Completed Goals · Tasks`.
- **Form Card**: `Date`, `Category` (`wake_up`, `work`, `rest`, `activity`, `social_media`, `schedule`, `daily_goal`), `Title`, `Start (HH:MM)`, `Duration (min)`, `Linked Goal`, `Completed` checkbox.
- **Table Card**: Clickable `Completed / Mark done` toggle + `Edit` / `Delete`.

### Screen 17: Goals & Personal Development (`/goals`)
- **Header Card**: `Goals & Personal Development` + Tabs (`Goals`, `Reflections`) + `+ Add new`.
- **4 KPI Cards**: `Active Goals`, `Achievements`, `Challenges`, `Lessons Learned`.
- **Forms & Tables**:
  - `Goals`: `Title`, `Timeframe` (`daily`, `weekly`, `monthly`, `yearly`), `Domain` (`financial`, `health`, `educational`, `career`, `personal`, `social`), `Target Value`, `Unit`, `Target Date`, clickable `Achieved / Mark achieved` toggle.
  - `Reflections`: `Date`, `Type` (`achievement`, `challenge`, `lesson_learned`), `Title`, `Related Goal` link, `Description`.
  - Both tables support `Edit` / `Delete`.

---

## 3. Prototype Connectivity & Data Flow Map

```text
[Login / Register] ──(JWT Auth)──▶ [Dashboard (/dashboard)]
                                       │
       ┌───────────────────────────────┼───────────────────────────────┐
       ▼                               ▼                               ▼
[Sidebar Navigation (15 Routes)]  [Hero Quick Actions]           [Domain Cards]
  • /dashboard ›                    • + Finance ──▶ /finance       • All 10 life cards
  • /sessions ›                     • + Log Session ──▶ /sessions    route to module pages
  • /bankroll ›
  • /stats ›
  • /daybook ›
  • /finance ›
  • /household ›
  • /health ›
  • /transport ›
  • /business ›
  • /learning ›
  • /social ›
  • /assets ›
  • /time ›
  • /goals ›
```

### Cross-Module Backend & UI Data Connections
1. **Sessions → Bankroll → Finance**: Finished poker sessions update `Bankroll` balance; `Finance` summary displays `Poker Bankroll` balance.
2. **Household / Health / Transport / Business / Social / Assets → Finance**: Creating a costed record with `recordExpense` / `recordFinance` / `recordPurchase` checked automatically inserts a linked `FinanceRecord` (`linkedModule` badge shown in `/finance`).
3. **Household Logs ↔ Household Inventory**: Logging `food_purchase` / `household_goods` increases item stock; logging usage decreases stock and updates `in_stock` / `low` / `out_of_stock`.
4. **Assets ↔ Transport**: Vehicles created in `/assets` appear in `/transport` (`Linked Vehicle Asset` dropdown).
5. **Business & Learning → Time Management**: Work minutes and study minutes auto-sync to `/time` when `Sync to Time` is checked.
6. **Goals ↔ Finance, Health, Learning, Time**: Goals created in `/goals` populate the goal-linking dropdowns on Finance, Health, Learning, and Time pages.
7. **All 15 Services → Dashboard & Stats (`/stats/overview`)**: Aggregated in real time for the 30-day Dashboard charts and the `/stats` analytical bar charts.
