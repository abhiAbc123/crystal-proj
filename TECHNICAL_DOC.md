# Crystal People (Lite) — One-Page Technical Document

## 1. Architecture Overview
Crystal People (Lite) is a full-stack **Next.js (App Router, TypeScript, Tailwind CSS)** web application backed by **Supabase (PostgreSQL)** and a server-side **Free AI API** integration (Google Gemini 3.5 Flash-Lite free tier, with automatic fallback support for Groq Llama 3.3 70B).

```
Browser (React Client)
  ├── LoginScreen (Hardcoded Manager + 20 Employee Profiles)
  ├── ManagerDashboard (20-Employee Roster, 1–5 Scorer, AI Copilot, Team Pulse)
  └── EmployeeDashboard (Score Trend Chart, Feedback Timeline, AI Growth Takeaways)
        │
        ▼  HTTPS JSON (Next.js Route Handlers — keys never exposed to browser)
  ├── /api/health            ──► Checks Supabase connectivity & active AI provider
  ├── /api/reviews           ──► GET/POST upsert to Supabase `performance_reviews`
  ├── /api/reviews/seed      ──► Seeds 20-employee multi-month history (idempotent)
  ├── /api/ai/refine-comment ──► SBI feedback refiner + score-tone alignment check
  ├── /api/ai/team-insights  ──► Aggregates persisted team history → 1:1 risk radar
  └── /api/ai/employee-summary ► Synthesizes employee history → 30-day action goal
```

## 2. Database Design (Supabase PostgreSQL)
Defined in `supabase/schema.sql`, the `public.performance_reviews` table stores **one row per monthly review**:
- **Identity & Cycle**: `id` (UUID PK), `employee_id`, `employee_name`, `department`, `review_month` (`YYYY-MM`).
- **Scores**: `output_quality`, `attendance`, `teamwork` (`smallint`, constrained `1..5`), plus `score` (`numeric(3,2) GENERATED ALWAYS AS (round((output_quality + attendance + teamwork) / 3.0, 2)) STORED`) so the composite score is always mathematically consistent with the three dimensions.
- **Feedback & Audit**: `comment` (text), `reviewer_name`, `created_at` (`timestamptz`), `updated_at` (`timestamptz` maintained via trigger).
- **Idempotency**: `UNIQUE (employee_id, review_month)` allows clean upserts if a manager revises a month's check-in without creating duplicate monthly rows.

## 3. Role & Access Model
Per the assignment specification, authentication uses hardcoded demo identities (`src/lib/employees.ts`) persisted in `sessionStorage`:
- **Manager (`Arjun Mehta`)**: Full visibility across the 20 Crystal Group Cold Chain team members, pending/completed filter, historical context strip while scoring, and team-level AI insights.
- **Employee (Any of the 20 profiles)**: Scoped read-only timeline filtered by `employee_id`, displaying monthly dimension breakdowns, manager comments, persisted timestamps, and personal growth takeaways.

## 4. Server-Side AI Integration & Grounding
All LLM calls execute in Next.js server routes (`src/lib/ai.ts`) with `responseMimeType: "application/json"` (Gemini) or `response_format: { type: "json_object" }` (Groq) to enforce deterministic UI schemas:
1. **Context Grounding**: Every AI endpoint reads real persisted rows from Supabase (recent 3-month employee history for comment refinement, full 20-person timeline for team insights, or personal history for employee growth) and instructs the model never to fabricate metrics not present in the manager's draft or database records.
2. **Human-in-the-Loop**: AI never auto-submits or overwrites reviews; the manager explicitly reviews the alignment check and clicks **Use Refined Comment** before persisting to Supabase.

## 5. Deployment & Security Notes
- Designed for zero-config **Vercel** deployment (`GEMINI_API_KEY` / `GROQ_API_KEY` and Supabase keys stored as server environment variables).
- Prototype RLS policy enables frictionless demo evaluation without Supabase Auth setup; production hardening would swap hardcoded login for Supabase Auth JWT claims (`auth.uid()`) enforcing role-based row policies.
