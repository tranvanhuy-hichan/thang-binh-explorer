"use client";
import { useT } from "@/shared/i18n/client";
import SectionTabs from "@/shared/layout/SectionTabs";
import Crumbs from "./Crumbs";

/** Khung chờ của từng trang. Dùng lại đúng lớp bố cục của trang thật để nội dung vào không bị xô lệch. */
const Bar = ({ w, h, r }: { w: number | string; h: number; r?: number }) => (
  <div className="sk-box" style={{ width: w, height: h, maxWidth: "100%", borderRadius: r }} />
);
const times = (n: number) => Array.from({ length: n }, (_, i) => i);

function Hero({ buttons = 0, tags = 0, h }: { buttons?: number; tags?: number; h?: number }) {
  return (
    <div className="pg-hero" style={h ? { minHeight: h } : undefined}>
      <div className="pg-hero-in">
        {tags > 0 ? (
          <div className="sk-row">
            {times(tags).map((i) => (
              <Bar key={i} w={92} h={26} r={99} />
            ))}
          </div>
        ) : (
          <Bar w={110} h={14} />
        )}
        <div className="sk-box sk-title" />
        <Bar w={460} h={18} />
        {buttons > 0 && (
          <div className="sk-row">
            {times(buttons).map((i) => (
              <Bar key={i} w={130} h={40} r={99} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
const Pills = () => (
  <div className="sk-row">
    {[96, 114, 102, 128].map((w) => (
      <Bar key={w} w={w} h={36} r={99} />
    ))}
  </div>
);
const Cards = ({ n = 6 }: { n?: number }) => (
  <div className="sk-grid">
    {times(n).map((i) => (
      <div key={i} className="sk-card">
        <div className="sk-box sk-card-img" />
        <Bar w="42%" h={13} />
        <Bar w="85%" h={19} />
        <Bar w="68%" h={13} />
      </div>
    ))}
  </div>
);
const Rows = ({ n = 5, h = 96 }: { n?: number; h?: number }) => (
  <div className="sk-rows">
    {times(n).map((i) => (
      <Bar key={i} w="100%" h={h} r={14} />
    ))}
  </div>
);
const Text = ({ n = 6 }: { n?: number }) => (
  <div className="sk-rows">
    {times(n).map((i) => (
      <Bar key={i} w={["100%", "96%", "88%"][i % 3]} h={15} />
    ))}
  </div>
);

/** Lưới hai cột thẻ nhỏ, như danh sách địa điểm và lịch trình trên điện thoại. */
const Tiles = ({ n = 4, image = true }: { n?: number; image?: boolean }) => (
  <div className="sk-two">
    {times(n).map((i) => (
      <div key={i} className="sk-card">
        {image && <div className="sk-box sk-card-img" />}
        <Bar w="85%" h={15} />
        <Bar w="55%" h={12} />
        <Bar w="92%" h={12} />
      </div>
    ))}
  </div>
);
const Chips = () => (
  <div className="sk-chips">
    {[72, 96, 108, 88].map((w) => (
      <Bar key={w} w={w} h={38} r={99} />
    ))}
  </div>
);
const EmptyBox = () => (
  <div className="sk-empty">
    <Bar w={72} h={72} r={99} />
    <Bar w={180} h={20} />
    <Bar w={260} h={14} />
  </div>
);
/** Dòng danh sách quản trị: ảnh nhỏ, hai dòng chữ. */
const AdminRows = ({ n = 6 }: { n?: number }) => (
  <div>
    {times(n).map((i) => (
      <div key={i} className="sk-line">
        <Bar w={56} h={56} r={6} />
        <div>
          <Bar w="70%" h={15} />
          <Bar w="90%" h={12} />
          <Bar w={72} h={20} r={99} />
        </div>
      </div>
    ))}
  </div>
);

function AdminBody({ page }: { page: string }) {
  switch (page) {
    case "":
    case "thong-ke":
      return (
        <>
          <div className="sk-three">
            {times(3).map((i) => (
              <Bar key={i} w="100%" h={40} r={6} />
            ))}
          </div>
          <div className="sk-tiles">
            {times(4).map((i) => (
              <Bar key={i} w="100%" h={76} r={6} />
            ))}
          </div>
          <Bar w={180} h={18} />
          <Bar w="100%" h={180} r={6} />
          <Bar w={200} h={18} />
          <Bar w="100%" h={220} r={6} />
        </>
      );
    case "cai-dat":
      return (
        <>
          {times(3).map((group) => (
            <div key={group} className="sk-menu">
              <Bar w={110} h={12} />
              {times(3).map((i) => (
                <Bar key={i} w="100%" h={44} r={6} />
              ))}
            </div>
          ))}
        </>
      );
    case "bao-cao":
    case "gop-y":
    case "chia-se":
      return <EmptyBox />;
    case "bang-tin":
      return (
        <>
          <Bar w="100%" h={68} r={6} />
          <EmptyBox />
        </>
      );
    case "qr":
      return (
        <>
          <div className="sk-half">
            <Bar w="100%" h={40} r={6} />
            <Bar w="100%" h={40} r={6} />
          </div>
          <div className="sk-two">
            {times(6).map((i) => (
              <Bar key={i} w="100%" h={220} r={6} />
            ))}
          </div>
        </>
      );
    default:
      return (
        <>
          <Bar w="100%" h={40} r={6} />
          <Bar w="100%" h={42} r={6} />
          <AdminRows />
        </>
      );
  }
}

function AdminSkeleton({ rest }: { rest: string[] }) {
  if (rest.length > 1)
    return (
      <main className="document ad" aria-busy="true">
        <Crumbs home={null} items={[{}, {}]} />
        <div className="sk-rows">
          <Bar w="100%" h={46} r={6} />
          <Bar w={120} h={20} />
          {[42, 90, 172, 42, 42].map((h, i) => (
            <div key={i} className="sk-field">
              <Bar w={110} h={13} />
              <Bar w="100%" h={h} r={6} />
            </div>
          ))}
        </div>
      </main>
    );
  return (
    <main className="document ad" aria-busy="true">
      <div className="sk-rows sk-admin">
        <AdminBody page={rest[0] ?? ""} />
      </div>
    </main>
  );
}

function Body({ path }: { path: string }) {
  const [first = "", second] = path.split("/").filter(Boolean);
  switch (first) {
    case "":
      return (
        <main className="vt" aria-busy="true">
          <div className="sk-home">
            <Bar w={160} h={14} />
            <div className="sk-box sk-title" />
            <div className="sk-box sk-title" />
            <div className="sk-search">
              <Bar w="100%" h={48} r={10} />
              <div className="sk-half">
                <Bar w="100%" h={48} r={10} />
                <Bar w="100%" h={48} r={10} />
              </div>
              <Bar w="100%" h={48} r={10} />
            </div>
          </div>
          <div className="sk-shell">
            <Bar w={180} h={24} />
            <Tiles n={2} />
          </div>
        </main>
      );
    case "ban-do":
      return (
        <main className="explorer" aria-busy="true">
          <div className="sk-map-shell">
            <div className="sk-map-side">
              <Bar w="100%" h={42} r={10} />
              <Pills />
              <Rows n={4} h={92} />
            </div>
            <div className="sk-map-view">
              <div className="sk-box sk-map" />
              <div className="sk-map-top">
                <Bar w="100%" h={48} r={14} />
                <Chips />
              </div>
              <div className="sk-map-sheet">
                <Bar w={44} h={4} />
                <div>
                  <Bar w={180} h={16} />
                  <Bar w={120} h={12} />
                </div>
              </div>
            </div>
          </div>
        </main>
      );
    case "dia-diem":
      return (
        <main className="document pl" aria-busy="true">
          <div className="sk-rows">
            <div className="sk-box sk-cover" />
            <Text n={3} />
            <div className="pl-body">
              <Text n={9} />
              <div className="pl-card">
                <Bar w="100%" h={46} r={8} />
                <div className="sk-four">
                  {times(4).map((i) => (
                    <Bar key={i} w="100%" h={48} r={8} />
                  ))}
                </div>
                <Text n={3} />
                <Bar w="100%" h={240} r={10} />
              </div>
            </div>
          </div>
        </main>
      );
    case "le-hoi":
      return second ? (
        <main className="document fv-detail" aria-busy="true">
          <section className="fv-hero fv-hero-sm">
            <div className="fv-hero-copy sk-rows">
              <Bar w={110} h={14} />
              <div className="sk-box sk-title" />
              <Bar w={420} h={18} />
            </div>
          </section>
          <div className="sk-rows sk-gap">
            <Bar w="100%" h={42} r={99} />
            <Text />
          </div>
        </main>
      ) : (
        <main className="fv" aria-busy="true">
          <section className="fv-hero">
            <div className="fv-hero-copy sk-rows">
              <Bar w={110} h={14} />
              <div className="sk-box sk-title" />
              <Bar w={420} h={18} />
            </div>
          </section>
          <div className="sk-rows sk-gap">
            <Bar w="100%" h={340} r={20} />
            <Cards n={3} />
          </div>
        </main>
      );
    case "gioi-thieu":
      return second ? (
        <main className="document person-page" aria-busy="true">
          <div className="sk-rows">
            <div className="sk-row">
              <Bar w={120} h={120} r={99} />
              <div className="sk-rows sk-grow">
                <Bar w="80%" h={34} />
                <Bar w="55%" h={16} />
              </div>
            </div>
            <Text n={9} />
          </div>
        </main>
      ) : (
        <main className="ab" aria-busy="true">
          <section className="ab-hero">
            <div className="ab-hero-copy sk-rows">
              <Bar w={110} h={14} />
              <div className="sk-box sk-title" />
              <div className="sk-box sk-title" />
              <Text n={3} />
            </div>
          </section>
          <div className="sk-rows sk-overlap">
            <div className="sk-stats">
              {times(4).map((i) => (
                <Bar key={i} w="100%" h={112} r={8} />
              ))}
            </div>
            <Rows n={3} />
          </div>
        </main>
      );
    case "lich-trinh":
      if (second && second !== "tao")
        return (
          <main className="document" aria-busy="true">
            <div className="sk-rows">
              <Bar w={160} h={14} />
              <div className="sk-box sk-title" />
              <Text n={2} />
              <Bar w="100%" h={44} r={99} />
              <Bar w="100%" h={300} r={16} />
              <Rows n={3} h={110} />
            </div>
          </main>
        );
      return (
        <main className="travel-shell subpage" aria-busy="true">
          <Hero h={190} />
          {second ? (
            <Rows n={4} h={60} />
          ) : (
            <div className="sk-rows">
              <Bar w={210} h={42} r={99} />
              <Tiles />
            </div>
          )}
        </main>
      );
    case "cam-nang":
      return second ? (
        <main className="travel-shell subpage reading" aria-busy="true">
          <div className="sk-rows">
            <Bar w={170} h={16} />
            <div className="sk-box sk-title" />
            <Text n={3} />
            <Bar w="100%" h={260} r={18} />
            <Text n={9} />
          </div>
        </main>
      ) : (
        <main className="travel-shell subpage" aria-busy="true">
          <Hero buttons={2} h={260} />
          <Tiles n={4} image={false} />
        </main>
      );
    case "kham-pha":
      return (
        <main className="travel-shell subpage" aria-busy="true">
          <Hero buttons={2} h={243} />
          <div className="sk-rows">
            <Bar w="100%" h={48} r={12} />
            <Bar w="100%" h={48} r={12} />
            <Chips />
            <Bar w={130} h={24} />
            <Tiles />
          </div>
        </main>
      );
    case "cho-que":
      return (
        <main className="travel-shell subpage" aria-busy="true">
          <div className="sk-rows">
            <Bar w="100%" h={40} r={6} />
            <Cards n={6} />
          </div>
        </main>
      );
    case "cong-dong":
      return (
        <main className="travel-shell subpage" aria-busy="true">
          <Hero h={170} />
          <div className="sk-rows">
            <div className="sk-need">
              <Bar w={150} h={22} />
              <div className="sk-half">
                {times(4).map((i) => (
                  <Bar key={i} w="100%" h={60} r={12} />
                ))}
              </div>
            </div>
            <Chips />
            <Bar w="100%" h={170} r={14} />
          </div>
        </main>
      );
    case "dong-gop":
      return (
        <main className="document ct" aria-busy="true">
          <Hero />
          <Rows n={6} h={58} />
        </main>
      );
    case "login":
      return (
        <main className="lg" aria-busy="true">
          <section className="lg-card">
            <div className="sk-rows">
              <div className="sk-center">
                <Bar w={180} h={32} />
              </div>
              <div className="sk-field">
                <Bar w={60} h={13} />
                <Bar w="100%" h={50} r={8} />
              </div>
              <div className="sk-field">
                <Bar w={80} h={13} />
                <Bar w="100%" h={50} r={8} />
              </div>
              <Bar w="100%" h={52} r={8} />
            </div>
          </section>
        </main>
      );
    default:
      return (
        <main className="travel-shell subpage" aria-busy="true">
          <Hero />
          <Rows />
        </main>
      );
  }
}

const SECTION_GROUPS: Record<string, "plan" | "community"> = {
  "/lich-trinh": "plan",
  "/le-hoi": "plan",
  "/cong-dong": "community",
  "/cho-que": "community",
};

export default function Skeleton({ path }: { path: string }) {
  const t = useT();
  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "admin") return <AdminSkeleton rest={parts.slice(1)} />;
  // Trang địa điểm đặt đường dẫn đè lên ảnh bìa, khung chờ không chừa thêm một dòng phía trên.
  const isPlacePage = parts[0] === "dia-diem" && parts.length > 1;
  // Các trang dùng hàng tab thay cho thanh đường dẫn thì khung chờ cũng vậy, để không giật.
  const group = SECTION_GROUPS[path];
  return (
    <>
      <span className="sr" role="status">
        {t("Đang tải nội dung")}
      </span>
      {group && <SectionTabs group={group} current={path} />}
      {path === "/tien-ich" && (
        <div className="sec-bar">
          <Crumbs path={path} />
        </div>
      )}
      {!group &&
        path !== "/tien-ich" &&
        parts.length > 0 &&
        parts[0] !== "ban-do" &&
        parts[0] !== "login" &&
        !isPlacePage && (
          <Crumbs
            path={parts[1] === "tao" ? "/lich-trinh" : path}
            label={parts[1] === "tao" ? "Tạo lịch trình của bạn" : undefined}
          />
        )}
      <Body path={path} />
    </>
  );
}
