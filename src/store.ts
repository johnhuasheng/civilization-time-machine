import { create } from "zustand";
import { MIN, MAX, type Lang, type Point } from "./data/catalog";
import { type Layer } from "./data/exhibits";
export type Panel =
  | "archive"
  | "events"
  | "tours"
  | "detail"
  | "event"
  | "sources"
  | "site"
  | "shape"
  | null;
export type Mode = "terrain" | "satellite" | "antique";
interface Atlas {
  year: number;
  lang: Lang;
  layers: Layer[];
  mode: Mode;
  quality: "standard" | "high";
  play: boolean;
  speed: number;
  focus: { point: Point; nonce: number };
  zoom: { factor: number; nonce: number };
  selected: string;
  panel: Panel;
  day: boolean;
  set: (
    patch: Partial<Omit<Atlas, "set" | "jump" | "fly" | "toggle" | "magnify">>,
  ) => void;
  jump: (year: number, prelude?: boolean) => void;
  fly: (p: Point) => void;
  toggle: (i: Layer) => void;
  magnify: (factor: number) => void;
}
export const useAtlas = create<Atlas>((set) => ({
  year: 117,
  lang: "zh",
  layers: ["borders", "cities", "land", "sea"],
  mode: "terrain",
  quality: "high",
  play: false,
  speed: 1,
  selected: "rome",
  panel: null,
  day: true,
  focus: { point: [22, 29], nonce: 0 },
  zoom: { factor: 1, nonce: 0 },
  set: (p) => set(p),
  jump: (y, prelude) => {
    if (!Number.isFinite(y) || y === 0) return;
    set({
      year: Math.max(prelude ? -100000 : MIN, Math.min(MAX, Math.round(y))),
    });
  },
  fly: (p) => set((s) => ({ focus: { point: p, nonce: s.focus.nonce + 1 } })),
  magnify: (factor) =>
    set((s) => ({ zoom: { factor, nonce: s.zoom.nonce + 1 } })),
  toggle: (i) =>
    set((s) => ({
      layers: s.layers.includes(i)
        ? s.layers.filter((l) => l !== i)
        : [...s.layers, i],
    })),
}));
