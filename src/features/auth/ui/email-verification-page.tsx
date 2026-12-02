import { useState } from "react"
import { CheckCircle2Icon, MailCheckIcon } from "lucide-react"
import { Link, useSearchParams } from "react-router-dom"

import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { Button } from "@/shared/ui/button"

export function EmailVerificationPage() {
  const [searchParams] = useSearchParams()
  const [sent, setSent] = useState(false)
  const verified = searchParams.get("status") === "verified"

  return (
    <section className="w-full">
      <MailCheckIcon className="size-9 text-primary" aria-hidden="true" />
      <h1 className="mt-5 type-page-title">
        {verified ? "Email verified" : "Check your inbox"}
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {verified
          ? "Your address is confirmed. You can now return to your EduCentrix workspace."
          : "We sent a verification link to your university email address. Open it in this browser to finish setting up your account."}
      </p>
      {verified ? (
        <Alert className="mt-6">
          <CheckCircle2Icon aria-hidden="true" />
          <AlertTitle>Ready to continue</AlertTitle>
          <AlertDescription>
            Sign in with the account you just verified.
          </AlertDescription>
        </Alert>
      ) : null}
      <div className="mt-7 flex flex-wrap gap-3">
        <Link to="/login">
          <Button>Return to sign in</Button>
        </Link>
        {!verified ? (
          <Button variant="outline" onClick={() => setSent(true)}>
            {sent ? "Verification email sent" : "Resend link"}
          </Button>
        ) : null}
      </div>
    </section>
  )
}
