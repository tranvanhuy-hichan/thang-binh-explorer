import { mediaUrl } from "@/lib/media";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { communes } from "@/lib/communes";
import CountUp from "@/components/CountUp";
import PersonCard from "@/components/PersonCard";
import ThangBinhQuiz from "@/components/ThangBinhQuiz";
import { people } from "@/lib/people";
export const metadata = {
  title: "Giới thiệu Thăng Bình · Thăng Bình Quê Tôi",
  description:
    "Thăng Bình, Quảng Nam: vị trí, lịch sử hình thành và phát triển, văn hóa và sáu xã sau năm 2025.",
};
const facts: { n: number; prefix?: string; unit: string; desc: string }[] = [
  { n: 412, unit: " km²", desc: "diện tích tự nhiên của huyện cũ" },
  { n: 214, prefix: "~", unit: " nghìn", desc: "dân số năm 2024" },
  { n: 25, unit: " km", desc: "bờ biển, phía đông giáp Biển Đông" },
  { n: 6, unit: " xã", desc: "sau sắp xếp năm 2025, thuộc thành phố Đà Nẵng" },
];
const timeline: [string, string][] = [
  ["Trước 1430", "Vùng đất thuộc Cổ Lũy Động của vương quốc Chăm Pa. Dấu tích Phật viện Đồng Dương là chứng tích của thời kỳ này."],
  ["1471", "Vua Lê Thánh Tông lập Đạo thừa tuyên Quảng Nam, tiền thân của xứ Quảng. Vùng Thăng Bình nằm trong địa bàn này."],
  ["1906", "Đơn vị hành chính được gọi là phủ Thăng Bình."],
  ["1922", "Một số xã phía tây được tách ra để lập huyện Tiên Phước."],
  ["1945", "Sau Cách mạng tháng Tám, năm xã phía đông của huyện Duy Xuyên được nhập vào Thăng Bình."],
  ["1955 – 1975", "Thăng Bình là quận thuộc tỉnh Quảng Nam, từ năm 1962 thuộc tỉnh Quảng Tín. Đến cuối tháng 4/1975, quận có 19 xã."],
  ["1976", "Hợp nhất Quảng Nam và Đà Nẵng thành tỉnh Quảng Nam – Đà Nẵng, Thăng Bình là một huyện của tỉnh này."],
  ["1981", "Tách xã Bình Nguyên để lập thị trấn Hà Lam, nay là trung tâm của xã Thăng Bình."],
  ["1996", "Tỉnh Quảng Nam – Đà Nẵng chia tách, Thăng Bình trở lại thuộc tỉnh Quảng Nam."],
  ["2024", "Lập xã Bình Định từ hai xã Bình Định Bắc và Bình Định Nam. Xã Bình Chánh nhập vào xã Bình Phú."],
  ["2025", "Quảng Nam hợp nhất với Đà Nẵng thành thành phố Đà Nẵng mới. Cấp huyện không còn, 20 đơn vị cấp xã của huyện cũ được sắp xếp thành 6 xã."],
];
const culture = [
  ["Phật viện Đồng Dương", "Tại làng cổ Đồng Dương có di tích Phật viện Đồng Dương, một trung tâm Phật giáo quan trọng của Chăm Pa, nay thuộc xã Đồng Dương.", mediaUrl("/images/temple.webp")],
  ["Biển và làng chài", "Bờ biển dài khoảng 25 km. Người dân ven biển ở Bình Minh, Bình Hải, Bình Dương vẫn giữ lễ hội cầu ngư hằng năm.", mediaUrl("/images/beach.webp")],
  ["Lễ hội lăng Bà ở chợ Được", "Diễn ra vào ngày 10 và 11 tháng Giêng âm lịch hằng năm ở vùng Bình Triều, nay thuộc xã Thăng An.", mediaUrl("/images/region.webp")],
];
export default function About() {
  return (
    <main className="ab">
      <section className="ab-hero">
        <img src={mediaUrl("/images/song-truong-giang.webp")} alt="Sông Trường Giang, Thăng Bình" />
        <div className="ab-hero-copy">
          <p className="sb-eyebrow">Giới thiệu</p>
          <h1>Thăng Bình, vùng đất ven biển xứ Quảng</h1>
          <p>
            Thăng Bình nằm ở phía đông tỉnh Quảng Nam cũ, giáp Biển Đông. Từ năm 2025, vùng đất này thuộc thành phố Đà Nẵng và được chia thành sáu xã.
          </p>
        </div>
      </section>
      <section className="ab-facts" data-reveal data-stagger>
        {facts.map((f) => (
          <div key={f.desc}>
            <b>
              <CountUp to={f.n} prefix={f.prefix} suffix={f.unit} />
            </b>
            <span>{f.desc}</span>
          </div>
        ))}
      </section>
      <section className="ab-sec ab-band" data-reveal>
        <h2>Quá trình hình thành và phát triển</h2>
        <ol className="ab-line">
          {timeline.map(([y, t], i) => (
            <li key={y} data-reveal style={{ "--i": i % 3 } as React.CSSProperties}>
              <time>{y}</time>
              <p>{t}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="ab-sec" data-reveal>
        <h2>Thiên nhiên và đời sống</h2>
        <div className="ab-two">
          <p>
            Khí hậu nhiệt đới gió mùa, mùa mưa từ tháng 9 đến tháng 2, mùa khô từ tháng 2 đến tháng 8. Vùng đồng bằng ven biển có đất cát trắng, phía tây là gò đồi chiếm khoảng hai phần năm diện tích. Hai con sông chính là sông Ly Ly và sông Trường Giang.
          </p>
          <p>
            Quốc lộ 1, đường cao tốc Đà Nẵng – Quảng Ngãi và đường sắt Bắc – Nam đều chạy qua. Khoai lang Trà Đõa ở Bình Đào là một đặc sản của vùng, thường được phơi khô để nấu chè hoặc ăn thay cơm.
          </p>
        </div>
      </section>
      <section className="ab-sec" data-reveal>
        <h2>Văn hóa và di tích</h2>
        <div className="ab-cards" data-stagger data-reveal>
          {culture.map(([t, d, img], i) => (
            <article key={t} style={{ "--i": i } as React.CSSProperties}>
              <img src={img} alt="" />
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <p className="ab-note">
          Vùng đất này là quê hương của nhiều nhà văn, nhà hoạt động và nghệ sĩ; xem phần “Người con Thăng Bình” bên dưới.
        </p>
      </section>
      <section className="ab-sec ab-band" data-reveal>
        <h2>Sáu xã sau năm 2025</h2>
        <p className="ab-lead">
          Hai mươi đơn vị cấp xã của huyện cũ (một thị trấn và mười chín xã) được sắp xếp thành sáu xã thuộc thành phố Đà Nẵng.
        </p>
        <div className="ab-table" role="table" data-stagger data-reveal>
          {communes.map((c, i) => (
            <Link style={{ "--i": i } as React.CSSProperties} key={c.name} href={"/kham-pha?xa=" + encodeURIComponent(c.name)} role="row">
              <b>Xã {c.name}</b>
              <span>Gồm {c.old}<small>{c.area} km² · {new Intl.NumberFormat("vi-VN").format(c.pop)} người (2025)</small></span>
              <ArrowRight size={16} />
            </Link>
          ))}
        </div>
      </section>
      <section className="ab-sec ab-patriots" data-reveal>
        <h2>Người con Thăng Bình</h2>
        <p className="ab-lead">
          Thăng Bình là quê hương của nhiều danh sĩ, nhà yêu nước và chiến sĩ cách mạng qua các thời kỳ — từ phong trào Cần Vương, Duy Tân đến hai cuộc kháng chiến. Nhấn vào từng người để xem tiểu sử.
        </p>
        <div className="person-grid" data-stagger data-reveal>
          {people.map((p, i) => (
            <PersonCard key={p.slug} p={p} i={i} />
          ))}
        </div>
        <p className="ab-note">Thông tin tổng hợp từ Wikipedia và các nguồn mở, có thể chưa đầy đủ hoặc còn thiếu chính xác.</p>
      </section>
      <section className="ab-sec" data-reveal>
        <ThangBinhQuiz />
      </section>
      <section className="ab-sec ab-src">
        <h2>Nguồn và lưu ý</h2>
        <p>
          Nội dung tổng hợp từ{" "}
          <a href="https://vi.wikipedia.org/wiki/Th%C4%83ng_B%C3%ACnh_(huy%E1%BB%87n)" target="_blank" rel="noreferrer">
            bài “Thăng Bình (huyện)” trên Wikipedia
          </a>{" "}
          và bài{" "}
          <a href="https://thuvienphapluat.vn/hoi-dap-phap-luat/huyen-thang-binh-tinh-quang-nam-doi-thanh-gi-sau-sap-nhap-don-vi-hanh-chinh-2025-138066945.html" target="_blank" rel="noreferrer">
            về việc sắp xếp đơn vị hành chính năm 2025
          </a>{" "}
          trên thuvienphapluat.vn. Số liệu diện tích và dân số là của huyện cũ. Tiểu sử Nguyễn Văn Trương tham khảo bài viết “Nguyễn Văn Trương – Đệ nhất Ngũ hổ tướng” của tác giả Lê Thí, đăng trên Báo Quảng Nam (22/10/2016).
        </p>
        <p>
          Đây là bản tổng hợp từ nguồn mở, chưa đối chiếu với tư liệu của địa phương như <i>Địa chí Quảng Nam</i> hay tài liệu của chính quyền xã. Nếu bạn có tư liệu chính xác hơn, hoặc thấy chỗ nào cần sửa,{" "}
          <Link className="text-link" href="/cong-dong">hãy chia sẻ ở góc cộng đồng</Link>.
        </p>
      </section>
    </main>
  );
}
