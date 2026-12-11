import { z } from "zod"

export const adminUserCreateSchema = z.object({
  name: z.string().trim().min(2, "Enter the person's full name."),
  email: z.string().trim().pipe(z.email("Enter a valid institutional email.")),
  role: z.enum(["student", "teacher", "admin"]),
  regNo: z.string().trim(),
}).superRefine((value, context) => {
  if (value.role === "student" && !value.regNo) {
    context.addIssue({ code: "custom", path: ["regNo"], message: "Registration number is required for students." })
  }
})

export type AdminUserCreateValues = z.infer<typeof adminUserCreateSchema>
