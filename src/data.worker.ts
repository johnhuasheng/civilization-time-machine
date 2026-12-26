import { reigns, polityNames } from "./data/chronology";
import { get, set } from "idb-keyval";
export interface Entry {
  id: string;
  name: string;
  zh: string;
  start: number;
  end: number;
  region: string;
  color: string;
  source: string;
  file: string;
  uncertainty: string;
  publishedStart?: number;
  publishedEnd?: number;
}
export type Shape = {
  type: "Feature";
  properties: Entry;
  geometry: { type: "Polygon" | "MultiPolygon"; coordinates: any };
};
let index: Promise<Entry[]> | undefined;
const memory = new Map<string, Shape>();
async function chunk(row: Entry, base: string) {
  const cacheKey = "ctm-v1:" + row.file;
  let data =
    memory.get(cacheKey) || (await get<Shape>(cacheKey).catch(() => undefined));
  if (!data) {
    const r = await fetch(base + row.file);
    if (!r.ok) throw Error(row.file);
    data = (await r.json()) as Shape;
    await set(cacheKey, data).catch(() => {});
  }
  if (memory.size > 100) memory.clear();
  memory.set(cacheKey, data);
  return data;
}
self.onmessage = async ({ data: { year, seq, base } }) => {
  try {
    index ??= fetch(base + "index.json").then((r) => {
      if (!r.ok) throw Error("index");
      return r.json();
    });
    const rows = (await index).filter(
      (e) =>
        e.start <= year &&
        year <= e.end &&
        (!reigns[e.name] ||
          reigns[e.name].some(
            ([first, last]) => first <= year && year <= last,
          )) &&
        !(year === 117 && e.id === "rome" && e.source !== "awmc"),
    );
    self.postMessage({
      seq,
      shapes: await Promise.all(
        rows.map(async (row) => {
          const f = await chunk(row, base),
            window = reigns[row.name]?.find(
              ([first, last]) => first <= year && year <= last,
            );
          return {
            ...f,
            properties: {
              ...f.properties,
              zh: polityNames[row.name] || row.zh,
              publishedStart: row.start,
              publishedEnd: row.end,
              start: Math.max(row.start, window?.[0] ?? row.start),
              end: Math.min(row.end, window?.[1] ?? row.end),
            },
          };
        }),
      ),
    });
  } catch {
    index = undefined;
    self.postMessage({ seq, shapes: [], error: true });
  }
};
