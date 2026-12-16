import { test, expect } from "@playwright/test";

function luminance(rgb: string) {
  const [r, g, b] = rgb
    .match(/\d+/g)!
    .map((n) => Number(n) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const x = luminance(a) + 0.05,
    y = luminance(b) + 0.05;
  return Math.max(x / y, y / x);
}

test("Map labels, selection, hatching and peer range retain contrast", async ({
  page,
}) => {
  await page.goto("/?state=NY");
  await page.locator(".row").first().waitFor();
  const color = (selector: string, property: string) =>
    page
      .locator(selector)
      .first()
      .evaluate(
        (el, key) => getComputedStyle(el).getPropertyValue(key),
        property,
      );
  const band = await color(".plot em", "background-color");
  expect(
    contrast(band, await color(".chart", "background-color")),
  ).toBeGreaterThanOrEqual(3);
  expect(
    contrast(band, await color(".plot b", "background-color")),
  ).toBeGreaterThanOrEqual(3);
  expect(
    contrast(
      await color(".active .halo", "stroke"),
      await color(".active .region", "stroke"),
    ),
  ).toBeGreaterThanOrEqual(3);
  const labels = await page
    .locator(".map g text")
    .evaluateAll((nodes) =>
      nodes.map((el) => [
        getComputedStyle(el).fill,
        getComputedStyle(el.previousElementSibling!).fill,
      ]),
    );
  expect(new Set(labels.map((pair) => pair[1])).size).toBe(5);
  for (const [text, fill] of labels)
    expect(contrast(text, fill)).toBeGreaterThanOrEqual(4.5);
  await page.getByRole("searchbox").fill("330013");
  await expect(page.locator("text.unavailable").first()).toBeVisible();
  expect(
    contrast(
      await color("#missing path", "stroke"),
      await color("#missing rect", "fill"),
    ),
  ).toBeGreaterThanOrEqual(3);
});
