-- Crystal People (Lite) — Supabase PostgreSQL Schema
-- One row per monthly performance review: score, 3 dimensions, comment, employee, timestamp.

create extension if not exists pgcrypto;

create table if not exists public.performance_reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null,
  employee_name text not null,
  department text not null default 'Cold Chain Operations',
  review_month text not null, -- Format: YYYY-MM (e.g. '2026-12')
  output_quality smallint not null check (output_quality between 1 and 5),
  attendance smallint not null check (attendance between 1 and 5),
  teamwork smallint not null check (teamwork between 1 and 5),
  score numeric(3, 2) generated always as (round((output_quality + attendance + teamwork) / 3.0, 2)) stored,
  comment text not null,
  reviewer_name text not null default 'Arjun Mehta',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint performance_reviews_employee_month_unique unique (employee_id, review_month)
);

create index if not exists idx_performance_reviews_employee_month
  on public.performance_reviews (employee_id, review_month desc);

create index if not exists idx_performance_reviews_created_at
  on public.performance_reviews (created_at desc);

-- Automatically bump updated_at on row updates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_performance_reviews_updated_at on public.performance_reviews;
create trigger trg_performance_reviews_updated_at
  before update on public.performance_reviews
  for each row
  execute function public.set_updated_at();

-- Prototype RLS policy (simple hardcoded login per assignment spec; no auth system required)
alter table public.performance_reviews enable row level security;

drop policy if exists "Prototype full access on performance_reviews" on public.performance_reviews;
create policy "Prototype full access on performance_reviews"
  on public.performance_reviews
  for all
  using (true)
  with check (true);
