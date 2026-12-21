import { mediaUrl } from "@/lib/media";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import GuideGrid from "@/components/guide-grid";
import { listSummaries } from "@/lib/guides";
export const metadata = { title: "Cẩm nang Thăng Bình" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const summaries = await listSummaries();
  return (
    <main className="travel-shell subpage">
      <PageHero kicker="Cẩm nang" title="Cẩm nang Thăng Bình" lead="Từ làng biển phía đông đến vùng hồ phía tây, khám phá sáu xã qua những câu chuyện địa phương." image={mediaUrl("/images/cua-khe.webp")} position="center 55%">
        <div className="reading-links">
          <Link href="/gioi-thieu">Lịch sử vùng đất →</Link>
          <Link href="/kham-pha">Tìm theo xã →</Link>
          <Link href="/co-quan">Tra cứu cơ quan →</Link>
        </div>
      </PageHero>
      <GuideGrid items={summaries} />
    </main>
  );
}
