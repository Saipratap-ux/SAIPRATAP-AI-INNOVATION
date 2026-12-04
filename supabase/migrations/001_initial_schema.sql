-- SAIPRATAP AI INNOVATION — PostgreSQL / Supabase Migration
-- Run in Supabase SQL Editor to mirror the built-in Express datastore in PostgreSQL.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'student' check (role in ('student', 'admin')),
  bio text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id text primary key,
  slug text not null unique,
  title text not null,
  category text not null,
  level text not null,
  summary text not null,
  description text not null,
  duration text not null,
  image_url text,
  featured boolean not null default false,
  is_free boolean not null default true,
  price_inr integer not null default 0,
  status text not null default 'published' check (status in ('published', 'draft', 'in_progress')),
  created_at timestamptz not null default now()
);

create table if not exists public.modules (
  id text primary key,
  course_id text not null references public.courses(id) on delete cascade,
  order_index integer not null,
  title text not null,
  objectives jsonb not null default '[]'::jsonb
);

create table if not exists public.lessons (
  id text primary key,
  module_id text not null references public.modules(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  order_index integer not null,
  title text not null,
  duration_minutes integer not null default 15,
  content_markdown text not null,
  practical_example text not null,
  video_url text default '',
  resource_pdf_title text default '',
  resource_pdf_content text default '',
  content_status text not null default 'complete' check (content_status in ('complete', 'needs_content'))
);

create table if not exists public.quizzes (
  id text primary key,
  module_id text not null references public.modules(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  title text not null,
  passing_score integer not null default 70,
  questions jsonb not null default '[]'::jsonb
);

create table if not exists public.assignments (
  id text primary key,
  module_id text not null references public.modules(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  title text not null,
  instructions text not null,
  deliverable_type text not null default 'project_url'
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  lesson_id text not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  quiz_id text not null references public.quizzes(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  score integer not null,
  passed boolean not null,
  attempted_at timestamptz not null default now()
);

create table if not exists public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  assignment_id text not null references public.assignments(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  submission_text text not null,
  submission_url text default '',
  status text not null default 'submitted' check (status in ('submitted', 'reviewed')),
  feedback text default '',
  submitted_at timestamptz not null default now()
);

create table if not exists public.certificates (
  id text primary key,
  certificate_code text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  student_name text not null,
  course_id text not null references public.courses(id) on delete cascade,
  course_title text not null,
  issued_at timestamptz not null default now(),
  revoked boolean not null default false
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  category text not null default 'Academy Update',
  published_at timestamptz not null default now()
);

create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.quizzes enable row level security;
alter table public.assignments enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.assignment_submissions enable row level security;
alter table public.certificates enable row level security;
alter table public.announcements enable row level security;
alter table public.contact_inquiries enable row level security;

-- Helper function for admin check
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Public read access for published educational catalog & certificate verification
create policy "Public can read published courses" on public.courses for select using (status = 'published' or public.is_admin());
create policy "Public can read modules" on public.modules for select using (true);
create policy "Public can read lessons" on public.lessons for select using (true);
create policy "Public can read quizzes" on public.quizzes for select using (true);
create policy "Public can read assignments" on public.assignments for select using (true);
create policy "Public can read announcements" on public.announcements for select using (true);
create policy "Public can verify certificates" on public.certificates for select using (true);
create policy "Public can submit contact inquiry" on public.contact_inquiries for insert with check (true);

-- Student self-service policies
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users manage own enrollments" on public.enrollments for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id);
create policy "Users manage own progress" on public.lesson_progress for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id);
create policy "Users manage own quiz attempts" on public.quiz_attempts for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id);
create policy "Users manage own submissions" on public.assignment_submissions for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id);

-- Admin full write policies
create policy "Admins manage courses" on public.courses for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage modules" on public.modules for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage lessons" on public.lessons for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage quizzes" on public.quizzes for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage assignments" on public.assignments for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage certificates" on public.certificates for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage announcements" on public.announcements for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins read contact inquiries" on public.contact_inquiries for select using (public.is_admin());
