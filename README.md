# Crystal People (Lite) — Monthly Performance Check-ins

Internal prototype built for **Crystal Group (Cold Chain Solution Company)** to manage monthly performance check-ins for a 20-person operations & engineering team.

## Features

- **Simple Hardcoded Role Login**
  - **Manager (`Arjun Mehta`)**: Score any of the 20 team members (1–5) across **Output Quality**, **Attendance**, and **Teamwork**, write or AI-refine feedback, and view team-wide trends.
  - **Employee (All 20 team members available)**: View personal monthly score trajectory, dimension breakdown, manager feedback timeline, and AI-synthesized 30-day growth takeaways.
- **Supabase PostgreSQL Persistence (`supabase/schema.sql`)**
  - One row per monthly review (`performance_reviews`) storing `employee_id`, `employee_name`, `department`, `review_month`, `output_quality`, `attendance`, `teamwork`, computed `score`, `comment`, `reviewer_name`, and `created_at` timestamp.
  - Upsert constraint on `(employee_id, review_month)` ensures clean monthly cycles without duplicate accidental entries.
- **Meaningful Free AI Integration (Google Gemini or Groq)**
  - **Manager Review Copilot** (`/api/ai/refine-comment`): Transforms rough bullet notes into SBI-framed (Situation-Behavior-Impact) constructive feedback grounded in the employee's recent history, and runs a **Score–Comment Alignment Check** to catch contradictions (e.g., 2/5 rating with an overly generic praise note).
  - **20-Person Team Pulse Radar** (`/api/ai/team-insights`): Scans persisted Supabase rows across all 20 employees to flag multi-month score or attendance dips needing 1:1 attention alongside consistent top performers.
  - **Employee Growth Takeaways** (`/api/ai/employee-summary`): Distills an employee's chronological review timeline into strengths, focus areas, and one actionable 30-day goal.

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql).
3. Optionally run [`supabase/seed.sql`](supabase/seed.sql) (or click **Seed Sample History** inside the Manager Dashboard).

### 3. Configure environment variables
Copy `.env.example` to `.env.local` and fill in your credentials:
```bash
cp .env.example .env.local
```
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Supabase Project Settings → API.
- `GEMINI_API_KEY` (free at [Google AI Studio](https://aistudio.google.com/apikey)) **or** `GROQ_API_KEY` (free at [Groq Console](https://console.groq.com/keys)).

### 4. Run locally
```bash
npm run dev
```
Open `http://localhost:3000`.

## Project Structure

- `src/app/page.tsx` — App entry point
- `src/app/api/reviews/route.ts` — `GET` / `POST` monthly reviews persisted to Supabase
- `src/app/api/reviews/seed/route.ts` — One-click 20-employee historical seed endpoint
- `src/app/api/ai/refine-comment/route.ts` — Manager SBI comment refiner & score-tone alignment check
- `src/app/api/ai/team-insights/route.ts` — Team-wide trend analyzer over Supabase data
- `src/app/api/ai/employee-summary/route.ts` — Employee 30-day growth takeaway synthesizer
- `src/lib/employees.ts` — 20 Crystal Group team profiles + hardcoded role switcher
- `src/lib/ai.ts` — Server-side free AI provider client (Gemini / Groq) with strict JSON outputs
- `supabase/schema.sql` — PostgreSQL schema with generated `score` column and unique monthly constraint
- `TECHNICAL_DOC.md` — One-page technical architecture document
- `ASSIGNMENT_NOTE.md` — AI design rationale & future improvements note
