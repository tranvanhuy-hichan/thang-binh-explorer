"use client";
import { useT } from "@/lib/i18n/client";
import Crumbs from "./Crumbs";

/** Khung chờ của từng trang. Dùng lại đúng lớp bố cục của trang thật để nội dung vào không bị xô lệch. */
const Bar = ({ w, h, r }: { w: number | string; h: number; r?: number }) =>
  <div className="sk-box" style={{ width: w, height: h, maxWidth: "100%", borderRadius: r }} />;
const times = (n: number) => Array.from({ length: n }, (_, i) => i);

function Hero({ buttons = 0, tags = 0 }: { buttons?: number; tags?: number }) {
  return (
    <div className="pg-hero">
      <div className="pg-hero-in">
        {tags > 0 ? <div className="sk-row">{times(tags).map((i) => <Bar key={i} w={92} h={26} r={99} />)}</div> : <Bar w={110} h={14} />}
        <div className="sk-box sk-title" />
        <Bar w={460} h={18} />
        {buttons > 0 && <div className="sk-row">{times(buttons).map((i) => <Bar key={i} w={130} h={40} r={99} />)}</div>}
      </div>
    </div>
  );
}
const Pills = () => <div className="sk-row">{[96, 114, 102, 128].map((w) => <Bar key={w} w={w} h={36} r={99} />)}</div>;
const Cards = ({ n = 6 }: { n?: number }) => (
  <div className="sk-grid">
    {times(n).map((i) => <div key={i} className="sk-card"><div className="sk-box sk-card-img" /><Bar w="42%" h={13} /><Bar w="85%" h={19} /><Bar w="68%" h={13} /></div>)}
  </div>
);
const Rows = ({ n = 5, h = 96 }: { n?: number; h?: number }) => <div className="sk-rows">{times(n).map((i) => <Bar key={i} w="100%" h={h} r={14} />)}</div>;
const Text = ({ n = 6 }: { n?: number }) => <div className="sk-rows">{times(n).map((i) => <Bar key={i} w={["100%", "96%", "88%"][i % 3]} h={15} />)}</div>;

function AdminSkeleton({ rest }: { rest: string[] }) {
  if (rest.length > 1)
    return (
      <main className="document ad" aria-busy="true">
        <Crumbs home={null} items={[{}, {}]} />
        <div className="sk-rows"><Bar w={280} h={32} /><Bar w="100%" h={320} r={14} /><Bar w="100%" h={180} r={14} /></div>
      </main>
    );
  return (
    <main className="document ad" aria-busy="true">
      <div className="sk-rows">
        <Bar w={180} h={32} />
        {rest[0] === "thong-ke" || !rest[0] ? <>
          <div className="sk-row">{times(3).map((i) => <Bar key={i} w={84} h={38} r={99} />)}</div>
          <div className="adm-tiles">{times(4).map((i) => <div key={i}><Bar w={60} h={32} /><Bar w={110} h={14} /></div>)}</div>
          <Bar w="100%" h={250} r={14} /><Bar w="100%" h={250} r={14} />
        </> : rest[0] === "qr" ? <div className="adm-qr">{times(8).map((i) => <Bar key={i} w="100%" h={210} r={12} />)}</div>
          : <><Bar w="100%" h={44} r={8} /><Rows n={8} h={66} /></>}
      </div>
    </main>
  );
}

function Body({ path }: { path: string }) {
  const [first = "", second] = path.split("/").filter(Boolean);
  switch (first) {
    case "":
      return <main className="vt" aria-busy="true"><div className="sk-home"><div className="sk-box sk-title" /><Bar w={420} h={18} /><Bar w="100%" h={150} r={22} /><div className="sk-row"><Bar w={150} h={110} r={14} /><Bar w={150} h={110} r={14} /></div></div><div className="sk-shell"><Bar w={240} h={30} /><Cards n={4} /></div></main>;
    case "ban-do":
      return <main className="explorer" aria-busy="true"><div className="sk-map-shell"><div className="sk-map-side"><Bar w="100%" h={42} r={10} /><Pills /><Rows n={4} h={92} /></div><div className="sk-box sk-map" /></div></main>;
    case "dia-diem":
      return <main className="document pl" aria-busy="true"><div className="sk-rows"><div className="sk-box sk-cover" /><div className="pl-body"><Text n={9} /><Bar w="100%" h={420} r={14} /></div></div></main>;
    case "le-hoi":
      return second
        ? <main className="document fv-detail" aria-busy="true"><section className="fv-hero fv-hero-sm"><div className="fv-hero-copy sk-rows"><Bar w={110} h={14} /><div className="sk-box sk-title" /><Bar w={420} h={18} /></div></section><div className="sk-rows sk-gap"><Bar w="100%" h={42} r={99} /><Text /></div></main>
        : <main className="fv" aria-busy="true"><section className="fv-hero"><div className="fv-hero-copy sk-rows"><Bar w={110} h={14} /><div className="sk-box sk-title" /><Bar w={420} h={18} /></div></section><div className="sk-rows sk-gap"><Bar w="100%" h={340} r={20} /><Cards n={3} /></div></main>;
    case "gioi-thieu":
      return second
        ? <main className="document person-page" aria-busy="true"><div className="sk-rows"><div className="sk-row"><Bar w={120} h={120} r={99} /><div className="sk-rows sk-grow"><Bar w="80%" h={34} /><Bar w="55%" h={16} /></div></div><Text n={9} /></div></main>
        : <main className="ab" aria-busy="true"><section className="ab-hero"><div className="ab-hero-copy sk-rows"><Bar w={110} h={14} /><div className="sk-box sk-title" /><Bar w={460} h={18} /></div></section><div className="sk-rows sk-gap"><Bar w="100%" h={120} r={18} /><Rows n={4} /></div></main>;
    case "lich-trinh":
      if (second && second !== "tao")
        return <main className="document" aria-busy="true"><div className="sk-rows"><Bar w={160} h={14} /><div className="sk-box sk-title" /><Text n={2} /><Bar w="100%" h={44} r={99} /><Bar w="100%" h={300} r={16} /><Rows n={3} h={110} /></div></main>;
      return <main className="travel-shell subpage" aria-busy="true"><Hero />{second ? <Rows n={4} h={60} /> : <div className="sk-rows"><Bar w={210} h={42} r={99} /><Cards n={3} /></div>}</main>;
    case "cam-nang":
      return second
        ? <main className="travel-shell subpage reading" aria-busy="true"><div className="sk-rows"><Bar w={170} h={16} /><div className="sk-box sk-title" /><Text n={3} /><Bar w="100%" h={260} r={18} /><Text n={9} /></div></main>
        : <main className="travel-shell subpage" aria-busy="true"><Hero buttons={2} /><Cards /></main>;
    case "kham-pha":
      return <main className="travel-shell subpage" aria-busy="true"><Hero buttons={2} /><div className="sk-rows"><Bar w="100%" h={48} r={12} /><Pills /><Cards /></div></main>;
    case "co-quan":
      return <main className="travel-shell subpage civic" aria-busy="true"><Hero /><div className="sk-rows"><Bar w="100%" h={48} r={12} /><Bar w="100%" h={70} r={14} /><Rows h={74} /></div></main>;
    case "dong-gop":
      return <main className="document ct" aria-busy="true"><Hero /><Rows n={6} h={58} /></main>;
    case "login":
      return <main className="lg" aria-busy="true"><section className="lg-card"><div className="sk-rows"><Bar w={54} h={54} r={16} /><Bar w={180} h={34} /><Bar w="100%" h={50} r={14} /><Bar w="100%" h={50} r={14} /><Bar w="100%" h={52} r={99} /></div></section></main>;
    default:
      return <main className="travel-shell subpage" aria-busy="true"><Hero buttons={first === "cong-dong" ? 2 : 0} /><Rows /></main>;
  }
}

export default function Skeleton({ path }: { path: string }) {
  const t = useT();
  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "admin") return <AdminSkeleton rest={parts.slice(1)} />;
  // Trang địa điểm đặt đường dẫn đè lên ảnh bìa, khung chờ không chừa thêm một dòng phía trên.
  const isPlacePage = parts[0] === "dia-diem" && parts.length > 1;
  return (
    <>
      <span className="sr" role="status">{t("Đang tải nội dung")}</span>
      {parts.length > 0 && parts[0] !== "ban-do" && !isPlacePage && <Crumbs path={parts[1] === "tao" ? "/lich-trinh" : path} label={parts[1] === "tao" ? "Tạo lịch trình của bạn" : undefined} />}
      <Body path={path} />
    </>
  );
}
