import { ArrowLeftIcon, SearchXIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { buttonVariants } from "@/shared/ui/button"
import { PageEmpty } from "@/shared/ui/page-state"

export function NotFoundPage() {
  return (
    <PageEmpty
      icon={SearchXIcon}
      title="Page not found"
      description="The address may be incorrect, or the page may have moved."
      action={
        <Link className={buttonVariants()} to="/">
          <ArrowLeftIcon data-icon="inline-start" aria-hidden="true" />
          Return home
        </Link>
      }
    />
  )
}
