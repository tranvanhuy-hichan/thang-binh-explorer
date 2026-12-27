"use client";
import { useState } from "react";
import LocationFields from "@/modules/ban-do/components/LocationFields";
import { parseMapsURL } from "@/shared/lib/geo";
import { text, type State } from "./state";

type Props = { label: string; state: State; set: (update: (state: State) => State) => void };

export default function LocationInput({ label, state, set }: Props) {
  const [link, setLink] = useState("");
  return (
    <div className="af-wide af-location">
      <b>{label}</b>
      <label>
        Dán link Google Maps để lấy tọa độ
        <input
          value={link}
          placeholder="https://maps.google.com/…"
          onChange={(e) => {
            setLink(e.target.value);
            const c = parseMapsURL(e.target.value);
            if (c) set((s) => ({ ...s, vi: { ...s.vi, lat: c[0].toFixed(6), lng: c[1].toFixed(6) } }));
          }}
        />
      </label>
      <div className="af-latlng">
        <LocationFields
          lat={text(state.vi.lat)}
          lng={text(state.vi.lng)}
          onChange={(lat, lng) => set((s) => ({ ...s, vi: { ...s.vi, lat, lng } }))}
        />
      </div>
    </div>
  );
}
