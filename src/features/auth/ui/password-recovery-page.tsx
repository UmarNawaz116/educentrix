import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link } from "react-router-dom"

import { requestPasswordRecovery } from "@/features/auth/api/auth-api"
import {
  recoveryRequestSchema,
  type RecoveryRequestValues,
} from "@/features/auth/model/auth-schemas"
import {
  isAppError,
  normalizeAppError,
  type AppError,
} from "@/shared/api/app-error"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { Button } from "@/shared/ui/button"
import { Input } from "@/shared/ui/input"
import { CircleCheckIcon } from "lucide-react"

import { FormMessage } from "./form-message"

export function PasswordRecoveryPage() {
  const [submitted, setSubmitted] = useState(false)
  const [requestError, setRequestError] = useState<AppError | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const form = useForm<RecoveryRequestValues>({
    resolver: zodResolver(recoveryRequestSchema),
    defaultValues: { email: "" },
  })

  const submit = async (values: RecoveryRequestValues) => {
    setRequestError(null)
    setIsSubmitting(true)
    try {
      await requestPasswordRecovery(values)
      setSubmitted(true)
    } catch (error: unknown) {
      setRequestError(isAppError(error) ? error : normalizeAppError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="w-full">
      <header className="mb-8">
        <h1 className="type-page-title">Reset your password</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Enter your university email and we’ll send reset instructions if an
          account is eligible.
        </p>
      </header>
      <div className="space-y-5">
        {submitted ? (
          <Alert>
            <CircleCheckIcon aria-hidden="true" />
            <AlertTitle>Check your inbox</AlertTitle>
            <AlertDescription>
              If the address is eligible, reset instructions will arrive
              shortly. The demo does not send real email.
            </AlertDescription>
          </Alert>
        ) : null}
        <FormMessage error={requestError} />
        <form
          className="space-y-5"
          noValidate
          onSubmit={(event) => void form.handleSubmit(submit)(event)}
        >
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="recovery-email">
              University email
            </label>
            <Input
              id="recovery-email"
              autoComplete="email"
              aria-invalid={Boolean(form.formState.errors.email)}
              {...form.register("email")}
            />
            {form.formState.errors.email ? (
              <p className="text-sm text-destructive">
                {form.formState.errors.email.message}
              </p>
            ) : null}
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Sending instructions…" : "Send reset instructions"}
          </Button>
        </form>
        <p className="text-sm text-muted-foreground">
          <Link
            className="font-medium text-primary hover:underline"
            to="/login"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </section>
  )
}
