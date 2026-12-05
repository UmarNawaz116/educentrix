import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom"

import { login } from "@/features/auth/api/auth-api"
import {
  loginSchema,
  type LoginValues,
} from "@/features/auth/model/auth-schemas"
import { getRoleHome } from "@/features/auth/model/role-routes"
import { useAuth } from "@/features/auth/model/auth-context"
import { demoAccounts } from "@/mocks/fixtures/auth"
import {
  isAppError,
  normalizeAppError,
  type AppError,
} from "@/shared/api/app-error"
import { env } from "@/shared/config/env"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { Button } from "@/shared/ui/button"
import { Input } from "@/shared/ui/input"
import { CircleAlertIcon, EyeIcon, EyeOffIcon } from "lucide-react"

import { FormMessage } from "./form-message"

type LocationState = { from?: { pathname?: string } }

export function LoginPage() {
  const { establishSession } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [requestError, setRequestError] = useState<AppError | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  const sessionExpired = searchParams.get("reason") === "session-expired"
  const from = (location.state as LocationState | null)?.from?.pathname

  const submit = async (values: LoginValues) => {
    setRequestError(null)
    setIsSubmitting(true)

    try {
      const session = await login(values)
      establishSession(session)
      await navigate(from ?? getRoleHome(session.user.role), { replace: true })
    } catch (error: unknown) {
      const normalizedError = isAppError(error)
        ? error
        : normalizeAppError(error)
      setRequestError(normalizedError)

      if (normalizedError.kind === "validation") {
        for (const [field, messages] of Object.entries(
          normalizedError.fieldErrors,
        )) {
          if (field === "email" || field === "password") {
            const message = messages[0]
            if (message) {
              form.setError(field, { message })
            }
          }
        }
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="auth-form w-full max-w-md">
      <header className="mb-9">
        <p className="auth-form-kicker">Northstar University · Student access</p>
        <h1 className="font-heading text-3xl font-bold tracking-[-0.035em] sm:text-4xl">Welcome back</h1>
        <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
          Sign in with your institutional account to continue your academic day.
        </p>
      </header>

      <div className="space-y-6">
        {sessionExpired ? (
          <Alert>
            <CircleAlertIcon aria-hidden="true" />
            <AlertTitle>Your session ended</AlertTitle>
            <AlertDescription>
              Sign in again to continue securely.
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
            <label className="text-sm font-semibold" htmlFor="email">
              University email
            </label>
            <Input
              id="email"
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
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-4">
              <label className="text-sm font-semibold" htmlFor="password">
                Password
              </label>
              <Link
                className="text-sm font-medium text-primary hover:underline"
                to="/forgot-password"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                className="pr-12"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                aria-invalid={Boolean(form.formState.errors.password)}
                {...form.register("password")}
              />
              <button
                aria-label={showPassword ? "Hide credential" : "Show credential"}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 flex min-w-11 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => setShowPassword((current) => !current)}
                type="button"
              >
                {showPassword ? <EyeOffIcon className="size-4" aria-hidden="true" /> : <EyeIcon className="size-4" aria-hidden="true" />}
              </button>
            </div>
            {form.formState.errors.password ? (
              <p className="text-sm text-destructive">
                {form.formState.errors.password.message}
              </p>
            ) : null}
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        {env.appMode !== "api" ? (
          <div className="border-t border-border pt-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold">Demo access</h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Fictional accounts for reviewing this frontend only.
                </p>
              </div>
              <Link
                className="shrink-0 text-sm font-medium text-primary hover:underline"
                to="/register?token=valid-invitation-token"
              >
                Use invitation
              </Link>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {Object.entries(demoAccounts).map(([role, account]) => (
                <Button
                  key={role}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    form.reset({
                      email: account.email,
                      password: account.password,
                    })
                  }
                >
                  {role.charAt(0).toUpperCase() + role.slice(1)} demo
                </Button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
