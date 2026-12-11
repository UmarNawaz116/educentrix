import { expect, test } from "@playwright/test"

const roles = [
  {
    label: "Student",
    heading: "Good morning, Amina",
    path: "/student/dashboard",
  },
  {
    label: "Faculty",
    heading: "Teaching overview, Dr. Hammad",
    path: "/faculty/dashboard",
  },
  { label: "Admin", heading: "Institutional operations, made visible.", path: "/admin/dashboard" },
] as const

for (const role of roles) {
  test(`opens the ${role.label.toLowerCase()} shell from clearly labelled demo access`, async ({
    page,
  }, testInfo) => {
    await page.goto("/login")
    await page.getByRole("button", { name: `${role.label} demo` }).click()
    await page.getByRole("button", { name: "Sign in" }).click()

    await expect(page).toHaveURL(new RegExp(`${role.path}$`))
    await expect(
      page.getByRole("heading", { name: role.heading }),
    ).toBeVisible()
    await expect(
      page
        .getByRole("button", { name: "Search your workspace Ctrl K" })
        .or(page.getByRole("link", { name: "Open search" })),
    ).toBeVisible()
    await expect(
      page.getByRole("button", { name: "Open notifications" }),
    ).toBeVisible()

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
    expect(hasHorizontalOverflow).toBe(false)

    await page.screenshot({
      path: testInfo.outputPath(`${role.label.toLowerCase()}-shell.png`),
      fullPage: true,
    })
  })
}

test("shows invalid credentials and a recoverable network failure", async ({
  page,
}) => {
  await page.goto("/login")
  await page.getByLabel("University email").fill("unknown@northstar.edu")
  await page.getByLabel("Password").fill("incorrect-password")
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(page.getByRole("alert")).toContainText(
    "We could not match that email and password.",
  )

  await page.getByLabel("University email").fill("network.demo@northstar.edu")
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(page.getByRole("alert")).toContainText(
    "Check your connection and retry.",
  )
})

test("explains an expired session before returning to sign in", async ({
  page,
}) => {
  await page.goto("/login?reason=session-expired")
  await expect(page.getByRole("alert")).toContainText("Your session ended")
})

test("uses frontend role guards for wayfinding without claiming security", async ({
  page,
}) => {
  await page.goto("/login")
  await page.getByRole("button", { name: "Admin demo" }).click()
  await page.getByRole("button", { name: "Sign in" }).click()
  await expect(
    page.getByRole("heading", { name: "Institutional operations, made visible." }),
  ).toBeVisible()
  await page.evaluate(() => {
    window.history.pushState({}, "", "/student/dashboard")
    window.dispatchEvent(new PopStateEvent("popstate"))
  })

  await expect(page).toHaveURL(/\/forbidden$/)
  await expect(
    page.getByRole("heading", { name: "Access restricted" }),
  ).toBeVisible()
  await expect(
    page.getByText(/This workspace is not shown for your role/i),
  ).toBeVisible()
})
