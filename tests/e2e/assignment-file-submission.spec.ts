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

test("stores, restores, submits, and reviews actual assignment bytes", async ({ page }, testInfo) => {
  const bytes = Buffer.from("%PDF-1.4\nEduCentrix demo evidence\n%%EOF")
  await signIn(page, "Student")
  await page.getByRole("link", { name: "Assignments" }).click()
  await page.getByRole("link", { name: /Research brief/ }).first().click()
  await page.locator('input[type="file"]').setInputFiles({ name: "evidence.pdf", mimeType: "application/pdf", buffer: bytes })
  await page.getByLabel("Submission note").fill("Byte-preserving demo submission.")
  await page.getByRole("button", { name: "Save draft" }).click()
  await expect(page.getByText("Draft saved locally")).toBeVisible()
  await page.reload()
  await expect(page.getByText("Ready: evidence.pdf")).toBeVisible()
  await page.getByRole("button", { name: "Submit work" }).click()
  await expect(page.getByText("Submission received")).toBeVisible()
  await signOut(page)

  await signIn(page, "Faculty")
  await page.getByRole("link", { name: "Assessments" }).click()
  await page.getByRole("link", { name: "Research brief" }).first().click()
  await page.getByRole("button", { name: "Open roster" }).click()
  await page.getByRole("link", { name: /Amina Rahman/ }).click()
  await expect(page.getByText("Submitted files")).toBeVisible()
  await expect(page.getByText("evidence.pdf")).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath("faculty-submission-file.png"), fullPage: true })
  const download = page.waitForEvent("download")
  await page.getByRole("link", { name: "Download file" }).click()
  const downloaded = await (await download).createReadStream()
  const chunks: Buffer[] = []
  for await (const chunk of downloaded ?? []) chunks.push(Buffer.from(chunk))
  expect(Buffer.concat(chunks).equals(bytes)).toBe(true)
})
