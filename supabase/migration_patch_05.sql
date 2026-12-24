-- ============================================================================
-- BandEight — Patch 05 Migration (Intelligence, Calibration & 2-Year Longevity)
-- Jalankan file ini jika supabase/schema.sql sebelumnya sudah dijalankan.
-- Aman dijalankan berulang kali (idempotent).
-- ============================================================================

-- 1. Kolom pelacak progres kurikulum (1..730) & kuota AI harian pada profiles
alter table public.profiles
  add column if not exists current_day_index int not null default 1,
  add column if not exists ai_calls_today int not null default 0,
  add column if not exists ai_calls_date date not null default current_date;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_current_day_index_check'
  ) then
    alter table public.profiles
      add constraint profiles_current_day_index_check
      check (current_day_index between 1 and 730);
  end if;
end $$;

-- 2. Blueprint 104 Minggu (Mencegah pengulangan topik selama 2 tahun)
create table if not exists public.curriculum_syllabus (
  week_number int primary key check (week_number between 1 and 104),
  phase int not null check (phase between 1 and 4),
  month_number int not null check (month_number between 1 and 24),
  theme_title text not null,
  grammar_topic text not null,
  vocabulary_topic text not null,
  ielts_skill_focus text not null,
  primary_book_reference text not null
);

create index if not exists idx_curriculum_syllabus_phase_month
  on public.curriculum_syllabus (phase, month_number, week_number);

grant usage on schema public to authenticated, service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

grant select on public.curriculum_syllabus to authenticated;

alter table public.curriculum_syllabus enable row level security;

drop policy if exists "Authenticated users can read curriculum syllabus" on public.curriculum_syllabus;
create policy "Authenticated users can read curriculum syllabus"
  on public.curriculum_syllabus
  for select
  to authenticated
  using (true);

-- 3. Quarterly Boss Fight Results (Ujian Evaluasi 3 Bulanan · Kuartal 1–8)
create table if not exists public.boss_fight_results (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles (id) on delete cascade not null,
  quarter_number int not null check (quarter_number between 1 and 8),
  duration_minutes int not null check (duration_minutes > 0),
  estimated_listening numeric(2,1) check (estimated_listening is null or estimated_listening between 0 and 9.0),
  estimated_reading numeric(2,1) check (estimated_reading is null or estimated_reading between 0 and 9.0),
  estimated_writing numeric(2,1) check (estimated_writing is null or estimated_writing between 0 and 9.0),
  estimated_speaking numeric(2,1) check (estimated_speaking is null or estimated_speaking between 0 and 9.0),
  overall_estimated_band numeric(2,1) not null check (overall_estimated_band between 0 and 9.0),
  examiner_feedback_markdown text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_boss_fight_results_user_quarter
  on public.boss_fight_results (user_id, quarter_number, created_at desc);

grant select, insert, update, delete on public.boss_fight_results to authenticated;

alter table public.boss_fight_results enable row level security;

drop policy if exists "Users can select own boss fight results" on public.boss_fight_results;
create policy "Users can select own boss fight results"
  on public.boss_fight_results
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own boss fight results" on public.boss_fight_results;
create policy "Users can insert own boss fight results"
  on public.boss_fight_results
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own boss fight results" on public.boss_fight_results;
create policy "Users can update own boss fight results"
  on public.boss_fight_results
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own boss fight results" on public.boss_fight_results;
create policy "Users can delete own boss fight results"
  on public.boss_fight_results
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

