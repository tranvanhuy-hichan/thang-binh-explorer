"use client";
import Form from "next/form";
import { Search } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { useSite } from "@/shared/content/site-context";
import { producerKinds } from "@/modules/cho-que/models/producer-kinds";

type Props = { q: string; commune: string; category: string };

/** Gửi bằng GET nên bộ lọc nằm trên địa chỉ trang; không gửi ?trang= nên đổi lọc là về trang 1. */
export default function ProducerFilterBar({ q, commune, category }: Props) {
  const t = useT();
  const site = useSite();
  const submit = (element: HTMLSelectElement) => element.form?.requestSubmit();
  return (
    <Form action="/cho-que" scroll={false} className="mk-filter" key={[q, commune, category].join("|")}>
      <label className="mk-search">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={t("Tìm món, tên hộ")}
          aria-label={t("Tìm món, tên hộ")}
        />
      </label>
      <select name="xa" defaultValue={commune} aria-label={t("Xã")} onChange={(event) => submit(event.target)}>
        <option value="">{t("Mọi xã")}</option>
        {site.communes.map((c) => (
          <option key={c.name} value={c.name}>
            {c.name}
          </option>
        ))}
      </select>
      <select
        name="loai"
        defaultValue={category}
        aria-label={t("Loại hàng")}
        onChange={(event) => submit(event.target)}
      >
        <option value="">{t("Mọi loại hàng")}</option>
        {Object.entries(producerKinds).map(([key, name]) => (
          <option key={key} value={key}>
            {t(name)}
          </option>
        ))}
      </select>
    </Form>
  );
}
