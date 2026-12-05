import { useState } from "react"
import { useNavigate } from "react-router-dom"

import { getRoleHome, getRoleLabel } from "@/features/auth/model/role-routes"
import { useAuth } from "@/features/auth/model/auth-context"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { CheckIcon } from "lucide-react"

const roleSteps = {
  student: [
    "Review your courses and deadlines",
    "Set your appearance preferences",
    "Find help from your course context",
  ],
  faculty: [
    "Review assigned courses",
    "Check assessment and grading work",
    "Use scoped student information carefully",
  ],
  admin: [
    "Review institution setup",
    "Manage people with approved access",
    "Publish campus information from its workspace",
  ],
} as const

export function OnboardingPage() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(() => Number(window.localStorage.getItem(`educentrix.onboarding.${session?.user.role ?? "guest"}`) ?? 0))

  if (!session) return null
  const steps = roleSteps[session.user.role]
  const isLastStep = step >= steps.length - 1
  const finish = () => { window.localStorage.setItem(`educentrix.onboarding.${session.user.role}`, String(steps.length)); void navigate(getRoleHome(session.user.role)) }

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <header>
        <Badge variant="secondary">
          {getRoleLabel(session.user.role)} onboarding
        </Badge>
        <h1 className="mt-4 type-page-title">Start with your workspace</h1>
        <p className="mt-3 max-w-prose text-muted-foreground">
          This optional introduction is tailored to your role. You can leave it
          at any time.
        </p>
      </header>
      <ol className="divide-y border-y">
        {steps.map((item, index) => (
          <li key={item} className="flex gap-4 py-4">
            <span
              className={
                index <= step
                  ? "flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                  : "flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
              }
            >
              {index < step ? (
                <CheckIcon className="size-4" aria-label="Completed" />
              ) : (
                index + 1
              )}
            </span>
            <div>
              <h2 className="font-medium">{item}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {index === step
                  ? "Current step"
                  : index < step
                    ? "Complete"
                    : "Up next"}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          onClick={finish}
        >
          Skip for now
        </Button>
        <Button
          onClick={() =>
            isLastStep
              ? finish()
              : setStep((current) => current + 1)
          }
        >
          {isLastStep ? "Open workspace" : "Continue"}
        </Button>
      </div>
    </section>
  )
}
