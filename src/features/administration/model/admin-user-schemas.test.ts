import { describe, expect, it } from "vitest"

import { adminUserCreateSchema } from "./admin-user-schemas"

describe("administrator user creation contract", () => {
  it("requires a registration number only for students", () => {
    expect(adminUserCreateSchema.safeParse({ name: "New Faculty", email: "faculty@northstar.edu", role: "teacher", regNo: "" }).success).toBe(true)
    const student = adminUserCreateSchema.safeParse({ name: "New Student", email: "student@northstar.edu", role: "student", regNo: "" })
    expect(student.success).toBe(false)
    if (!student.success) expect(student.error.issues.some((issue) => issue.path[0] === "regNo")).toBe(true)
  })

  it("rejects malformed email and short names", () => {
    const result = adminUserCreateSchema.safeParse({ name: "A", email: "not-an-email", role: "admin", regNo: "" })
    expect(result.success).toBe(false)
  })
})
