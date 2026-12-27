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

## Tiến độ (27/12/2026)

Cấu trúc và quy ước hiện hành ghi ở README, mục "Cấu trúc thư mục". Bảng "Cần xử lý" ở trên là hiện trạng **trước** khi sửa.

Đã làm:

- [x] Lint, Prettier, Vitest (50 test), CI cho trang web.
- [x] Gom code theo module, dùng chung để ở `shared/`.
- [x] Tách nghiệp vụ, SQL và server action. Không còn SQL trong `app/`.
- [x] Tách các màn hình lớn thành hook và component.
- [x] Dời thư mục Supabase cũ ra `~/Data/Backups/`, xóa file không dùng.

Còn lại:

- [ ] Xác minh chứng chỉ database (nạp CA của nhà cung cấp) thay cho `rejectUnauthorized: false`.
- [ ] Chuyển giới hạn tần suất sang bảng PostgreSQL.
- [ ] Thêm bảng ghi migration đã chạy. Sao lưu database trước khi áp dụng.
- [ ] CSS: còn là các file toàn cục trong `app/`. Chuyển dần sang CSS Module khi sửa từng trang.
- [ ] `shared/ui/Skeleton.tsx`, `OfficeLayer.tsx`, `shared/i18n/dict.ts` còn dài; đặt lại tên biến ngắn ở các file chưa đụng tới.
- [ ] Test end-to-end cho gửi biểu mẫu và quản trị.

## Bảo trì định kỳ

| Khi nào | Việc |
| --- | --- |
| Mỗi thay đổi | `lint`, `typecheck`, `test`, `build`; sửa README nếu đổi biến môi trường hay cấu trúc |
| Hằng tuần | Xem log Vercel, kiểm tra cron lịch cúp điện và các nguồn tự động |
| Hằng tháng | `npm audit`, cập nhật bản vá; sao lưu database và thử khôi phục |
| Hằng quý | Nâng bản lớn (Next, React) trên nhánh riêng; xóa code không dùng |
