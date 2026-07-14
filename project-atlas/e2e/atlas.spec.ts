import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("runs the illustrative mandate from goal to decision record", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /make better investment decisions/i })).toBeVisible();
  await expect(page.getByText(/educational decision support—not financial advice/i)).toBeVisible();

  await page.getByRole("button", { name: /open the example mandate/i }).click();
  await expect(page.getByRole("heading", { name: /your financial twin/i })).toBeVisible();
  await page.getByRole("button", { name: /run committee analysis/i }).click();
  await expect(page.getByRole("heading", { name: /committee comparison/i })).toBeVisible();
  await expect(page.getByText(/modelled goal success/i).first()).toBeVisible();
  await expect(page.getByRole("table", { name: /strategy comparison/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: /trust report/i })).toBeVisible();
});

test("challenges the result with a recession scenario and exports a memo", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /open the example mandate/i }).click();
  await page.getByRole("button", { name: /run committee analysis/i }).click();
  await expect(page.getByRole("heading", { name: /committee comparison/i })).toBeVisible();
  await page.getByRole("button", { name: /recession/i }).click();
  await expect(page.getByText(/analysis out of date/i).first()).toBeVisible();
  await page.getByRole("button", { name: /rerun analysis/i }).click();
  await expect(page.getByText(/change from baseline/i)).toBeVisible();

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /download committee memo/i }).click();
  expect((await download).suggestedFilename()).toBe("atlas-committee-memo.md");
});

test("has no automatically detectable WCAG A or AA violations", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /open the example mandate/i }).click();
  const inputResults = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(inputResults.violations).toEqual([]);
  await page.getByRole("button", { name: /run committee analysis/i }).click();
  await expect(page.getByRole("heading", { name: /committee (recommendation|comparison)/i })).toBeVisible();
  const resultResults = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(resultResults.violations).toEqual([]);
});

test("applies a bounded custom scenario and reruns the immutable snapshot", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /open the example mandate/i }).click();
  await page.getByLabel("Custom equity return adjustment").fill("-2");
  await page.getByRole("button", { name: /apply custom assumptions/i }).click();
  await page.getByRole("button", { name: /run committee analysis/i }).click();
  await expect(page.getByText(/change from baseline/i)).toBeVisible();
});
