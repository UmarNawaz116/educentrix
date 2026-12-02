import { act, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"

import { AppearanceProvider, useAppearance } from "./appearance-provider"

function wrapper({ children }: { children: ReactNode }) {
  return <AppearanceProvider>{children}</AppearanceProvider>
}

describe("AppearanceProvider", () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.className = ""
    document.documentElement.removeAttribute("data-accent")
  })

  it("persists independent theme and widget preferences", () => {
    const { result } = renderHook(() => useAppearance(), { wrapper })

    act(() => {
      result.current.updateAppearance({
        accent: "forest",
        mode: "dark",
        dashboardWidgets: {
          schedule: false,
          progress: true,
          notifications: false,
        },
      })
    })

    expect(result.current.appearance.accent).toBe("forest")
    expect(result.current.appearance.dashboardWidgets.schedule).toBe(false)
    expect(document.documentElement).toHaveClass("dark")
    expect(document.documentElement.dataset.accent).toBe("forest")
    expect(window.localStorage.getItem("educentrix.appearance.v1")).toContain(
      '"schedule":false',
    )
  })
})
