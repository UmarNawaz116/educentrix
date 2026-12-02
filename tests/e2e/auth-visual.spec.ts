import { expect, test } from "@playwright/test"

test("captures the authentication entry point", async ({ page }, testInfo) => {
  await page.goto("/login")
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible()
  await expect(page.getByRole("textbox", { name: "University email" })).toBeVisible()
  if (testInfo.project.name === "desktop-chromium") {
    await expect(page.locator("aside")).toBeVisible()
  }
  await page.screenshot({
    path: testInfo.outputPath("login.png"),
    fullPage: true,
  })
})
