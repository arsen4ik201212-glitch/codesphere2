-- CodeSphere database schema.
-- Run this whole file in Supabase > SQL Editor (once), then run `npm run seed`.

create extension if not exists "pgcrypto";

-- ---------- Users ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 24 and username ~ '^[A-Za-z0-9_]+$'),
  avatar_color text not null default '#8b5cf6',
  created_at timestamptz not null default now()
);

-- Create a profile row automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, avatar_color)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', 'user_' || substr(new.id::text, 1, 8)),
    coalesce(new.raw_user_meta_data->>'avatar_color', '#8b5cf6')
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Catalog (read-only for users; filled by `npm run seed`) ----------
create table if not exists public.courses (
  slug text primary key,
  title text not null,
  language text not null,
  level text not null,
  description text not null,
  lesson_count int not null default 0,
  position int not null default 0
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_slug text not null references public.courses(slug) on delete cascade,
  slug text not null,
  title text not null,
  summary text not null,
  position int not null,
  unique (course_slug, slug)
);

create table if not exists public.problems (
  slug text primary key,
  title text not null,
  difficulty text not null check (difficulty in ('Easy','Medium','Hard')),
  topic text not null
);

create table if not exists public.achievements (
  code text primary key,
  title text not null,
  description text not null,
  icon text not null
);

-- ---------- Per-user data ----------
create table if not exists public.course_enrollments (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null references public.courses(slug) on delete cascade,
  enrolled_at timestamptz not null default now(),
  primary key (user_id, course_slug)
);

create table if not exists public.user_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null,
  lesson_slug text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, course_slug, lesson_slug)
);

create table if not exists public.user_achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  code text not null references public.achievements(code) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key (user_id, code)
);

-- Saved solutions. There is no automatic judge: status is the student's own mark.
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  problem_slug text not null references public.problems(slug) on delete cascade,
  code text not null check (char_length(code) <= 50000),
  self_status text not null default 'attempted' check (self_status in ('attempted','solved')),
  created_at timestamptz not null default now()
);
create index if not exists submissions_user_idx on public.submissions (user_id, problem_slug);
create index if not exists progress_user_idx on public.user_progress (user_id);

-- ---------- Row Level Security ----------
alter table public.profiles           enable row level security;
alter table public.courses            enable row level security;
alter table public.lessons            enable row level security;
alter table public.problems           enable row level security;
alter table public.achievements       enable row level security;
alter table public.course_enrollments enable row level security;
alter table public.user_progress      enable row level security;
alter table public.user_achievements  enable row level security;
alter table public.submissions        enable row level security;

-- Catalog: anyone can read, nobody can write from the client (service role bypasses RLS).
create policy "catalog read courses"      on public.courses      for select using (true);
create policy "catalog read lessons"      on public.lessons      for select using (true);
create policy "catalog read problems"     on public.problems     for select using (true);
create policy "catalog read achievements" on public.achievements for select using (true);

-- Profiles: public usernames are readable; only the owner can edit their own row.
create policy "profiles read"   on public.profiles for select using (true);
create policy "profiles update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Enrollments, progress, submissions: the owner only.
create policy "enroll select" on public.course_enrollments for select using (auth.uid() = user_id);
create policy "enroll insert" on public.course_enrollments for insert with check (auth.uid() = user_id);
create policy "enroll delete" on public.course_enrollments for delete using (auth.uid() = user_id);

create policy "progress select" on public.user_progress for select using (auth.uid() = user_id);
create policy "progress insert" on public.user_progress for insert with check (auth.uid() = user_id);
create policy "progress delete" on public.user_progress for delete using (auth.uid() = user_id);

create policy "subs select" on public.submissions for select using (auth.uid() = user_id);
create policy "subs insert" on public.submissions for insert with check (auth.uid() = user_id);

-- Achievements: users may READ their own. They cannot insert directly;
-- awards only happen through award_achievements() below, which checks real data.
create policy "user ach select" on public.user_achievements for select using (auth.uid() = user_id);

-- ---------- Achievement awarding (server-side rules) ----------
create or replace function public.award_achievements()
returns setof public.user_achievements
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  done_count int;
  solved_count int;
  enrolled_count int;
  streak int := 0;
  d date := current_date;
begin
  if uid is null then raise exception 'not authenticated'; end if;

  select count(*) into done_count from user_progress where user_id = uid;
  select count(distinct problem_slug) into solved_count from submissions where user_id = uid and self_status = 'solved';
  select count(*) into enrolled_count from course_enrollments where user_id = uid;

  -- Consecutive days with at least one completed lesson, ending today or yesterday.
  if not exists (select 1 from user_progress where user_id = uid and completed_at::date = d) then
    d := d - 1;
  end if;
  while exists (select 1 from user_progress where user_id = uid and completed_at::date = d) loop
    streak := streak + 1;
    d := d - 1;
  end loop;

  insert into user_achievements (user_id, code)
  select uid, code from (values
    ('first-lesson',   done_count >= 1),
    ('ten-lessons',    done_count >= 10),
    ('twenty-five',    done_count >= 25),
    ('first-enroll',   enrolled_count >= 1),
    ('first-solve',    solved_count >= 1),
    ('five-solves',    solved_count >= 5),
    ('streak-3',       streak >= 3),
    ('streak-7',       streak >= 7)
  ) as t(code, ok) where ok
  on conflict do nothing;

  return query select * from user_achievements where user_id = uid order by earned_at desc;
end $$;

grant execute on function public.award_achievements() to authenticated;

insert into public.achievements (code, title, description, icon) values
  ('first-enroll', 'Ready to learn',  'Enrolled in your first course',        'rocket'),
  ('first-lesson', 'First step',      'Completed your first lesson',          'footprints'),
  ('ten-lessons',  'Getting serious', 'Completed 10 lessons',                 'book-open'),
  ('twenty-five',  'Dedicated',       'Completed 25 lessons',                 'medal'),
  ('first-solve',  'Problem solver',  'Marked your first practice problem solved', 'puzzle'),
  ('five-solves',  'On a roll',       'Marked 5 practice problems solved',    'trophy'),
  ('streak-3',     'Three in a row',  'Learned 3 days in a row',              'flame'),
  ('streak-7',     'One full week',   'Learned 7 days in a row',              'zap')
on conflict (code) do update set title = excluded.title, description = excluded.description, icon = excluded.icon;
