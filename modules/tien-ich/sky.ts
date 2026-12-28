import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Sun } from "lucide-react";

/** Mã thời tiết của Open-Meteo sang nhãn và biểu tượng; dùng được ở cả máy chủ và trình duyệt. */
export function skyOf(code: number) {
  if (code === 0) return { label: "Trời quang", Icon: Sun };
  if (code <= 2) return { label: "Ít mây", Icon: CloudSun };
  if (code === 3) return { label: "Nhiều mây", Icon: Cloud };
  if (code <= 48) return { label: "Sương mù", Icon: CloudFog };
  if (code <= 57) return { label: "Mưa phùn", Icon: CloudDrizzle };
  if (code >= 95) return { label: "Dông", Icon: CloudLightning };
  return { label: "Có mưa", Icon: CloudRain };
}
