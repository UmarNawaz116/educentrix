import { beforeEach, describe, expect, it, vi } from "vitest"

const { parsedRequest } = vi.hoisted(() => ({ parsedRequest: vi.fn() }))
vi.mock("@/shared/api/client", () => ({ apiRequestParsed: parsedRequest }))

import { createAdminUser, listAdminUsers } from "./admin-users-api"

describe("administrator user adapters", () => {
  beforeEach(() => parsedRequest.mockReset())

  it("serializes verified student creation fields only", async () => {
    parsedRequest.mockResolvedValue({ id: "u1", name: "Amina", email: "amina@example.edu", role: "student", regNo: "REG-1" })
    await createAdminUser({ name: "Amina", email: "amina@example.edu", role: "student", regNo: "REG-1" })
    expect(parsedRequest).toHaveBeenCalledWith(expect.objectContaining({ method: "post", url: "/admin/users", data: { name: "Amina", email: "amina@example.edu", role: "student", regNo: "REG-1" } }), expect.anything())
  })

  it("normalizes the backend items pagination envelope", async () => {
    parsedRequest.mockResolvedValue({ items: [], total: 0, page: 2, limit: 10 })
    await expect(listAdminUsers({ page: 2, limit: 10, role: "teacher" })).resolves.toEqual({ items: [], total: 0, page: 2, limit: 10 })
    expect(parsedRequest).toHaveBeenCalledWith(expect.objectContaining({ url: "/admin/users", params: { page: 2, limit: 10, role: "teacher", isActive: undefined } }), expect.anything())
  })
})
