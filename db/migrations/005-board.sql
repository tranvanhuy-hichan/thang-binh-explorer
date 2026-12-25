-- Bảng tin bà con: đi chung xe, thất lạc, giúp nhau, báo ngập. Chỉ thêm, không đụng dữ liệu cũ.
begin;
create table if not exists thangbinh.board_posts (
 id uuid primary key default gen_random_uuid(),
 -- 'storm' không phải tin đăng: một dòng duy nhất ghi việc quản trị viên đang bật chế độ mùa bão.
 kind text not null check (kind in ('ride','lost','help','flood','storm')),
 side text check (side in ('seek','offer')),
 body text not null check (length(trim(body)) between 1 and 500),
 author text not null default '' check (length(author) <= 80),
 phone text,
 commune text not null default '',
 image text,
 lat double precision,
 lng double precision,
 travel_date date,
 verified boolean not null default false,
 reports integer not null default 0,
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null
);
create index if not exists board_posts_feed on thangbinh.board_posts(status, kind, created_at desc);
alter table thangbinh.board_posts enable row level security;
commit;
