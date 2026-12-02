import type { ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"

import { useAppearance } from "@/app/providers/appearance-provider"
import { cn } from "@/shared/lib/utils"

type RevealProps = {
  children: ReactNode
  className?: string | undefined
  delay?: number | undefined
}

/** A restrained content reveal for page-level groups, not individual controls. */
export function ContentReveal({ children, className, delay = 0 }: RevealProps) {
  const prefersReducedMotion = useReducedMotion()
  const { appearance } = useAppearance()
  const reduceMotion = prefersReducedMotion || appearance.motion === "reduced"

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className={cn(className)}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { delay, duration: 0.28, ease: [0.22, 1, 0.36, 1] }
      }
    >
      {children}
    </motion.div>
  )
}
