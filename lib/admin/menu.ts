/** Các danh mục phụ trợ, gom sau một mục "Cài đặt hệ thống": [nhóm, [đường dẫn, tên, biểu tượng]]. */
export const settings = [
  [
    "Danh mục",
    [
      ["xa", "Xã", "map"],
      ["co-quan", "Cơ quan", "office"],
      ["loai-co-quan", "Loại cơ quan", "tags"],
    ],
  ],
  [
    "Giao diện",
    [
      ["anh-trang", "Ảnh đầu trang", "banner"],
      ["doan-van", "Đoạn văn", "text"],
      ["thu-vien-anh", "Thư viện ảnh", "images"],
    ],
  ],
  [
    "Trang giới thiệu",
    [
      ["con-so", "Con số", "hash"],
      ["moc-lich-su", "Mốc lịch sử", "clock"],
      ["van-hoa", "Văn hóa", "landmark"],
    ],
  ],
] as const;

/** Mục lục khu quản trị: [đường dẫn, tên, biểu tượng, số chờ xử lý]. */
export const menu = [
  ["Tổng quan", [["thong-ke", "Thống kê", "chart", null]]],
  [
    "Kiểm duyệt",
    [
      ["dia-diem", "Địa điểm", "place", "places"],
      ["bao-cao", "Báo cáo", "flag", "reports"],
      ["gop-y", "Góp vị trí, ảnh", "place", "suggestions"],
      ["chia-se", "Chia sẻ", "chat", "notes"],
      ["bang-tin", "Bảng tin", "flag", "board"],
      ["cho-que", "Chợ quê", "shop", "producers"],
    ],
  ],
  [
    "Nội dung",
    [
      ["le-hoi", "Lễ hội", "party", null],
      ["cam-nang", "Cẩm nang", "book", null],
      ["lich-trinh", "Lịch trình", "route", null],
      ["danh-nhan", "Danh nhân", "person", null],
      ["cau-do", "Câu đố", "quiz", null],
      ["ghim-ban-do", "Ghim bản đồ", "pin", null],
    ],
  ],
  [
    "Hệ thống",
    [
      ["cai-dat", "Cài đặt hệ thống", "settings", null],
      ["qr", "Mã QR", "qr", null],
    ],
  ],
] as const;
