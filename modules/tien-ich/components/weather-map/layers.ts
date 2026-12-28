type Stop = [value: number, red: number, green: number, blue: number, alpha: number];

export const LAYERS = {
  wind: {
    label: "Gió",
    unit: "km/h",
    stops: [
      [0, 110, 100, 190, 225],
      [8, 60, 120, 190, 225],
      [15, 45, 160, 160, 225],
      [25, 70, 175, 70, 225],
      [35, 180, 180, 50, 230],
      [50, 225, 130, 45, 235],
      [75, 200, 45, 70, 240],
      [110, 140, 30, 150, 245],
    ],
  },
  rain: {
    label: "Mưa",
    unit: "mm/3h",
    stops: [
      [0, 100, 125, 155, 190],
      [0.5, 80, 160, 210, 215],
      [5, 40, 110, 220, 230],
      [15, 90, 70, 200, 235],
      [30, 160, 45, 175, 240],
      [60, 215, 35, 90, 245],
    ],
  },
  temperature: {
    label: "Nhiệt độ",
    unit: "°C",
    stops: [
      [0, 120, 110, 200, 220],
      [12, 60, 120, 200, 220],
      [20, 45, 165, 165, 220],
      [24, 90, 175, 80, 220],
      [28, 225, 185, 50, 225],
      [32, 230, 120, 45, 230],
      [37, 195, 40, 45, 240],
    ],
  },
} as const satisfies Record<string, { label: string; unit: string; stops: readonly Stop[] }>;

export type LayerKey = keyof typeof LAYERS;

/** Màu RGBA của một giá trị, pha giữa hai mốc kề nhau. */
export function colorOf(layer: LayerKey, value: number): number[] {
  const stops: readonly Stop[] = LAYERS[layer].stops;
  const upper = stops.findIndex(([limit]) => limit >= value);
  if (upper === 0) return stops[0].slice(1);
  if (upper < 0) return stops[stops.length - 1].slice(1);
  const [from, ...low] = stops[upper - 1];
  const [to, ...high] = stops[upper];
  const share = (value - from) / (to - from);
  return low.map((channel, i) => Math.round(channel + (high[i] - channel) * share));
}

export function legendGradient(layer: LayerKey): string {
  const colors = LAYERS[layer].stops.map(([, red, green, blue]) => `rgb(${red},${green},${blue})`);
  return "linear-gradient(to right," + colors.join(",") + ")";
}
