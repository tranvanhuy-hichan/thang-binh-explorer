-- Bản tiếng Anh, ngày tổ chức lễ hội dạng máy đọc được và thống kê ẩn danh. Chỉ thêm, không sửa dữ liệu cũ.
begin;
create table if not exists thangbinh.guides (
 key text primary key, position integer not null, data jsonb not null check (jsonb_typeof(data)='object')
);
create table if not exists thangbinh.offices (
 key text primary key, position integer not null, data jsonb not null check (jsonb_typeof(data)='object')
);
alter table thangbinh.places add column if not exists i18n jsonb not null default '{}'::jsonb;
alter table thangbinh.festivals add column if not exists i18n jsonb not null default '{}'::jsonb;
alter table thangbinh.guides add column if not exists i18n jsonb not null default '{}'::jsonb;
alter table thangbinh.offices add column if not exists i18n jsonb not null default '{}'::jsonb;
alter table thangbinh.festivals
 add column if not exists event_calendar text check (event_calendar in ('lunar','solar')),
 add column if not exists event_month int check (event_month between 1 and 12),
 add column if not exists event_day int check (event_day between 1 and 31),
 add column if not exists event_days int not null default 1 check (event_days between 1 and 60),
 add column if not exists event_every int not null default 1 check (event_every between 1 and 10),
 add column if not exists event_base_year int check (event_base_year between 1900 and 2200);
-- Chỉ lưu tổng theo ngày: không IP, không cookie, không định danh người xem.
create table if not exists thangbinh.stats_daily (
 day date not null,
 kind text not null check (kind in ('view','save','checkin','want','worth','tasty','directions')),
 ref text not null check (length(ref) between 1 and 200),
 count integer not null default 0,
 primary key (day, kind, ref)
);
commit;
