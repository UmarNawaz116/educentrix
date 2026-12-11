import { expect, test } from "@playwright/test"

async function signIn(
  page: import("@playwright/test").Page,
  role: "Faculty" | "Student",
) {
  await page.goto("/login")
  await page.getByRole("button", { name: `${role} demo` }).click()
  await page.getByRole("button", { name: "Sign in" }).click()
}

async function signOut(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: "Open profile menu" }).click()
  await page.getByRole("menuitem", { name: "Sign out" }).click()
  await expect(page).toHaveURL(/\/login$/)
}

test("carries a faculty assessment through student submission and published feedback", async ({
  page,
}, testInfo) => {
  page.on("dialog", (dialog) => void dialog.accept())
  const title = "Field observation brief"

  await signIn(page, "Faculty")
  await expect(
    page.getByRole("heading", { name: "Teaching overview" }),
  ).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath("faculty-dashboard.png"),
    fullPage: true,
  })
  await page.getByRole("link", { name: "Assessments" }).click()
  await page.getByRole("button", { name: "Create assessment" }).click()
  await page.getByLabel("Title").fill(title)
  await page
    .getByLabel("Instructions")
    .fill(
      "Observe a public learning space and connect two field notes to the course method.",
    )
  await page
    .getByLabel("Submission rules")
    .fill("Submit a short PDF or a clear written note.")
  await page.getByRole("button", { name: "Save draft" }).click()
  await expect(page.getByRole("heading", { name: title })).toBeVisible()
  await page.getByRole("button", { name: "Publish" }).click()
  await expect(page.getByText("published")).toBeVisible()
  await signOut(page)

  await signIn(page, "Student")
  await page.getByRole("link", { name: "Assignments" }).click()
  await page.getByRole("link", { name: title }).first().click()
  await page
    .getByLabel("Submission note")
    .fill("Fictional shared-record browser submission.")
  await page.getByRole("button", { name: "Submit work" }).click()
  await expect(page.getByText("Submission received")).toBeVisible()
  await signOut(page)

  await signIn(page, "Faculty")
  await page.getByRole("link", { name: "Assessments" }).click()
  await page.getByRole("link", { name: title }).click()
  await page.getByRole("button", { name: "Open roster" }).click()
  await page.getByRole("link", { name: /Amina Rahman/ }).click()
  await page.getByLabel(/Marks out of/).fill("22")
  await page
    .getByLabel("Written feedback")
    .fill(
      "Clear observations. Strengthen the link between each field note and the method.",
    )
  await page.getByRole("button", { name: "Save grading draft" }).click()
  await page.getByLabel(/I confirm this score/).check()
  await page.getByRole("button", { name: "Publish feedback" }).click()
  await expect(page.getByText("Published")).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath("faculty-grading-workspace.png"),
    fullPage: true,
  })
  await signOut(page)

  await signIn(page, "Student")
  await page.getByRole("link", { name: "Grades" }).click()
  await page.reload()
  await expect(page.getByRole("heading", { name: title })).toBeVisible()
  await expect(page.getByRole("button", { name: /Field observation brief/ })).toContainText("22 / 25")
  await expect(page.getByText(/Clear observations/)).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath("student-published-feedback.png"),
    fullPage: true,
  })
})
