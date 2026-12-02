import { PermissionDenied } from "@/shared/ui/page-state"

export function ForbiddenPage() {
  return (
    <PermissionDenied description="This workspace is not shown for your role. EduCentrix navigation helps with wayfinding, while the server verifies every access request." />
  )
}
