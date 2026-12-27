import { getLocale, getT } from "@/shared/i18n/server";
import { getRates } from "@/modules/tien-ich/models/rates";

export default async function RatesCard() {
  const t = await getT();
  const locale = await getLocale();
  const rates = await getRates();
  const format = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  });

  return (
    <section className="ti-card">
      <h2>{t("Tỷ giá Vietcombank")}</h2>
      {!rates && <p className="ti-muted">{t("Chưa lấy được tỷ giá. Vui lòng thử lại sau.")}</p>}
      {rates && (
        <table className="ti-rates">
          <thead>
            <tr>
              <th>{t("Ngoại tệ")}</th>
              <th>{t("Mua vào")}</th>
              <th>{t("Bán ra")}</th>
            </tr>
          </thead>
          <tbody>
            {rates.rows.map((rate) => (
              <tr key={rate.code}>
                <td title={t(rate.name)}>
                  <b>{rate.code}</b>
                </td>
                <td>{rate.buy}</td>
                <td>{rate.sell}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {rates?.at && (
        <p className="ti-source">{t("Cập nhật {time}, đơn vị đồng Việt Nam.", { time: format.format(rates.at) })}</p>
      )}
    </section>
  );
}
