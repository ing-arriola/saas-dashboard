import { expect, test } from "@playwright/test";

test("demo sign-in reaches the Helio book", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await page.getByTestId("try-demo").click();
  await expect(page.getByTestId("workspace-name")).toContainText("Helio", { timeout: 30_000 });
  await expect(page.getByTestId("kpi-mrr")).toHaveText("$33,817");
  await expect(page.getByTestId("kpi-customers")).toHaveText("15");
});

test("customer search and ticket protection", async ({ page }) => {
  await page.goto("/login");
  await page.getByTestId("try-demo").click();
  await expect(page.getByTestId("kpi-mrr")).toBeVisible({ timeout: 30_000 });

  await page.goto("/customers");
  await page.getByTestId("customer-search").fill("Cobalt");
  await page.getByRole("button", { name: "Filter" }).click();
  await expect(page.getByRole("link", { name: "Cobalt Health" })).toBeVisible();

  await page.goto("/tickets");
  await expect(page.getByTestId("ticket-title")).toBeVisible();
  await page.getByTestId("delete-ticket").click();
  await expect(page.getByTestId("delete-ticket-error")).toContainText("protected from destructive edits");

  await page.getByTestId("command-trigger").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByPlaceholder("Search pages and customers").fill("Settings");
  await page.getByRole("option", { name: "Settings" }).click();
  await expect(page).toHaveURL(/\/settings/);
});

test("signed-out visitors are sent to login", async ({ page }) => {
  await page.goto("/customers");
  await expect(page).toHaveURL(/\/login/);
});
