import { Bus, FileText, IdCard, Landmark, ShieldPlus, TrafficCone, TrainFront, Waves, Zap } from "lucide-react";

/** Lối vào các dịch vụ không có API công khai: mở thẳng trang chính thức của đơn vị cung cấp. */
export const serviceLinks = [
  {
    title: "Nộp hồ sơ trực tuyến",
    hint: "Cổng dịch vụ công Đà Nẵng",
    href: "https://dichvucong.danang.gov.vn",
    Icon: FileText,
  },
  { title: "Định danh VNeID", hint: "Giấy tờ trên điện thoại", href: "https://vneid.gov.vn", Icon: IdCard },
  {
    title: "Bảo hiểm xã hội, y tế",
    hint: "Tra cứu quá trình đóng, thẻ BHYT",
    href: "https://baohiemxahoi.gov.vn",
    Icon: ShieldPlus,
  },
  {
    title: "Tra cứu phạt nguội",
    hint: "Cục Cảnh sát giao thông",
    href: "https://csgt.bocongan.gov.vn",
    Icon: TrafficCone,
  },
  { title: "Lịch cúp điện", hint: "Điện lực miền Trung", href: "https://cskh.cpc.vn/lichcupdien", Icon: Zap },
  { title: "Dự báo bão, lũ", hint: "Trung tâm Khí tượng Thủy văn quốc gia", href: "https://nchmf.gov.vn", Icon: Waves },
  { title: "Vé tàu", hint: "Đường sắt Việt Nam", href: "https://dsvn.vn", Icon: TrainFront },
  { title: "Vé xe khách", hint: "Vexere (trang thương mại)", href: "https://vexere.com", Icon: Bus },
  {
    title: "Tin xã Thăng Bình",
    hint: "Cổng thông tin xã",
    href: "https://thangbinh.danang.gov.vn/web/xa-thang-binh",
    Icon: Landmark,
  },
];
