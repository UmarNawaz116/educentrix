import type { SVGProps } from "react"

import { cn } from "@/shared/lib/utils"

type LogoVariant = "horizontal" | "mark" | "monochrome"

type EduCentrixLogoProps = SVGProps<SVGSVGElement> & {
  variant?: LogoVariant
  title?: string
}

export function EduCentrixLogo({
  variant = "horizontal",
  title = "EduCentrix",
  className,
  ...props
}: EduCentrixLogoProps) {
  const includesWordmark = variant === "horizontal"
  const monochrome = variant === "monochrome"
  const width = includesWordmark ? "198" : "44"

  return (
    <svg
      aria-label={title}
      className={cn("shrink-0", className)}
      fill="none"
      height="44"
      role="img"
      viewBox={`0 0 ${width} 44`}
      width={width}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <title>{title}</title>
      <path
        d="M4 11.5 17.8 7v24L4 35.5V11.5ZM32 11.5 18.2 7v24L32 35.5V11.5Z"
        fill={monochrome ? "currentColor" : "var(--primary)"}
        stroke={monochrome ? "currentColor" : "var(--primary)"}
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path
        d="M10 15.5 15 14M10 21 15 19.5M22 14l5 1.5M22 19.5l5 1.5"
        stroke={monochrome ? "var(--background)" : "var(--primary-foreground)"}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="M18 4v7M18 4l-2.5 2.5M18 4l2.5 2.5"
        stroke={monochrome ? "currentColor" : "var(--success)"}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      {includesWordmark ? (
        <text
          fill="currentColor"
          fontFamily="Manrope Variable, Inter Variable, sans-serif"
          fontSize="17.5"
          fontWeight="750"
          letterSpacing="-0.6"
          x="49"
          y="27"
        >
          EduCentrix
        </text>
      ) : null}
    </svg>
  )
}
