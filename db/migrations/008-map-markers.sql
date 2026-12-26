-- Ghim địa danh do quản trị đặt, hiện trên bản đồ ở mọi mức thu phóng (ví dụ quần đảo Hoàng Sa, Trường Sa).
begin;
alter table thangbinh.content drop constraint content_type_check;
alter table thangbinh.content add constraint content_type_check
  check (type in ('commune','service','itinerary','person','quiz','timeline','fact','culture','text','banner','image','marker'));
commit;
