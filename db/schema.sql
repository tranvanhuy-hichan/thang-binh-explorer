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
 price_range text, opening_hours text, images text[] not null default '{}' check(cardinality(images)<=3 and thangbinh.valid_place_images(images)),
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
insert into thangbinh.places select * from jsonb_populate_record(null::thangbinh.places, $seed${"id": "e46568f3-356c-5208-830b-4e337aab8eef", "slug": "phat-vien-dong-duong", "name": "Phật viện Đồng Dương", "category": "historical", "short_description": "Dấu tích kinh đô Phật giáo Chăm Pa giữa miền quê xứ Quảng.", "description": "Theo lối nhỏ vào làng Đồng Dương, bạn sẽ gặp dấu tích Tháp Sáng giữa những tán cây. Hãy dành thời gian quan sát các lớp gạch còn lại và tìm hiểu câu chuyện Phật viện thế kỷ IX.", "commune_new": "Đồng Dương", "commune_old": "Bình Định Bắc", "address_new": "Thôn Đồng Dương, xã Đồng Dương", "lat": 15.6955, "lng": 108.3098, "price_range": "Miễn phí", "opening_hours": "Ban ngày", "images": ["https://res.cloudinary.com/r5egtdiu/image/upload/v1797827139/thangbinh/assets/temple-10de34665f7a.webp"], "contributor_name": "Thăng Bình Explorer", "contributor_note": "Địa điểm mẫu. Ghim chỉ khu vực tham khảo. Hãy xác nhận vị trí, giá và giờ mở cửa tại địa phương trước khi đi.", "status": "approved", "admin_note": null, "created_at": "2025-07-01T00:00:00Z", "approved_at": "2025-07-01T00:00:00Z"}$seed$::jsonb);
insert into thangbinh.places select * from jsonb_populate_record(null::thangbinh.places, $seed${"id": "df7f8d64-2dce-5745-bc0c-3ba960604807", "slug": "bien-binh-minh", "name": "Biển Bình Minh", "category": "tourism", "short_description": "Đón bình minh bên bãi cát dài và những chiếc thuyền thúng của làng chài.", "description": "Dọc bờ biển Bình Minh, buổi sớm là lúc thuyền trở về bờ. Đi bộ trên cát, trò chuyện với người bán cá và thưởng thức hải sản theo mùa.", "commune_new": "Thăng An", "commune_old": "Bình Minh", "address_new": "Ven biển Bình Minh, xã Thăng An", "lat": 15.7785, "lng": 108.43, "price_range": "Miễn phí", "opening_hours": "Cả ngày", "images": ["https://res.cloudinary.com/r5egtdiu/image/upload/v1797827126/thangbinh/assets/beach-537aa970309a.webp"], "contributor_name": "Thăng Bình Explorer", "contributor_note": "Địa điểm mẫu. Ghim chỉ khu vực tham khảo. Hãy xác nhận vị trí, giá và giờ mở cửa tại địa phương trước khi đi.", "status": "approved", "admin_note": null, "created_at": "2025-07-01T00:00:00Z", "approved_at": "2025-07-01T00:00:00Z"}$seed$::jsonb);
insert into thangbinh.places select * from jsonb_populate_record(null::thangbinh.places, $seed${"id": "d82fc684-ead5-59cb-b4f7-035c72344beb", "slug": "mi-quang-ha-lam", "name": "Mì Quảng Hà Lam", "category": "food", "short_description": "Tô mì xứ Quảng đậm vị với rau sống, đậu phộng và bánh tráng nướng.", "description": "Trong khu chợ Hà Lam, hãy tìm hàng mì buổi sáng và hỏi món nhân trong ngày. Bẻ ít bánh tráng giòn vào tô trước khi trộn mì với nước nhưn.", "commune_new": "Thăng Bình", "commune_old": "Hà Lam", "address_new": "Khu chợ Hà Lam, xã Thăng Bình", "lat": 15.7374, "lng": 108.3705, "price_range": "20.000 – 40.000đ", "opening_hours": "Buổi sáng", "images": ["https://res.cloudinary.com/r5egtdiu/image/upload/v1797827135/thangbinh/assets/noodles-d96e49fad93a.webp"], "contributor_name": "Thăng Bình Explorer", "contributor_note": "Địa điểm mẫu. Ghim chỉ khu vực tham khảo. Hãy xác nhận vị trí, giá và giờ mở cửa tại địa phương trước khi đi.", "status": "approved", "admin_note": null, "created_at": "2025-07-01T00:00:00Z", "approved_at": "2025-07-01T00:00:00Z"}$seed$::jsonb);
insert into thangbinh.places select * from jsonb_populate_record(null::thangbinh.places, $seed${"id": "b8173de2-7aa7-5bbf-b5b7-63d8327c2713", "slug": "cho-duoc", "name": "Chợ Được", "category": "tourism", "short_description": "Dạo chợ quê Bình Triều, khám phá sản vật và câu chuyện rước Cộ.", "description": "Len qua các sạp nhỏ để tìm rau vườn và món ăn sáng. Không gian chợ gắn với đời sống cư dân vùng đông Thăng Bình và lễ hội rước Cộ.", "commune_new": "Thăng An", "commune_old": "Bình Triều", "address_new": "Khu vực Chợ Được, xã Thăng An", "lat": 15.747, "lng": 108.43, "price_range": "Miễn phí", "opening_hours": "Buổi sáng", "images": [], "contributor_name": "Thăng Bình Explorer", "contributor_note": "Địa điểm mẫu. Ghim chỉ khu vực tham khảo. Hãy xác nhận vị trí, giá và giờ mở cửa tại địa phương trước khi đi.", "status": "approved", "admin_note": null, "created_at": "2025-07-01T00:00:00Z", "approved_at": "2025-07-01T00:00:00Z"}$seed$::jsonb);
insert into thangbinh.places select * from jsonb_populate_record(null::thangbinh.places, $seed${"id": "b3dc40e8-53c6-5ff3-aeb9-87282eac4c3a", "slug": "banh-trang-dap-binh-trieu", "name": "Bánh tráng đập Bình Triều", "category": "food", "short_description": "Bánh tráng nướng kẹp bánh ướt, chấm mắm nêm thơm cay.", "description": "Dừng chân ở vùng chợ Bình Triều để thử đĩa bánh đập nóng. Dùng tay ép nhẹ hai lớp bánh rồi bẻ từng miếng vừa ăn.", "commune_new": "Thăng An", "commune_old": "Bình Triều", "address_new": "Đường làng Bình Triều, xã Thăng An", "lat": 15.755, "lng": 108.42, "price_range": "10.000 – 25.000đ", "opening_hours": "Ban ngày", "images": ["https://res.cloudinary.com/r5egtdiu/image/upload/v1797827128/thangbinh/assets/cracker-5e516692e1a5.webp"], "contributor_name": "Thăng Bình Explorer", "contributor_note": "Địa điểm mẫu. Ghim chỉ khu vực tham khảo. Hãy xác nhận vị trí, giá và giờ mở cửa tại địa phương trước khi đi.", "status": "approved", "admin_note": null, "created_at": "2025-07-01T00:00:00Z", "approved_at": "2025-07-01T00:00:00Z"}$seed$::jsonb);
insert into thangbinh.places select * from jsonb_populate_record(null::thangbinh.places, $seed${"id": "551f20aa-f141-55ce-8437-bf43eac9bec3", "slug": "can-cu-huyen-uy-thang-binh", "name": "Căn cứ Huyện ủy Thăng Bình", "category": "historical", "short_description": "Tìm về miền gò đồi phía tây qua ký ức của người dân địa phương.", "description": "Chuyến thăm vùng căn cứ là dịp lắng nghe câu chuyện lịch sử từ người dân. Liên hệ địa phương để được hướng dẫn lối vào và thuyết minh.", "commune_new": "Thăng Phú", "commune_old": "Bình Phú", "address_new": "Thôn Linh Cang, xã Thăng Phú", "lat": 15.63704, "lng": 108.3531, "price_range": "Liên hệ", "opening_hours": "Liên hệ trước", "images": [], "contributor_name": "Thăng Bình Explorer", "contributor_note": "Địa điểm mẫu. Ghim chỉ khu vực tham khảo. Hãy xác nhận vị trí, giá và giờ mở cửa tại địa phương trước khi đi.", "status": "approved", "admin_note": null, "created_at": "2025-07-01T00:00:00Z", "approved_at": "2025-07-01T00:00:00Z"}$seed$::jsonb);
insert into thangbinh.places select * from jsonb_populate_record(null::thangbinh.places, $seed${"id": "f9ae26b4-f869-577f-8034-b42ff1a4cc26", "slug": "duong-que-binh-quy", "name": "Đường quê Bình Quý", "category": "entertainment", "short_description": "Đạp xe trên đường làng, ngắm ruộng lúa và nhịp sống đồng quê.", "description": "Chọn buổi sáng hoặc cuối chiều cho một vòng xe đạp ngắn qua những cánh đồng. Đi theo đường công cộng và nhường lối cho người dân làm đồng.", "commune_new": "Thăng Bình", "commune_old": "Bình Quý", "address_new": "Đường đồng Bình Quý, xã Thăng Bình", "lat": 15.714, "lng": 108.34, "price_range": "Miễn phí", "opening_hours": "Cả ngày", "images": [], "contributor_name": "Thăng Bình Explorer", "contributor_note": "Địa điểm mẫu. Ghim chỉ khu vực tham khảo. Hãy xác nhận vị trí, giá và giờ mở cửa tại địa phương trước khi đi.", "status": "approved", "admin_note": null, "created_at": "2025-07-01T00:00:00Z", "approved_at": "2025-07-01T00:00:00Z"}$seed$::jsonb);
insert into thangbinh.places select * from jsonb_populate_record(null::thangbinh.places, $seed${"id": "485d9aae-caf8-5aff-93f0-ede02d6c2de1", "slug": "lang-chai-binh-hai", "name": "Làng chài Bình Hải", "category": "entertainment", "short_description": "Tản bộ ven làng chài, nhìn thuyền thúng nghỉ trên bãi cát.", "description": "Đến vào sáng sớm để xem người dân gỡ lưới và phân loại cá. Hỏi ý trước khi chụp ảnh và giữ lối kéo thuyền thông thoáng.", "commune_new": "Thăng Trường", "commune_old": "Bình Hải", "address_new": "Bờ biển Bình Hải, xã Thăng Trường", "lat": 15.697, "lng": 108.471, "price_range": "Miễn phí", "opening_hours": "Cả ngày", "images": ["https://res.cloudinary.com/r5egtdiu/image/upload/v1797827126/thangbinh/assets/beach-537aa970309a.webp"], "contributor_name": "Thăng Bình Explorer", "contributor_note": "Địa điểm mẫu. Ghim chỉ khu vực tham khảo. Hãy xác nhận vị trí, giá và giờ mở cửa tại địa phương trước khi đi.", "status": "approved", "admin_note": null, "created_at": "2025-07-01T00:00:00Z", "approved_at": "2025-07-01T00:00:00Z"}$seed$::jsonb);
create table thangbinh.community_notes (
 id uuid primary key default gen_random_uuid(),
 place_id uuid not null references thangbinh.places(id) on delete cascade,
 author text not null check(length(trim(author)) between 1 and 80),
 body text not null check(length(trim(body)) between 10 and 1500),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create index community_notes_feed on thangbinh.community_notes(status,created_at desc);
create index community_notes_place on thangbinh.community_notes(place_id,status);
commit;
