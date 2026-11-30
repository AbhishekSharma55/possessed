// Smoke test (tech.md): the title loads, Scene 1 loads, and possessing Maya works.
// Runs on the production build. Uses the keyboard/screen-reader path (the button list),
// which must always work (AGENTS.md §10).
import { expect, test } from "@playwright/test";

test("title → Scene 1 → possess Maya → leave her body", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "POSSESSED" })).toBeVisible();

  await page.getByRole("button", { name: "Begin: The Empty Chair" }).click();
  await expect(page.getByRole("heading", { name: "The Empty Chair" })).toBeVisible();
  const possessMaya = page.getByRole("button", { name: "Possess Maya" });
  await expect(possessMaya).toBeVisible();

  await possessMaya.click();
  // The dive takes 1.8 s; the HUD appears once it settles.
  await expect(page.getByText("You are inside")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Maya" })).toBeVisible();
  await expect(page.getByLabel("Inner thought")).toContainText("They don't want me here.");
  // Issue #20: the overheard line shows Maya's part of the sentence.
  await expect(page.getByRole("region", { name: "Overheard" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Possess Maya" })).toBeVisible();

  expect(errors).toEqual([]);
});
