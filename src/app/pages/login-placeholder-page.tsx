import { ArrowLeftIcon, LogInIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { buttonVariants } from "@/shared/ui/button"
import { PageEmpty } from "@/shared/ui/page-state"

export function LoginPlaceholderPage() {
  return (
    <PageEmpty
      icon={LogInIcon}
      title="Sign-in is not connected yet"
      description="Authentication screens and credentials are outside this foundation task. The route is ready for the approved auth contract."
      action={
        <Link className={buttonVariants({ variant: "outline" })} to="/">
          <ArrowLeftIcon data-icon="inline-start" aria-hidden="true" />
          Return to foundation
        </Link>
      }
    />
  )
}
