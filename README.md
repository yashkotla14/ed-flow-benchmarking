# ED Flow Review

[Explore the U.S.](https://ed-flow-review.vercel.app/) · [Open Albany’s evidence](https://ed-flow-review.vercel.app/?state=NY&period=OP_22-2026-11-12&id=330013) · [90-second walkthrough](walkthrough.mp4) · [Methods and audit](methods.md)

A hospital review team can use two historical measures to prioritize questions for local investigation. Select a state or search by facility, open a comparison and star up to three hospitals in the current tab. Share copies a filtered link. CSV includes all filtered rows, including hospitals with insufficient data. Import facility IDs as text in spreadsheet software.

The New York walkthrough opens the measure for patients who left before being seen. Choose Albany to compare two full years. The national view opens on time spent in the emergency department. The two measures have different reporting periods.

## Rebuild

Tested with Python 3.14, Node 26, npm, curl and Make. Run from the project root.

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
npm ci
npx playwright install chromium
make check
npm run preview
```

`make data` verifies or fetches the inputs and regenerates the reports and static data. `make check` also runs data tests, ESLint, TypeScript, the Vite build and two Chromium walkthroughs. Stop any old preview first. Run `SITE=https://ed-flow-review.vercel.app npm test` for signed-out production checks. Optional `make walkthrough` uses the live site, unzip and FFmpeg to recreate the captioned recording.

The Vercel Hobby project serves only the contents of `dist/`. React loads a measure and period summary, then a state detail file on selection. DuckDB runs offline. Briefs use the same evidence records as the plots. There are no patient records, runtime credentials or AI calls.

On December 16, 2026, a new Chromium context fetched 213,313 encoded body bytes for the production overview including HTML, JS, CSS and the initial JSON. Automated checks covered 1360 × 844 and 390 × 844. Human usability sessions and hospital pilot validation remain outstanding. No claim about clinical impact or time saved.
