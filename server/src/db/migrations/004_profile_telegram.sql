-- Profil rasmi (klientda 256 px ga kichraytiriladi) va qisqa bio
alter table users add column avatar bytea;
alter table users add column avatar_mime text;
alter table users add column avatar_version int not null default 0;
alter table users add column bio text;

-- Telegram bot orqali kirish: bir martalik, qisqa muddatli
create table telegram_logins (
  id serial primary key,
  token_hash text not null unique,
  poll_hash text not null,
  link_user_id int references users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'authorized', 'used')),
  telegram_id text,
  telegram_name text,
  ip text,
  user_agent text,
  created_at timestamptz not null default now(),
  authorized_at timestamptz
);
create index telegram_logins_created on telegram_logins (created_at);
