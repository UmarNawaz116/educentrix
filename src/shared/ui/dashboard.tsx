import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { Badge } from "@/shared/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/shared/ui/progress"
import { cn } from "@/shared/lib/utils"
import { ContentReveal } from "@/shared/ui/motion"

type DashboardHeaderProps = {
  eyebrow?: string
  title: string
  description: string
  badge?: string
  action?: ReactNode
}

export function DashboardHeader({
  eyebrow,
  title,
  description,
  badge,
  action,
}: DashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-5 border-b border-border/80 pb-7 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          {badge ? <Badge variant="secondary">{badge}</Badge> : null}
          {eyebrow ? <span className="text-xs font-medium text-muted-foreground">{eyebrow}</span> : null}
        </div>
        <h1 className="mt-3 type-page-title text-balance">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {action}
      </div>
    </header>
  )
}

type Metric = {
  value: string
  label: string
  detail: string
  icon: LucideIcon
}

export function MetricBand({ metrics }: { metrics: readonly Metric[] }) {
  return (
    <section aria-label="Dashboard summary" className="overflow-hidden rounded-xl bg-surface-raised shadow-sm ring-1 ring-foreground/8">
      <div className="grid grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon
          return (
            <article
              key={metric.label}
              className={cn(
                "relative min-w-0 p-5 sm:p-6",
                index === 1 && "border-l border-border/80",
                index === 2 && "border-t border-border/80 xl:border-t-0 xl:border-l",
                index === 3 && "border-t border-l border-border/80 xl:border-t-0",
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-heading text-3xl font-bold tracking-[-0.04em]" data-tabular>
                    {metric.value}
                  </p>
                  <h2 className="mt-2 text-sm font-semibold">{metric.label}</h2>
                </div>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-emphasis text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{metric.detail}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}

type DashboardWidgetProps = {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
  contentClassName?: string
}

export function DashboardWidget({
  title,
  description,
  action,
  children,
  className,
  contentClassName,
}: DashboardWidgetProps) {
  return (
    <ContentReveal className={className}>
    <Card className="h-full shadow-sm ring-1 ring-foreground/8">
      <CardHeader className="border-b border-border/80">
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {action ? <CardAction>{action}</CardAction> : null}
      </CardHeader>
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
    </ContentReveal>
  )
}

type ProgressItem = { label: string; value: number; detail?: string }

export function ProgressList({ items }: { items: readonly ProgressItem[] }) {
  return (
    <div className="flex flex-col gap-5">
      {items.map((item) => (
        <div key={item.label}>
          <Progress value={item.value}>
            <ProgressLabel>{item.label}</ProgressLabel>
            <ProgressValue />
          </Progress>
          {item.detail ? (
            <p className="mt-2 text-xs text-muted-foreground">{item.detail}</p>
          ) : null}
        </div>
      ))}
    </div>
  )
}

export function DashboardLink({ children }: { children: ReactNode }) {
  return <span className="text-sm font-medium text-primary">{children}</span>
}
