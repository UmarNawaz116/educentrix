import { useRef, type CSSProperties, type ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"

import { useAppearance } from "@/app/providers/appearance-provider"
import { cn } from "@/shared/lib/utils"

const artwork = {
  sourceBook: new URL("../../assets/liquid-aurora/aurora-open-book.png", import.meta.url).href,
  lightBook: new URL("../../assets/liquid-aurora/variants/aurora-open-book-light-alpha.png", import.meta.url).href,
  authBook: new URL("../../assets/liquid-aurora/variants/aurora-open-book-auth-wide.png", import.meta.url).href,
  network: new URL("../../assets/liquid-aurora/aurora-knowledge-network.png", import.meta.url).href,
  networkLight: new URL("../../assets/liquid-aurora/variants/aurora-knowledge-network-light.png", import.meta.url).href,
  atmosphere: new URL("../../assets/liquid-aurora/variants/aurora-knowledge-atmosphere.png", import.meta.url).href,
  medallion: new URL("../../assets/liquid-aurora/variants/aurora-achievement-medallion.png", import.meta.url).href,
  medallionCyan: new URL("../../assets/liquid-aurora/variants/aurora-achievement-medallion-cyan.png", import.meta.url).href,
}

export function AnimatedGraphic({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduced = useReducedMotion()
  const { appearance } = useAppearance()
  const isReduced = reduced || appearance.motion === "reduced"
  return <motion.div animate={{ opacity: 1, y: 0 }} className={cn("aurora-graphic", className)} initial={isReduced ? false : { opacity: 0, y: 10 }} transition={isReduced ? { duration: 0 } : { delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
}

export function GraphicLighting({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("graphic-lighting", className)} />
}

export function FloatingShadow({ className }: { className?: string }) {
  const reduced = useReducedMotion()
  return <motion.span aria-hidden="true" className={cn("floating-shadow", className)} {...(reduced ? {} : { animate: { scaleX: [0.88, 1, 0.88], opacity: [0.42, 0.62, 0.42] }, transition: { duration: 4.6, ease: "easeInOut", repeat: Infinity } })} />
}

export function AuroraOrbit({ className, children }: { className?: string; children?: ReactNode }) {
  const reduced = useReducedMotion()
  return <div className={cn("aurora-orbit", className)}>{children}<motion.svg aria-hidden="true" className="aurora-orbit-svg" {...(reduced ? {} : { animate: { rotate: 360 }, transition: { duration: 28, ease: "linear", repeat: Infinity } })} viewBox="0 0 360 220"><ellipse cx="180" cy="110" rx="160" ry="72" /><ellipse cx="180" cy="110" rx="130" ry="94" transform="rotate(28 180 110)" /></motion.svg></div>
}

export function CrystalObject({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return <img alt={alt} className={cn("crystal-object", className)} loading="lazy" src={src} />
}

export function ThemeAwareArtwork({ children, className }: { children: ReactNode; className?: string }) {
  const { appearance } = useAppearance()
  return <div className={cn("theme-aware-artwork", `art-theme-${appearance.accent}`, className ?? "")}>{children}</div>
}

export function FloatingAcademicBook({ variant = "source", alt = "Translucent violet open book", className }: { variant?: "source" | "light" | "auth"; alt?: string; className?: string }) {
  const reduced = useReducedMotion()
  const frameRef = useRef<HTMLDivElement>(null)
  const file = variant === "light" ? artwork.lightBook : variant === "auth" ? artwork.authBook : artwork.sourceBook
  function onMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType === "touch" || !frameRef.current) return
    const bounds = frameRef.current.getBoundingClientRect()
    frameRef.current.style.setProperty("--art-x", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 8}deg`)
    frameRef.current.style.setProperty("--art-y", `${((event.clientY - bounds.top) / bounds.height - 0.5) * -8}deg`)
  }
  return <div className={cn("floating-academic-book", className)} onPointerLeave={() => frameRef.current?.style.setProperty("--art-x", "0deg")} onPointerMove={onMove} ref={frameRef}><motion.img alt={alt} className="graphic-artwork" loading="eager" src={file} {...(reduced ? {} : { animate: { y: [0, -8, 0] }, transition: { duration: 5.2, ease: "easeInOut", repeat: Infinity } })} /></div>
}

export function KnowledgeUniverse({ variant = "source", alt = "Crystalline knowledge universe", className }: { variant?: "source" | "light" | "atmosphere"; alt?: string; className?: string }) {
  const file = variant === "light" ? artwork.networkLight : variant === "atmosphere" ? artwork.atmosphere : artwork.network
  return <ThemeAwareArtwork className={className ?? ""}><img alt={variant === "atmosphere" ? "" : alt} className="graphic-artwork" loading="lazy" src={file} /></ThemeAwareArtwork>
}

export function AchievementMedallion({ cyan = false, alt = "Academic achievement medallion", className }: { cyan?: boolean; alt?: string; className?: string }) {
  return <ThemeAwareArtwork className={cn("achievement-medallion", className)}><img alt={alt} className="graphic-artwork" loading="lazy" src={cyan ? artwork.medallionCyan : artwork.medallion} /></ThemeAwareArtwork>
}

export function GraphicStudioMark({ label }: { label: string }) {
  return <span className="graphic-studio-mark" style={{ "--graphic-label": `'${label}'` } as CSSProperties} />
}
