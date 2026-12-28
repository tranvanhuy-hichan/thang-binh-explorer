"use client";
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { sample, windVector } from "@/modules/tien-ich/weather-grid";

const AREA_PER_PARTICLE = 800;
const MAX_PARTICLES = 700;
const MAX_AGE = 90;
/** Số điểm ảnh một hạt đi được mỗi khung hình ứng với 1 km/h. */
const PIXELS_PER_KMH = 0.05;
/** Phần vệt cũ giữ lại sau mỗi khung hình. */
const TRAIL = 0.93;

type Particle = { x: number; y: number; age: number };
type Field = { u: number[]; v: number[] };

function toField(speed: number[], direction: number[]): Field {
  const vectors = speed.map((value, i) => windVector(value, direction[i]));
  return { u: vectors.map((vector) => vector.u), v: vectors.map((vector) => vector.v) };
}

/** Hạt gió chạy trên một khung vẽ đè lên bản đồ. */
export default function WindLayer({ speed, direction }: { speed: number[]; direction: number[] }) {
  const map = useMap();
  // Đổi mốc thời gian chỉ thay trường gió, các hạt đang bay giữ nguyên.
  const field = useRef<Field>({ u: [], v: [] });
  useEffect(() => {
    field.current = toField(speed, direction);
  }, [speed, direction]);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.className = "wm-wind";
    // Lớp riêng nằm trên lớp màu nhưng dưới tên xã, ghim và ô thông tin.
    const pane = map.getPane("wind") ?? map.createPane("wind");
    pane.appendChild(canvas);
    const context = canvas.getContext("2d")!;
    const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let particles: Particle[] = [];
    let frame = 0;

    const spawn = (): Particle => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      age: Math.floor(Math.random() * MAX_AGE),
    });

    function step() {
      context.globalCompositeOperation = "destination-in";
      context.fillStyle = `rgba(0,0,0,${TRAIL})`;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.globalCompositeOperation = "source-over";
      context.beginPath();
      for (const particle of particles) {
        const { lat, lng } = map.containerPointToLatLng([particle.x, particle.y]);
        const u = sample(field.current.u, lat, lng);
        const v = sample(field.current.v, lat, lng);
        particle.age++;
        if (u === null || v === null || particle.age > MAX_AGE) {
          Object.assign(particle, spawn(), { age: 0 });
          continue;
        }
        context.moveTo(particle.x, particle.y);
        particle.x += u * PIXELS_PER_KMH;
        particle.y -= v * PIXELS_PER_KMH;
        context.lineTo(particle.x, particle.y);
      }
      context.stroke();
      if (!isStill) frame = requestAnimationFrame(step);
    }

    function reset() {
      cancelAnimationFrame(frame);
      const size = map.getSize();
      canvas.width = size.x;
      canvas.height = size.y;
      // Lớp của bản đồ trôi theo khi kéo, nên đặt lại khung vẽ vào đúng góc màn hình.
      L.DomUtil.setPosition(canvas, map.containerPointToLayerPoint([0, 0]));
      context.strokeStyle = "rgba(255,255,255,.8)";
      context.lineWidth = 1.2;
      const count = Math.min(MAX_PARTICLES, Math.round((size.x * size.y) / AREA_PER_PARTICLE));
      particles = Array.from({ length: count }, spawn);
      step();
    }

    // Hạt tính theo tọa độ màn hình, nên khi kéo hay phóng thì xóa và thả lại.
    const clear = () => {
      cancelAnimationFrame(frame);
      context.clearRect(0, 0, canvas.width, canvas.height);
    };
    map.on("movestart zoomstart", clear);
    map.on("moveend resize", reset);
    reset();
    return () => {
      cancelAnimationFrame(frame);
      map.off("movestart zoomstart", clear);
      map.off("moveend resize", reset);
      canvas.remove();
    };
  }, [map]);
  return null;
}
