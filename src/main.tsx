import { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  Search,
  RotateCcw,
  Link2,
  Download,
  ArrowRight,
  BookOpen,
  Star,
} from "lucide-react";
import catalog from "./catalog.json";
import shapes from "./map.json";
import { type Key, type Row, useFile, dates, download } from "./data";
import { StateMap } from "./Map";
import { Chart } from "./Chart";
import { Evidence } from "./Evidence";
import "./style.css";
const keys = Object.keys(catalog) as Key[];
const defaults = {
  state: "",
  period: keys[0],
  volume: "",
  q: "",
  id: "",
  page: "0",
  saved: "",
};
const albany = {
  state: "NY",
  period: "OP_22-2026-11-12",
  id: "330013",
} as const;
const albanyUrl = "?" + new URLSearchParams(albany);
function read() {
  const params = new URLSearchParams(location.search);
  const f = { ...defaults };
  for (const key of Object.keys(f) as (keyof typeof f)[])
    Object.assign(f, { [key]: params.get(key) || defaults[key] });
  if (!keys.includes(f.period)) f.period = keys[0];
  return f;
}
function App() {
  const [f, set] = useState(read),
    [stars, save] = useState<string[]>(() =>
      f.saved
        ? f.saved
            .split(",")
            .filter((x) => /^\d{6}$/.test(x))
            .slice(0, 3)
        : JSON.parse(sessionStorage.stars || "[]"),
    );
  const [shared, share] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    window.onpopstate = () => {
      set(read());
      share(false);
    };
  }, []);
  function change(patch: Partial<typeof f>) {
    const next = { ...f, id: "", page: "0", ...patch };
    const params = new URLSearchParams(next);
    for (const [key, value] of Object.entries(next))
      if (!value) params.delete(key);
    history[patch.q !== undefined ? "replaceState" : "pushState"](
      {},
      "",
      "?" + params,
    );
    set(next);
    share(false);
  }
  const all = useFile<Row[]>(f.period),
    m = catalog[f.period],
    rate = m.metric === "OP_22";
  const filtered = (all || []).filter(
    (r) =>
      (!f.volume || r.volume === f.volume) &&
      (!f.saved || f.saved.split(",").includes(r.id)) &&
      [r.hospital, r.city, r.id]
        .join(" ")
        .toLowerCase()
        .includes(f.q.trim().toLowerCase()),
  );
  const rows = filtered.filter((r) => !f.state || r.state === f.state);
  const featured = rows.findIndex((r) => r.id === albany.id);
  if (featured > 0) rows.unshift(...rows.splice(featured, 1));
  const selected = rows.find((r) => r.id === f.id);
  const page = Math.min(
    Math.max(0, Math.floor(Number(f.page) || 0)),
    Math.max(0, Math.ceil(rows.length / 5) - 1),
  );
  const place = shapes.find((s) => s.code === f.state)?.name || "U.S.";
  function toggle(id: string) {
    const next = stars.includes(id)
      ? stars.filter((x) => x !== id)
      : [...stars, id];
    sessionStorage.stars = JSON.stringify(next);
    save(next);
    if (f.saved) change({ saved: next.join(",") || "empty" });
  }
  return (
    <>
      <header>
        <nav>
          <Activity />
          <strong>ED Flow Review</strong>
          <span>CMS release · {m.vintage}</span>
          <button onClick={() => dialog.current?.showModal()}>
            <BookOpen />
            Methods
          </button>
        </nav>
      </header>
      <main>
        <div className="hero">
          <div>
            <h1>Which hospitals warrant a closer look?</h1>
            <p>
              {rate
                ? "Compare the share of emergency patients who left before being seen. Gaps are in percentage points (pp)."
                : "Compare median stays from arrival to departure for discharged patients. These are historical figures."}
            </p>
          </div>
          <a className="primary" href={albanyUrl}>
            New York walkthrough <ArrowRight size={16} />
          </a>
        </div>
        {Object.entries(defaults).every(
          ([key, value]) => f[key as keyof typeof f] === value,
        ) && (
          <aside className="finding" aria-labelledby="finding-title">
            <div>
              <h2 id="finding-title">Albany improved, but the gap remained.</h2>
              <p>
                At Albany Medical Center Hospital, <strong>5%</strong> of
                emergency patients left before being seen in 2024, down from{" "}
                <strong>6%</strong> in 2023. The median at similar U.S.
                hospitals was <strong>2%</strong> in both years.
              </p>
            </div>
            <a href={albanyUrl}>
              See the evidence and what to check next <ArrowRight size={16} />
            </a>
          </aside>
        )}
        <div className="filters">
          <label>
            Location
            <select
              value={f.state}
              onChange={(e) => change({ state: e.target.value })}
            >
              <option value="">United States</option>
              {shapes.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Measure
            <select
              value={m.metric}
              onChange={(e) =>
                change({
                  period: keys.find(
                    (k) =>
                      k.startsWith(e.target.value) && k.endsWith(m.vintage),
                  )!,
                })
              }
            >
              <option value="OP_18b">
                Time spent in the emergency department
              </option>
              <option value="OP_22">Left before being seen</option>
            </select>
          </label>
          <label>
            Reporting period
            <select
              value={f.period}
              onChange={(e) => change({ period: e.target.value as Key })}
            >
              {keys
                .filter((k) => k.startsWith(m.metric))
                .map((k) => (
                  <option key={k} value={k}>
                    {dates(catalog[k])}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Visit volume
            <select
              value={f.volume}
              onChange={(e) => change({ volume: e.target.value })}
            >
              <option value="">All volumes</option>
              {["low", "medium", "high", "very high"].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Find a hospital
            <div className="search">
              <Search />
              <input
                type="search"
                value={f.q}
                placeholder="Name, city or ID"
                onChange={(e) => change({ q: e.target.value })}
              />
            </div>
          </label>
        </div>
        <div className="actions">
          <span>
            {all
              ? rows.filter((r) => r.gap != null).length.toLocaleString() +
                " of " +
                rows.length.toLocaleString() +
                " hospitals comparable"
              : "Loading…"}
          </span>
          <button
            aria-pressed={!!f.saved}
            onClick={() =>
              change({ saved: f.saved ? "" : stars.join(",") || "empty" })
            }
          >
            <Star />
            Starred {stars.length}/3
          </button>
          <button onClick={() => change(defaults)}>
            <RotateCcw />
            Reset
          </button>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href);
                share(true);
              } catch {
                prompt("Copy this link", location.href);
              }
            }}
          >
            <Link2 />
            {shared ? "Copied" : "Share"}
          </button>
          <button disabled={!rows.length} onClick={() => download(rows, m)}>
            <Download />
            CSV
          </button>
        </div>
        {all ? (
          <div className="layout">
            <StateMap
              rows={filtered}
              state={f.state}
              pick={(state) => change({ state })}
              m={m}
            />
            <Chart
              {...{ rows, m, page, stars, toggle, place }}
              selected={f.id}
              choose={(r) => change({ id: r.id, page: String(page) })}
              move={(p) => change({ page: String(p) })}
            />
            {selected && (
              <Evidence
                key={selected.id}
                k={f.period}
                r={selected}
                close={() => {
                  change({ page: String(page) });
                  document
                    .querySelector<HTMLButtonElement>(".chosen .row")
                    ?.focus();
                }}
              />
            )}
          </div>
        ) : (
          <p>
            {all === null
              ? "Data unavailable. Reload to retry."
              : "Loading hospital comparisons…"}
          </p>
        )}
        <p className="note">
          {rate
            ? "Share of patients who left before being seen. Gaps use percentage points (pp)."
            : "Median time from arrival to departure for discharged patients, excluding transfers and psychiatric or mental health visits."}{" "}
          A positive gap means a higher value than the nationwide peer median.
          State filters keep U.S. peers fixed.
        </p>
      </main>
      <dialog ref={dialog}>
        <button className="close" onClick={() => dialog.current?.close()}>
          Close
        </button>
        <h2>How to read this review</h2>
        <p>
          Centers for Medicare & Medicaid Services (CMS) · {m.metric} ·{" "}
          {dates(m)}. {m.description}
        </p>
        <p>
          In this release, {all?.length.toLocaleString()} acute-care emergency
          hospitals appear in the measure file,{" "}
          {all?.filter((r) => r.score != null).length.toLocaleString()} have
          unfootnoted scores and{" "}
          {all
            ?.filter((r) => r.score != null && r.volume)
            .length.toLocaleString()}{" "}
          have both scores and volume. Of these,{" "}
          {all?.filter((r) => r.gap != null).length.toLocaleString()} clear the
          peer minimum.
        </p>
        <p>
          We match acute-care hospitals with emergency services in the 50 states
          and D.C. by CMS visit volume ({m.volume_year}). Each peer counts once.
          We subtract the median of at least 20 other hospitals in the same
          release and period. Missing, footnoted and unknown-volume records
          cannot contribute to gaps.
        </p>
        <p>
          We look for a gap of at least {m.threshold}
          {rate ? " percentage point" : " minutes"} across two non-overlapping
          years with unchanged wording and volume group. This review prompt
          offers no statistical proof. Stay wording changed in May 2026, so we
          withhold persistence across that change.
        </p>
        <p>
          Albany is pinned first when available. Other hospitals appear
          alphabetically. Stars last for this tab only. State shading reflects
          matching comparable hospitals, even when coverage is sparse.
        </p>
        <a href="https://data.cms.gov/provider-data/dataset/yv7e-xc69">
          CMS measures
        </a>{" "}
        ·{" "}
        <a href="https://data.cms.gov/provider-data/dataset/xubh-q36u">
          Hospital profiles
        </a>{" "}
        ·{" "}
        <a href="https://data.cms.gov/provider-data/archived-data/hospitals">
          Archives
        </a>{" "}
        · Census 2024 boundaries
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
