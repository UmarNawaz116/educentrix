import { WifiOffIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { Button } from "@/shared/ui/button"
import { PageEmpty } from "@/shared/ui/page-state"

export function OfflinePage() {
  return (
    <PageEmpty
      icon={WifiOffIcon}
      title="You’re offline"
      description="Reconnect to continue securely. EduCentrix does not queue academic changes while offline."
      action={
        <Link to="/">
          <Button>Try again</Button>
        </Link>
      }
    />
  )
}
