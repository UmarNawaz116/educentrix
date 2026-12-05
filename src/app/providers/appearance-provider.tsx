import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { z } from "zod"

const appearanceSchema = z.object({
  mode: z.enum(["light", "dark", "system"]),
  accent: z.enum(["iris", "ocean", "forest", "plum"]),
  contrast: z.enum(["standard", "high"]),
  transparency: z.enum(["full", "reduced"]),
  fontScale: z.enum(["90", "100", "112.5", "125"]),
  motion: z.enum(["full", "reduced"]),
  dashboardWidgets: z.object({
    schedule: z.boolean(),
    progress: z.boolean(),
    notifications: z.boolean(),
  }),
})

export type AppearanceSettings = z.infer<typeof appearanceSchema>

const defaultAppearance: AppearanceSettings = {
  mode: "system",
  accent: "iris",
  contrast: "standard",
  transparency: "full",
  fontScale: "100",
  motion: "full",
  dashboardWidgets: {
    schedule: true,
    progress: true,
    notifications: true,
  },
}

const storageKey = "educentrix.appearance.v1"

type AppearanceContextValue = {
  appearance: AppearanceSettings
  setAppearance: (next: AppearanceSettings) => void
  updateAppearance: (next: Partial<AppearanceSettings>) => void
}

const AppearanceContext = createContext<AppearanceContextValue | null>(null)

function readStoredAppearance(): AppearanceSettings {
  if (typeof window === "undefined") {
    return defaultAppearance
  }

  try {
    const storedValue = window.localStorage.getItem(storageKey)
    if (!storedValue) {
      return defaultAppearance
    }

    const parsedValue = appearanceSchema.safeParse(JSON.parse(storedValue))
    return parsedValue.success ? parsedValue.data : defaultAppearance
  } catch {
    return defaultAppearance
  }
}

function applyAppearance(settings: AppearanceSettings, prefersDark: boolean) {
  const root = document.documentElement
  const useDarkMode =
    settings.mode === "dark" || (settings.mode === "system" && prefersDark)

  root.classList.toggle("dark", useDarkMode)
  root.dataset.accent = settings.accent
  root.dataset.contrast = settings.contrast
  root.dataset.fontScale = settings.fontScale
  root.dataset.motion = settings.motion
  root.dataset.transparency = settings.transparency
}

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] = useState(readStoredAppearance)

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const updateAppearance = () =>
      applyAppearance(appearance, mediaQuery.matches)

    updateAppearance()
    mediaQuery.addEventListener("change", updateAppearance)
    window.localStorage.setItem(storageKey, JSON.stringify(appearance))

    return () => mediaQuery.removeEventListener("change", updateAppearance)
  }, [appearance])

  const value = useMemo(
    () => ({
      appearance,
      setAppearance,
      updateAppearance: (next: Partial<AppearanceSettings>) => {
        setAppearance((current) => ({ ...current, ...next }))
      },
    }),
    [appearance],
  )

  return (
    <AppearanceContext.Provider value={value}>
      {children}
    </AppearanceContext.Provider>
  )
}

export function useAppearance() {
  const context = useContext(AppearanceContext)

  if (!context) {
    throw new Error("useAppearance must be used within AppearanceProvider.")
  }

  return context
}
