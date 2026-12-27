"use client";
import { useState } from "react";
import LocationFields from "@/modules/ban-do/components/LocationFields";
import { useT } from "@/shared/i18n/client";
import { parseMapsURL } from "@/shared/lib/geo";
import type { ContributeFormState } from "@/modules/dia-diem/hooks/use-contribute-form";

export default function MapStep({ form }: { form: ContributeFormState }) {
  const t = useT();
  const { values, change } = form;
  const [hint, setHint] = useState("");

  function readMapsLink(link: string) {
    const point = parseMapsURL(link);
    if (point) {
      change({ lat: point[0].toFixed(6), lng: point[1].toFixed(6) });
      setHint("");
      return;
    }
    setHint(link ? t("Liên kết chưa có tọa độ. Mở Google Maps rồi sao chép URL đầy đủ.") : "");
  }

  return (
    <section className="ct-step">
      <h2>
        <span>3</span>
        {t("Vị trí trên bản đồ")}
      </h2>
      <div className="form-grid">
        <LocationFields
          lat={values.lat}
          lng={values.lng}
          required
          onChange={(lat, lng) => {
            change({ lat, lng });
            setHint("");
          }}
        />
        <details className="wide ct-map-link">
          <summary>{t("Dán liên kết Google Maps")}</summary>
          <label>
            <input
              type="text"
              aria-label={t("Liên kết Google Maps")}
              placeholder={t("https://maps.google.com/…")}
              onChange={(e) => readMapsLink(e.target.value)}
            />
          </label>
          {hint && <small role="status">{hint}</small>}
        </details>
      </div>
    </section>
  );
}
