import { RotateCcw, Sparkles, Sun, Moon, Monitor, Eye, EyeOff } from "lucide-react"
import type { CSSProperties } from "react"
import { useAppearance, type AppearanceSettings } from "@/app/providers/appearance-provider"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { cn } from "@/shared/lib/utils"

const themes: { value: AppearanceSettings["accent"]; label: string; copy: string; className: string; tint: string }[] = [
  { value: "iris", label: "Aurora Violet", copy: "Crystal light for focused study", className: "appearance-swatch--iris", tint: "#E9E2FF" },
  { value: "ocean", label: "Glacier Ocean", copy: "Cool clarity for deep work", className: "appearance-swatch--ocean", tint: "#DCEEFF" },
  { value: "forest", label: "Emerald Jade", copy: "A grounded, restorative rhythm", className: "appearance-swatch--forest", tint: "#DDF4EB" },
  { value: "plum", label: "Amethyst Rose", copy: "Warm energy for creative work", className: "appearance-swatch--plum", tint: "#F4E2FA" },
]

const modes: { value: AppearanceSettings["mode"]; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Day", icon: Sun },
  { value: "dark", label: "Night", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
]

const defaults: AppearanceSettings = { mode: "system", accent: "iris", contrast: "standard", transparency: "full", fontScale: "100", motion: "full", dashboardWidgets: { schedule: true, progress: true, notifications: true } }

export function AppearancePage() {
  const { appearance, updateAppearance, setAppearance } = useAppearance()
  const activeTheme = themes.find((theme) => theme.value === appearance.accent) ?? { value: "iris" as const, label: "Aurora Violet", copy: "Crystal light for focused study", className: "appearance-swatch--iris", tint: "#E9E2FF" }
  const reset = () => setAppearance(defaults)
  return (
    <section className="settings-studio">
      <header className="settings-studio__header">
        <div><p className="type-eyebrow">Workspace / Profile and appearance</p><h1 className="type-page-title mt-2">Appearance studio</h1><p className="mt-2 max-w-2xl text-muted-foreground">Tune the light, contrast, and rhythm of your academic workspace. Every choice is saved on this device.</p></div>
        <Button variant="outline" onClick={reset}><RotateCcw data-icon="inline-start" aria-hidden="true" />Reset studio</Button>
      </header>
      <div className="settings-studio__layout">
        <div className="settings-studio__controls">
          <div className="settings-studio__section-heading"><span className="settings-studio__index">01</span><div><h2>Choose an atmosphere</h2><p>Four coordinated palettes, each with day and night expression.</p></div></div>
          <div className="settings-theme-grid" role="group" aria-label="Theme accents">
            {themes.map((theme) => <button key={theme.value} type="button" aria-pressed={appearance.accent === theme.value} onClick={() => updateAppearance({ accent: theme.value })} className={cn("settings-theme", appearance.accent === theme.value && "settings-theme--active")}><span className={cn("appearance-swatch", theme.className)} /><span className="settings-theme__label">{theme.label}{appearance.accent === theme.value && <Badge>Selected</Badge>}</span><span className="settings-theme__copy">{theme.copy}</span></button>)}
          </div>
          <div className="settings-studio__section-heading"><span className="settings-studio__index">02</span><div><h2>Set the light</h2><p>Switch instantly; the preview follows without a page reload.</p></div></div>
          <div className="settings-mode-control" role="group" aria-label="Appearance mode">{modes.map(({ value, label, icon: Icon }) => <button key={value} type="button" aria-pressed={appearance.mode === value} onClick={() => updateAppearance({ mode: value })} className={cn("settings-mode", appearance.mode === value && "settings-mode--active")}><Icon size={16} aria-hidden="true" /><span>{label}</span></button>)}</div>
          <div className="settings-studio__section-heading"><span className="settings-studio__index">03</span><div><h2>Make it yours</h2><p>Accessible controls and optional workspace widgets.</p></div></div>
          <div className="settings-preference-list">
            <div><span><strong>Font scale</strong><small>Adjust reading size across the workspace.</small></span><select id="font-scale" aria-label="Font scale" value={appearance.fontScale} onChange={(event) => updateAppearance({ fontScale: event.target.value as AppearanceSettings["fontScale"] })}><option value="90">90%</option><option value="100">100%</option><option value="112.5">112.5%</option><option value="125">125%</option></select></div>
            {[{ key: "motion", title: "Reduced motion", copy: "Keep essential feedback, soften decoration." }, { key: "transparency", title: "Reduced transparency", copy: "Use opaque surfaces for maximum clarity." }, { key: "contrast", title: "High contrast", copy: "Strengthen boundaries and text contrast." }].map((item) => <div key={item.key}><span><strong>{item.title}</strong><small>{item.copy}</small></span><input aria-label={item.title} type="checkbox" checked={item.key === "motion" ? appearance.motion === "reduced" : item.key === "transparency" ? appearance.transparency === "reduced" : appearance.contrast === "high"} onChange={(event) => updateAppearance({ [item.key]: event.target.checked ? (item.key === "contrast" ? "high" : "reduced") : (item.key === "contrast" ? "standard" : "full") })} /></div>)}
            {(Object.keys(appearance.dashboardWidgets) as (keyof AppearanceSettings["dashboardWidgets"])[]).map((widget) => <div key={widget}><span><strong>{widget.charAt(0).toUpperCase() + widget.slice(1)} widget</strong><small>Show this context on the student dashboard.</small></span><input aria-label={`${widget} widget`} type="checkbox" checked={appearance.dashboardWidgets[widget]} onChange={(event) => updateAppearance({ dashboardWidgets: { ...appearance.dashboardWidgets, [widget]: event.target.checked } })} /></div>)}
          </div>
        </div>
        <aside className="settings-studio__preview" style={{ "--preview-tint": activeTheme.tint } as CSSProperties}>
          <div className="settings-preview__glow" aria-hidden="true" /><div className="settings-preview__top"><div><p className="type-eyebrow">Live preview</p><h2>{activeTheme.label}</h2></div><Sparkles size={20} aria-hidden="true" /></div>
          <div className="settings-preview__window"><div className="settings-preview__bar"><span className="settings-preview__dot" /><span className="settings-preview__line" /><span className="settings-preview__avatar">AR</span></div><div className="settings-preview__hero"><span>ACADEMIC MOMENTUM</span><strong>Your workspace, your rhythm.</strong><small>Progress is easier to read when the atmosphere feels like yours.</small><div className="settings-preview__meter"><i /></div></div><div className="settings-preview__tiles"><div><span>Progress</span><strong>68%</strong></div><div><span>Next focus</span><strong>Research brief</strong></div></div></div>
          <div className="settings-preview__status"><span className="settings-status-dot" />Live · {appearance.mode === "system" ? "system mode" : `${appearance.mode} mode`}<span className="ml-auto">{appearance.dashboardWidgets.progress ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />} widgets</span></div>
        </aside>
      </div>
    </section>
  )
}
