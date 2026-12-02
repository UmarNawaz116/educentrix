import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate, useSearchParams } from "react-router-dom"

import { registerFromInvitation } from "@/features/auth/api/auth-api"
import {
  invitationRegistrationSchema,
  type InvitationRegistrationValues,
} from "@/features/auth/model/auth-schemas"
import { useAuth } from "@/features/auth/model/auth-context"
import {
  isAppError,
  normalizeAppError,
  type AppError,
} from "@/shared/api/app-error"
import { Button } from "@/shared/ui/button"
import { Input } from "@/shared/ui/input"

import { FormMessage } from "./form-message"

export function InvitationRegistrationPage() {
  const { establishSession } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token") ?? ""
  const [requestError, setRequestError] = useState<AppError | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const form = useForm<InvitationRegistrationValues>({
    resolver: zodResolver(invitationRegistrationSchema),
    defaultValues: { displayName: "", password: "", confirmPassword: "" },
  })

  const submit = async (values: InvitationRegistrationValues) => {
    setRequestError(null)
    setIsSubmitting(true)
    try {
      const session = await registerFromInvitation(token, values)
      establishSession(session)
      await navigate("/onboarding", { replace: true })
    } catch (error: unknown) {
      setRequestError(isAppError(error) ? error : normalizeAppError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="w-full">
      <header className="mb-8">
        <h1 className="type-page-title">Set up your account</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Complete your invitation to access the EduCentrix demo workspace.
        </p>
      </header>
      <div className="space-y-5">
        <FormMessage error={requestError} />
        <form
          className="space-y-5"
          noValidate
          onSubmit={(event) => void form.handleSubmit(submit)(event)}
        >
          <Field
            label="Full name"
            error={form.formState.errors.displayName?.message}
          >
            <Input
              id="displayName"
              autoComplete="name"
              aria-invalid={Boolean(form.formState.errors.displayName)}
              {...form.register("displayName")}
            />
          </Field>
          <Field
            label="Create password"
            error={form.formState.errors.password?.message}
          >
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(form.formState.errors.password)}
              {...form.register("password")}
            />
          </Field>
          <Field
            label="Confirm password"
            error={form.formState.errors.confirmPassword?.message}
          >
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(form.formState.errors.confirmPassword)}
              {...form.register("confirmPassword")}
            />
          </Field>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Creating account…" : "Create account"}
          </Button>
        </form>
        <p className="text-sm text-muted-foreground">
          Already have access?{" "}
          <Link
            className="font-medium text-primary hover:underline"
            to="/login"
          >
            Sign in
          </Link>
        </p>
      </div>
    </section>
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error: string | undefined
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">{label}</label>
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}
