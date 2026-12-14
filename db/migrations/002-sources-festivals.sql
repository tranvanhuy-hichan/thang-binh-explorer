-- Nguồn tham khảo, độ chính xác vị trí cho địa điểm; bảng lễ hội.
begin;
alter table thangbinh.places add column if not exists sources jsonb not null default '[]'::jsonb;
alter table thangbinh.places add column if not exists location_precision text not null default 'exact'
  check (location_precision in ('exact','area'));
create table if not exists thangbinh.festivals (
 id uuid primary key default gen_random_uuid(),
 slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
 name text not null check (length(trim(name)) between 1 and 180),
 summary text not null check (length(trim(summary)) between 1 and 300),
 description text not null,
 when_text text not null,
 location_text text not null,
 commune_new text,
 commune_old text,
 lat double precision check (lat between -90 and 90),
 lng double precision check (lng between -180 and 180),
 heritage text,
 images text[] not null default '{}' check (cardinality(images)<=3 and thangbinh.valid_place_images(images)),
 sources jsonb not null default '[]'::jsonb,
 status text not null default 'approved' check (status in ('approved','pending','rejected')),
 created_at timestamptz not null default now()
);
create index if not exists festivals_status on thangbinh.festivals(status);
commit;
