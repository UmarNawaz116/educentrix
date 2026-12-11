import { expect, test } from "@playwright/test"

async function signIn(page: import("@playwright/test").Page, role: "Faculty" | "Student") {
  await page.goto("/login")
  await page.getByRole("button", { name: `${role} demo` }).click()
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(page).toHaveURL(new RegExp(role === "Faculty" ? "/faculty/dashboard$" : "/student/dashboard$"))
}

async function signOut(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: "Open profile menu" }).click()
  await page.getByRole("menuitem", { name: "Sign out" }).click()
  await expect(page).toHaveURL(/\/login$/)
}

test("faculty risk detector shows supplied classifications and keeps scope private", async ({ page }, testInfo) => {
  await signIn(page, "Faculty")
  await page.goto("/faculty/insights")
  await expect(page.getByRole("heading", { name: "Academic risk review" })).toBeVisible()
  await expect(page.getByRole("button", { name: /Amina Rahman student\.demo/ })).toBeVisible()
  await expect(page.getByRole("button", { name: /Omar Siddiqui omar\.demo/ })).toBeVisible()
  await expect(page.getByRole("button", { name: /Amina Rahman student\.demo/ })).toContainText("Medium review level")
  await expect(page.getByRole("button", { name: /Omar Siddiqui omar\.demo/ })).toContainText("High review level")

  await page.getByRole("button", { name: "High: 1" }).click()
  await expect(page.getByRole("button", { name: /Omar Siddiqui omar\.demo/ })).toBeVisible()
  await expect(page.getByRole("button", { name: /Amina Rahman student\.demo/ })).not.toBeVisible()
  await page.getByLabel("Search authorized students").fill("Amina")
  await page.getByRole("button", { name: "All" }).click()
  await expect(page.getByRole("button", { name: /Amina Rahman student\.demo/ })).toBeVisible()
  await page.getByRole("button", { name: /Amina Rahman student\.demo/ }).click()
  await expect(page.getByText("Recent submissions")).toBeVisible()
  await expect(page.getByText(/not a frontend prediction/i)).toBeVisible()

  await page.screenshot({ path: testInfo.outputPath("faculty-risk-detector.png"), fullPage: true })
  await page.getByLabel("Course").selectOption("course-cs491")
  await expect(page.getByRole("button", { name: /Amina Rahman student\.demo/ })).toContainText("Stale evaluation")
  await page.getByLabel("Course").selectOption("course-cs431")
  await expect(page.getByRole("button", { name: /Amina Rahman student\.demo/ })).toContainText("Evaluation pending")
  await page.getByLabel("Course").selectOption("course-cs423")
  await expect(page.getByRole("button", { name: /Amina Rahman student\.demo/ })).toContainText("Service unavailable")
  await signOut(page)
})
