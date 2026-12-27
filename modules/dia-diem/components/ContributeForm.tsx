"use client";
import { useContributeForm } from "@/modules/dia-diem/hooks/use-contribute-form";
import { useSite } from "@/shared/content/site-context";
import { useT } from "@/shared/i18n/client";
import Crumbs from "@/shared/ui/Crumbs";
import PageHero from "@/shared/ui/PageHero";
import IntroStep from "./contribute/IntroStep";
import MapStep from "./contribute/MapStep";
import PhotoStep from "./contribute/PhotoStep";
import PlaceStep from "./contribute/PlaceStep";
import PreviewPanel from "./contribute/PreviewPanel";
import SuccessScreen from "./contribute/SuccessScreen";

export default function ContributeForm() {
  const t = useT();
  const site = useSite();
  const form = useContributeForm();
  if (form.isDone) return <SuccessScreen onReset={form.reset} />;
  return (
    <>
      <Crumbs path="/dong-gop" />
      <main className="document ct">
        <PageHero
          kicker={t("Đóng góp")}
          title={t("Ghi lại một địa điểm")}
          lead={t(
            "Một quán ăn, một góc quê hay một điểm đến bạn yêu thích ở Thăng Bình. Quản trị viên sẽ đọc rồi mới đăng.",
          )}
          image={site.banners["contribute"]?.image ?? ""}
          position={site.banners["contribute"]?.crop}
        />
        <div className="ct-grid">
          <form id="contribute-form" className="ct-form" onSubmit={form.submit}>
            <IntroStep form={form} />
            <PlaceStep form={form} />
            <MapStep form={form} />
            <PhotoStep form={form} />
            <label className="trap" aria-hidden="true">
              {t("Website")}
              <input name="website_url" autoComplete="off" tabIndex={-1} />
            </label>
          </form>
          <PreviewPanel form={form} />
        </div>
      </main>
    </>
  );
}
