import { z } from "zod"

const relativeOrAbsoluteUrlSchema = z
  .string()
  .min(1)
  .refine(
    (value) => value.startsWith("/") || URL.canParse(value),
    "Expected an absolute URL or a root-relative path.",
  )

const environmentSchema = z.object({
  appMode: z.enum(["api", "mock", "test"]),
  apiBaseUrl: relativeOrAbsoluteUrlSchema,
  apiTimeoutMs: z.coerce.number().int().min(1_000).max(120_000),
  institutionTimezone: z.string().min(1),
})

const rawEnvironment = {
  appMode:
    import.meta.env.VITE_APP_MODE ??
    (import.meta.env.MODE === "test" || import.meta.env.DEV ? "mock" : "api"),
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "/api/v1",
  apiTimeoutMs: import.meta.env.VITE_API_TIMEOUT_MS ?? "15000",
  institutionTimezone:
    import.meta.env.VITE_INSTITUTION_TIMEZONE ?? "Asia/Karachi",
}

const parsedEnvironment = environmentSchema.safeParse(rawEnvironment)

if (!parsedEnvironment.success) {
  const invalidKeys = parsedEnvironment.error.issues
    .map((issue) => issue.path.join("."))
    .join(", ")

  throw new Error(`Invalid public environment configuration: ${invalidKeys}`)
}

export const env = Object.freeze(parsedEnvironment.data)
