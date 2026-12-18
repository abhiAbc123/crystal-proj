# Crystal People (Lite) — Technical Documentation

## 1. Overview & Tech Stack
**Crystal People (Lite)** is a responsive full-stack monthly performance check-in and coaching application built for **Crystal Group (Cold Chain Operations)** across its 20-employee team and 5 departments.

| Layer | Technology | Version / Details |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router, Turbopack) | `next@16.5.2` (`cacheComponents: true`, `partialPrefetching: true`) |
| **UI Runtime** | React + TypeScript | `react@19.3.1`, `react-dom@19.3.1`, `typescript@^5` |
| **Styling & Icons** | Tailwind CSS v4 + Lucide React | `tailwindcss@4.3.3`, `@tailwindcss/turbopack@4.3.3`, `lucide-react@^1.93.0` |
| **Database** | Supabase (PostgreSQL) | `@supabase/supabase-js@^2.120.1` |
| **AI Coaching** | Google Gemini + Groq + Built-in Fallback | Primary `gemini-3.5-flash-lite` (auto-fallback `gemini-2.5-flash`, `gemini-2.5-flash-lite`), optional Groq `llama-3.3-70b-versatile`, plus deterministic `ai-fallback.ts` |

---

## 2. System Architecture

```text
Browser (React 19 Client — Responsive Mobile / Tablet / Desktop)
├── LoginScreen.tsx        ──► Role-scoped Login & Sign Up (Manager / 20 Employees)
├── WorkspacePortal.tsx    ──► Role-locked Workspace Entry + Back-arrow navigation
├── ManagerDashboard.tsx   ──► Sidebar + KPI Strip + Roster Table/Cards + Dept Cards
│                              + Review Studio + Reports & Insights + AI Coach
├── EmployeeDashboard.tsx  ──► Profile + Dimension Bars + Monthly Score Bar Chart (0–5)
│                              + AI Growth Takeaways + Searchable Feedback Timeline
└── SetupBanner.tsx        ──► DB health & optional session AI key connector
        │
        ▼  HTTPS JSON (Next.js App Router API Routes — secrets stay server-side)
├── GET  /api/health              ──► Supabase connection check, row count, active AI config
├── GET  /api/reviews             ──► Query `performance_reviews` (optional employeeId/month)
├── POST /api/reviews             ──► Validated upsert by (employee_id, review_month)
├── POST /api/reviews/seed        ──► Idempotent multi-month history seeding for 20 staff
├── POST /api/ai/refine-comment   ──► SBI comment refinement + score-tone alignment check
├── POST /api/ai/team-insights    ──► Executive team health, risk radar & top performers
└── POST /api/ai/employee-summary ──► Personal trajectory, strengths, focus & 30-day goal
        │                                  │
        ▼                                  ▼
Supabase PostgreSQL                 AI Execution Layer (`src/lib/ai.ts`)
`public.performance_reviews`        ├── Server env key (`GEMINI_API_KEY` / `GROQ_API_KEY`)
                                    ├── Or per-session client override (`sessionStorage`)
                                    └── Or `src/lib/ai-fallback.ts` when no key exists on host
```

---

## 3. Repository Structure

```text
Crystal-proj/
├── next.config.ts                     # Turbopack CSS loader, cacheComponents, partialPrefetching
├── supabase/
│   ├── schema.sql                     # PostgreSQL table, generated score, constraints, indexes, trigger, RLS
│   └── seed.sql                       # Standalone SQL seed data
├── src/
│   ├── app/
│   │   ├── globals.css                # Tailwind v4 import, overflow-x: clip, fadeUp animation, scrollbars
│   │   ├── layout.tsx                 # Root HTML shell & metadata
│   │   ├── page.tsx                   # Entry point rendering CrystalPeopleApp
│   │   └── api/
│   │       ├── health/route.ts        # GET health diagnostics
│   │       ├── reviews/route.ts       # GET & POST review persistence
│   │       ├── reviews/seed/route.ts  # POST seed history
│   │       └── ai/
│   │           ├── refine-comment/route.ts
│   │           ├── team-insights/route.ts
│   │           └── employee-summary/route.ts
│   ├── components/
│   │   ├── CrystalLogo.tsx            # Brand mark SVG
│   │   ├── CrystalPeopleApp.tsx       # App state shell, sessionStorage stores, Backspace/popstate nav
│   │   ├── LoginScreen.tsx            # Manager / Employee Login + Sign Up UI
│   │   ├── WorkspacePortal.tsx        # Role-scoped workspace launcher
│   │   ├── ManagerDashboard.tsx       # Full manager workspace & AI coaching console
│   │   ├── EmployeeDashboard.tsx      # Personal trajectory bar chart & timeline
│   │   └── SetupBanner.tsx            # DB/AI status pill & session AI key modal bar
│   └── lib/
│       ├── types.ts                   # Shared TypeScript interfaces
│       ├── employees.ts               # Manager identity (Arjun Mehta) + 20 Crystal Group staff & auth helper
│       ├── seed-data.ts               # Deterministic seed dataset builder
│       ├── supabase.ts                # Server-side Supabase client helper
│       ├── ai.ts                      # Gemini / Groq structured JSON client with transient fallback
│       └── ai-fallback.ts             # Deterministic analytics fallback computed from Supabase rows
└── .env.example                       # Documented environment variable template
```

---

## 4. Database Design (Supabase PostgreSQL)

Defined in `supabase/schema.sql`, `public.performance_reviews` stores one row per employee per review cycle (`YYYY-MM`):

| Column | Type / Constraint | Purpose |
| :--- | :--- | :--- |
| `id` | `uuid PRIMARY KEY DEFAULT gen_random_uuid()` | Unique review row identifier |
| `employee_id` | `text NOT NULL` | Matches `EMPLOYEES[].id` (`emp-01` .. `emp-20`) |
| `employee_name` | `text NOT NULL` | Denormalized staff display name |
| `department` | `text NOT NULL DEFAULT 'Cold Chain Operations'` | Staff department |
| `review_month` | `text NOT NULL` | Cycle key in `YYYY-MM` format (e.g. `2026-12`) |
| `output_quality` | `smallint NOT NULL CHECK (1..5)` | Work accuracy & SLA score |
| `attendance` | `smallint NOT NULL CHECK (1..5)` | Punctuality & shift readiness score |
| `teamwork` | `smallint NOT NULL CHECK (1..5)` | Collaboration & safety score |
| `score` | `numeric(3,2) GENERATED ALWAYS AS (round((output_quality + attendance + teamwork) / 3.0, 2)) STORED` | Database-computed composite average |
| `comment` | `text NOT NULL` | Manager qualitative feedback |
| `reviewer_name` | `text NOT NULL DEFAULT 'Arjun Mehta'` | Submitting manager name |
| `created_at` | `timestamptz NOT NULL DEFAULT now()` | Original creation timestamp |
| `updated_at` | `timestamptz NOT NULL DEFAULT now()` | Maintained automatically via `trg_performance_reviews_updated_at` |

**Constraints & Indexes**
- `performance_reviews_employee_month_unique`: `UNIQUE (employee_id, review_month)` enables idempotent `upsert` (`onConflict: "employee_id,review_month"`) when updating a monthly check-in.
- `idx_performance_reviews_employee_month`: speeds up per-employee chronological queries.
- `idx_performance_reviews_created_at`: speeds up latest-activity ordering.

---

## 5. API Specification

### 5.1 Health & Data Routes
- **`GET /api/health`** (`src/app/api/health/route.ts`)
  - Uses Next.js `await connection()` to force request-time evaluation under `cacheComponents: true`.
  - Returns `{ supabaseConfigured, dbConnected, dbError, reviewCount, aiConfigured, aiProvider, aiModel }`.
- **`GET /api/reviews`** (`src/app/api/reviews/route.ts`)
  - Supports optional `?employeeId=...` and `?month=YYYY-MM` query filters, ordered by `review_month DESC, created_at DESC`.
- **`POST /api/reviews`** (`src/app/api/reviews/route.ts`)
  - Validates known `employee_id`, `YYYY-MM` month format, integer `1–5` ratings across all three dimensions, and minimum 3-character `comment`; upserts into `performance_reviews` and returns HTTP `201`.
- **`POST /api/reviews/seed`** (`src/app/api/reviews/seed/route.ts`)
  - Calls `buildSeedReviews()` and upserts with `ignoreDuplicates: true` so existing manual edits are never overwritten.

### 5.2 AI & Analytics Routes
All three AI routes accept an optional `aiOverride?: { provider: "gemini" | "groq"; apiKey: string }` from the client session store when no server environment key is configured:
- **`POST /api/ai/refine-comment`** — Fetches up to 3 prior check-ins for context grounding and returns `{ refinedComment, alignmentCheck: { status, note }, coachingTip, provider, model, isFallback? }`.
- **`POST /api/ai/team-insights`** — Aggregates all persisted reviews across all 20 employees and returns `{ executiveSummary, attentionNeeded[], topPerformers[], teamFocusTheme, provider, model, isFallback? }`.
- **`POST /api/ai/employee-summary`** — Aggregates an employee's full chronological review history and returns `{ overallTrajectory, strengths[], focusAreas[], thirtyDayGoal, provider, model, isFallback? }`.

---

## 6. AI Orchestration & Resilient Fallback

Implemented in `src/lib/ai.ts` and `src/lib/ai-fallback.ts`:
1. **Key Resolution Priority (`generateStructuredJson`)**:
   - Server Gemini key (`GEMINI_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, `GOOGLE_API_KEY`, or `NEXT_PUBLIC_GEMINI_API_KEY`, trimmed) → Session Gemini override → Server `GROQ_API_KEY` → Session Groq override.
2. **Gemini Model Chain**:
   - Defaults to `process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"` and automatically fails over through `gemini-2.5-flash` and `gemini-2.5-flash-lite` on transient HTTP `404`, `429`, or `503` responses, using `responseMimeType: "application/json"`.
3. **Zero-Error Host Fallback (`src/lib/ai-fallback.ts`)**:
   - If no LLM API key is configured on the hosting environment (`AiNotConfiguredError`), all three AI routes transparently compute deterministic, data-grounded insights directly from the persisted Supabase rows (`isFallback: true`) instead of returning a `503` error.
   - Dashboards clearly label fallback output (`Crystal Analytics Engine (Built-in Fallback)`) and offer an optional **Connect Gemini Key** toggle to switch to live LLM inference without interrupting workflow.

---

## 7. Authentication, Role Scoping & Navigation

- **State Stores (`src/components/CrystalPeopleApp.tsx`)**: Uses `useSyncExternalStore` backed by `sessionStorage` (`crystal_people_account_v1`, `crystal_people_workspace_v1`, `crystal_people_ai_key_v1`) so hydration stays SSR-safe without cascading renders.
- **Sign Up & Login (`src/components/LoginScreen.tsx`)**: Supports both demo credentials (`MANAGER_USER` / 20 `EMPLOYEES`) and self-registered demo accounts stored in `localStorage` (`crystal_people_registered_accounts_v1`).
- **Role-Locked Portal (`src/components/WorkspacePortal.tsx`)**:
  - Signing in as a **Manager** unlocks only the **Operations Manager Workspace**.
  - Signing in as an **Employee** unlocks only that employee's **Employee Timeline View**.
- **Navigation**: Supports top-left corner Back Arrow buttons, browser history (`popstate`), and global `Backspace` navigation (safely ignored while typing in inputs, textareas, selects, or `contentEditable` elements).

---

## 8. Responsive UI Design

- **Viewport Safety**: `html` and `body` use `overflow-x: clip` in `src/app/globals.css` to avoid horizontal scrolling while preserving `sticky` headers and sidebars.
- **Manager Workspace (`src/components/ManagerDashboard.tsx`)**:
  - Desktop (`lg+`): Sticky `#0B1B3B` left sidebar + multi-column KPI strip + sortable 20-employee data table (`md+`).
  - Tablet & Mobile (`< md` / `< lg`): Slide-over scrollable navigation drawer (`w-72 max-w-[85vw]`), stacked two-row sticky header, touch-friendly employee cards (`md:hidden`), horizontally scrollable status tabs with `whitespace-nowrap`, full-width action buttons, and compact pagination.
- **Employee Workspace (`src/components/EmployeeDashboard.tsx`)**:
  - Single-row compact header, responsive 12-column profile/chart grid, interactive `0–5` Monthly Score Trajectory bar chart (`Overall` & `By Dimension` toggle, bar-click filtering), and searchable feedback timeline.

---

## 9. Setup, Configuration & Commands

### Environment Variables
Configured in `.env.local` locally or **Vercel → Project Settings → Environment Variables** in production (see `.env.example`):

| Variable | Required | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase publishable / anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Elevated server key (takes precedence over anon key in `src/lib/supabase.ts`) |
| `GEMINI_API_KEY` | Optional* | Google AI Studio key for live Gemini inference |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-3.5-flash-lite` |
| `GROQ_API_KEY` | Optional* | Groq API key fallback when Gemini key is absent |
| `GROQ_MODEL` | Optional | Defaults to `llama-3.3-70b-versatile` |

*\*If neither `GEMINI_API_KEY` nor `GROQ_API_KEY` is set on the host, the app runs seamlessly using `src/lib/ai-fallback.ts` and allows entering a key per browser session.*

### Local Development & Verification
```bash
npm install
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
npm run dev
```

---

## 10. Security & Production Hardening Path
1. **Secrets Hygiene**: `.env*` files are excluded via `.gitignore`; `GEMINI_API_KEY`, `GROQ_API_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are read strictly in server-side route handlers/libraries and never bundled into client components.
2. **Prototype Scope vs. Production Auth**:
   - The current RLS policy in `supabase/schema.sql` (`using (true) with check (true)`) and demo identity switcher enable frictionless assignment evaluation.
   - For multi-tenant production use, replace demo login with **Supabase Auth (JWT)** and enforce row-level policies checking `auth.uid()` / manager role claims on `performance_reviews`.
