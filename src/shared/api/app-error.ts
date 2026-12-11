import axios from "axios"
import { z } from "zod"

const apiErrorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string().min(1),
    fieldErrors: z.record(z.string(), z.array(z.string())).optional(),
    requestId: z.string().optional(),
    details: z.record(z.string(), z.unknown()).optional(),
  }),
})

type ErrorMetadata = {
  code: string
  message: string
  requestId?: string
}

export type AppError =
  | ({
      kind: "validation"
      fieldErrors: Record<string, string[]>
    } & ErrorMetadata)
  | ({ kind: "unauthenticated" } & ErrorMetadata)
  | ({ kind: "forbidden" } & ErrorMetadata)
  | ({ kind: "notFound" } & ErrorMetadata)
  | ({ kind: "conflict"; currentVersion?: string } & ErrorMetadata)
  | ({ kind: "rateLimited"; retryAfterSeconds?: number } & ErrorMetadata)
  | { kind: "offline"; message: string }
  | ({ kind: "server" } & ErrorMetadata)

const appErrorKinds = new Set<AppError["kind"]>([
  "validation",
  "unauthenticated",
  "forbidden",
  "notFound",
  "conflict",
  "rateLimited",
  "offline",
  "server",
])

export function isAppError(error: unknown): error is AppError {
  if (typeof error !== "object" || error === null || !("kind" in error)) {
    return false
  }

  return appErrorKinds.has(error.kind as AppError["kind"])
}

function parseRetryAfter(value: unknown): number | undefined {
  if (typeof value !== "string" && typeof value !== "number") {
    return undefined
  }

  const seconds = Number(value)
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : undefined
}

export function normalizeAppError(error: unknown): AppError {
  if (isAppError(error)) {
    return error
  }

  if (!axios.isAxiosError(error)) {
    return {
      kind: "server",
      code: "UNEXPECTED_ERROR",
      message: "Something went wrong. Please try again.",
    }
  }

  if (
    !error.response ||
    (typeof navigator !== "undefined" && !navigator.onLine)
  ) {
    return {
      kind: "offline",
      message:
        "We could not reach EduCentrix. Check your connection and retry.",
    }
  }

  const parsedPayload = apiErrorEnvelopeSchema.safeParse(error.response.data)
  const apiError = parsedPayload.success ? parsedPayload.data.error : undefined
  const status = error.response.status
  const requestId =
    apiError?.requestId ??
    (typeof error.response.headers["x-request-id"] === "string"
      ? error.response.headers["x-request-id"]
      : undefined)
  const metadata: ErrorMetadata = {
    code: apiError?.code ?? `HTTP_${String(status)}`,
    message: apiError?.message ?? "The request could not be completed.",
    ...(requestId ? { requestId } : {}),
  }

  switch (status) {
    case 401:
      return { kind: "unauthenticated", ...metadata }
    case 403:
      return { kind: "forbidden", ...metadata }
    case 404:
      return { kind: "notFound", ...metadata }
    case 409: {
      const currentVersion = apiError?.details?.currentVersion
      return {
        kind: "conflict",
        ...metadata,
        ...(typeof currentVersion === "string" ? { currentVersion } : {}),
      }
    }
    case 422:
    case 400:
      return {
        kind: "validation",
        ...metadata,
        fieldErrors: apiError?.fieldErrors ?? {},
      }
    case 429: {
      const retryAfterSeconds = parseRetryAfter(
        error.response.headers["retry-after"],
      )
      return {
        kind: "rateLimited",
        ...metadata,
        ...(retryAfterSeconds === undefined ? {} : { retryAfterSeconds }),
      }
    }
    default:
      return { kind: "server", ...metadata }
  }
}
