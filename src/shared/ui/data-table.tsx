import type { ReactNode } from "react"

import { cn } from "@/shared/lib/utils"

export function DataTable({ children, className, label }: { children: ReactNode; className?: string; label: string }) {
  return (
    <div aria-label={label} className={cn("overflow-x-auto rounded-xl bg-card shadow-sm ring-1 ring-foreground/8", className)} role="region" tabIndex={0}>
      <table className="w-full min-w-[38rem] border-collapse text-left text-sm">{children}</table>
    </div>
  )
}

export function DataTableHead({ children }: { children: ReactNode }) {
  return <thead className="border-b border-border/80 bg-surface-sunken text-xs font-semibold text-muted-foreground">{children}</thead>
}

export function DataTableCell({ children, className, as = "td" }: { children: ReactNode; className?: string; as?: "td" | "th" }) {
  const Component = as
  return <Component className={cn("px-4 py-3.5 align-middle", className)}>{children}</Component>
}
