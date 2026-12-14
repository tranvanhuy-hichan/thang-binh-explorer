import Link from "next/link";
import GuideGrid from "@/components/guide-grid";
import { listSummaries } from "@/lib/guides";
export const metadata = { title: "Cẩm nang Thăng Bình" };
export const dynamic = "force-dynamic";
export default async function Page() {
  const summaries = await listSummaries();
  return (
    <main className="travel-shell subpage">
      <h1>Cẩm nang Thăng Bình</h1>
      <p>
        Từ làng biển phía đông đến vùng hồ phía tây, khám phá sáu xã qua những
        câu chuyện địa phương.
      </p>
      <div className="reading-links">
        <Link href="/gioi-thieu">Lịch sử vùng đất →</Link>
        <Link href="/kham-pha">Tìm theo xã →</Link>
        <Link href="/co-quan">Tra cứu cơ quan →</Link>
      </div>
      <GuideGrid items={summaries} />
    </main>
  );
}
