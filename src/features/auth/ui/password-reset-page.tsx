import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate, useSearchParams } from "react-router-dom"

import { resetPassword } from "@/features/auth/api/auth-api"
import {
  passwordResetSchema,
  type PasswordResetValues,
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

export function PasswordResetPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get("token") ?? ""
  const [requestError, setRequestError] = useState<AppError | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [complete, setComplete] = useState(false)
  const form = useForm<PasswordResetValues>({
    resolver: zodResolver(passwordResetSchema),
    defaultValues: { password: "", confirmPassword: "" },
  })

  const submit = async (values: PasswordResetValues) => {
    setRequestError(null)
    setIsSubmitting(true)
    try {
      await resetPassword(token, values)
      setComplete(true)
    } catch (error: unknown) {
      setRequestError(isAppError(error) ? error : normalizeAppError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="w-full">
      <header className="mb-8">
        <h1 className="type-page-title">Choose a new password</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Use a unique password with at least 12 characters.
        </p>
      </header>
      <div className="space-y-5">
        {complete ? (
          <Alert>
            <CircleCheckIcon aria-hidden="true" />
            <AlertTitle>Password updated</AlertTitle>
            <AlertDescription>
              Your password has been reset. You can now sign in.
            </AlertDescription>
          </Alert>
        ) : null}
        <FormMessage error={requestError} />
        {!complete ? (
          <form
            className="space-y-5"
            noValidate
            onSubmit={(event) => void form.handleSubmit(submit)(event)}
          >
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="new-password">
                New password
              </label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(form.formState.errors.password)}
                {...form.register("password")}
              />
              {form.formState.errors.password ? (
                <p className="text-sm text-destructive">
                  {form.formState.errors.password.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="confirm-password">
                Confirm password
              </label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(form.formState.errors.confirmPassword)}
                {...form.register("confirmPassword")}
              />
              {form.formState.errors.confirmPassword ? (
                <p className="text-sm text-destructive">
                  {form.formState.errors.confirmPassword.message}
                </p>
              ) : null}
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Updating password…" : "Update password"}
            </Button>
          </form>
        ) : (
          <Button className="w-full" onClick={() => void navigate("/login")}>
            Continue to sign in
          </Button>
        )}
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
