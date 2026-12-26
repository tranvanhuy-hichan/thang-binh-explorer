-- Bà con góp toạ độ thật và ảnh cho địa điểm đã có; quản trị duyệt rồi mới đổi địa điểm.
create table if not exists thangbinh.place_suggestions (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references thangbinh.places(id) on delete cascade,
  kind text not null check (kind in ('location','photo')),
  lat double precision,
  lng double precision,
  accuracy integer,
  image text,
  author text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  check ((kind = 'location' and lat is not null and lng is not null) or (kind = 'photo' and image is not null))
);
create index if not exists place_suggestions_pending on thangbinh.place_suggestions(status, created_at desc);
