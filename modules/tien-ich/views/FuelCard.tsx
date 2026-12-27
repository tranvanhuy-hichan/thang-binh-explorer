import { getLocale, getT } from "@/shared/i18n/server";
import type { getFuelPrices } from "@/modules/tien-ich/models/fuel";

export default async function FuelCard({ prices }: { prices: Awaited<ReturnType<typeof getFuelPrices>> }) {
  const t = await getT();
  const locale = await getLocale();
  const money = new Intl.NumberFormat(locale === "en" ? "en-GB" : "vi-VN");
  const date = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", {
    dateStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  });

  return (
    <section className="ti-card">
      <h2>{t("Giá xăng dầu Petrolimex")}</h2>
      {!prices && <p className="ti-muted">{t("Chưa lấy được giá xăng dầu. Vui lòng thử lại sau.")}</p>}
      {prices && (
        <table className="ti-rates">
          <thead>
            <tr>
              <th>{t("Mặt hàng")}</th>
              <th>{t("Vùng 1")}</th>
              <th>{t("Vùng 2")}</th>
            </tr>
          </thead>
          <tbody>
            {prices.items.map((fuel) => (
              <tr key={fuel.name}>
                <td>
                  <b>{locale === "en" ? fuel.english : fuel.name}</b>
                </td>
                <td>{money.format(fuel.zone1)}</td>
                <td>{money.format(fuel.zone2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {prices && (
        <p className="ti-source">
          {t("Cập nhật {time}, đồng mỗi lít (mazút: mỗi kg).", { time: date.format(new Date(prices.at)) })}{" "}
          <a href="https://www.petrolimex.com.vn" target="_blank" rel="noopener noreferrer">
            petrolimex.com.vn
          </a>
        </p>
      )}
    </section>
  );
}
