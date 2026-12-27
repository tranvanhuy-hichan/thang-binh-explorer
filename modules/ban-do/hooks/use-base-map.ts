import { useEffect, useState } from "react";
import { baseStyles, type BaseKey } from "@/modules/ban-do/components/base";

const BASE_KEY = "tb-base-v3";
const ROADS_KEY = "tb-roads";

/** Kiểu nền bản đồ và lớp đường, nhớ trên máy người dùng. */
export function useBaseMap() {
  const [base, setBase] = useState<BaseKey>("outdoors");
  const [hasRoads, setHasRoads] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(BASE_KEY);
      if (baseStyles.some((style) => style.key === stored)) setBase(stored as BaseKey);
      setHasRoads(localStorage.getItem(ROADS_KEY) !== "off");
    } catch {}
  }, []);

  function save(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }

  function pickBase(next: BaseKey) {
    setBase(next);
    save(BASE_KEY, next);
  }

  function pickRoads(next: boolean) {
    setHasRoads(next);
    save(ROADS_KEY, next ? "on" : "off");
  }

  return { base, hasRoads, pickBase, pickRoads };
}
