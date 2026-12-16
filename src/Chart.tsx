import { ChevronRight, ChevronLeft, Star } from "lucide-react";
import { type Row, type Meta, format, unit, dates } from "./data";
export function Chart({
  rows,
  selected,
  m,
  choose,
  page,
  move,
  stars,
  toggle,
  place,
}: {
  rows: Row[];
  selected: string;
  m: Meta;
  choose: (r: Row) => void;
  page: number;
  move: (n: number) => void;
  stars: string[];
  toggle: (id: string) => void;
  place: string;
}) {
  const visible = rows.slice(page * 5, page * 5 + 5);
  const step = unit(m) === "%" ? 2 : 100;
  const max =
    Math.ceil(
      Math.max(step * 3, ...visible.flatMap((r) => [r.score || 0, r.q3 || 0])) /
        step,
    ) * step;
  const pos = (v: number) => (100 * v) / max + "%";
  return (
    <section className="chart">
      <h2>{place} hospitals</h2>
      <p>
        {rows[0]?.gap != null ? (
          <>
            {rows[0].hospital} · {format(rows[0].score, m)} vs{" "}
            {format(rows[0].reference, m)} at similar U.S. hospitals
          </>
        ) : (
          "Similar U.S. hospitals share a visit volume category."
        )}
      </p>
      <div className="legend">
        <span>
          <i />
          Hospital
        </span>
        <span>
          <b />
          Peer median by volume
        </span>
        <span>
          <em />
          Middle 50%
        </span>
      </div>
      <div className="grid axis">
        <span>Hospital</span>
        <div>
          {[0, 0.5, 1].map((v) => (
            <small key={v} style={{ left: pos(v * max) }}>
              {v * max}
              {unit(m)}
            </small>
          ))}
        </div>
        <span>Gap{unit(m) === "%" ? " (pp)" : ""}</span>
      </div>
      {!rows.length && (
        <p role="status">
          No hospitals match. Try a different name or reset filters.
        </p>
      )}
      {visible.map((r) => (
        <div
          key={r.id}
          className={"line " + (selected === r.id ? "chosen" : "")}
        >
          <button
            className="star"
            aria-label={"Star " + r.hospital}
            aria-pressed={stars.includes(r.id)}
            disabled={stars.length >= 3 && !stars.includes(r.id)}
            onClick={() => toggle(r.id)}
          >
            <Star size={16} />
          </button>
          <button
            className="grid row"
            aria-expanded={selected === r.id}
            onClick={() => choose(r)}
            title={
              r.hospital +
              " · " +
              format(r.score, m) +
              " vs " +
              format(r.reference, m) +
              " · " +
              dates(m)
            }
          >
            <span>
              {r.hospital}
              <small>
                {r.city}, {r.state} · {format(r.score, m)}
              </small>
            </span>
            <div
              className="plot"
              aria-label={
                r.gap != null
                  ? "Peer median " +
                    format(r.reference, m) +
                    ", middle half " +
                    format(r.q1, m) +
                    " to " +
                    format(r.q3, m)
                  : undefined
              }
            >
              {r.gap != null ? (
                <>
                  <em style={{ left: pos(r.q1!), width: pos(r.q3! - r.q1!) }} />
                  <b style={{ left: pos(r.reference!) }} />
                  <i style={{ left: pos(r.score!) }} />
                </>
              ) : (
                <small>{r.score == null ? r.status : "No comparison"}</small>
              )}
            </div>
            <strong>
              {format(r.gap, m, true)}
              <ChevronRight size={15} />
            </strong>
          </button>
        </div>
      ))}
      <footer>
        <span>
          {rows.length ? page * 5 + 1 : 0}–{page * 5 + visible.length} of{" "}
          {rows.length.toLocaleString()} · Select for evidence
        </span>
        <button
          disabled={!page}
          aria-label="Previous hospitals"
          onClick={() => move(page - 1)}
        >
          <ChevronLeft />
        </button>
        <button
          disabled={(page + 1) * 5 >= rows.length}
          aria-label="Next hospitals"
          onClick={() => move(page + 1)}
        >
          <ChevronRight />
        </button>
      </footer>
    </section>
  );
}
