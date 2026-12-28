"use client";
import { useState } from "react";
import { Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";

/** Từ mức phóng này mới hiện thêm các thành phố phụ, kẻo chữ đè lên nhau. */
const DETAIL_ZOOM = 6.5;

type City = { name: string; at: [number, number]; isMajor?: boolean };

const CITIES: City[] = [
  { name: "Hà Nội", at: [21.03, 105.85], isMajor: true },
  { name: "TP. Hồ Chí Minh", at: [10.78, 106.7], isMajor: true },
  { name: "Hải Phòng", at: [20.86, 106.68] },
  { name: "Vinh", at: [18.68, 105.68] },
  { name: "Huế", at: [16.46, 107.59] },
  { name: "Quy Nhơn", at: [13.78, 109.22] },
  { name: "Nha Trang", at: [12.24, 109.19] },
  { name: "Buôn Ma Thuột", at: [12.67, 108.05] },
  { name: "Cần Thơ", at: [10.03, 105.78] },
  { name: "Cà Mau", at: [9.18, 105.15] },
  { name: "Viêng Chăn", at: [17.97, 102.6] },
  { name: "Băng Cốc", at: [13.75, 100.5], isMajor: true },
  { name: "Phnôm Pênh", at: [11.56, 104.92] },
  { name: "Manila", at: [14.6, 120.98], isMajor: true },
  { name: "Hồng Kông", at: [22.3, 114.17], isMajor: true },
  { name: "Đài Bắc", at: [25.04, 121.56], isMajor: true },
  { name: "Tokyo", at: [35.68, 139.69], isMajor: true },
  { name: "Thượng Hải", at: [31.23, 121.47], isMajor: true },
  { name: "Bắc Kinh", at: [39.9, 116.4], isMajor: true },
  { name: "Singapore", at: [1.35, 103.82], isMajor: true },
  { name: "Jakarta", at: [-6.2, 106.85], isMajor: true },
  { name: "Yangon", at: [16.84, 96.17], isMajor: true },
  { name: "Kolkata", at: [22.57, 88.36], isMajor: true },
];

/** Tên thành phố kèm số của lớp đang xem. */
export default function CityLabels({ read }: { read: (lat: number, lng: number) => string }) {
  const [zoom, setZoom] = useState<number | null>(null);
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  const isClose = (zoom ?? map.getZoom()) >= DETAIL_ZOOM;
  return CITIES.filter((city) => city.isMajor || isClose).map((city) => (
    <Marker
      key={city.name}
      position={city.at}
      interactive={false}
      keyboard={false}
      icon={L.divIcon({
        className: "wm-city",
        iconSize: [0, 0],
        // Tên đều là hằng số trong file này, số là chuỗi tự dựng, không có dữ liệu người dùng.
        html: `<span><b>${city.name}</b>${read(...city.at)}</span>`,
      })}
    />
  ));
}
