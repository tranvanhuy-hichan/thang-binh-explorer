"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
export default function Footer(){
 if(usePathname().startsWith("/ban-do"))return null;
 return <footer className="vt-foot"><div className="vt-foot-in"><div className="vt-foot-brand"><b className="foot-logo"><svg width="22" height="26" viewBox="0 0 34 40" aria-hidden="true"><path d="M17 1.5C8.9 1.5 2.5 8 2.5 16c0 10.2 11.9 20.2 14 21.9a.8.8 0 0 0 1 0C19.6 36.2 31.5 26.2 31.5 16 31.5 8 25.1 1.5 17 1.5Z" fill="#fff"/><circle cx="17" cy="10.6" r="2.7" fill="#17181a"/><path d="M9.2 17.2q2.5-2.9 5 0t5 0 5 0M9.2 22.4q2.5-2.9 5 0t5 0 5 0" fill="none" stroke="#17181a" strokeWidth="2.1" strokeLinecap="round"/></svg>Thăng Bình Explorer</b><p>Cẩm nang cộng đồng về địa điểm, ẩm thực và di sản Thăng Bình, Đà Nẵng. Nội dung do người địa phương đóng góp và được quản trị viên kiểm duyệt.</p></div>
  <div><h4>Khám phá</h4><Link href="/gioi-thieu">Giới thiệu Thăng Bình</Link><Link href="/kham-pha">Tất cả địa điểm</Link><Link href="/kham-pha?cat=food">Ăn uống</Link><Link href="/kham-pha?cat=tourism">Du lịch</Link><Link href="/kham-pha?cat=historical">Di tích</Link></div>
  <div><h4>Lên kế hoạch</h4><Link href="/le-hoi">Lễ hội</Link><Link href="/lich-trinh">Lịch trình gợi ý</Link><Link href="/ban-do">Bản đồ</Link><Link href="/cua-toi">Danh sách của tôi</Link></div>
  <div><h4>Cộng đồng</h4><Link href="/cong-dong">Chia sẻ của mọi người</Link><Link href="/dong-gop">Đóng góp địa điểm</Link></div></div>
  <p className="vt-foot-note">Thông tin được tổng hợp từ nguồn công khai và đóng góp cộng đồng, cần xác minh tại địa phương (vị trí, giá, giờ mở cửa) trước khi đi. Ranh giới xã chỉ mang tính tham khảo. Ảnh vệ tinh © Mapbox © OpenStreetMap © Maxar.</p></footer>
}
