-- Đưa mọi nội dung vào DB: một bảng chung cho các loại nội dung có cấu trúc riêng. Chỉ thêm, không xóa.
begin;
create table if not exists thangbinh.content (
 type text not null check (type in ('commune','service','itinerary','person','quiz','timeline','fact','culture','text','banner','image')),
 key text not null check (length(key) between 1 and 160),
 position integer not null default 0,
 data jsonb not null check (jsonb_typeof(data)='object'),
 i18n jsonb not null default '{}'::jsonb,
 primary key (type, key)
);
alter table thangbinh.places add column if not exists featured integer;
alter table thangbinh.festivals add column if not exists short_when text;
alter table thangbinh.festivals add column if not exists image_position text;
commit;
