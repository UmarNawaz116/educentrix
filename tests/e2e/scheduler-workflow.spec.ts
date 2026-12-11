import { expect, test } from "@playwright/test"

async function signIn(page: import("@playwright/test").Page, role: "Faculty" | "Student") {
  await page.goto("/login")
  await page.getByRole("button", { name: `${role} demo` }).click()
  await page.getByRole("button", { name: "Sign in" }).click()
}
async function signOut(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: "Open profile menu" }).click()
  await page.getByRole("menuitem", { name: "Sign out" }).click()
  await expect(page).toHaveURL(/\/login$/)
}

test("applies a supplied scheduler recommendation without losing draft values", async ({ page }, testInfo) => {
  const title = "Scheduler evidence brief"
  const instructions = "Preserve this scheduler test instruction."
  await signIn(page, "Faculty")
  await page.getByRole("link", { name: "Assessments" }).click()
  await page.getByRole("button", { name: "Create assessment" }).click()
  await page.getByLabel("Title").fill(title)
  await page.getByLabel("Instructions").fill(instructions)
  await page.getByLabel("Submission rules").fill("Demo submission rule")
  await page.getByRole("button", { name: "Check timing advisory" }).click()
  await expect(page.getByLabel("Fourteen day workload heatmap")).toBeVisible()
  await expect(page.getByLabel("Fourteen day workload heatmap").locator("button")).toHaveCount(14)
  await page.getByRole("button", { name: /Best fit/ }).click()
  await page.getByRole("button", { name: "Apply date to assessment" }).click()
  await expect(page.getByLabel("Title")).toHaveValue(title)
  await expect(page.getByLabel("Instructions")).toHaveValue(instructions)
  const appliedDate = await page.locator('input[type="datetime-local"]').inputValue()
  expect(appliedDate).toMatch(/^2027-03-1[6-8]T12:00$/)
  await page.screenshot({ path: testInfo.outputPath("scheduler-fourteen-day-selection.png"), fullPage: true })
  await page.getByRole("button", { name: "Save draft" }).click()
  await expect(page.getByRole("heading", { name: title })).toBeVisible()
  await expect(page.getByText(/due Mar/)).toBeVisible()
  await page.getByRole("button", { name: "Publish" }).click()
  await expect(page.getByText("published")).toBeVisible()
  await signOut(page)
  await signIn(page, "Student")
  await page.getByRole("link", { name: "Open academic calendar" }).click()
  await expect(page.getByRole("heading", { name: /Calendar and timetable/ })).toBeVisible()
  await expect(page.getByText(title)).toBeVisible()
})
