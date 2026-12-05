import { expect, test } from "@playwright/test";

test("Shonchoy links from Work and is not presented as a live client deployment", async ({ page }) => {
  await page.goto("/work");
  const card = page.locator(".work-index-item").filter({ hasText: "Shonchoy" });
  await expect(card).toHaveCount(1);
  await expect(card).toContainText("In progress");
  await expect(card).toContainText("Not live for shops yet");
  await card.getByRole("link", { name: /Shonchoy/ }).click();
  await expect(page).toHaveURL(/\/work\/shonchoy\/?$/);
  await expect(page.getByRole("heading", { name: "Shonchoy (সঞ্চয়)", level: 1 })).toBeVisible();
  await expect(page.getByRole("main")).toContainText("sample records");
  await expect(page.getByRole("main")).toContainText("Hosted sign-in and backup recovery are still to be verified");
});
