import { getLocale, getT } from "@/shared/i18n/server";

export default async function OutageSource({ updatedAt }: { updatedAt: string }) {
  const t = await getT();
  const locale = await getLocale();
  const time =
    updatedAt &&
    new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date(updatedAt));
  return (
    <p className="ti-source">
      {t("Nguồn")}:{" "}
      <a
        href="https://cskh.cpc.vn/tra-cuu/lich-tam-ngung-cung-cap-dien/khu-vuc"
        target="_blank"
        rel="noopener noreferrer"
      >
        {t("Điện lực miền Trung")}
      </a>{" "}
      {t("qua")}{" "}
      <a href="https://danang.plus/lich-cup-dien/thang-binh/" target="_blank" rel="noopener noreferrer">
        danang.plus
      </a>
      {time && " · " + t("cập nhật {time}", { time })} · {t("Lịch có thể thay đổi, gọi 19001909 để hỏi.")}
    </p>
  );
}
