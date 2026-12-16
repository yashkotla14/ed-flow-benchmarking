# ED Flow Review | What success looks like

## Deliverables

1. A public, free-to-visit Vercel portfolio site with no login, backend or runtime LLM cost.
2. A reproducible pipeline and a data quality report: source dates, reporting coverage, missingness, peer eligibility, and recorded limitations.
3. A New York case brief with an evidence-backed observation, sensitivity check, and specific operational follow-up. If the evidence does not support a flag, explain why instead.
4. A short README for recruiters and an analyst methods appendix. Record a 90-second walkthrough only after the site works.

## Build order

| Milestone | Exit condition |
| --- | --- |
| 1. Data audit | Latest release plus two years of archives inventoried; states and hospitals counted; definitions, windows, overlap and cohort coverage documented |
| 2. Analysis | Test fixtures pass and a real comparison reconciles back to CMS; recommendation is stable or explicitly labeled sensitive |
| 3. Interactive prototype | U.S. map, New York drill-down, evidence panel, and correct URL/CSV all work on desktop and mobile |
| 4. Brief and release | Factual AI/template checks pass, usability and performance targets are measured, static deployment verified from a clean browser |

## 90-second portfolio story

Open the U.S. overview. Select New York and inspect one facility. Show the national peer context and data period, then the previous comparable observation if eligible. Explain what changes if the cohort changes. Open the brief and show precisely what evidence an operations lead should request next. Finish by opening the source record and showing the pipeline test that prevents a false conclusion.

## How we judge impact

- **Before deployment:** Prioritize supported insight over quantity. At least one decision-ready comparison, with no invented findings and a reproducible evidence trail.
- **Usability target:** In a small test with a nontechnical reviewer and an analyst reviewer, both should be able to identify the gap, explain a key caveat, and choose a next step without coaching. Record times and mistakes; report observations, not broad conclusions.
- **Field validation:** If a hospital quality team chooses to pilot it, compare time to build a review shortlist against their existing process. Test agreement with their own judgment and see whether they can narrow one follow-up investigation. This is a plan, not a claim that we improved clinical outcomes.
- **Do not claim:** Staffing caused a gap, patients should choose another ED, or the project reduced waiting time. Public aggregate data cannot establish those outcomes.

## Proposed portfolio line

“Built a nationwide emergency department benchmarking tool on public CMS data, with reproducible peer comparisons, evidence-linked summaries, and a static interactive dashboard.” Use after the features actually ship.
