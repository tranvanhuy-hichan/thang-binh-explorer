import { getT } from "@/lib/i18n/server";
import Link from "next/link";
export default async function NotFound() {
  const t = await getT();
  
  return (
    <main className="document narrow">
      <h1>{t("Không tìm thấy địa điểm")}</h1>
      <p className="lead">{t("Địa điểm này chưa được đăng hoặc đường dẫn đã thay đổi.")}</p>
      <Link className="btn" href="/">{t("Quay lại khám phá")}</Link>
    </main>
  );
}
