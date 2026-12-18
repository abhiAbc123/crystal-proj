# Submission Note — AI Rationale & Next Improvements

## Why I Used AI This Way
In a 20-person monthly check-in workflow, an AI "chat widget" or auto-generated generic praise would be pure decoration—it creates noise without solving the real bottlenecks. Instead, I targeted three concrete failure modes in monthly performance reviews:

1. **Manager Comment Fatigue & Score–Tone Contradictions (`/api/ai/refine-comment`)**:
   Managers filling out 20 reviews a month often leave terse, unactionable one-liners (*"good work"* or *"needs improvement"*), or give a 2/5 on Attendance while writing an overly soft comment that hides the issue. The **AI Review Copilot** turns rough manager bullets into concise **Situation–Behavior–Impact (SBI)** feedback grounded in the employee's last 3 months in Supabase, and explicitly runs a **Score–Comment Alignment Check** to warn the manager if their scores and written tone contradict. The manager always edits/approves before saving.
2. **Silent Multi-Month Drift Across 20 Reports (`/api/ai/team-insights`)**:
   When reviewing employees one by one, gradual drops (e.g., an employee sliding from 5 → 4 → 3 → 2 in Attendance over four months) are easy to miss. **Team Pulse** aggregates all persisted Supabase records to surface who needs an early 1:1 check-in and why.
3. **Turning Static Scores into Action for Employees (`/api/ai/employee-summary`)**:
   Employees often read past comments without knowing what to prioritize next month. **Personal Growth Takeaways** synthesizes their chronological timeline into concrete strengths, focus areas, and a single 30-day goal.

## What I Would Improve With More Time
1. **Real Authentication & Row-Level Security (RLS)**: Replace hardcoded demo login with Supabase Auth (magic links / Google SSO) and strict PostgreSQL RLS policies so employees can only `SELECT` their own `employee_id` rows and only verified managers can `INSERT`/`UPDATE`.
2. **Manager–Employee Check-in Loop**: Add an employee acknowledgment + self-reflection field per monthly row, plus automated monthly Slack/email reminders for pending check-ins.
3. **Quantitative Ops Metrics & Audit Trail**: Allow optional attachment of cold-chain operational KPIs (e.g., excursion response SLA, on-time dispatch %) and maintain an immutable revision history (`review_audit_log`) whenever a monthly review is updated.
4. **Automated Tests & Streaming**: Add Playwright end-to-end tests covering role login, Supabase persistence, and API contract validation, plus streaming responses for larger team summaries.
