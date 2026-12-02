import type { SVGProps } from "react"

import { cn } from "@/shared/lib/utils"

export function AcademicConstellation({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none", className)}
      fill="none"
      viewBox="0 0 560 430"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M88 100 280 42l192 58v188l-192 82-192-82V100Z" stroke="currentColor" strokeOpacity=".24" strokeWidth="1.5" />
      <path d="M170 150 280 112l110 38v110l-110 48-110-48V150Z" stroke="currentColor" strokeOpacity=".55" strokeWidth="1.5" />
      <path d="M280 42v70M88 100l82 50M472 100l-82 50M280 308v62M170 260 88 288M390 260l82 28" stroke="currentColor" strokeOpacity=".36" strokeWidth="1.5" />
      <path d="M230 182 280 164l50 18v58l-50 22-50-22v-58Z" fill="currentColor" fillOpacity=".14" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="280" cy="211" r="12" fill="currentColor" />
      <circle cx="280" cy="42" r="6" fill="currentColor" />
      <circle cx="88" cy="100" r="6" fill="currentColor" />
      <circle cx="472" cy="100" r="6" fill="currentColor" />
      <circle cx="88" cy="288" r="6" fill="currentColor" />
      <circle cx="472" cy="288" r="6" fill="currentColor" />
      <circle cx="280" cy="370" r="6" fill="currentColor" />
    </svg>
  )
}
