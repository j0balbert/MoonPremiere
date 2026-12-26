-- Moon Premiere 2.0 — Optional Supabase Schema
-- Run this inside your Supabase project's SQL Editor to enable:
--   1. Cloud-synced watchlists
--   2. Notification preferences & movie reminders
--   3. Global Daily Movie Quiz leaderboard
--   4. Verified regional box office reports (reported/estimated/unverified with source URL)
-- Note: Moon Premiere works 100% out of the box with browser localStorage when Supabase env vars are not set.

create table if not exists public.watchlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  movie_id integer not null,
  title text not null,
  poster_path text,
  backdrop_path text,
  release_date text,
  original_language text,
  genre_ids integer[] default '{}',
  vote_average numeric default 0,
  watched boolean default false,
  watched_at timestamptz,
  added_at timestamptz default now(),
  unique (user_id, movie_id)
);

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  browser_enabled boolean default false,
  theatrical boolean default true,
  ott boolean default true,
  trailer boolean default true,
  quiz boolean default false,
  updated_at timestamptz default now()
);

create table if not exists public.movie_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  movie_id integer not null,
  movie_title text not null,
  poster_path text,
  type text check (type in ('theatrical', 'ott', 'trailer', 'quiz')) not null,
  target_date date,
  note text,
  triggered_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists public.quiz_scores (
  id uuid primary key default gen_random_uuid(),
  player_name text not null,
  user_id uuid references auth.users(id) on delete set null,
  date_key date not null,
  difficulty text check (difficulty in ('easy', 'medium', 'hard')) not null,
  score integer not null,
  correct_count integer not null,
  total_questions integer not null,
  streak integer default 0,
  created_at timestamptz default now()
);

create table if not exists public.box_office_reports (
  movie_id integer primary key,
  opening_day_amount text,
  opening_day_status text check (opening_day_status in ('reported', 'estimated', 'unverified')),
  first_week_amount text,
  first_week_status text check (first_week_status in ('reported', 'estimated', 'unverified')),
  india_amount text,
  india_status text check (india_status in ('reported', 'estimated', 'unverified')),
  kerala_amount text,
  kerala_status text check (kerala_status in ('reported', 'estimated', 'unverified')),
  worldwide_amount text,
  worldwide_status text check (worldwide_status in ('reported', 'estimated', 'unverified')),
  budget_amount text,
  budget_status text check (budget_status in ('reported', 'estimated', 'unverified')),
  verdict_label text,
  verdict_status text check (verdict_status in ('reported', 'estimated', 'unverified')),
  source_name text,
  updated_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.watchlists enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.movie_reminders enable row level security;
alter table public.quiz_scores enable row level security;
alter table public.box_office_reports enable row level security;

create policy "Users manage own watchlist" on public.watchlists
  for all using (auth.uid() = user_id);

create policy "Users manage own notification prefs" on public.notification_preferences
  for all using (auth.uid() = user_id);

create policy "Users manage own reminders" on public.movie_reminders
  for all using (auth.uid() = user_id);

create policy "Anyone can read quiz leaderboard" on public.quiz_scores
  for select using (true);

create policy "Anyone can submit quiz score" on public.quiz_scores
  for insert with check (true);

create policy "Anyone can read box office reports" on public.box_office_reports
  for select using (true);
