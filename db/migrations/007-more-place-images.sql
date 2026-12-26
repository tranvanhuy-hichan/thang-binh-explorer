-- Người xem gửi thêm ảnh được, nên mỗi địa điểm chứa tối đa 12 ảnh thay vì 3.
begin;
alter table thangbinh.places drop constraint places_images_check;
alter table thangbinh.places add constraint places_images_check check (cardinality(images)<=12 and thangbinh.valid_place_images(images));
commit;
