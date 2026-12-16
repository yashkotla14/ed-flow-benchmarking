import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1360, height: 900 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const frame = await browser.newPage({
  viewport: { width: 1360, height: 1000 },
});
mkdirSync("test-results/film", { recursive: true });
let n = 0;
async function shot(text) {
  const img = await page.screenshot();
  await frame.setContent(
    '<body style="margin:0;background:#0c1730;color:white;font:23px/1.4 Helvetica"><img style="display:block" src="data:image/png;base64,' +
      img.toString("base64") +
      '"><div style="padding:30px 40px"><b style="color:#76dace;margin-right:28px">' +
      String(++n).padStart(2, "0") +
      " / 10</b>" +
      text +
      "</div>",
  );
  await frame.screenshot({ path: "test-results/film/" + n + ".png" });
}
await page.goto("https://ed-flow-review.vercel.app");
await page.waitForSelector(".row");
console.log(
  await page.evaluate(() =>
    [
      ...performance.getEntriesByType("navigation"),
      ...performance.getEntriesByType("resource"),
    ].map((x) => [x.name, x.encodedBodySize]),
  ),
);
await shot(
  "Start with median time from arrival to departure. A dot to the right of the dark line means a longer stay.",
);
await page
  .locator('g[aria-label^="New York"]')
  .click({ position: { x: 33, y: 28 } });
await shot(
  "Select New York. Albany’s gap stays at +72 minutes because the comparison still uses U.S. hospitals.",
);
await page.getByText("New York walkthrough").click();
await page.getByText("+3 pp", { exact: true }).first().waitFor();
await shot(
  "The walkthrough switches to a separate measure. How many patients left before being seen in 2024?",
);
await page.locator(".row").first().click();
await page.locator("summary").waitFor();
await shot(
  "Albany reported 5%. The median at 668 other very-high-volume hospitals was 2%.",
);
await page.getByText("Methods", { exact: true }).click();
await shot(
  "A gap of at least one percentage point must recur in two non-overlapping years to prompt review.",
);
await page.keyboard.press("Escape");
await page.locator("summary").click();
await page.locator(".evidence").evaluate((el) => el.scrollIntoView());
await shot(
  "In 2023 the gap was four points. Both years still cross the threshold when volume groups are pooled.",
);
await page.getByText("What to check next").evaluate((el) => {
  const s = getSelection();
  s.selectAllChildren(el.parentNode);
});
await shot(
  "Ask for arrival and first-contact times by shift. Check how early departures were coded before drawing conclusions.",
);
const pending = page.waitForEvent("download");
await page.getByText("CMS source archive").click();
await (await pending).saveAs("test-results/film/cms.zip");
await page.getByText("Share", { exact: true }).click();
await shot(
  "Share restores the selection. CSV exports the filtered list. The source archive contains the original submission.",
);
const csv = execFileSync(
  "unzip",
  ["-p", "test-results/film/cms.zip", "hospitals*/yv7e*csv"],
  { maxBuffer: 60e6 },
)
  .toString()
  .split("\n");
const report = async (title, content) => {
  await page.setContent(
    '<body style="margin:0;padding:100px;background:#f7f9fc;color:#122238;font:25px Helvetica"><strong style="color:#0f766e">ED Flow Review &nbsp; / &nbsp; Verification</strong><h1>' +
      title +
      '</h1><pre style="font:22px/1.65 monospace;white-space:pre-wrap;overflow-wrap:anywhere;background:white;padding:35px"></pre>',
  );
  await page.locator("pre").evaluate((el, v) => (el.textContent = v), content);
};
await report(
  "Timely and Effective Care · November 12, 2026",
  [
    csv[0],
    ...csv.filter((s) => /^330013,/.test(s) && /,(OP_22|EDV),/.test(s)),
  ].join("\n\n"),
);
await shot(
  "Match facility 330013 and OP_22. The source row reports 5 for January through December 2024.",
);
const result = execFileSync(".venv/bin/python", [
  "pipeline/check.py",
]).toString();
await report(
  "An overlapping year cannot count twice",
  readFileSync("pipeline/check.py", "utf8")
    .split("# Synthetic")[1]
    .split("# Removing neighbors")[0]
    .split('run("peers")')[1] +
    "\n" +
    result,
);
await shot(
  "The test forces periods to overlap and checks that the pipeline issues zero persistence flags.",
);
await browser.close();
