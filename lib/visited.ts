"use client";
import { useEffect, useState } from "react";
import { track } from "./track";

const VISITED_KEY = "tb-visited-v1";
const REACTION_KEY = "tb-reactions-v1";

function readList(key: string): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}

export function useVisitedPlaces() {
  const [visited, setVisited] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setVisited(readList(VISITED_KEY));
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("tb-visited-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("tb-visited-change", sync);
    };
  }, []);

  function toggleVisited(id: string) {
    const current = readList(VISITED_KEY);
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    if (!current.includes(id)) track("checkin", id);
    setVisited(next);
    try {
      localStorage.setItem(VISITED_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("tb-visited-change"));
    } catch {}
  }

  return { visited, toggleVisited };
}

export type ReactionKey = "want" | "worth" | "tasty";

export function usePlaceReactions(placeId: string) {
  const [picked, setPicked] = useState<ReactionKey[]>([]);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(REACTION_KEY) || "{}");
      const list = Array.isArray(raw?.[placeId]) ? raw[placeId] : [];
      setPicked(list.filter((k: unknown): k is ReactionKey => k === "want" || k === "worth" || k === "tasty"));
    } catch {
      setPicked([]);
    }
  }, [placeId]);

  function toggleReaction(key: ReactionKey) {
    let next: ReactionKey[] = [];
    try {
      const raw = JSON.parse(localStorage.getItem(REACTION_KEY) || "{}");
      const current: ReactionKey[] = Array.isArray(raw?.[placeId]) ? raw[placeId] : [];
      next = current.includes(key)
        ? current.filter((k) => k !== key)
        : [...current, key];
      raw[placeId] = next;
      if (!current.includes(key)) track(key, placeId);
      localStorage.setItem(REACTION_KEY, JSON.stringify(raw));
    } catch {
      next = picked.includes(key) ? picked.filter((k) => k !== key) : [...picked, key];
    }
    setPicked(next);
  }

  return { picked, toggleReaction };
}
