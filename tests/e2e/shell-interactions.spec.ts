import { expect, test } from "@playwright/test"

async function signInAsStudent(page: import("@playwright/test").Page) {
  await page.goto("/login")
  await page.getByRole("button", { name: "Student demo" }).click()
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(page).toHaveURL(/\/student\/dashboard$/)
  await expect(page.getByRole("heading", { name: "Good morning, Amina" })).toBeVisible()
}

test("opens workspace search and navigates from a result", async ({ page }) => {
  await signInAsStudent(page)
  await page.getByRole("button", { name: "Search your workspace Ctrl K" }).click()
  await expect(page.getByRole("dialog", { name: "Search your workspace" })).toBeVisible()
  await page.getByPlaceholder("Search your workspace").fill("courses")
  await page.getByRole("button", { name: /Courses/ }).click()
  await expect(page).toHaveURL(/\/student\/courses$/)
})

test("provides operational navigation controls for the active viewport", async ({ page }, testInfo) => {
  await signInAsStudent(page)

  if (testInfo.project.name === "desktop-chromium") {
    await page.getByRole("button", { name: "Collapse navigation" }).click()
    await expect(page.getByRole("button", { name: "Collapse navigation" })).toHaveAttribute("aria-label", "Collapse navigation")
  } else {
    await page.getByRole("button", { name: "Open navigation" }).click()
    await expect(page.getByRole("navigation", { name: "Primary navigation" })).toBeVisible()
    await page
      .getByRole("navigation", { name: "Primary navigation" })
      .getByRole("link", { name: "Courses" })
      .click()
    await expect(page).toHaveURL(/\/student\/courses$/)
  }
})

test("signs out from the profile menu", async ({ page }) => {
  const pageErrors: string[] = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  await signInAsStudent(page)
  await page.getByRole("button", { name: "Open profile menu" }).click()
  await page.waitForTimeout(100)
  expect(pageErrors).toEqual([])
  await page.getByRole("menuitem", { name: "Sign out" }).click()
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible()
})
