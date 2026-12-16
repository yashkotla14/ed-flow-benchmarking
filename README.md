# ED Flow Review

**Which emergency departments warrant a closer look?** ED Flow Review helps hospital quality teams compare a facility with similar U.S. hospitals, check whether a gap persisted, and decide what local evidence to request next.

[Open the dashboard](https://ed-flow-review.vercel.app/) · [Explore Albany’s evidence](https://ed-flow-review.vercel.app/?state=NY&period=OP_22-2026-11-12&id=330013) · [Watch the 90-second walkthrough](walkthrough.mp4) · [Read the methods](methods.md)

[![National overview showing median emergency department stays by state alongside hospital scores, peer medians and the middle half of peer values](docs/overview.png)](https://ed-flow-review.vercel.app/)

## A New York case worth reviewing

At Albany Medical Center Hospital, the share of patients who left before being seen fell from **6% to 5%**. The median among other very-high-volume U.S. hospitals stayed at **2%**. The improvement narrowed the gap, but the hospital still cleared the review threshold in both years.

| Calendar year | Albany | Peer median | Gap | Other hospitals |
|---|---:|---:|---:|---:|
| 2023 | 6% | 2% | +4 percentage points | 641 |
| 2024 | 5% | 2% | +3 percentage points | 668 |

The finding held when the minimum peer count rose from 20 to 50 and when the analysis pooled hospitals across known visit volumes. The public figures cannot explain the gap. A useful first step is to compare arrival and first-contact timestamps by shift, then check how staff recorded departures before assessment.

[![Albany evidence panel showing the 2024 result, prior year, peer range and suggested follow-up](docs/albany.png)](https://ed-flow-review.vercel.app/?state=NY&period=OP_22-2026-11-12&id=330013)

## Read the dashboard

1. **Choose a measure and period.** The map shades each state by the median of its comparable hospitals. Check the coverage count alongside the value.
2. **Select a state or search for a hospital.** The list narrows while the national peer group stays fixed. The dot marks the hospital, the vertical line marks the peer median, and the band covers the middle 50% of peers.
3. **Open a row.** Check the earlier year, sample, footnotes and sensitivity results. To verify Albany in the source archive, find facility `330013` and measure `OP_22` in `Timely_and_Effective_Care-Hospital.csv`.
4. **Build a shortlist.** Star up to three hospitals in the current tab. Share a filtered link or download all matching rows as CSV. Import facility IDs as text to preserve leading zeros.

## What the data cover

The **November 12, 2026** release from the Centers for Medicare & Medicaid Services (CMS) includes different reporting years for the two measures. Of 4,655 hospitals in the measure file, 2,760 met the facility and geography criteria across all 50 states and Washington, D.C.

| Measure | Reporting period | Comparable hospitals |
|---|---|---:|
| Median time from arrival to departure for eligible discharged patients (OP-18b) | Jan 1 – Dec 31, 2025 | 2,542 of 2,760 |
| Share of emergency department patients who left before being seen (OP-22) | Jan 1 – Dec 31, 2024 | 2,578 of 2,760 |

The stay measure excludes transfers and psychiatric or mental health visits. It covers the visit through departure. These historical summaries cannot predict when a patient will see a clinician or establish overall hospital quality.

### How a gap qualifies for review

**Gap = hospital value − median of other eligible U.S. hospitals.** Each hospital counts once. Peers must match the measure, definition, dates and CMS visit-volume category. The 2024 volume categories apply to both current measures, so volume lags the stay measure by one year.

- **Insufficient data** — Withhold the gap for missing, suppressed, invalid or footnoted scores, unknown volume or fewer than 20 peers. Preserve missing values separately from zero.
- **Persistent gap** — Require at least 30 minutes or 1 percentage point above peers in two non-overlapping years with unchanged wording and volume category. These thresholds guide review and have no established clinical or statistical significance.
- **Wording change** — CMS made the stay exclusions explicit in May 2026. The available records do not establish whether the calculation changed, so the app withholds persistence across that change.

[Full methodology](methods.md) · [Coverage by release](coverage.csv) · [Missing values and footnotes](missing.csv) · [Peer counts](cohorts.csv) · [Comparison rows](comparisons.csv)

## How it works

| Stage | Implementation |
|---|---|
| Ingest | [Python](pipeline/) verifies SHA-256 checksums, reads archive manifests and pairs hospital profiles with measures from the same release. |
| Analyze | [DuckDB SQL](sql/peers.sql) excludes each hospital from its own benchmark, calculates quartiles and checks prior periods and alternative peer groups. |
| Publish | [The exporter](pipeline/build.py) writes [versioned JSON](public/v1/). [D3 Geo](pipeline/map.mjs) projects Census boundaries during the build. |
| Explore | [React and TypeScript](src/) load one overview at a time and fetch state details on selection. Vite builds a static site for Vercel. |

All benchmarking runs offline. The browser uses precomputed comparisons and deterministic review briefs. The site requires no backend, API keys or patient-level records.

## Run locally

The repository includes the generated data. To preview the dashboard with Node.js and npm, run these commands from the repository root.

```sh
npm ci
npm run build
npm run preview
```

Open [localhost:4173](http://localhost:4173/) or the address printed by Vite. For development with live updates, run `npx vite`.

### Reproduce the analysis and tests

Tested with Python 3.14, Node.js 26, npm, curl and Make. Stop the preview first so Playwright tests the fresh build. The first run downloads the pinned public inputs.

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
npx playwright install chromium
make check
```

- `make data` rebuilds the audit reports, comparisons, map and static exports.
- `make check` also runs [data checks](pipeline/check.py), lint, TypeScript, the production build and [browser tests](tests/). Tests cover the Albany source reconciliation, suppressed scores, overlapping years, keyboard navigation, shared links, CSV consistency and chart contrast.
- `make walkthrough` recreates the captioned video from the public site with Chromium, unzip and FFmpeg.

Automated walkthroughs cover desktop and phone layouts. Human usability testing and hospital pilot validation remain open.

## Public sources

- CMS [Timely and Effective Care](https://data.cms.gov/provider-data/dataset/yv7e-xc69) and [Hospital General Information](https://data.cms.gov/provider-data/dataset/xubh-q36u)
- CMS [hospital archives](https://data.cms.gov/provider-data/archived-data/hospitals) and [measure schedule](https://data.cms.gov/provider-data/topics/hospitals/measures-and-current-data-collection-periods)
- U.S. Census Bureau [cartographic boundaries](https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html)

The [source lock](sources.json) records download URLs, retrieval times and checksums. The [archive inventory](inventory.json) identifies the exact files used in each release.
