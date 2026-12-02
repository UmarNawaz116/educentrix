import type { ReactNode } from "react"
import {
  CircleAlertIcon,
  InboxIcon,
  RefreshCwIcon,
  ShieldAlertIcon,
  type LucideIcon,
} from "lucide-react"

import type { AppError } from "@/shared/api/app-error"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { Button } from "@/shared/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/ui/empty"
import { Skeleton } from "@/shared/ui/skeleton"

type PageEmptyProps = {
  title: string
  description: string
  action?: ReactNode
  icon?: LucideIcon
}

export function PageLoading({ label = "Loading page" }: { label?: string }) {
  return (
    <div
      className="flex max-w-3xl flex-col gap-6"
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">{label}</span>
      <div className="flex flex-col gap-3" aria-hidden="true">
        <Skeleton className="h-8 w-2/5" />
        <Skeleton className="h-4 w-3/4" />
      </div>
      <div className="flex flex-col gap-3" aria-hidden="true">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    </div>
  )
}

export function PageEmpty({
  title,
  description,
  action,
  icon: Icon = InboxIcon,
}: PageEmptyProps) {
  return (
    <Empty className="min-h-72 border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  )
}

type PageErrorProps = {
  error: AppError
  onRetry?: () => void
  title?: string
}

export function PageError({
  error,
  onRetry,
  title = "We could not load this page",
}: PageErrorProps) {
  return (
    <Alert variant="destructive" className="max-w-3xl">
      <CircleAlertIcon aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>{error.message}</p>
        {"requestId" in error && error.requestId ? (
          <p data-tabular>Support reference: {error.requestId}</p>
        ) : null}
        {onRetry ? (
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            <RefreshCwIcon data-icon="inline-start" aria-hidden="true" />
            Try again
          </Button>
        ) : null}
      </AlertDescription>
    </Alert>
  )
}

export function PermissionDenied({
  description = "Your account does not have permission to open this page.",
}: {
  description?: string
}) {
  return (
    <PageEmpty
      icon={ShieldAlertIcon}
      title="Access restricted"
      description={description}
    />
  )
}
