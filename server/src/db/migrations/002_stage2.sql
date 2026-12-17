alter table submissions add column detail jsonb;
alter table submissions add column code_hash text;
alter table submissions add column judge_tries int not null default 0;
create index submissions_pending on submissions (id) where status = 'pending';
create index submissions_hash on submissions (problem_slug, code_hash) where code_hash is not null;
