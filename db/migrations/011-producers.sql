-- Chợ quê: danh bạ hộ làm đặc sản, nông sản. Chỉ thêm, không đụng dữ liệu cũ.
begin;
create table if not exists thangbinh.producers (
 id uuid primary key default gen_random_uuid(),
 name text not null check (length(trim(name)) between 1 and 120),
 products text not null check (length(trim(products)) between 1 and 300),
 category text not null check (category in ('dac-san','nong-san','thuy-san','thu-cong')),
 commune text not null,
 address text,
 phone text not null,
 price text,
 images text[] not null default '{}' check (cardinality(images) <= 3),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 verified boolean not null default false,
 ai_flag text,
 i18n jsonb not null default '{}',
 confirmed_at timestamptz not null default now(),
 created_at timestamptz not null default now()
);
-- Một số điện thoại một hồ sơ; hồ sơ bị từ chối thì được gửi lại.
create unique index if not exists producers_phone on thangbinh.producers(phone) where status <> 'rejected';
create index if not exists producers_feed on thangbinh.producers(status, commune, category, created_at desc);
alter table thangbinh.producers enable row level security;
commit;
