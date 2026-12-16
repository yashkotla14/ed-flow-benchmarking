# ED Flow Review | Engineering and analytics requirements

## Sources and reproducibility

| Source | Role |
| --- | --- |
| [CMS Timely and Effective Care](https://data.cms.gov/provider-data/dataset/yv7e-xc69) | Hospital measures, scores, samples when supplied, footnotes and reporting dates |
| [CMS Hospital General Information](https://data.cms.gov/provider-data/dataset/xubh-q36u) | Facility ID, location, hospital type and emergency services |
| [CMS hospital archives](https://data.cms.gov/provider-data/archived-data/hospitals) | Historical vintages; use manifests where available, not file presence as a reporting signal |
| [CMS measure schedule and definitions](https://data.cms.gov/provider-data/topics/hospitals/measures-and-current-data-collection-periods) | Measure semantics, update cadence, and definition-change checks |
| [U.S. Census cartographic boundaries](https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html) | Simplified U.S. state geography; join on verified state codes |

Record source URL, publication date, fetch time, checksum, archived filename, schema version and transformation version. Retain an immutable input and one reproducible build command. Save raw inputs separately from processed exports. Do not publish patient-level or private data.

## Data model

- `facility_snapshot`: facility ID as a string (preserve leading zeros), snapshot vintage, state, name, type, ED service, and volume category if available in the aligned CMS source.
- `measure_observation`: facility ID, measure ID, measure-definition version, start/end dates, publication vintage, numeric score, raw score, unit, sample when reported, footnote and status. Keep vintages; use as-of selection so later revisions cannot leak into earlier views.
- `benchmark`: measure, definition, window, cohort, eligible facility count, peer median and spread, coverage and snapshot ID.
- `evidence_card`: observation ID, benchmark ID, plain-language flags, evidence references, and data limitations. Carry a stable link back to the downloadable release and exact facility-measure-window keys.

Use SQL joins on Facility ID, not hospital name. Join attributes as of the release where feasible; otherwise mark the vintage gap. Preserve missingness categories: not reported, suppressed, not applicable, unmatched, or invalid. Never convert those values to zero.

## Analysis contract

- Compare the same measure, units, compatible definition and measurement window. Keep the OP-18 subtype fixed for a given comparison. Use a nationwide cohort by ED volume for acute-care hospitals after auditing category coverage and stability; do not infer ED volume from the OP-18 sample.
- Comparison is the selected score minus the unweighted median of eligible peer hospitals, excluding the selected hospital. Report time gaps in minutes and rate gaps in percentage points; an unweighted median describes a typical peer facility, not a typical patient.
- An eligible peer count floor of 20 is a proposed v1 guardrail, subject to the audit. Omit the peer gap if the cohort or measure fails eligibility. Test sensitivity to alternate peer-size cutoffs and cohort definitions; show when the finding changes.
- A persistence flag needs two eligible, non-overlapping observation windows pointing in the same direction above a prespecified, disclosed review threshold. Calendar dates, not publication frequency, determine overlap. Agree on thresholds after the audit, document them before selecting the demo example, and label any flag as an operational review signal, not statistical proof. Do not calculate patient-level uncertainty from aggregated medians without support.
- A state map summarizes eligible hospital values and shows coverage. No imputation for low coverage, no causal interpretation, and no inference about patients currently seeking care.

## Static implementation

1. Python + DuckDB offline: download → validate → normalize → join → benchmark → export versioned, compact JSON/CSV plus simplified map shapes.
2. React + TypeScript + Vite: filter and render in the browser. Separate a small overview bundle from on-demand detail files; load hospital detail by selection. URL parameters preserve state, measure, period, and facility ID. Client-side CSV mirrors the view.
3. Vercel Hobby for the personal portfolio: deploy the static `dist/` build. No functions, backend service, database, runtime credentials, or model calls. Refresh by rerunning the pipeline and redeploying; display data vintage in the header. See [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite) and [Hobby plan](https://vercel.com/docs/plans/hobby).
4. Offline AI brief: feed only validated evidence rows and methodology. Render it after verification; fall back to a deterministic text template on any unsupported claim. Never expose a model key in the browser.

## Tests and release gates

- **Data:** Duplicate conflicts; ID leading zeros; malformed dates and scores; impossible percentages; missing sample; footnoted/suppressed values; unmatched facilities; definition changes; overlapping windows; and revised snapshots. Fail closed on an unexpected schema.
- **Math:** Hand-check medians and gaps for eligible, below-threshold, missing-baseline and no-flag fixtures. Verify a state filter does not silently change nationwide benchmarks. Fixtures are labeled synthetic and never mixed with live data.
- **AI:** Test cases with a clear gap, conflicting metrics, missing data, and overlapping windows. Require every number and direction to match an evidence record; zero fabricated causes, stale claims, or clinical recommendations in the release sample.
- **UX:** Test keyboard selection, mobile layout, filter reset, empty result, chart/map synchronization, restored URL and exported rows. Set an initial transfer budget of 500 KB compressed on the overview (build target); measure a production preview before claiming performance.
