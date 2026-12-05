import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"

import { useAppearance } from "@/app/providers/appearance-provider"
import { cn } from "@/shared/lib/utils"

export type MaterialFamily =
  | "pearl"
  | "optical"
  | "crystal"
  | "obsidian"
  | "champagne"

export function AmbientCanvas({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("aurora-ambient", className)}>
      <span className="aurora-orb aurora-orb-violet" />
      <span className="aurora-orb aurora-orb-cyan" />
      <span className="aurora-orb aurora-orb-rose" />
      <span className="aurora-grid" />
    </div>
  )
}

export function AuroraGradient({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("aurora-gradient", className)} />
}

export function ReflectiveEdge({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("reflective-edge", className)} />
}

export function GlassSurface({
  children,
  className,
  material = "optical",
  interactive = false,
}: {
  children: ReactNode
  className?: string
  material?: MaterialFamily
  interactive?: boolean
}) {
  const surfaceRef = useRef<HTMLDivElement>(null)
  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return
    const bounds = event.currentTarget.getBoundingClientRect()
    surfaceRef.current?.style.setProperty("--pointer-x", `${String(((event.clientX - bounds.left) / bounds.width) * 100)}%`)
    surfaceRef.current?.style.setProperty("--pointer-y", `${String(((event.clientY - bounds.top) / bounds.height) * 100)}%`)
  }

  return (
    <div
      ref={surfaceRef}
      className={cn("glass-surface", `material-${material}`, "glass-interactive", interactive && "glass-interactive", className)}
      onPointerLeave={() => { surfaceRef.current?.style.setProperty("--pointer-x", "50%"); surfaceRef.current?.style.setProperty("--pointer-y", "50%") }}
      onPointerMove={handlePointerMove}
      style={{ "--pointer-x": "50%", "--pointer-y": "50%" } as React.CSSProperties}
    >
      {children}
    </div>
  )
}

export function ScrollReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const prefersReducedMotion = useReducedMotion()
  const { appearance } = useAppearance()
  const reduced = prefersReducedMotion || appearance.motion === "reduced"
  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className={className}
      initial={reduced ? false : { opacity: 0, y: 18 }}
      transition={reduced ? { duration: 0 } : { delay, duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function ScrollProgress() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? window.scrollY / max : 0)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  return <span aria-hidden="true" className="scroll-progress" style={{ transform: `scaleX(${String(progress)})` }} />
}

export function AnimatedCounter({ value, label }: { value: string; label: string }) {
  return (
    <div className="metric-readout">
      <strong data-tabular>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

export function AnimatedRing({ value, label }: { value: number; label: string }) {
  const radius = 42
  const circumference = 2 * Math.PI * radius
  return (
    <div className="ring-wrap">
      <svg aria-label={`${value}% ${label}`} className="progress-ring" role="img" viewBox="0 0 100 100">
        <circle className="ring-track" cx="50" cy="50" r={radius} />
        <circle className="ring-value" cx="50" cy="50" r={radius} style={{ strokeDasharray: circumference, strokeDashoffset: circumference * (1 - value / 100) }} />
      </svg>
      <span className="ring-label"><strong>{value}%</strong><small>{label}</small></span>
    </div>
  )
}
