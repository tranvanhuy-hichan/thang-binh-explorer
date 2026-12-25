/** Mục lục khu quản trị: [đường dẫn, tên, biểu tượng, số chờ xử lý]. */
export const menu = [
  ["Tổng quan", [["thong-ke", "Thống kê", "chart", null]]],
  ["Kiểm duyệt", [["dia-diem", "Địa điểm", "place", "places"], ["bao-cao", "Báo cáo", "flag", "reports"], ["chia-se", "Chia sẻ", "chat", "notes"], ["bang-tin", "Bảng tin", "flag", "board"]]],
  ["Nội dung", [["le-hoi", "Lễ hội", "party", null], ["cam-nang", "Cẩm nang", "book", null], ["lich-trinh", "Lịch trình", "route", null], ["danh-nhan", "Danh nhân", "person", null], ["cau-do", "Câu đố", "quiz", null]]],
  ["Trang giới thiệu", [["con-so", "Con số", "hash", null], ["moc-lich-su", "Mốc lịch sử", "clock", null], ["van-hoa", "Văn hóa", "landmark", null]]],
  ["Danh mục", [["xa", "Xã", "map", null], ["co-quan", "Cơ quan", "office", null], ["loai-co-quan", "Loại cơ quan", "tags", null]]],
  ["Giao diện", [["anh-trang", "Ảnh đầu trang", "banner", null], ["doan-van", "Đoạn văn", "text", null], ["thu-vien-anh", "Thư viện ảnh", "images", null]]],
  ["Công cụ", [["qr", "Mã QR", "qr", null]]],
] as const;
