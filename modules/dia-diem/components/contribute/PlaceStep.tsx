"use client";
import { useT } from "@/shared/i18n/client";
import { oldCommunesOf } from "@/shared/content/communes";
import { useSite } from "@/shared/content/site-context";
import type { ContributeFormState } from "@/modules/dia-diem/hooks/use-contribute-form";

export default function PlaceStep({ form }: { form: ContributeFormState }) {
  const t = useT();
  const site = useSite();
  const { values, change, openingHours } = form;
  const communeNames = site.communes.map((commune) => commune.name);
  return (
    <section className="ct-step">
      <h2>
        <span>2</span>
        {t("Ở đâu, khi nào")}
      </h2>
      <div className="form-grid">
        <label>
          {t("Xã mới *")}
          <select
            name="commune_new"
            required
            value={values.commune}
            onChange={(e) => change({ commune: e.target.value })}
          >
            <option value="">{t("Chọn xã")}</option>
            {communeNames.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Xã cũ")}
          <select
            name="commune_old"
            aria-label={t("Xã cũ trước sáp nhập")}
            key={values.commune}
            defaultValue=""
            disabled={!values.commune}
          >
            <option value="">{values.commune ? t("Không rõ / không chọn") : t("Chọn xã mới trước")}</option>
            {oldCommunesOf(site.communes, values.commune).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="wide">
          {t("Địa chỉ hiện tại *")}
          <input
            name="address_new"
            required
            value={values.address}
            onChange={(e) => change({ address: e.target.value })}
            placeholder={t("Số nhà, thôn, đường…")}
          />
        </label>
        <label>
          {t("Khoảng giá")}
          <input name="price_range" placeholder="20.000đ – 40.000đ" />
        </label>
        <label>
          {t("Giờ mở cửa")}
          <select value={values.hoursMode} onChange={(e) => change({ hoursMode: e.target.value })}>
            <option value="">{t("Không rõ")}</option>
            <option value="all">{t("Cả ngày")}</option>
            <option value="range">{t("Giờ cụ thể")}</option>
            <option value="call">{t("Liên hệ trước")}</option>
          </select>
        </label>
        {values.hoursMode === "range" && (
          <>
            <label>
              {t("Mở lúc")}
              <input type="time" required value={values.openAt} onChange={(e) => change({ openAt: e.target.value })} />
            </label>
            <label>
              {t("Đóng lúc")}
              <input
                type="time"
                required
                value={values.closeAt}
                onChange={(e) => change({ closeAt: e.target.value })}
              />
            </label>
          </>
        )}
        <input type="hidden" name="opening_hours" value={openingHours} />
      </div>
    </section>
  );
}
