import { ArrowRightIcon, CheckIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { buttonVariants } from "@/shared/ui/button"

const foundationItems = [
  [
    "Runtime",
    "Strict TypeScript, Vite, routing, and validated environment configuration.",
  ],
  [
    "Data boundary",
    "Axios, normalized errors, TanStack Query, and an MSW development seam.",
  ],
  [
    "Access",
    "Lazy session resolution with reusable authentication and role guards.",
  ],
  [
    "Interface",
    "Academic Modernism tokens and accessible loading, empty, error, and permission states.",
  ],
] as const

export function FoundationPage() {
  return (
    <section className="flex max-w-3xl flex-col gap-10">
      <div className="flex max-w-2xl flex-col gap-4">
        <h1 className="type-page-title">Frontend foundation</h1>
        <p className="max-w-prose text-base text-muted-foreground sm:text-lg">
          EduCentrix now has the application boundaries needed for academic
          features, without implementing those features ahead of their approved
          contracts.
        </p>
      </div>

      <dl className="divide-y border-y">
        {foundationItems.map(([term, description]) => (
          <div
            key={term}
            className="grid gap-2 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6"
          >
            <dt className="flex items-center gap-2 font-medium">
              <CheckIcon aria-hidden="true" />
              {term}
            </dt>
            <dd className="text-sm leading-6 text-muted-foreground">
              {description}
            </dd>
          </div>
        ))}
      </dl>

      <div>
        <Link className={buttonVariants()} to="/workspace">
          Check protected routing
          <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
