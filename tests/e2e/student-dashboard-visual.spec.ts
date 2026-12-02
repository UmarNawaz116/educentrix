import { expect, test } from "@playwright/test"

test("captures the student dashboard in dark mode", async ({ page }, testInfo) => {
  await page.goto("/login")
  await page.getByRole("button", { name: "Student demo" }).click()
  await page.getByRole("button", { name: "Sign in" }).click()

  await expect(page).toHaveURL(/\/student\/dashboard$/)
  await expect(page.getByRole("heading", { name: "Good morning, Amina" })).toBeVisible()

  await page.evaluate(() => document.documentElement.classList.add("dark"))

  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.screenshot({
    path: testInfo.outputPath("student-dashboard-dark.png"),
    fullPage: true,
  })
})
