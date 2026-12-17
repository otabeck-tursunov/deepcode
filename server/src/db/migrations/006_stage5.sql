-- Eslatmalarni har kim o'chirib qo'ya oladi
alter table users add column notify boolean not null default true;

-- Bir eslatma bir marta yuboriladi
create table notifications_sent (
  user_id int not null references users(id) on delete cascade,
  kind text not null,
  ref text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, kind, ref)
);

create index assignments_group on assignments (group_id, due_at);
create index assignment_items_assignment on assignment_items (assignment_id, position);
