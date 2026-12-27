"use client";
import { useT } from "@/shared/i18n/client";
import { categories } from "@/modules/dia-diem/categories";
import type { ContributeFormState } from "@/modules/dia-diem/hooks/use-contribute-form";

export default function IntroStep({ form }: { form: ContributeFormState }) {
  const t = useT();
  const { values, change } = form;
  return (
    <section className="ct-step">
      <h2>
        <span>1</span>
        {t("Giới thiệu địa điểm")}
      </h2>
      <div className="form-grid">
        <label className="wide">
          {t("Tên địa điểm *")}
          <input
            required
            maxLength={180}
            name="name"
            value={values.name}
            onChange={(e) => change({ name: e.target.value })}
            placeholder={t("Ví dụ: Mì Quảng bà Hai")}
          />
        </label>
        <label className="wide">
          {t("Danh mục *")}
          <select
            name="category"
            required
            value={values.category}
            onChange={(e) => change({ category: e.target.value })}
          >
            <option value="">{t("Chọn danh mục")}</option>
            {Object.entries(categories).map(([k, c]) => (
              <option key={k} value={k}>
                {t(c.label)}
              </option>
            ))}
          </select>
        </label>
        <label className="wide">
          {t("Mô tả ngắn *")}
          <textarea
            required
            maxLength={160}
            rows={2}
            name="short_description"
            value={values.short}
            onChange={(e) => change({ short: e.target.value })}
            placeholder={t("Một hai câu để người đọc biết đây là nơi nào, có gì đặc biệt.")}
          />
          <small>{t("{n}/160 ký tự", { n: values.short.length })}</small>
        </label>
        <label className="wide">
          {t("Trải nghiệm, câu chuyện hoặc món ngon *")}
          <textarea
            required
            name="description"
            maxLength={10000}
            rows={5}
            value={values.story}
            onChange={(e) => change({ story: e.target.value })}
            placeholder={t("Nên ghé lúc nào, gọi món gì, đi đường nào, có điều gì chỉ người địa phương mới biết.")}
          />
        </label>
      </div>
    </section>
  );
}
