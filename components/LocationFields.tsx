"use client";
import { useT } from "@/lib/i18n/client";

import { useState } from "react";
import { MapPinned } from "lucide-react";
import { coordinates } from "@/lib/geo";
import { LocationPickerModal } from "@/components/map/MapWrapper";

export default function LocationFields({
  lat,
  lng,
  onChange,
  required = false,
}: {
  lat: string;
  lng: string;
  onChange: (lat: string, lng: string) => void;
  required?: boolean;
}) {
  const t = useT();

  const [open, setOpen] = useState(false);
  const point: [number, number] | null = lat && lng && coordinates(+lat, +lng) ? [+lat, +lng] : null;

  return (
    <>
      <label>
        {t("Vĩ độ")}
        {required && " *"}
        <input
          name="lat"
          type={required ? "number" : "text"}
          inputMode="decimal"
          step="any"
          min={-90}
          max={90}
          required={required}
          value={lat}
          onChange={(e) => onChange(e.target.value, lng)}
        />
      </label>
      <label>
        {t("Kinh độ")}
        {required && " *"}
        <input
          name="lng"
          type={required ? "number" : "text"}
          inputMode="decimal"
          step="any"
          min={-180}
          max={180}
          required={required}
          value={lng}
          onChange={(e) => onChange(lat, e.target.value)}
        />
      </label>
      <button type="button" className="btn ct-locate wide" onClick={() => setOpen(true)}>
        <MapPinned size={17} /> {t("Định vị")}
      </button>
      {open && (
        <LocationPickerModal
          open={open}
          point={point}
          onClose={() => setOpen(false)}
          onConfirm={([a, b]) => {
            onChange(a.toFixed(6), b.toFixed(6));
            setOpen(false);
          }}
        />
      )}
    </>
  );
}
