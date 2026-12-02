import type { ReactNode } from "react"
import { CircleAlertIcon, CircleCheckIcon, InfoIcon } from "lucide-react"

import { cn } from "@/shared/lib/utils"

type StatusTone = "success" | "warning" | "risk" | "info" | "neutral"

const toneClasses: Record<StatusTone, string> = {
  success: "bg-success/12 text-success dark:bg-success/16",
  warning: "bg-warning/13 text-warning dark:bg-warning/16",
  risk: "bg-risk/12 text-risk dark:bg-risk/16",
  info: "bg-info/12 text-info dark:bg-info/16",
  neutral: "bg-muted text-muted-foreground",
}

const toneIcon = {
  success: CircleCheckIcon,
  warning: CircleAlertIcon,
  risk: CircleAlertIcon,
  info: InfoIcon,
  neutral: InfoIcon,
} satisfies Record<StatusTone, typeof InfoIcon>

export function StatusLabel({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode
  tone?: StatusTone
  className?: string
}) {
  const Icon = toneIcon[tone]

  return (
    <span className={cn("inline-flex min-h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold", toneClasses[tone], className)}>
      <Icon aria-hidden="true" className="size-3.5" />
      {children}
    </span>
  )
}
