For annual November snapshots only, require gaps of at least 30 minutes or 1 percentage point in both disjoint years under identical CMS wording and stable volume class. Use 20 other facilities minimum, retest at 50 and with all volumes. These are operational prompts chosen for readability, not validated cutoffs.

## Data quality report · schema 1 · transformation 1

Audit interval December 16, 2024 through December 16, 2026. [CMS hospital archives](https://data.cms.gov/provider-data/archived-data/hospitals) listed ten dated theme packages. Eight contained both source datasets. September 30 and December 7, 2026 contained neither according to their manifests. Annual bundles repack releases and contribute no additional observations. The November 12, 2026 archive matched the catalog downloads of [Timely and Effective Care](https://data.cms.gov/provider-data/dataset/yv7e-xc69) and [Hospital General Information](https://data.cms.gov/provider-data/dataset/xubh-q36u) byte for byte. The manifest modification dates of October 19 and 26 are distinct from publication.

[sources.json](sources.json) stores URLs, retrieval timestamps and SHA-256 digests. [inventory.json](inventory.json) maps archive dates to exact members. The extractor uses manifest IDs where available and exact historical filenames otherwise. Keep raw downloads in raw/ for offline reproduction. Mutable catalog, archive index and dictionary snapshots are frozen in pipeline/pinned. A refresh needs a separate raw directory, reviewed schema, release dates and a new lock and export version. The build rejects changed bytes. [CMS schedule](https://data.cms.gov/provider-data/topics/hospitals/measures-and-current-data-collection-periods) and the downloaded dictionary (refresh schedule and OP measure entries) provide context. Observed dates and descriptions come directly from each file.

| CMS publication | Measure and year | Measure rows | In scope | Clean scores | With volume and ≥20 peers |
|---|---|---:|---:|---:|---:|
| Nov 12, 2026 | OP-18b 2025 | 4,655 | 2,760 | 2,625 | 2,542 |
| Nov 12, 2026 | OP-22 2024 | 4,655 | 2,760 | 2,578 | 2,578 |
| Nov 26, 2025 | OP-18b 2024 | 4,659 | 2,787 | 2,593 | 2,571 |
| Nov 26, 2025 | OP-22 2023 | 4,659 | 2,787 | 2,676 | 2,676 |

All four displayed windows run January 1 through December 31. [Coverage](coverage.csv) lists every audited window, description and jurisdiction count. [Missingness](missing.csv) splits footnotes, samples and missing volumes by release and scope. [Cohorts](cohorts.csv) tracks attrition and changes. [Comparison rows](comparisons.csv) contain raw scores, evidence keys and sensitivity outputs. An observation key combines publication, facility, measure and window. Its benchmark adds definition, volume period and category and excludes that facility.

## Eligibility and limitations

The denominator starts with hospitals present in each measure file. Join to the same release’s profile by string ID. Include the exact Acute Care Hospitals category with emergency services in 50 states and D.C. Other hospital types and territories have different reporting contexts. Unmatched profiles are counted separately and excluded. The current measure file had zero unmatched facilities. The state map takes the median of eligible facility values in each filtered state. Small state counts can be unstable.

The CMS footnote crosswalk in the November archive identifies low counts (1), suppression (4), no applicable cases (7, 12), unavailable reports (5) and program participation limitations (19). Withhold all footnoted scores including shortened periods and sampled values. Preserve the raw source in evidence. Samples supply context only. Current stay exclusions include 105 unavailable reports, 3 suppressed records, 27 other footnoted scores and 83 clean scores missing volume. Rate exclusions include 177 unavailable and 5 suppressed records.

Use reported EDV categories from each vintage. Volume covers the rate year and lags the stay year by one year. Never infer volume from the sample. Among current hospitals, 240 switched known categories between annual snapshots. Withhold persistence on a category change. The chart shows the unweighted median and continuous quartiles of other eligible facilities. Pooling retains known volumes and removes the category split. The smallest displayed cohort has over 500 other hospitals, so the 50-peer test changes no eligibility.

OP-18b captures discharged visits, excluding transfers and psychiatric or mental health visits in the current description. CMS made these exclusions explicit in May 2026. The audit cannot establish whether computation changed. The displayed annual observations therefore carry separate wording versions. Quarterly rolling years overlap their neighbors by nine months. OP-22 measures the share leaving before being seen. Repeated annual observations in quarterly files count once. Use the November snapshot for each calendar year, including its original profile and scores. Never backfill earlier releases. The comparisons describe hospitals equally and cannot estimate patient-level uncertainty.

## Albany Medical Center Hospital · 330013

For OP-22 in 2024 the CMS score was 5% with reported sample 82,061. Independently filtering the CSV to other eligible very-high-volume facilities yielded 668 rows. Sorted positions 334 and 335 both held 2%, giving +3 percentage points. In 2023 the hospital reported 6% and position 321 of 641 peers held 2%, giving +4 points. Both years clear the one-point review threshold under both sensitivity checks. This flag warrants reviewing first-contact timestamps and departure coding by shift. The aggregates cannot identify a cause. New York Community Hospital of Brooklyn (330019) lacks a current OP-22 score and receives no comparison.
