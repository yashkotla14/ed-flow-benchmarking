# ED Flow Review | Product requirements

**Version:** 0.1 · **Scope:** U.S. national view, New York walkthrough · **Status:** Proposed

## Problem and user

A hospital quality director needs to decide where to spend limited review time. A long ED stay can warrant investigation, but a high value alone says little if the hospital is compared with the wrong peers, the measure changed, or the data are old. The analyst assembling the review needs traceable numbers that can survive questions from a clinician or executive.

- **Primary user:** Quality or operations lead deciding which facilities to investigate.
- **Secondary user:** Analyst preparing the review and defending the comparison.
- **Portfolio audience:** A recruiter should understand the decision and the data limitations without a walkthrough.

## The core experience

1. **Explore:** Start with a U.S. map and a comparison view. Show the selected measure, coverage, and reporting period. Choose New York, another state, or search for a hospital. State selection filters what’s visible without changing the national peer group.
2. **Compare:** Select a hospital and see its reported value, an appropriate nationwide peer median, the difference, eligible peer count, and prior observations. Switching to a state-only benchmark is optional in v1; if supported, label it prominently and enforce the same comparability and minimum-size rules.
3. **Investigate:** Open the evidence panel for source rows, dates, missingness, and the sensitivity of the result to peer choices. Star up to three hospitals for session review. A comparison can say “insufficient data,” not just high or low.
4. **Explain:** View a short review brief: what the data show, what they cannot explain, and what operational data to request next. Download filtered data and copy a URL that restores the selection.

## Measures

- **Primary:** CMS OP-18 family, with one subtype selected and labeled consistently after the audit. The measure describes time from ED arrival to departure for the relevant discharged patients, not time waiting to see a clinician.
- **Secondary:** OP-22, the percentage leaving the ED before being seen. Display separately with its own reporting period and coverage. Do not combine the measures into a weighted score.
- **Peer context:** Use the CMS ED volume category when available and comparable. If absent, show reported metrics separately but withhold the full peer flag. Display the national comparator for the same measure, definition, reporting window, and eligible cohort.

## In and out

**Must ship:** National map, New York walkthrough, hospital search, synchronized chart and evidence panel, traceable comparisons, one plain-English brief pattern, shareable filters, and CSV export.

**Later:** More measures, saved lists across devices, or additional guided walkthroughs. All states are browsable where CMS provides comparable public observations; coverage is not assumed complete.

**Out:** Real-time wait estimates, patient routing or medical advice, causal claims, patient records, hospital rankings marketed as quality ratings, predictive staffing prescriptions, authentication, and a live chatbot or backend.

## Release checks

- New York walkthrough leads from scope selection to a traceable real-number comparison and a next step. If no eligible outlier is found, demonstrate the evidence behind a no-flag result.
- All visible metrics include period and provenance. Every unavailable value has a reason. Show counts before and after each eligibility filter.
- On desktop and mobile, a first-time reviewer can explain the gap, whether it persisted, and what to check next in two minutes or less. Measure this in usability sessions; it is a target.
- Map, chart, export and share link agree for the same state, measure and period. The full demo works without an account or an API key.
