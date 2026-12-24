-- ============================================================================
-- BandEight — Database Schema, RLS Policies & Auth Profile Trigger
-- Target: Supabase PostgreSQL (Multi-User Isolated via RLS)
-- ============================================================================

-- Ensure pgcrypto is available for gen_random_uuid()
create extension if not exists pgcrypto;

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid references auth.users (id) on delete cascade primary key,
  email text not null,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  target_band numeric(2,1) not null default 8.0 check (target_band between 4.0 and 9.0),
  reminder_time text not null default '21:00',
  email_reminder_enabled boolean not null default true,
  current_streak int not null default 0 check (current_streak >= 0),
  longest_streak int not null default 0 check (longest_streak >= 0),
  streak_freezes_left int not null default 1 check (streak_freezes_left >= 0),
  last_study_date date,
  current_day_index int not null default 1 check (current_day_index between 1 and 730),
  ai_calls_today int not null default 0 check (ai_calls_today >= 0),
  ai_calls_date date not null default current_date,
  created_at timestamptz not null default now()
);

-- 2. Curriculum Modules (Shared across users, readable by all authenticated users)
create table if not exists public.curriculum_modules (
  id uuid default gen_random_uuid() primary key,
  phase int not null check (phase between 1 and 4),
  month_number int not null check (month_number between 1 and 24),
  week_number int not null check (week_number between 1 and 104),
  day_of_week int not null check (day_of_week between 1 and 7), -- 1=Senin, 7=Minggu
  skill_focus text not null check (
    skill_focus in ('grammar', 'listening', 'vocabulary', 'speaking', 'reading', 'writing', 'review')
  ),
  title text not null,
  reference_source text, -- e.g., "Cambridge Grammar for IELTS Unit 1"
  content_markdown text not null,
  content_json jsonb, -- 6-block InteractiveModuleContent JSONB
  created_at timestamptz not null default now(),
  constraint curriculum_modules_slot_unique unique (phase, month_number, week_number, day_of_week)
);

-- 3. Study Sessions (Per User)
create table if not exists public.study_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles (id) on delete cascade not null,
  module_id uuid references public.curriculum_modules (id) on delete set null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  duration_seconds int not null default 0 check (duration_seconds >= 0),
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'abandoned'))
);

-- 4. Quiz Attempts (Per User)
create table if not exists public.quiz_attempts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles (id) on delete cascade not null,
  session_id uuid references public.study_sessions (id) on delete cascade,
  module_id uuid references public.curriculum_modules (id) on delete set null,
  score int not null check (score >= 0),
  total_questions int not null check (total_questions > 0),
  details_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 5. Personal Error Logs & Spaced Repetition (Per User)
create table if not exists public.error_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles (id) on delete cascade not null,
  category text not null, -- e.g., 'subject_verb_agreement', 'articles', 'collocation'
  original_sentence text not null,
  corrected_sentence text not null,
  explanation_id text not null,
  review_stage int not null default 1 check (review_stage between 1 and 4), -- 1 (+3d), 2 (+7d), 3 (+30d), 4 (mastered)
  next_review_at timestamptz not null default (now() + interval '3 days'),
  created_at timestamptz not null default now()
);

-- 6. Audio Overviews (Google Drive Hybrid Studio)
create table if not exists public.audio_overviews (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles (id) on delete cascade, -- null = global/shared by admin
  phase int not null check (phase between 1 and 4),
  title text not null,
  description text,
  gdrive_file_id text not null,
  duration_label text, -- e.g., "12:40"
  created_at timestamptz not null default now()
);

-- 7. Weekly Reports (Per User)
create table if not exists public.weekly_reports (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles (id) on delete cascade not null,
  week_start date not null,
  week_end date not null,
  total_minutes int not null default 0 check (total_minutes >= 0),
  sessions_completed int not null default 0 check (sessions_completed >= 0),
  average_quiz_score numeric(5,2),
  ai_summary_markdown text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 2. INDEXES (Foreign Keys, RLS Predicates & Frequent Filters)
-- ============================================================================

create index if not exists idx_curriculum_modules_browse
  on public.curriculum_modules (phase, month_number, week_number, day_of_week);

create index if not exists idx_study_sessions_user_status
  on public.study_sessions (user_id, status, started_at desc);

create index if not exists idx_study_sessions_module_id
  on public.study_sessions (module_id);

create index if not exists idx_quiz_attempts_user_created
  on public.quiz_attempts (user_id, created_at desc);

create index if not exists idx_quiz_attempts_session_id
  on public.quiz_attempts (session_id);

create index if not exists idx_quiz_attempts_module_id
  on public.quiz_attempts (module_id);

create index if not exists idx_error_logs_user_review
  on public.error_logs (user_id, review_stage, next_review_at);

create index if not exists idx_error_logs_user_category
  on public.error_logs (user_id, category);

create index if not exists idx_audio_overviews_phase_user
  on public.audio_overviews (phase, user_id);

create index if not exists idx_weekly_reports_user_week
  on public.weekly_reports (user_id, week_start desc);

-- ============================================================================
-- 3. GRANTS FOR SUPABASE DATA API (Always Paired With RLS Below)
-- ============================================================================

grant usage on schema public to authenticated, service_role;

grant select, update on public.profiles to authenticated;
grant select on public.curriculum_modules to authenticated;
grant select, insert, update, delete on public.study_sessions to authenticated;
grant select, insert, update, delete on public.quiz_attempts to authenticated;
grant select, insert, update, delete on public.error_logs to authenticated;
grant select, insert, update, delete on public.audio_overviews to authenticated;
grant select, insert, update, delete on public.weekly_reports to authenticated;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
--    Best Practices:
--    - Explicit TO authenticated (never deprecated auth.role())
--    - Wrapped (select auth.uid()) for initPlan query optimization
--    - Both USING and WITH CHECK on UPDATE policies
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.curriculum_modules enable row level security;
alter table public.study_sessions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.error_logs enable row level security;
alter table public.audio_overviews enable row level security;
alter table public.weekly_reports enable row level security;

-- ---- public.profiles ----
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ---- public.curriculum_modules ----
drop policy if exists "Authenticated users can read curriculum modules" on public.curriculum_modules;
create policy "Authenticated users can read curriculum modules"
  on public.curriculum_modules
  for select
  to authenticated
  using (true);

-- ---- public.study_sessions ----
drop policy if exists "Users can select own study sessions" on public.study_sessions;
create policy "Users can select own study sessions"
  on public.study_sessions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own study sessions" on public.study_sessions;
create policy "Users can insert own study sessions"
  on public.study_sessions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own study sessions" on public.study_sessions;
create policy "Users can update own study sessions"
  on public.study_sessions
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own study sessions" on public.study_sessions;
create policy "Users can delete own study sessions"
  on public.study_sessions
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ---- public.quiz_attempts ----
drop policy if exists "Users can select own quiz attempts" on public.quiz_attempts;
create policy "Users can select own quiz attempts"
  on public.quiz_attempts
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own quiz attempts" on public.quiz_attempts;
create policy "Users can insert own quiz attempts"
  on public.quiz_attempts
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own quiz attempts" on public.quiz_attempts;
create policy "Users can update own quiz attempts"
  on public.quiz_attempts
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own quiz attempts" on public.quiz_attempts;
create policy "Users can delete own quiz attempts"
  on public.quiz_attempts
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ---- public.error_logs ----
drop policy if exists "Users can select own error logs" on public.error_logs;
create policy "Users can select own error logs"
  on public.error_logs
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own error logs" on public.error_logs;
create policy "Users can insert own error logs"
  on public.error_logs
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own error logs" on public.error_logs;
create policy "Users can update own error logs"
  on public.error_logs
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own error logs" on public.error_logs;
create policy "Users can delete own error logs"
  on public.error_logs
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ---- public.audio_overviews ----
drop policy if exists "Users can view shared and own audio overviews" on public.audio_overviews;
create policy "Users can view shared and own audio overviews"
  on public.audio_overviews
  for select
  to authenticated
  using (user_id is null or (select auth.uid()) = user_id);

drop policy if exists "Users can insert own audio overviews" on public.audio_overviews;
create policy "Users can insert own audio overviews"
  on public.audio_overviews
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own audio overviews" on public.audio_overviews;
create policy "Users can update own audio overviews"
  on public.audio_overviews
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own audio overviews" on public.audio_overviews;
create policy "Users can delete own audio overviews"
  on public.audio_overviews
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ---- public.weekly_reports ----
drop policy if exists "Users can select own weekly reports" on public.weekly_reports;
create policy "Users can select own weekly reports"
  on public.weekly_reports
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own weekly reports" on public.weekly_reports;
create policy "Users can insert own weekly reports"
  on public.weekly_reports
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update own weekly reports" on public.weekly_reports;
create policy "Users can update own weekly reports"
  on public.weekly_reports
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own weekly reports" on public.weekly_reports;
create policy "Users can delete own weekly reports"
  on public.weekly_reports
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================================
-- 5. SECURITY TRIGGERS & AUTO-PROFILE CREATION ON SIGN-UP
-- ============================================================================

-- Prevent authenticated users from escalating their own role to 'admin'
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and coalesce(current_setting('request.jwt.claim.role', true), '') = 'authenticated' then
    raise exception 'Tidak diizinkan mengubah role akun secara langsung.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_profile_role_escalation on public.profiles;
create trigger trg_prevent_profile_role_escalation
  before update on public.profiles
  for each row
  execute function public.prevent_profile_role_escalation();

-- Automatically create a row in public.profiles when a new auth.users row is inserted
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  extracted_name text;
begin
  extracted_name := nullif(
    trim(
      coalesce(
        new.raw_user_meta_data ->> 'full_name',
        new.raw_user_meta_data ->> 'name',
        ''
      )
    ),
    ''
  );

  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    extracted_name
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- Hardening: Prevent direct RPC calls to the SECURITY DEFINER trigger function
revoke all on function public.handle_new_user() from public;
revoke all on function public.handle_new_user() from anon;
revoke all on function public.handle_new_user() from authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ============================================================================
-- 6. INTELLIGENCE & 2-YEAR LONGEVITY PATCH (104-WEEK SYLLABUS & BOSS FIGHTS)
-- ============================================================================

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

grant select on public.curriculum_syllabus to authenticated;
alter table public.curriculum_syllabus enable row level security;

drop policy if exists "Authenticated users can read curriculum syllabus" on public.curriculum_syllabus;
create policy "Authenticated users can read curriculum syllabus"
  on public.curriculum_syllabus
  for select
  to authenticated
  using (true);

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

grant all privileges on public.curriculum_syllabus, public.boss_fight_results to service_role;

