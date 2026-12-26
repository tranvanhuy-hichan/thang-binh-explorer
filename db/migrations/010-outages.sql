-- Lịch cúp điện lấy từ Điện lực miền Trung: chỉ giữ một bản mới nhất, mỗi lần đồng bộ ghi đè.
begin;
create table thangbinh.outage_sync (
  id int primary key check (id = 1),
  events jsonb not null,
  fetched_at timestamptz not null default now()
);
alter table thangbinh.outage_sync enable row level security;
commit;
