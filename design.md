# ED Flow Review | Visual and interaction design

## The look

An editorial data product, not a page of KPI tiles. Near-white canvas (#F7F9FC), ink (#122238), navy header (#0C1730), teal interaction accent (#0F766E), and amber review markers (#B45309). Missing data is neutral gray with a distinct pattern or icon. Text and labels carry meaning alongside color. Use a clean sans serif, tabular figures, restrained shadows, crisp borders, and generous space. No gradients behind charts, spinning counters, or decoration that competes with the evidence.

## Desktop composition

```text
ED FLOW REVIEW                                    Data vintage · Methodology
Which emergency departments warrant a closer look?
[U.S. overview] [New York walkthrough]                   [Find a hospital]
[Measure] [Reporting period] [ED volume]                  [Reset] [Share]

┌─────────────────────────────┬──────────────────────────────────────────┐
│ U.S. map by state           │ Hospital vs nationwide peers             │
│ Coverage and value legend   │ Dot plot with median and peer spread      │
│ Select state or use list    │ Selected hospital labeled in place       │
└─────────────────────────────┴──────────────────────────────────────────┘
┌────────────────────────────────────────────────────────────────────────┐
│ Evidence panel: reported value | peer median | difference | coverage   │
│ Why review / data limits / next check           [Source] [Export CSV]   │
└────────────────────────────────────────────────────────────────────────┘
```

On wide screens the evidence panel can dock to the right after a hospital is selected. Keep the page’s primary question and the period easily visible; no persistent drawer that squeezes the chart below readability.

## Signature moments

- **Map → chart:** Clicking New York narrows the chart to the state's eligible hospitals. The national benchmark does not move. The subtitle spells out the difference between the selected view and the reference cohort.
- **Chart → evidence:** Click a hospital dot or choose it from a keyboard-accessible list. Show its reported value and what typical peers reported in plain text. Highlight a review flag only if the eligibility rules pass.
- **Time compare:** Switch reporting periods and show the date ranges, not just years. Mark overlaps rather than making adjacent releases look like independent evidence. Use separate panel rows when the second measure has a different period.
- **Review brief:** Three sentences maximum before expandable detail: what stands out, what’s uncertain, what data to ask for next. Evidence links appear beside claims, not in a generic footer.

## On mobile and in edge cases

- Stack the question, filters, comparison, evidence and optional map. Use a labeled state list as a complete alternative to map interaction. No hover-only detail; use tap and keyboard focus, then offer back navigation.
- Tooltips include units and dates. Implement keyboard focus, accessible names and contrast checks. Respect reduced-motion preferences; use animation sparingly to clarify which result updated.
- Use skeletons during load and honest empty states: “Not enough comparable hospitals” or “CMS did not report a value for this window.” Keep coverage visible even when no gap is calculable.
- Show only real, audited values in the deployed demo. Any design mock data must be marked illustrative and excluded from production exports.

## Visual acceptance

The default view answers one question without scrolling on a typical laptop: what the map measures and where to start. Three clicks or fewer take a reviewer from the national view to a New York evidence panel. A screenshot should show a plain-English takeaway, an interpretable benchmark, and the reporting date without needing the presenter to explain it.
