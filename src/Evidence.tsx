import { useEffect, useRef } from "react";
import { X, ExternalLink } from "lucide-react";
import {
  format,
  dates,
  unit,
  useFile,
  type Detail,
  type Row,
  type Key,
} from "./data";
import catalog from "./catalog.json";
export function Evidence({
  r,
  k,
  close,
}: {
  r: Row;
  k: Key;
  close: () => void;
}) {
  const m = catalog[k],
    rate = unit(m) === "%";
  const detail = useFile<Record<string, Detail>>(k + "-" + r.state);
  const d = detail?.[r.id],
    prior = Object.values(catalog).find(
      (v) => v.vintage === d?.prior && v.metric === m.metric,
    );
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "start" });
  }, [r.id]);
  const met = (x: boolean | null) =>
    x == null ? "unavailable" : x ? "meets threshold" : "below threshold";
  return (
    <section
      tabIndex={-1}
      ref={panel}
      className="evidence"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <button className="close" aria-label="Close evidence" onClick={close}>
        <X />
      </button>
      <label>
        Hospital evidence · {r.city}, {r.state}
      </label>
      <h2>{r.hospital}</h2>
      <p>
        {dates(m)} · {r.volume || "Unknown"} visit volume ({m.volume_year}) ·{" "}
        {r.n ?? "No"} eligible peers
      </p>
      <div className="numbers">
        {["Hospital", "Similar U.S. hospitals", "Difference"].map((t, i) => (
          <div key={t}>
            {t}
            <strong>
              {format([r.score, r.reference, r.gap][i], m, i === 2)}
            </strong>
          </div>
        ))}
      </div>
      {r.gap != null && (
        <p>
          Middle half of peers · {format(r.q1, m)} to {format(r.q3, m)}
        </p>
      )}
      <div className="brief">
        <div>
          <h3 className={r.signal === "Persistent gap" ? "flag" : ""}>
            {r.signal}
          </h3>
          {r.gap == null ? (
            <p>
              {r.status !== "Reported"
                ? r.status
                : !r.volume
                  ? "No volume category"
                  : "Too few peers"}{" "}
              · No reliable comparison for this period.
            </p>
          ) : (
            <p>
              {r.gap === 0
                ? "The hospital matched the peer median"
                : (rate
                    ? "The share leaving before being seen"
                    : "The median stay") +
                  " was " +
                  Math.abs(r.gap) +
                  (rate
                    ? Math.abs(r.gap) === 1
                      ? " percentage point"
                      : " percentage points"
                    : Math.abs(r.gap) === 1
                      ? " minute"
                      : " minutes") +
                  (r.gap > 0 ? " above" : " below") +
                  " the peer median"}
              . Public totals cannot explain why.
            </p>
          )}
          {prior && d && (
            <p>
              Earlier · {dates(prior)} · {format(d.previous, m)} (
              {format(d.prior_gap, m, true)} vs peers) ·{" "}
              {d.prior_volume || "unknown"} volume
            </p>
          )}
        </div>
        <div>
          <h3>What to check next</h3>
          <p>
            {r.gap == null
              ? "Verify the submission and volume category with the reporting team."
              : rate
                ? "Request arrival and first-contact timestamps by shift, then check how departures before assessment were coded."
                : "Compare arrival, first assessment and discharge timestamps by shift for the same discharged population."}
          </p>
        </div>
      </div>
      {d ? (
        <>
          <details>
            <summary>Source row and sensitivity</summary>
            <p>
              {m.metric} · Facility {r.id} · {dates(m)} · CMS release{" "}
              {m.vintage} · Raw score {d.raw} · Sample{" "}
              {d.sample || "unavailable"} · Footnote {d.footnote || "none"} ·{" "}
              {r.status}
            </p>
            <p>{m.description}</p>
            <p>
              Review threshold +{m.threshold}
              {rate ? " percentage point" : " minutes"} · At 50 peers instead of
              20, {met(d.at50)}. Pooling known volumes gives a median of{" "}
              {format(d.national, m)} ({met(d.pooled)}).
            </p>
            {prior && (
              <p>
                Earlier release {prior.vintage} · 50 peers — {met(d.prior_at50)}{" "}
                · Pooled — {met(d.prior_pooled)} ·{" "}
                <a href={prior.url}>Earlier archive</a>
              </p>
            )}
            <p>
              Find {r.id} and {m.metric} in
              Timely_and_Effective_Care-Hospital.csv inside the ZIP.
            </p>
          </details>
          <a href={m.url}>
            CMS source archive · {m.vintage} <ExternalLink size={14} />
          </a>
        </>
      ) : (
        <p>
          {detail === null
            ? "Evidence unavailable. Reload to retry."
            : "Loading evidence…"}
        </p>
      )}
    </section>
  );
}
