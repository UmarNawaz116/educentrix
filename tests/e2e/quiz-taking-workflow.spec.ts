import { expect, test } from "@playwright/test"

async function signIn(page: import("@playwright/test").Page, role: "Faculty" | "Student") {
  await page.goto("/login")
  await page.getByRole("button", { name: `${role} demo` }).click()
  await page.getByRole("button", { name: "Sign in" }).click()
}

async function signOut(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: "Open profile menu" }).click()
  await page.getByRole("menuitem", { name: "Sign out" }).click()
}

test("takes a published quiz, restores the attempt, and publishes its result", async ({ page }, testInfo) => {
  await signIn(page, "Student")
  await page.getByRole("link", { name: "Quiz records" }).click()
  await page.getByRole("link", { name: /Methods quiz 02/ }).first().click()
  await expect(page.getByRole("button", { name: "Start quiz" })).toBeVisible()
  await page.getByRole("button", { name: "Start quiz" }).click()
  await expect(page.getByText(/Question 1 of 2/)).toBeVisible()
  await page.getByLabel("Participatory design").check()
  await page.getByRole("button", { name: "Next" }).click()
  await page.getByRole("button", { name: "Save progress" }).click()
  await page.reload()
  await expect(page.getByText(/Question 1 of 2/)).toBeVisible()
  await expect(page.getByLabel("Participatory design")).toBeChecked()
  await page.getByRole("button", { name: "Next" }).click()
  await expect(page.getByText(/Question 2 of 2/)).toBeVisible()
  await page.getByLabel("True").check()
  await page.getByRole("button", { name: "Submit quiz" }).click()
  await page.getByRole("button", { name: "Confirm submission" }).click()
  await expect(page.getByText("Quiz submitted successfully")).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath("student-quiz-receipt.png"), fullPage: true })
  await signOut(page)

  await signIn(page, "Faculty")
  await page.getByRole("link", { name: "Quiz records" }).click()
  await page.getByRole("link", { name: "Methods quiz 02" }).first().click()
  await expect(page.getByText("Quiz attempts", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "Publish result" }).click()
  await expect(page.getByText("published", { exact: true })).toBeVisible()
  await signOut(page)
  await signIn(page, "Student")
  await page.getByRole("link", { name: "Grades" }).click()
  await expect(page.getByText("Methods quiz 02", { exact: true })).toBeVisible()
})
