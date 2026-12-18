-- ClarityMed Supabase Schema & Row-Level Security Policies
-- Apply this SQL inside your Supabase project's SQL Editor when connecting Supabase Auth & Postgres.

create extension if not exists "pgcrypto";

create table if not exists public.user_consents (
  user_id uuid primary key references auth.users(id) on delete cascade,
  storage_consent_granted boolean not null default false,
  consent_updated_at timestamptz not null default now()
);

create table if not exists public.health_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  region_label text not null,
  sub_location_label text not null,
  assessment_input jsonb not null,
  research_report jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.user_consents enable row level security;
alter table public.health_reports enable row level security;

create policy "Users can view own consent"
  on public.user_consents for select
  using (auth.uid() = user_id);

create policy "Users can upsert own consent"
  on public.user_consents for insert
  with check (auth.uid() = user_id);

create policy "Users can update own consent"
  on public.user_consents for update
  using (auth.uid() = user_id);

create policy "Users can delete own consent"
  on public.user_consents for delete
  using (auth.uid() = user_id);

create policy "Users can read own health reports"
  on public.health_reports for select
  using (auth.uid() = user_id);

create policy "Users can insert own health reports"
  on public.health_reports for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own health reports"
  on public.health_reports for delete
  using (auth.uid() = user_id);
