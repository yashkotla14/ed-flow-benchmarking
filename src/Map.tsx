import { useState } from "react";
import shapes from "./map.json";
import { type Row, type Meta, format, unit } from "./data";
const colors = ["#def5f0", "#8cd3c5", "#41ada7", "#107579", "#073e50"];
export function StateMap({
  rows,
  state,
  pick,
  m,
}: {
  rows: Row[];
  state: string;
  pick: (s: string) => void;
  m: Meta;
}) {
  const [hover, show] = useState("");
  const cuts = unit(m) === "%" ? [1, 2, 3, 4] : [130, 155, 180, 205];
  const areas = shapes
    .map((s) => {
      const local = rows.filter((r) => r.state === s.code);
      const values = local
        .flatMap((r) => (r.gap == null ? [] : [r.score!]))
        .sort((a, b) => a - b);
      const n = values.length;
      const median = n
        ? (values[Math.floor(n / 2)] + values[Math.floor((n - 1) / 2)]) / 2
        : null;
      return {
        ...s,
        median,
        label:
          s.name +
          " · " +
          format(median, m) +
          " · " +
          n +
          " of " +
          local.length +
          " comparable",
      };
    })
    .sort((a, b) => Number(a.code === state) - Number(b.code === state));
  return (
    <section className="map">
      <h2>Across the United States</h2>
      <p>Median of comparable hospital values by state</p>
      <svg
        viewBox="36 19 648 412"
        aria-label="Choose a state or use the location menu"
        onMouseLeave={() => show("")}
      >
        <defs>
          <pattern
            id="missing"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <rect width="8" height="8" fill="#f7f9fc" />
            <path
              d="M-1 1L1 -1M-1 9L9 -1M7 9L9 7"
              stroke="#69788a"
              strokeWidth="2"
            />
          </pattern>
        </defs>
        {areas.map(({ code, path, point, median, label }) => (
          <g
            key={code}
            className={state === code ? "active" : ""}
            onMouseEnter={() => show(code)}
            onClick={() => pick(code)}
            aria-label={label}
          >
            {state === code && <path className="halo" d={path} fill="none" />}
            <path
              className="region"
              d={path}
              fill={
                median == null
                  ? "url(#missing)"
                  : colors[cuts.filter((c) => median >= c).length]
              }
            />
            {!["RI", "CT", "DC", "MD", "DE", "NJ", "VT", "NH", "MA"].includes(
              code,
            ) && (
              <text
                className={median == null ? "unavailable" : undefined}
                x={point[0]}
                y={point[1] + 4}
                fill={median != null && median >= cuts[2] ? "white" : "#0c2033"}
              >
                {code}
              </text>
            )}
          </g>
        ))}
      </svg>
      <div className="scale">
        {colors.map((c, i) => (
          <span style={{ borderColor: c }} key={c}>
            {i === 0
              ? "< " + cuts[0]
              : i === 4
                ? cuts[3] + "+"
                : cuts[i - 1] + "–<" + cuts[i]}
          </span>
        ))}
        <small>{unit(m)}</small>
      </div>
      <div className="mapnote">
        {areas.find((s) => s.code === (hover || state))?.label ||
          "Select a state to narrow the hospital list"}{" "}
        · <span className="hatch" aria-hidden="true" /> No data
      </div>
    </section>
  );
}
