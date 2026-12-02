import { useLocation } from "react-router-dom"

import { useAuth } from "@/features/auth/model/auth-context"
import { PageEmpty } from "@/shared/ui/page-state"

export function AppPlaceholderPage() {
  const { session } = useAuth()
  const location = useLocation()
  const pageName = location.pathname.split("/").filter(Boolean).at(-1)

  return (
    <PageEmpty
      title="Workspace area ready"
      description={`The ${pageName ?? "requested"} workspace is reserved for the approved ${session?.user.role ?? "user"} feature contract.`}
    />
  )
}
