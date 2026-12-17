-- Kunlik quiz: bir foydalanuvchi kuniga bir marta
create unique index quiz_daily_once on quiz_sessions (host_id, quiz_date) where mode = 'daily';
create index card_reviews_user_time on card_reviews (user_id, reviewed_at);
