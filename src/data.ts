import catalog from "./catalog.json";
import { useState, useEffect } from "react";
export type Key = keyof typeof catalog;
export type Meta = (typeof catalog)[Key];
type Value = number | null;
export type Row = {
  id: string;
  hospital: string;
  city: string;
  state: string;
  volume: string | null;
  score: Value;
  status: string;
  n: Value;
  reference: Value;
  q1: Value;
  q3: Value;
  gap: Value;
  signal: string;
};
export type Detail = {
  raw: string;
  sample: string | null;
  footnote: string | null;
  national: Value;
  prior: string | null;
  previous: Value;
  prior_gap: Value;
  prior_volume: string | null;
  at50: boolean | null;
  pooled: boolean | null;
  prior_pooled: boolean | null;
  prior_at50: boolean | null;
};
export function useFile<T>(file: string) {
  const [result, set] = useState<{ file: string; data: T | null }>();
  useEffect(() => {
    const c = new AbortController();
    fetch("/v1/" + file + ".json", { signal: c.signal })
      .then((res) => res.json())
      .then((data) => set({ file, data }))
      .catch(() => {
        if (!c.signal.aborted) set({ file, data: null });
      });
    return () => c.abort();
  }, [file]);
  return result?.file === file ? result.data : undefined;
}
export const unit = (m: Meta) => (m.metric === "OP_22" ? "%" : " min");
export const format = (x: Value, m: Meta, gap = false) =>
  x == null
    ? "—"
    : (gap && x > 0 ? "+" : "") +
      x +
      (gap && unit(m) === "%" ? " pp" : unit(m));
export const dates = (m: Meta) => "Jan 1 – Dec 31, " + m.start_date.slice(0, 4);
export function download(rows: Row[], m: Meta) {
  const data = rows.map((r) => ({
    ...r,
    ...m,
    unit: unit(m),
    gap_unit: unit(m) === "%" ? "percentage points" : "minutes",
  }));
  const quote = (x: unknown) =>
    '"' + String(x ?? "").replaceAll('"', '""') + '"';
  const csv = [Object.keys(data[0]), ...data.map((r) => Object.values(r))]
    .map((line) => line.map(quote).join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = m.metric + "-" + m.vintage + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
