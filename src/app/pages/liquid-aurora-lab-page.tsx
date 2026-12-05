import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowDown, ArrowUpRight, Bell, BookOpen, CalendarDays, Check, Moon, MousePointer2, Sparkles, Sun, Waves } from "lucide-react"

import { EduCentrixLogo } from "@/assets/brand/educentrix-logo"
import { type AppearanceSettings, useAppearance } from "@/app/providers/appearance-provider"
import { cn } from "@/shared/lib/utils"
import { AnimatedCounter, AnimatedRing, AmbientCanvas, GlassSurface, ReflectiveEdge, ScrollProgress, ScrollReveal } from "@/shared/ui/liquid-aurora"
import { AchievementMedallion, AuroraOrbit, FloatingAcademicBook, FloatingShadow, GraphicLighting, KnowledgeUniverse } from "@/shared/ui/liquid-aurora-graphics"

const themes = [
  ["iris", "Aurora Violet", "#5941C8"] satisfies [AppearanceSettings["accent"], string, string],
  ["ocean", "Glacier Ocean", "#83DDF2"] satisfies [AppearanceSettings["accent"], string, string],
  ["forest", "Emerald Jade", "#72E3BD"] satisfies [AppearanceSettings["accent"], string, string],
  ["plum", "Amethyst Rose", "#F2B8C8"] satisfies [AppearanceSettings["accent"], string, string],
] as const

function ThemeRail() {
  const { appearance, updateAppearance } = useAppearance()
  return (
    <div className="lab-theme-rail" aria-label="Liquid Aurora theme controls">
      {themes.map(([value, label, color]) => (
        <button
          aria-label={`Use ${label} theme`}
          className={cn("theme-dot", appearance.accent === value && "theme-dot-active")}
          key={value}
          onClick={() => updateAppearance({ accent: value })}
          title={label}
          type="button"
        >
          <span style={{ background: color }} />
        </button>
      ))}
      <span className="theme-rail-divider" />
      <button aria-label="Use light appearance" className="theme-mode" onClick={() => updateAppearance({ mode: "light" })} type="button"><Sun size={16} /></button>
      <button aria-label="Use dark appearance" className="theme-mode" onClick={() => updateAppearance({ mode: "dark" })} type="button"><Moon size={16} /></button>
    </div>
  )
}

function MiniChart() {
  const bars = [36, 52, 44, 72, 56, 84, 64, 92, 72, 78, 58, 86]
  return <div aria-label="Study time trend for twelve months" className="mini-chart" role="img">{bars.map((height, index) => <span key={index} style={{ height: `${String(height)}%` }} />)}</div>
}

export function LiquidAuroraLabPage() {
  const [activeMaterial, setActiveMaterial] = useState<"pearl" | "optical" | "crystal" | "obsidian" | "champagne">("optical")
  const [notificationOpen, setNotificationOpen] = useState(false)
  const { appearance, updateAppearance } = useAppearance()
  return (
    <main className="aurora-lab" id="main-content">
      <ScrollProgress />
      <AmbientCanvas />
      <header className="lab-header">
        <Link className="lab-brand" to="/"><EduCentrixLogo className="h-8 w-auto" /><span>Liquid Aurora<br /><small>Design laboratory</small></span></Link>
        <nav aria-label="Laboratory sections" className="lab-nav"><a href="#materials">Materials</a><a href="#motion">Motion</a><a href="#art">Art direction</a></nav>
        <ThemeRail />
      </header>

      <div className="lab-shell">
        <section className="lab-hero" aria-labelledby="lab-title">
          <div className="lab-hero-copy">
            <div className="eyebrow"><Sparkles size={15} /> EduCentrix 3.0 <span>•</span> Phase 1</div>
            <h1 id="lab-title">A calmer surface for ambitious learning.</h1>
            <p>Liquid Aurora is the visual foundation for university work that feels focused, atmospheric and unmistakably EduCentrix.</p>
            <div className="lab-actions"><a className="aurora-button aurora-button-primary" href="#materials">Explore materials <ArrowDown size={16} /></a><a className="aurora-button aurora-button-quiet" href="#art">View art direction <ArrowUpRight size={16} /></a></div>
            <div className="lab-meta"><span><Waves size={15} /> Optical depth, bounded</span><span><Check size={15} /> WCAG-aware surfaces</span></div>
          </div>
          <GlassSurface className="hero-art-frame" material="obsidian" interactive>
            <ReflectiveEdge />
            <div className="hero-art-glow" />
            <GraphicLighting /><FloatingShadow /><FloatingAcademicBook alt="Translucent violet open book floating above a violet light field" />
            <div className="art-caption"><span>Signature object</span><strong>Open knowledge</strong></div>
          </GlassSurface>
        </section>

        <section className="lab-bento" aria-label="Laboratory overview">
          <GlassSurface className="bento-welcome" material="pearl"><span className="bento-kicker">The operating mood</span><h2>Precision, with a little atmosphere.</h2><p>Editorial spacing, quiet data density and optical materials reserved for moments that deserve emphasis.</p><div className="bento-line" /></GlassSurface>
          <GlassSurface className="bento-metric" material="crystal"><AnimatedCounter label="active learning paths" value="06" /><AnimatedCounter label="week focus" value="87%" /><MiniChart /></GlassSurface>
          <GlassSurface className="bento-ring" material="pearl"><AnimatedRing label="term progress" value={68} /><div><span className="bento-kicker">Next checkpoint</span><strong>Design systems studio</strong><small>Thursday · 10:30</small></div></GlassSurface>
        </section>

        <section className="lab-section" id="materials" aria-labelledby="materials-title">
          <ScrollReveal><div className="section-heading"><div><span className="eyebrow">01 / Material study</span><h2 id="materials-title">Surfaces with a point of view.</h2></div><p>Choose a family to feel the difference between a reading surface, a navigation layer and a celebratory object.</p></div></ScrollReveal>
          <div className="material-lab-grid">
            <div className="material-switcher" role="tablist" aria-label="Material families">{(["pearl", "optical", "crystal", "obsidian", "champagne"] as const).map((material) => <button aria-selected={activeMaterial === material} className={cn(activeMaterial === material && "active")} key={material} onClick={() => setActiveMaterial(material)} role="tab" type="button">{material}</button>)}</div>
            <GlassSurface className="material-preview" material={activeMaterial} interactive><div className="preview-light" /><span className="bento-kicker">{activeMaterial} material</span><h3>Layered depth, controlled clarity.</h3><p>Specular edges and responsive light stay behind the content, so academic work remains legible.</p><div className="preview-controls"><button className="aurora-button aurora-button-primary" type="button"><MousePointer2 size={15} /> Hover me</button><button className="aurora-button aurora-button-soft" type="button">Open popover</button></div></GlassSurface>
          </div>
        </section>

        <section className="lab-section" id="art" aria-labelledby="art-title">
          <ScrollReveal><div className="section-heading"><div><span className="eyebrow">02 / Graphical identity</span><h2 id="art-title">Learning, made tangible.</h2></div><p>Original EduCentrix artwork gives non-operational moments a memorable signature without pretending to be live data.</p></div></ScrollReveal>
          <div className="art-grid"><GlassSurface className="art-card art-card-wide" material="obsidian" interactive><KnowledgeUniverse alt="Crystalline open book surrounded by orbital knowledge objects" /><AuroraOrbit /><div className="art-card-label"><span>Knowledge network</span><strong>Many paths, one center.</strong></div></GlassSurface><GlassSurface className="art-card" material="champagne" interactive><AchievementMedallion alt="Champagne metal and lavender crystal academic achievement medallion" /><div className="art-card-label"><span>Achievement object</span><strong>Progress worth keeping.</strong></div></GlassSurface></div>
          <div className="graphic-studio-grid"><GlassSurface className="graphic-studio-card" material="pearl" interactive><div className="graphic-studio-copy"><span className="bento-kicker">Asset studio</span><h3>One visual language, many contexts.</h3><p>Light-mode transparency, full-bleed atmosphere and compact achievement signals are built from the same approved Liquid Aurora art direction.</p><small>Rendered artwork with CSS/Motion depth — not live 3D.</small></div><div className="graphic-studio-art"><FloatingAcademicBook variant="light" alt="Pearl-white and lavender open book asset" /></div></GlassSurface><GlassSurface className="graphic-studio-card graphic-studio-card-atmosphere" material="obsidian"><KnowledgeUniverse variant="atmosphere" /><div className="graphic-studio-copy"><span className="bento-kicker">Atmosphere layer</span><h3>Quiet space behind the work.</h3><p>Background-only aurora ribbons stay decorative and never carry essential meaning.</p></div></GlassSurface></div>
          <div className="component-deck" aria-label="Academic component compositions"><GlassSurface className="component-deck-nav" material="optical"><div className="floating-academic-nav"><span className="nav-orb"><BookOpen size={16} /></span><button className="nav-pill-active" type="button">Overview</button><button type="button">Courses</button><button type="button">Calendar</button><button aria-expanded={notificationOpen} aria-label="Open notifications" className="nav-icon-button" onClick={() => setNotificationOpen((open) => !open)} type="button"><Bell size={16} /><i>2</i></button>{notificationOpen && <div className="notification-popover" role="status"><strong>Two learning moments</strong><span>Design systems studio starts Thursday.</span><span>New feedback is ready on your assignment.</span></div>}</div></GlassSurface><GlassSurface className="component-widget metric-widget" material="crystal"><span className="bento-kicker">Weekly focus</span><strong>18.6h</strong><span className="positive-chip">↑ 12% from last week</span><div className="activity-bars" aria-label="Weekly activity chart" role="img">{[34, 52, 42, 76, 58, 88, 46].map((height, index) => <span key={String(index)} style={{ height: `${String(height)}%` }} />)}</div></GlassSurface><GlassSurface className="component-widget calendar-widget" material="pearl"><div className="widget-heading"><span className="bento-kicker">Schedule</span><CalendarDays size={16} /></div><strong>October 2026</strong><div className="calendar-grid" aria-label="October 2026 calendar">{["M", "T", "W", "T", "F", "S", "S", "28", "29", "30", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18"].map((day, index) => <span className={index === 13 ? "calendar-today" : ""} key={`${day}-${String(index)}`}>{day}</span>)}</div></GlassSurface></div>
        </section>

        <section className="lab-section motion-section" id="motion" aria-labelledby="motion-title">
          <ScrollReveal><div className="section-heading"><div><span className="eyebrow">03 / Interaction grammar</span><h2 id="motion-title">Motion that answers the hand.</h2></div><p>Try the settings below. Every transition has a static, reduced-motion and high-contrast state.</p></div></ScrollReveal>
          <GlassSurface className="motion-lab" material="pearl"><div className="motion-demo"><div className="motion-orbit"><span /><span /><span /></div><div className="motion-card"><span className="bento-kicker">Scroll response</span><strong>Soft on entry. Reversible on exit.</strong><small>Decorative layers move; essential content stays put.</small></div></div><div className="motion-options"><label><span>Reduced motion</span><input checked={appearance.motion === "reduced"} onChange={(event) => updateAppearance({ motion: event.target.checked ? "reduced" : "full" })} type="checkbox" /></label><label><span>High contrast</span><input checked={appearance.contrast === "high"} onChange={(event) => updateAppearance({ contrast: event.target.checked ? "high" : "standard" })} type="checkbox" /></label><label><span>System appearance</span><input checked={appearance.mode === "system"} onChange={(event) => updateAppearance({ mode: event.target.checked ? "system" : "light" })} type="checkbox" /></label></div></GlassSurface>
        </section>

        <footer className="lab-footer"><span>EduCentrix / Liquid Aurora</span><span>Foundation preview · implementation laboratory</span><Link to="/design-system">Open existing foundation →</Link></footer>
      </div>
    </main>
  )
}
