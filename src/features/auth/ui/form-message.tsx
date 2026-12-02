import type { AppError } from "@/shared/api/app-error"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { TriangleAlertIcon } from "lucide-react"

export function FormMessage({ error }: { error: AppError | null }) {
  if (!error) {
    return null
  }

  const message =
    error.kind === "offline"
      ? "We could not reach EduCentrix. Check your connection and retry."
      : error.message

  return (
    <Alert variant="destructive">
      <TriangleAlertIcon aria-hidden="true" />
      <AlertTitle>We could not complete that request</AlertTitle>
      <AlertDescription>
        {message}
        {"requestId" in error && error.requestId
          ? ` Support reference: ${error.requestId}.`
          : ""}
      </AlertDescription>
    </Alert>
  )
}
