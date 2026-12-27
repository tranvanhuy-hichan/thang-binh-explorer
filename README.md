# Thăng Bình Quê Tôi

[![Trang web](https://img.shields.io/badge/trang_web-thangbinhquetoi.vercel.app-8a1f1f)](https://thangbinhquetoi.vercel.app) [![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)](https://nextjs.org/) [![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/) [![License: MIT](https://img.shields.io/badge/code-MIT-green)](LICENSE)

**Xem trang: https://thangbinhquetoi.vercel.app**

Trang cộng đồng phi lợi nhuận về sáu xã Thăng Bình, Thăng An, Thăng Trường, Thăng Điền, Thăng Phú và Đồng Dương (thành phố Đà Nẵng): du lịch, ẩm thực, di tích, lễ hội, cùng những tiện ích bà con dùng hằng ngày. Ai cũng có thể ghi lại một địa điểm; quản trị viên duyệt trước khi đăng.

![Trang chủ](docs/screenshots/01-trang-chu.jpg)

## Tính năng

### Khám phá quê

- **Địa điểm**: lọc theo danh mục và xã, tìm kiếm không dấu (hiểu cả tên xã cũ và mới).
- **Trang địa điểm**: bài viết có nguồn, ảnh, giờ mở cửa và giá, độ chính xác vị trí, chỉ đường, thuyết minh bằng giọng máy, gửi thêm ảnh, báo thông tin sai.
- **Bản đồ**: nền Địa hình và Vệ tinh, ranh giới sáu xã, ghi Hoàng Sa và Trường Sa (Việt Nam), đường đi và khoảng cách ngay trên bản đồ.
- **Lễ hội, lịch trình, giới thiệu**: đếm ngược theo âm lịch, thêm vào lịch điện thoại, tự tạo lịch trình rồi chia sẻ, lịch sử và danh nhân.

### Tiện ích hằng ngày (`/tien-ich`)

- **Lịch cúp điện** 7 ngày tới, tự cập nhật lúc 4 giờ sáng.
- **Bão, lũ**: bão trên Biển Đông, mưa gió 5 ngày, tin bà con báo ngập.
- **Giá xăng dầu** Petrolimex, **tỷ giá** Vietcombank, thời tiết, ngày âm.
- **Cơ quan** sáu xã, số khẩn cấp và liên kết dịch vụ công.

### Cộng đồng

- **Bảng tin**: đi chung xe, tìm đồ thất lạc, báo chỗ ngập.
- **Trợ lý AI** trả lời về địa điểm, lễ hội, cơ quan, lịch cúp điện dựa trên nội dung của trang.
- **Đóng góp** địa điểm kèm ảnh, có xem trước.

### Quản trị (`/admin`)

Duyệt địa điểm, ảnh, tin, báo cáo (AI gắn cờ bài đáng ngờ); sửa mọi nội dung bằng tiếng Việt và tiếng Anh; bật chế độ mùa bão; thống kê ẩn danh và mã QR đặt tại chỗ.

Trang có bản tiếng Anh (nút VI/EN), giao diện Tết, dùng tốt trên điện thoại và có [ứng dụng Android, iOS](mobile/README.md).

| Khám phá | Địa điểm |
| --- | --- |
| ![Khám phá](docs/screenshots/02-kham-pha.jpg) | ![Địa điểm](docs/screenshots/03-dia-diem.jpg) |
| **Bản đồ** | **Lễ hội** |
| ![Bản đồ](docs/screenshots/04-ban-do.jpg) | ![Lễ hội](docs/screenshots/05-le-hoi.jpg) |

![Tiện ích](docs/screenshots/06-tien-ich.jpg)

## Nguồn dữ liệu tự động

| Dữ liệu | Nguồn |
| --- | --- |
| Lịch cúp điện | Điện lực miền Trung, qua [danang.plus](https://danang.plus) |
| Bão | [GDACS](https://www.gdacs.org) |
| Thời tiết, mưa, gió | [Open-Meteo](https://open-meteo.com) |
| Giá xăng dầu | [Petrolimex](https://www.petrolimex.com.vn) |
| Tỷ giá | [Vietcombank](https://www.vietcombank.com.vn) |
| Đường đi | [OSRM](https://project-osrm.org) |

Các nguồn này có thể đổi cách cung cấp; khi không lấy được, trang báo rõ. Cảnh báo bão lũ là tổng hợp tự động, không thay bản tin của cơ quan khí tượng.

## Công nghệ

Next.js 15 (App Router, server actions, middleware) · React 19 · TypeScript strict · Tailwind CSS 3 + CSS thủ công · Leaflet / React Leaflet · PostgreSQL (truy vấn trực tiếp bằng `pg`) · Cloudinary (tải ảnh có ký phía máy chủ) · Esri (bản đồ nền) · Mapbox (ảnh vệ tinh khi địa điểm chưa có ảnh) · Vercel Cron · lucide-react.

## Bắt đầu nhanh

Cần Node.js 22 trở lên và npm.

```sh
git clone https://github.com/tranvanhuy-hichan/thang-binh-explorer.git
cd thang-binh-explorer
npm ci
cp .env.example .env.local   # điền các biến cần dùng
npm run dev                  # http://127.0.0.1:4317
```

Mọi nội dung (địa điểm, cẩm nang, lễ hội, cơ quan) nằm trong DB, không lưu trong file; cần `DATABASE_URL` để hiển thị nội dung. Lệnh khác: `npm run typecheck`, `npm run build`, `npm start`. Đặt `NEXT_DIST_DIR` để build vào thư mục khác `.next` (hữu ích khi chạy song song với `next dev`).

## Biến môi trường

| Biến | Bắt buộc | Mô tả |
| --- | --- | --- |
| `DATABASE_URL` | Khi dùng DB | Chuỗi PostgreSQL (pooler) |
| `DIRECT_URL` | Khi tạo bảng | Chuỗi kết nối trực tiếp |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Khi dùng `/admin` | Tài khoản quản trị |
| `ADMIN_SESSION_SECRET` | Khi dùng `/admin` | Khóa ký cookie, từ 32 ký tự |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Khi tải ảnh | Cloudinary |
| `AI_API_KEY` | Tùy chọn | Bật trợ lý hỏi đáp (nút nổi góc dưới phải) và AI gắn cờ bài cộng đồng |
| `AI_BASE_URL`, `AI_MODELS` | Tùy chọn | Đổi nhà cung cấp AI kiểu OpenAI; mặc định mô hình miễn phí của OpenRouter |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Tùy chọn | Token công khai Mapbox cho ảnh vệ tinh của địa điểm chưa có ảnh |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Tùy chọn | Thông báo đóng góp mới |
| `CRON_SECRET` | Khi tự cập nhật lịch cúp điện | Bảo vệ `/api/cron/outages` mà Vercel Cron gọi |
| `NOTIFY_SECRET` | Tùy chọn | Bảo vệ `/api/notify` |
| `SITE_URL` | Khuyến nghị | URL công khai (Open Graph, cờ Secure của cookie) |

## Cấu trúc thư mục

```
app/        Đường dẫn của trang: lấy dữ liệu rồi ghép component, không viết SQL
modules/    Mỗi chức năng một thư mục (dia-diem, ban-do, cho-que, cong-dong, quan-tri…)
shared/     Phần từ hai module trở lên cùng dùng: db, i18n, layout, ui, lib, content
db/         schema.sql, migrations (chỉ cấu trúc, không chứa dữ liệu)
scripts/    apply-schema, migrate, import-english
tests/      Test cho quy tắc nghiệp vụ và hàm thuần
mobile/     Ứng dụng Android và iOS (Capacitor), xem mobile/README.md
public/     GeoJSON ranh giới xã, biểu tượng ứng dụng
docs/       Kế hoạch và ảnh chụp màn hình
```

Trong một module:

| File hoặc thư mục | Làm gì | Không làm |
| --- | --- | --- |
| `components/` | Hiển thị | SQL, quy tắc nghiệp vụ |
| `hooks/` | Trạng thái và thao tác của màn hình | Vẽ giao diện |
| `actions.ts` | Server action: nhận biểu mẫu, chống spam, trả thông báo | SQL |
| `service.ts` | Quy tắc nghiệp vụ | Đọc `headers`, viết SQL |
| `queries.ts` | SQL | Quyết định nghiệp vụ |

Module chỉ cần những file nó thật sự dùng. Chạy `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` trước khi đẩy lên.

## Dữ liệu và giấy phép

- **Mã nguồn**: MIT, xem [LICENSE](LICENSE).
- **Nội dung và dữ liệu** trong DB có nguồn trích dẫn từng mục (cổng thông tin chính quyền, báo chí, Wikipedia). Tọa độ ghi rõ độ chính xác; xác minh tại chỗ trước khi dùng để dẫn đường.
- **Ảnh** được lưu trên Cloudinary và ghi công theo nguồn, giấy phép riêng của từng ảnh (xem bảng ghi công bên dưới). Ảnh CC BY-SA vẫn theo CC BY-SA, không thuộc giấy phép MIT.
- **Bản đồ**: © Mapbox, © OpenStreetMap contributors, Esri, Maxar. Ranh giới xã từ [vietnamese-provinces-database](https://github.com/thanglequoc/vietnamese-provinces-database).

## Bảo mật

Truy vấn SQL luôn dùng tham số; địa điểm gửi lên ở trạng thái chờ duyệt; giới hạn tần suất gửi theo IP (trong bộ nhớ tiến trình); đăng nhập quản trị giới hạn 6 lần sai/15 phút, cookie ký HMAC; tải ảnh dùng chữ ký phía máy chủ, API secret không ra trình duyệt. Không commit `.env.local`. Phát hiện lỗ hổng, vui lòng mở issue (không đăng thông tin nhạy cảm).

## Hạn chế đã biết

- Giới hạn tần suất lưu trong bộ nhớ, đặt lại khi khởi động lại và không chia sẻ giữa nhiều máy chủ.
- Lớp 20 đơn vị cũ là hình học minh họa.
- Nhiều cơ quan chưa có tọa độ trụ sở chính xác nên chưa ghim trên bản đồ.

## Đóng góp

Mời người dân Thăng Bình ghi lại địa điểm tại `/dong-gop`. Với mã nguồn: fork, tạo nhánh, chạy `npm run typecheck` và `npm run build` trước khi gửi pull request. Khi thêm dữ liệu, ghi rõ nguồn.

---

# Hướng dẫn chi tiết

## Cơ sở dữ liệu PostgreSQL

Ứng dụng truy vấn thẳng PostgreSQL phía máy chủ bằng `DATABASE_URL` (không gọi API từ trình duyệt, không cần khóa `anon`). Dữ liệu nằm trong schema riêng `thangbinh` nên dùng chung được một cơ sở dữ liệu với dự án khác mà không trùng bảng.

1. Điền `DATABASE_URL` (chuỗi pooler) và `DIRECT_URL` (chuỗi trực tiếp, dùng để tạo bảng) trong `.env.local`.
2. Chạy một lần `node --env-file=.env.local scripts/apply-schema.mjs`. Script tạo schema `thangbinh`, các bảng (`places`, `reports`, `community_notes`), trigger cấp slug, chỉ mục và địa điểm mẫu. Nếu bảng đã có, script bỏ qua và không ghi đè.
3. Đăng nhập quản trị bằng `ADMIN_EMAIL`, `ADMIN_PASSWORD` và cookie phiên ký bằng `ADMIN_SESSION_SECRET` (tối thiểu 32 ký tự). Đổi mật khẩu bằng cách sửa `.env.local` rồi khởi động lại. Phiên hết hạn sau 8 giờ, đăng nhập sai quá 6 lần trong 15 phút sẽ bị khóa tạm.
4. Đặt `SITE_URL` thành URL HTTPS của website cho Open Graph (cookie quản trị chỉ bật cờ Secure khi `SITE_URL` bắt đầu bằng `https://`). Khởi động lại hoặc build lại sau khi thay đổi biến môi trường. Biến `NEXT_PUBLIC_*` được nhúng khi build.
5. Chạy `node --env-file=.env.local scripts/migrate.mjs` để thêm cột nguồn, độ chính xác vị trí và bảng lễ hội. Mọi nội dung nằm trong DB và được thêm, sửa tại `/admin`; bảng `thangbinh.content` giữ xã, lịch trình, danh nhân, câu đố, đoạn văn, ảnh đầu trang… Cơ sở dữ liệu mới tạo sẽ chưa có nội dung. Mỗi mục có danh sách nguồn; vị trí đánh dấu `area` nghĩa là ghim chỉ ở trung tâm xã cũ, chưa chính xác.
6. Gửi thử một địa điểm tại `/dong-gop`, duyệt tại `/admin`, rồi mở trang chi tiết ở cửa sổ riêng tư. Báo sai từ trang chi tiết để kiểm tra hàng đợi báo cáo.

Mọi truy cập dữ liệu đi qua máy chủ: truy vấn luôn dùng tham số, địa điểm gửi lên có trạng thái chờ duyệt, báo cáo và chia sẻ chỉ nhận cho địa điểm đã duyệt. Giới hạn số lần gửi (địa điểm 5, báo cáo 10, chia sẻ 10 mỗi giờ cho mỗi IP) được đếm trong bộ nhớ của tiến trình, nên bị đặt lại khi khởi động lại và không chia sẻ giữa nhiều máy chủ.

## Nâng cấp cơ sở dữ liệu

Chạy trước khi triển khai mã mới: `node --env-file=.env.local scripts/migrate.mjs`. Để nạp bản dịch và ngày lễ từ một thư mục JSON (`places.en.json`, `festivals.en.json`, `guides.en.json`, `offices.en.json`, `events.json`): `node --env-file=.env.local scripts/import-english.mjs <thư-mục>`. Script chỉ điền chỗ còn trống.

## Cấu hình ảnh Cloudinary

1. Tạo product environment ở gói miễn phí, lấy Cloud name, API key và API secret.
2. Điền `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` và `CLOUDINARY_API_SECRET` trong `.env.local`. Hai khóa sau chỉ dùng phía máy chủ, không có tiền tố `NEXT_PUBLIC_`.
3. Không cần upload preset. Trình duyệt xin chữ ký từ `/api/upload-sign` (chỉ nhận cùng nguồn, tối đa 20 lượt mỗi 10 phút cho mỗi IP, ảnh vào thư mục `thangbinh/`, chỉ nhận JPG, PNG, WebP, AVIF) rồi tải thẳng lên Cloudinary. Dung lượng tối đa 3 MB được kiểm tra ở trình duyệt; nên đặt thêm giới hạn dung lượng trong cài đặt tài khoản Cloudinary.
4. Thử tải ảnh trong biểu mẫu, kiểm tra tiến trình, bỏ ảnh hoặc gửi tối đa ba ảnh. Bỏ ảnh khỏi biểu mẫu chỉ loại URL khỏi đóng góp. Quản trị viên có thể dọn ảnh bỏ dở trong Media Library.

Ứng dụng upload trực tiếp từ trình duyệt bằng chữ ký do máy chủ tạo. API secret của Cloudinary không được đưa vào frontend. [Signed uploads](https://cloudinary.com/documentation/authentication_signatures)

## Telegram tùy chọn

Tạo bot qua BotFather, mở cuộc hội thoại hoặc thêm bot vào nhóm quản trị. Lấy chat ID từ Telegram Bot API sau khi gửi tin nhắn vào cuộc hội thoại. Đặt `TELEGRAM_BOT_TOKEN` và `TELEGRAM_CHAT_ID` vào môi trường phía server. Form đã lưu thành công sẽ lên lịch gửi thông báo với thời hạn kết nối 4,5 giây. Có thể để trống hai biến này.


## Địa giới và tọa độ

- Lớp hiện tại gồm sáu xã, trích từ bộ GIS Việt Nam và giản lược đường bao để giảm dung lượng. Thuộc tính `merger_note` ghi các đơn vị hợp thành theo khoản 49–54 Điều 1 của Nghị quyết 1659. [Bộ GIS và nguồn gốc dữ liệu](https://github.com/thanglequoc/vietnamese-provinces-database/blob/master/docs/gis/README.md) · [Nghị quyết 1659/NQ-UBTVQH15](https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-quyet-so-1659-nq-ubtvqh15-sap-xep-cac-dvhc-cap-xa-cua-thanh-pho-da-nang-nam-2025-119250616202714604.htm)
- Lớp 20 đơn vị cũ là **hình học minh họa** được phân vùng trong sáu xã hiện tại. Chú giải hiển thị rõ giới hạn này. Số địa điểm trong tooltip đếm theo tên xã của dữ liệu đã duyệt, bao gồm tên Bình Định Bắc trong Bình Định.
- Tọa độ có độ chính xác ghi rõ (`exact` hoặc `area`). Ghim `area` chỉ ở khu vực, giờ mở cửa và giá là tham khảo. Xác minh tại địa phương trước khi dùng để dẫn đường chính xác. Một số ảnh minh họa đặc trưng món ăn hoặc cảnh biển miền Trung. [Phật viện Đồng Dương](https://danangfantasticity.com/en/xem-va-lam-gi/di-tich-khao-co-va-kien-truc-nghe-thuat-phat-vien-dong-duong) · [Căn cứ tại Linh Cang](https://thangbinh.danang.gov.vn/chi-tiet-tin/group/122/nid/13452/can-cu-huyen-uy-thang-binh-tai-linh-cang-binh-phu)

### Thay lớp ranh giới

1. Chọn bộ GIS có giấy phép phù hợp và đúng mốc thời gian. Lấy các xã cũ trước 01/07/2025 từ bản lưu lịch sử. Với dữ liệu OSM, mở Overpass Turbo trên vùng Thăng Bình, dùng Wizard tìm `boundary=administrative and name="Thăng Bình"`, kiểm tra relation và cấp hành chính, rồi Export → GeoJSON. Lặp lại theo tên xã hoặc lọc cả lớp trong QGIS. [Overpass Turbo](https://overpass-turbo.eu/)
2. Trong QGIS, sửa hình học không hợp lệ, lọc Polygon/MultiPolygon, chuyển sang WGS84 EPSG:4326. Nếu dựng lớp mới từ ranh cũ, dissolve theo tên xã mới và kiểm tra các phần chuyển giao với nghị quyết.
3. Xuất FeatureCollection theo thứ tự tọa độ kinh độ, vĩ độ. Mỗi feature có `properties.name` trùng cách ghi trong cơ sở dữ liệu và `properties.merger_note` mô tả sáp nhập.
4. Thay `public/data/thang_binh_new.geojson` và `public/data/thang_binh_old.geojson`, cập nhật ghi công và nhãn độ chính xác trong BoundaryControl sau khi đối chiếu. Bật cả hai lớp, kiểm tra đường bao, tooltip, bộ đếm và thao tác zoom khi chọn vùng.

### Nguồn bản đồ và ảnh

Bản đồ có hai nền Địa hình và Vệ tinh, đều lấy từ Esri và phủ thêm lớp đường. Riêng nền Địa hình khi phóng gần quanh Thăng Bình lấy ảnh đường của OpenStreetMap. Không dùng bản đồ OpenStreetMap hay Mapbox cho vùng biển đảo vì ở đó các nguồn này ghi tên đơn vị hành chính Trung Quốc đặt. Đường đi lấy từ OSRM, thời gian ước tính theo xe máy 40 km/h. [© Esri](https://www.esri.com/) · [© OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright)

Ảnh dưới đây đã được chuyển sang WebP. Ảnh có giấy phép CC BY-SA tiếp tục được phân phối theo cùng giấy phép.

| Ảnh | Tác giả | Giấy phép |
| --- | --- | --- |
| [Tháp Đồng Dương 2](https://commons.wikimedia.org/wiki/File:Th%C3%A1p_%C4%90%E1%BB%93ng_D%C6%B0%C6%A1ng_2.jpg) | Tycho / shansov.net | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Mì Quảng 1A Đà Nẵng](https://commons.wikimedia.org/wiki/File:Mi_Quang_1A_Danang.jpg) | Jpatokal | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Bánh đập](https://commons.wikimedia.org/wiki/File:Banh_dap.jpg) | Meoooooooooo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Bãi biển Mỹ Khê, ảnh minh họa cảnh biển](https://commons.wikimedia.org/wiki/File:Bai_bien_My_Khe.jpg) | Viethavvh | Public domain |
