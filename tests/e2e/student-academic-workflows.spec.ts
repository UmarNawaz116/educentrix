import { expect, test } from "@playwright/test"

async function signIn(page: import("@playwright/test").Page) {
  await page.goto("/login")
  await page.getByRole("button", { name: "Student demo" }).click()
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(page).toHaveURL(/\/student\/dashboard$/)
}

test("shows connected course, calendar, and submission workflows", async ({ page }, testInfo) => {
  await signIn(page)
  await page.getByRole("link", { name: "Courses", exact: true }).click()
  await expect(page.getByRole("heading", { name: "A clearer way to keep learning." })).toBeVisible()
  await expect(page.getByRole("link", { name: /CS 301/ })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath("student-courses.png"), fullPage: true })

  await page.getByRole("link", { name: /CS 301/ }).click()
  await page.getByRole("tab", { name: "Assessments" }).click()
  await page.getByRole("link", { name: /Research brief/ }).click()
  await expect(page.getByRole("heading", { name: "Research brief" })).toBeVisible()
  await page.getByLabel("Submission note").fill("Fictional browser workflow submission.")
  await page.getByRole("button", { name: "Submit work" }).click()
  await expect(page.getByText("Submission received")).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath("student-submission-receipt.png"), fullPage: true })

  await page.getByRole("button", { name: /Back to assignments/ }).click()
  await page.getByRole("button", { name: "View schedule" }).click()
  await expect(page.getByRole("heading", { name: "Calendar and timetable" })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath("student-calendar.png"), fullPage: true })
})
