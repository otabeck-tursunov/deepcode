create table users (
  id serial primary key,
  name text not null,
  username text not null unique,
  password_hash text,
  telegram_id text unique,
  role text not null default 'learner' check (role in ('learner','teacher','admin')),
  language text,
  start_step text,
  hidden_from_rating boolean not null default false,
  token_version int not null default 0,
  created_at timestamptz not null default now()
);
create table groups (
  id serial primary key,
  teacher_id int not null references users(id) on delete cascade,
  name text not null, language text,
  join_code text not null unique, is_open boolean not null default true,
  archived_at timestamptz, created_at timestamptz not null default now()
);
create table group_members (
  group_id int not null references groups(id) on delete cascade,
  user_id int not null references users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create table submissions (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  problem_slug text not null,
  language text not null check (language in ('python','javascript')),
  code text not null,
  browser_status text,
  status text not null default 'pending'
    check (status in ('pending','accepted','wrong_answer','runtime_error','time_limit','memory_limit')),
  judged_at timestamptz,
  created_at timestamptz not null default now()
);
create index submissions_user_problem on submissions (user_id, problem_slug);
create index submissions_user_created on submissions (user_id, created_at);
create table solution_views (
  user_id int not null references users(id) on delete cascade,
  problem_slug text not null, viewed_at timestamptz not null default now(),
  primary key (user_id, problem_slug)
);
create table point_events (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  group_id int references groups(id) on delete cascade,
  source text not null, ref text not null, points int not null,
  created_at timestamptz not null default now(), voided_at timestamptz
);
create unique index point_events_once on point_events (user_id, source, ref) where voided_at is null;
create index point_events_created on point_events (created_at);
create table lesson_progress (
  user_id int not null references users(id) on delete cascade,
  step text not null, language text not null,
  lesson_done_at timestamptz, test_score int, test_passed_at timestamptz,
  primary key (user_id, step, language)
);
create table card_states (
  user_id int not null references users(id) on delete cascade,
  card_id text not null, due timestamptz not null, fsrs jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, card_id)
);
create index card_states_due on card_states (user_id, due);
create table card_reviews (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  card_id text not null, rating int not null, reviewed_at timestamptz not null default now()
);
create table quiz_sessions (
  id serial primary key, quiz_slug text not null, mode text not null,
  host_id int references users(id) on delete set null,
  group_id int references groups(id) on delete set null,
  quiz_date date, started_at timestamptz, finished_at timestamptz
);
create table quiz_results (
  id serial primary key,
  session_id int not null references quiz_sessions(id) on delete cascade,
  user_id int not null references users(id) on delete cascade,
  score int not null default 0, correct_count int not null default 0,
  place int, finished_at timestamptz
);
create table quiz_answers (
  session_id int not null references quiz_sessions(id) on delete cascade,
  user_id int not null references users(id) on delete cascade,
  question_id text not null, choice int, is_correct boolean not null, ms int,
  primary key (session_id, user_id, question_id)
);
create table assignments (
  id serial primary key,
  group_id int not null references groups(id) on delete cascade,
  title text not null, note text, due_at timestamptz,
  created_at timestamptz not null default now()
);
create table assignment_items (
  id serial primary key,
  assignment_id int not null references assignments(id) on delete cascade,
  kind text not null check (kind in ('step','problem','deck')),
  ref text not null, position int not null default 0
);
