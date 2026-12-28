import Link from "next/link";
import { Plus } from "lucide-react";
import { getT } from "@/shared/i18n/server";
import SectionTabs from "@/shared/layout/SectionTabs";
import PageHero from "@/shared/ui/PageHero";
import Actions from "@/modules/cong-dong/components/Actions";
import Board, { type BoardTab } from "@/modules/cong-dong/components/Board";
import Emergency from "@/modules/cong-dong/components/Emergency";
import { listPlaces } from "@/modules/dia-diem/queries";
import { publicNotes } from "@/modules/cong-dong/queries";
import { getSite } from "@/shared/content/queries";
import { isStormOn } from "@/modules/cong-dong/queries";
import { isBoardKind } from "@/modules/cong-dong/board-kinds";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Góc người Thăng Bình · Thăng Bình Quê Tôi") };
}

type Params = { dia_diem?: string; tin?: string; trang?: string };

function tabOf(params: Params): BoardTab {
  // Đường dẫn từ trang địa điểm (?dia_diem=) là để kể chuyện về nơi đó.
  if (params.dia_diem || params.tin === "story") return "story";
  if (params.tin && isBoardKind(params.tin)) return params.tin;
  return null;
}

export default async function Community({ searchParams }: { searchParams: Promise<Params> }) {
  const t = await getT();
  const site = await getSite();
  const [places, notes, params, isStorm] = await Promise.all([listPlaces(), publicNotes(), searchParams, isStormOn()]);
  const tab = tabOf(params);
  const page = Math.max(1, Math.floor(Number(params.trang)) || 1);
  const showFlood = tab === "flood" || (isStorm && tab === null);
  const options = places.map(({ id, name }) => ({ id, name }));
  const initialPlace = places.find((p) => p.slug === params.dia_diem)?.id;
  const recent = places
    .slice()
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 4);

  return (
    <>
      <SectionTabs group="community" current="/cong-dong" />
      <main className="travel-shell subpage cm">
        <PageHero
          title={t("Góc người Thăng Bình")}
          lead={t("Bà con hỏi nhau, giúp nhau và kể chuyện quê.")}
          image={site.banners["community"]?.image ?? ""}
          position={site.banners["community"]?.crop}
        />
        <Actions places={options} initialPlace={initialPlace} />
        <div className="cm-grid">
          <Board tab={tab} page={page} showFlood={showFlood} notes={notes} places={places} />
          <aside className="cm-side">
            {!showFlood && (
              <div className="cm-card">
                <h3>{t("Số khẩn cấp")}</h3>
                <Emergency />
              </div>
            )}
            <div className="cm-card">
              <h3>{t("Đăng tin thế nào?")}</h3>
              <ol>
                <li>{t("Bấm vào ô đúng việc bạn cần.")}</li>
                <li>{t("Ghi vài dòng, chọn xã, để số điện thoại.")}</li>
                <li>{t("Tin được duyệt rồi hiện. Tin báo ngập hiện ngay.")}</li>
              </ol>
            </div>
            <div className="cm-card">
              <h3>{t("Địa điểm vừa được giới thiệu")}</h3>
              <ul>
                {recent.map((p) => (
                  <li key={p.id}>
                    <Link href={"/dia-diem/" + p.slug}>{p.name}</Link>
                  </li>
                ))}
              </ul>
              <Link className="outline" href="/dong-gop">
                <Plus size={15} aria-hidden="true" /> {t("Giới thiệu địa điểm")}
              </Link>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
