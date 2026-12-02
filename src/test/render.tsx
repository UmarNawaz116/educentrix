import type { ReactElement } from "react"
import { render } from "@testing-library/react"

import { AppProviders } from "@/app/providers/app-providers"

export function renderWithProviders(element: ReactElement) {
  return render(<AppProviders>{element}</AppProviders>)
}
