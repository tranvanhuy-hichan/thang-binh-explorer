import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SectionTabs from "@/shared/layout/SectionTabs";
import ProducerCard from "@/modules/cho-que/components/ProducerCard";
import ProducerFilterBar from "@/modules/cho-que/components/ProducerFilterBar";
import ProducerForm from "@/modules/cho-que/components/ProducerForm";
import { marketHref } from "@/modules/cho-que/market-href";
import { getT } from "@/shared/i18n/server";
import { listProducers, type ProducerFilter } from "@/modules/cho-que/queries";
import { PRODUCER_PAGE_SIZE, isProducerKind } from "@/modules/cho-que/producer-kinds";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Chợ quê · Thăng Bình Quê Tôi") };
}

type Params = { q?: string; loai?: string; trang?: string };

function filterOf(params: Params): ProducerFilter {
  const category = params.loai && isProducerKind(params.loai) ? params.loai : null;
  const page = Math.max(1, Math.floor(Number(params.trang)) || 1);
  return { q: String(params.q ?? "").slice(0, 80), category, page };
}

export default async function Market({ searchParams }: { searchParams: Promise<Params> }) {
  const t = await getT();
  const filter = filterOf(await searchParams);
  const { items, total } = await listProducers(filter);
  const pageCount = Math.max(1, Math.ceil(total / PRODUCER_PAGE_SIZE));
  // Địa chỉ cũ trỏ quá trang cuối (hộ đã bị gỡ) thì về trang đầu.
  if (items.length === 0 && filter.page > 1) redirect(marketHref(filter.q, filter.category ?? "", 1));
  const isFiltered = Boolean(filter.q || filter.category);

  return (
    <>
      <SectionTabs group="community" current="/cho-que" />
      <main className="travel-shell subpage mk">
        <h1 className="sr">{t("Chợ quê")}</h1>
        <div className="mk-bar">
          <ProducerFilterBar q={filter.q} category={filter.category ?? ""} />
          <ProducerForm className="mk-cta" />
        </div>
        {items.length === 0 && (
          <div className="cm-empty">
            <p>
              {isFiltered
                ? t("Không có hộ nào khớp bộ lọc.")
                : t("Chưa có hộ nào. Bạn làm đặc sản hay trồng nông sản? Đăng hộ của mình.")}
            </p>
            {isFiltered && (
              <Link className="outline" href="/cho-que">
                {t("Xóa bộ lọc")}
              </Link>
            )}
          </div>
        )}
        {items.length > 0 && (
          <ul className="mk-grid">
            {items.map((producer) => (
              <ProducerCard key={producer.id} producer={producer} />
            ))}
          </ul>
        )}
        {pageCount > 1 && (
          <nav className="bt-pager mk-pager" aria-label={t("Phân trang")}>
            {filter.page > 1 ? (
              <Link href={marketHref(filter.q, filter.category ?? "", filter.page - 1)} aria-label={t("Trang trước")}>
                <ChevronLeft size={16} />
              </Link>
            ) : (
              <span />
            )}
            <span>
              {filter.page}/{pageCount}
            </span>
            {filter.page < pageCount ? (
              <Link href={marketHref(filter.q, filter.category ?? "", filter.page + 1)} aria-label={t("Trang sau")}>
                <ChevronRight size={16} />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
        <p className="mk-note">
          {t(
            "Trang chỉ giới thiệu, không bán hàng và không bảo đảm chất lượng. Muốn sửa hoặc gỡ hồ sơ, hãy nhắn quản trị viên.",
          )}
        </p>
      </main>
    </>
  );
}
