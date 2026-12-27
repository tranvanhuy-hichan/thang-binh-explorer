# Kế hoạch bảo trì mã nguồn

Khảo sát ngày 27/12/2026, tại commit `02acbac`. Mục tiêu: người mới đọc hiểu được, sửa một chỗ không hỏng chỗ khác.

## Hiện trạng

Khoảng 21.000 dòng, Next.js 15 (App Router), PostgreSQL với SQL viết tay.

### Đang tốt, giữ nguyên

- TypeScript `strict`, `tsc --noEmit` không lỗi.
- `npm audit --omit=dev` không có lỗ hổng.
- Đã chia `app/`, `components/`, `lib/`; không có SQL trong `components/`.
- Cả sáu server action quản trị đều kiểm tra `isAdmin()`.
- Các câu SQL đã xem đều dùng tham số `$1, $2`.

### Cần xử lý

| Vấn đề | Chỗ cụ thể | Hậu quả |
| --- | --- | --- |
| Không có test, lint, định dạng tự động; CI chỉ cho mobile | `package.json`, `.github/workflows/` | Push lên `main` là lên trang thật, lỗi logic không ai chặn |
| Viết dồn, nhiều lệnh một dòng | `lib/near.ts`, `components/note-form.tsx`, `trip-cards.tsx`, `place-grid.tsx`, `note-list.tsx`, `share-link.tsx`, `submitNote` trong `app/actions.ts` | Khó đọc, khó đặt breakpoint, diff khó xem |
| File quá lớn | `ExplorerClient.tsx` (549 dòng), `app/dong-gop/page.tsx` (439), `ThangBinhMap.tsx` (329), `resource-form.tsx` (278) | Một file làm nhiều việc |
| Kiểm tra dữ liệu, nghiệp vụ, SQL nằm chung một chỗ | `app/*actions.ts`, `resource-actions.ts`, nhiều trang trong `app/admin/` | Không test được nghiệp vụ, dễ lặp |
| Code lặp | Giới hạn tần suất viết lại ở `api/upload-sign`; đã có `lib/upload-url.ts` nhưng `actions.ts`, `suggestion-actions.ts`, `resource-actions.ts` vẫn tự dựng địa chỉ Cloudinary | Sửa một chỗ quên chỗ kia |
| CSS toàn cục khoảng 6.000 dòng, 4 file chồng lên nhau | `app/*.css`: 69 tên class có ở từ hai file | Sửa giao diện phải dò nhiều file, kết quả phụ thuộc thứ tự nạp |
| Sót lại từ bản Supabase cũ | `lib/supabase/`, `supabase/`, `app/api/notify/` (chỉ có trên máy, đã bị git bỏ qua) | Người đọc tưởng còn dùng |
| Biến khai báo mà không dùng | `dia-diem/[slug]/page.tsx`, `le-hoi/(list)/page.tsx`, `home-discovery.tsx` | Nhiễu |
| Migration không ghi file nào đã chạy | `scripts/migrate.mjs` | Lần nào cũng chạy lại tất cả, một file không an toàn khi chạy lại sẽ làm hỏng dữ liệu |

### Bảo mật, nên làm sớm

- `lib/db.ts` và ba script trong `scripts/` đặt `rejectUnauthorized: false`: kết nối database có mã hóa nhưng không xác minh máy chủ.
- Giới hạn tần suất lưu trong bộ nhớ. Trên Vercel mỗi tiến trình đếm riêng nên gần như không chặn được spam. README đã ghi hạn chế này.

## Cấu trúc đích

Giữ Next.js và cách đặt `app/`, không chuyển sang `src/`. Chỉ tách tầng trong `lib/`:

```text
app/                 nhận dữ liệu, trả kết quả (trang, server action, route)
lib/
  places/            place.service.ts, place.repository.ts, place.types.ts
  board/             như trên
  producers/
  suggestions/
  admin/
  utilities/         thời tiết, giá xăng, tỷ giá, bão
  common/            db, rate-limit, cloudinary, text, time
components/
  layout/            Navbar, Footer, BottomBar, Splash
  places/            thẻ, ảnh, danh sách địa điểm
  community/         chia sẻ, câu đố, người Thăng Bình
  board/  map/  market/  utilities/     (đã có)
```

Quy ước:

1. Action chỉ đọc `FormData`, gọi service, trả `{ ok, message }`.
2. Service chứa quy tắc nghiệp vụ, không biết `FormData` hay `headers`.
3. Chỉ repository được viết SQL.
4. Một file khoảng 250 dòng, một hàm khoảng 40 dòng trở xuống.
5. Tên file mới dùng kebab-case trong `lib/`, PascalCase cho component.

## Các giai đoạn

Mỗi giai đoạn là vài commit nhỏ, xong phải qua `typecheck` và `build`. Không đổi giao diện hay hành vi, trừ giai đoạn 5.

### 1. Lưới an toàn (làm trước tiên)

- [ ] Thêm Prettier và ESLint (`eslint-config-next`), script `lint`, `format`.
- [ ] Thêm Vitest, test cho hàm thuần: `lunar`, `geo`, `time`, `phone`, `merge`, `discovery`, `planner`, `outage-format`, `admin/clean`, `admin-session`.
- [ ] CI chạy `lint`, `typecheck`, `test`, `build` cho mỗi push và pull request.

Xong khi: CI xanh trên `main`.

### 2. Dọn dẹp

- [ ] Định dạng toàn bộ mã trong **một commit riêng**, không lẫn thay đổi logic.
- [ ] Xóa ba biến thừa, bật `noUnusedLocals`.
- [ ] Xóa thư mục Supabase cũ trên máy và các dòng liên quan trong `.gitignore`, `tsconfig.json`.
- [ ] Đặt tên rõ cho biến một chữ cái ở các file viết dồn.

Xong khi: không còn dòng nào dồn nhiều lệnh.

### 3. Tách tầng, từng module một

Thứ tự: `producers` (nhỏ, làm mẫu), `suggestions`, `board`, `places` và `actions.ts`, cuối cùng `resource-actions.ts`.

- [ ] Chuyển SQL vào repository, quy tắc vào service.
- [ ] Gộp giới hạn tần suất về một chỗ; dùng `lib/upload-url.ts` để kiểm tra địa chỉ ảnh.
- [ ] Chuyển SQL của các trang `app/admin/` vào repository.
- [ ] Viết test cho service trước khi chuyển `resource-actions.ts`.

Xong khi: không còn `sql(` trong `app/`.

### 4. Tách file lớn và gom component

- [ ] `ExplorerClient.tsx`: bộ lọc, danh sách, bảng chi tiết, hook trạng thái.
- [ ] `dong-gop/page.tsx`: từng phần của biểu mẫu, hook tải ảnh.
- [ ] `ThangBinhMap.tsx`, `resource-form.tsx`: tách theo lớp bản đồ, theo loại ô nhập.
- [ ] Xếp `components/` theo nhóm ở trên.

Xong khi: kiểm tra tay bản đồ, đóng góp, quản trị ở 360px và 1440px.

### 5. Bảo mật và dữ liệu

- [ ] Bật xác minh chứng chỉ database (nạp CA của nhà cung cấp).
- [ ] Chuyển giới hạn tần suất sang bảng trong PostgreSQL.
- [ ] Thêm bảng ghi migration đã chạy. Sao lưu database trước khi áp dụng.

### 6. CSS (làm dần, sau cùng)

- [ ] Gom biến màu, khoảng cách về một file.
- [ ] Mỗi lần sửa một trang thì chuyển CSS của trang đó sang CSS Module và xóa phần cũ.

Không viết lại toàn bộ CSS một lần: rủi ro vỡ giao diện cao, khó phát hiện.

## Bảo trì định kỳ

| Khi nào | Việc |
| --- | --- |
| Mỗi thay đổi | `lint`, `typecheck`, `test`, `build`; sửa README nếu đổi biến môi trường hay cấu trúc |
| Hằng tuần | Xem log Vercel, kiểm tra cron lịch cúp điện và các nguồn tự động |
| Hằng tháng | `npm audit`, cập nhật bản vá; sao lưu database và thử khôi phục |
| Hằng quý | Nâng bản lớn (Next, React) trên nhánh riêng; xóa code không dùng |
