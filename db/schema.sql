-- Dữ liệu thangbinh nằm trong schema riêng, không đụng bảng của dự án khác trong cùng cơ sở dữ liệu.
-- Chỉ máy chủ ứng dụng truy cập (qua DATABASE_URL), không mở quyền cho anon hay authenticated.
begin;
create schema thangbinh;
do $$ begin
 if exists(select 1 from pg_roles where rolname='anon') then revoke all on schema thangbinh from anon; end if;
 if exists(select 1 from pg_roles where rolname='authenticated') then revoke all on schema thangbinh from authenticated; end if;
end $$;
create function thangbinh.valid_place_images(items text[]) returns boolean
 language sql immutable strict set search_path='' as $$
 select not exists(select 1 from unnest(items) as src where src is null or src !~ '^(/images/[a-z0-9-]+[.]webp$|https://res[.]cloudinary[.]com/[a-zA-Z0-9_-]+/image/upload/[^[:space:]]+$)')
 $$;
create table thangbinh.places (
 id uuid primary key default gen_random_uuid(), name text not null check(length(trim(name)) between 1 and 180),
 slug text unique not null, category text not null check(category in ('food','tourism','entertainment','historical')),
 short_description text not null check(length(trim(short_description)) between 1 and 160), description text not null check(length(trim(description)) between 1 and 10000),
 address_new text not null check(trim(address_new)<>''), commune_new text not null check(trim(commune_new)<>''), commune_old text,
 lat double precision not null check(lat between -90 and 90), lng double precision not null check(lng between -180 and 180),
 price_range text, opening_hours text, images text[] not null default '{}' check(cardinality(images)<=12 and thangbinh.valid_place_images(images)),
 contributor_name text not null default 'Người con Thăng Bình', contributor_note text,
 status text not null default 'pending' check(status in ('approved','pending','rejected')), admin_note text,
 created_at timestamptz not null default now(), approved_at timestamptz
);
create or replace function thangbinh.assign_slug() returns trigger language plpgsql set search_path='' as $$
declare base text;
begin
 base := coalesce(nullif(trim(both '-' from regexp_replace(translate(lower(normalize(new.name,NFD)), 'đ','d') collate "C", U&'[\0300-\036f]','','g')), ''),'dia-diem');
 base := trim(both '-' from regexp_replace(base,'[^a-z0-9]+','-','g'));
 if base='' then base:='dia-diem'; end if;
 perform pg_advisory_xact_lock(hashtext(base));
 new.slug:=base;
 while exists(select 1 from thangbinh.places where slug=new.slug) loop
 new.slug:=base||'-'||substr(replace(gen_random_uuid()::text,'-',''),1,8);
 end loop;
 return new;
end $$;
create trigger place_slug before insert on thangbinh.places for each row execute function thangbinh.assign_slug();
create table thangbinh.reports (
 id uuid primary key default gen_random_uuid(), place_id uuid not null references thangbinh.places on delete cascade,
 report_type text not null check(report_type in ('closed','wrong_address','wrong_info','spam')),
 details text not null check(length(trim(details)) between 1 and 4000), reporter_contact text,
 status text not null default 'open' check(status in ('open','resolved','dismissed')), created_at timestamptz not null default now()
);
create index places_filter on thangbinh.places(status,category,commune_new);
create index reports_place on thangbinh.reports(place_id);
create table thangbinh.community_notes (
 id uuid primary key default gen_random_uuid(),
 place_id uuid not null references thangbinh.places(id) on delete cascade,
 author text not null check(length(trim(author)) between 1 and 80),
 body text not null check(length(trim(body)) between 10 and 1500),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 ai_flag text,
 created_at timestamptz not null default now()
);
create index community_notes_feed on thangbinh.community_notes(status,created_at desc);
create index community_notes_place on thangbinh.community_notes(place_id,status);
commit;

-- Lịch cúp điện lấy từ Điện lực miền Trung: chỉ giữ một bản mới nhất, mỗi lần đồng bộ ghi đè.
create table thangbinh.outage_sync (
  id int primary key check (id = 1),
  events jsonb not null,
  fetched_at timestamptz not null default now()
);
alter table thangbinh.outage_sync enable row level security;
