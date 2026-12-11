import { expect, test } from "@playwright/test"

async function signIn(page: import("@playwright/test").Page, role: "Admin") {
  await page.goto("/login")
  await page.getByRole("button", { name: `${role} demo` }).click()
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(page).toHaveURL(new RegExp(role === "Admin" ? "/admin/dashboard$" : "/faculty/dashboard$"))
}

test("admin enrollment persists and prevents duplicates", async ({ page }, testInfo) => {
  await signIn(page, "Admin")
  await page.goto("/admin/enrollments")
  await expect(page.getByRole("heading", { name: "Enrollment management" })).toBeVisible()

  await page.getByRole("combobox", { name: "Student" }).selectOption({ label: "Omar Siddiqui · REG-2027-002" })
  await page.getByRole("combobox", { name: "Course and section" }).selectOption({ label: "DS 210 · Section A · Applied statistics · Assigned" })
  await page.getByRole("button", { name: "Enroll student" }).click()
  await expect(page.getByRole("status")).toContainText("Enrollment created")

  await page.getByRole("combobox", { name: "Student" }).selectOption({ label: "Omar Siddiqui · REG-2027-002" })
  await page.getByRole("combobox", { name: "Course and section" }).selectOption({ label: "DS 210 · Section A · Applied statistics · Assigned" })
  await page.getByRole("button", { name: "Enroll student" }).click()
  await expect(page.getByRole("alert")).toContainText("already actively enrolled")

  await page.reload()
  await expect(page.getByRole("row").filter({ hasText: "Omar Siddiqui" }).filter({ hasText: "DS 210" })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath("admin-enrollment.png"), fullPage: true })
})
