import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
for (const width of [1360, 390])
  test("National to Albany " + width, async ({ page, context }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const first = page.locator(".row").first();
    await expect(first).toContainText("+72 min");
    await page.screenshot({
      path: "test-results/home" + width + ".png",
      fullPage: true,
    });
    const panel = page.locator(".evidence");
    const finding = page.getByRole("complementary");
    await expect(finding).toContainText(
      "5% of emergency patients left before being seen in 2024, down from 6% in 2023",
    );
    await finding.getByRole("link").click();
    await expect(panel).toContainText("Albany Medical Center Hospital");
    await expect(panel).toContainText("What to check next");
    await expect(panel).toBeInViewport();
    await page.goBack();
    await page
      .locator('g[aria-label^="New York"]')
      .click({ position: { x: 33, y: 28 } });
    await expect(page.locator(".chart h2")).toHaveText("New York hospitals");
    await expect(first).toContainText("+72 min");
    await page.getByText("New York walkthrough").click();
    await expect(first).toContainText("+3 pp");
    await expect(panel).toBeFocused();
    await expect(panel).toContainText("Albany Medical Center Hospital");
    await expect(panel).toBeInViewport();
    await page.getByLabel("Close evidence").click();
    await first.focus();
    await first.press("Enter");
    await expect(panel).toBeFocused();
    await expect(panel).toContainText("Persistent gap");
    await expect(panel).toContainText("668 eligible peers");
    await page.locator("summary").click();
    await expect(panel).toContainText("82061");
    await page.screenshot({
      path: "test-results/evidence" + width + ".png",
      fullPage: true,
    });
    const link = page.getByText("CMS source archive");
    expect(await link.getAttribute("href")).toMatch(
      /^https:\/\/data.cms.gov\/.*2026-11-12.zip$/,
    );
    await page.getByText("Share", { exact: true }).click();
    const url = await page.evaluate(() => navigator.clipboard.readText());
    const restored = await context.newPage();
    await restored.goto(url);
    await expect(restored.locator(".evidence")).toContainText("Persistent gap");
    const download = page.waitForEvent("download");
    await page.getByText("CSV", { exact: true }).click();
    const csv = readFileSync(await (await download).path(), "utf8").split(
      "\r\n",
    );
    expect(csv[1]).toContain(
      '"330013","Albany Medical Center Hospital","Albany","NY","very high","5","Reported","668","2"',
    );
    expect(csv.slice(1).every((s) => s.includes(',"NY",'))).toBeTruthy();
    expect(csv.length - 1).toBe(
      JSON.parse(
        readFileSync("public/v1/OP_22-2026-11-12.json", "utf8"),
      ).filter((r: { state: string }) => r.state === "NY").length,
    );
    await page.getByLabel("Close evidence").click();
    await page.getByRole("searchbox").fill("330019");
    await first.click();
    await expect(panel).toContainText("Insufficient data");
    await page.getByRole("searchbox").fill("zzzzzxkv");
    await expect(page.getByRole("status")).toContainText("No hospitals");
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(first).toContainText("+72 min");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    expect(errors).toEqual([]);
  });
