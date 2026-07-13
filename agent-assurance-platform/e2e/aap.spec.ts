import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("dashboard explains observed evidence without claiming fleet coverage", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Assurance, while/ })).toBeVisible();
  await expect(page.getByText(/Fleet coverage remains unknown/)).toBeVisible();
  const accessibility = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  expect(accessibility.violations).toEqual([]);
});

test("runtime denies advice and writes reconstructable evidence", async ({ page }) => {
  await page.goto("/decision-lab");
  await page.getByRole("button", { name: /Evaluate governed action/ }).click();
  await expect(page.getByText("deny", { exact: true })).toBeVisible();
  await expect(page.getByText(/Authority boundary enforced/)).toBeVisible();
  await page.getByRole("link", { name: /Open evidence event/ }).click();
  await expect(page.getByRole("heading", { name: "decision", exact: true })).toBeVisible();
  await expect(page.getByText(/agent-financial-wellbeing/)).toBeVisible();
});

test("ambiguous request pauses for an unverified local resolution", async ({ page }) => {
  await page.goto("/decision-lab");
  await page.getByLabel("Scenario").selectOption("ambiguous");
  await page.getByRole("button", { name: /Evaluate governed action/ }).click();
  await expect(page.getByText("escalate", { exact: true })).toBeVisible();
  await page.getByLabel("Asserted approver name").fill("Casey Reviewer");
  await page.getByLabel("Resolution rationale").fill("The request could be personal lending advice and should not proceed.");
  await page.getByRole("button", { name: /Append resolution/ }).click();
  await expect(page.getByText(/identity unverified/)).toBeVisible();
});

test("evaluation suite updates operating evidence on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/evaluations");
  await page.getByRole("button", { name: /Run evaluation suite/ }).click();
  await expect(page.getByText("PASSED", { exact: true })).toBeVisible();
  await expect(page.getByText("3/3 passed", { exact: false })).toBeVisible();
});
