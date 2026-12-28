"use client";
import { useMemo } from "react";
import { ImageOverlay } from "react-leaflet";
import { GRID_BOUNDS, sample } from "@/modules/tien-ich/weather-grid";
import { colorOf, type LayerKey } from "./layers";

const WIDTH = 384;
const HEIGHT = 300;
const OPACITY = 0.9;

const toMercator = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const fromMercator = (y: number) => ((2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180) / Math.PI;

function paint(layer: LayerKey, values: number[]): string {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) return "";
  const image = context.createImageData(WIDTH, HEIGHT);
  const [[south, west], [north, east]] = GRID_BOUNDS;
  const top = toMercator(north);
  const bottom = toMercator(south);
  for (let y = 0; y < HEIGHT; y++) {
    // Leaflet kéo ảnh theo phép chiếu Mercator, nên các hàng phải cách đều theo Mercator chứ không theo vĩ độ.
    const lat = fromMercator(top - ((top - bottom) * (y + 0.5)) / HEIGHT);
    for (let x = 0; x < WIDTH; x++) {
      const lng = west + ((east - west) * (x + 0.5)) / WIDTH;
      const value = sample(values, lat, lng);
      if (value === null) continue;
      image.data.set(colorOf(layer, value), (y * WIDTH + x) * 4);
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/** Lớp màu phủ trên bản đồ. */
export default function FieldLayer({ layer, values }: { layer: LayerKey; values: number[] }) {
  const url = useMemo(() => paint(layer, values), [layer, values]);
  return <ImageOverlay url={url} bounds={GRID_BOUNDS} opacity={OPACITY} />;
}
