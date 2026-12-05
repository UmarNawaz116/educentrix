import { useAuth } from "@/features/auth/model/auth-context"
import { Avatar, AvatarFallback } from "@/shared/ui/avatar"

export function ProfilePage() {
  const { session } = useAuth()
  if (!session) return null
  const initials = session.user.displayName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()
  return <section className="max-w-2xl space-y-6"><header><p className="type-eyebrow">Account</p><h1 className="type-page-title mt-2">Your profile</h1><p className="mt-2 text-muted-foreground">Identity and workspace details supplied by the current session.</p></header><div className="surface-panel flex items-center gap-4 p-6"><Avatar className="size-16"><AvatarFallback className="text-lg">{initials}</AvatarFallback></Avatar><div><h2 className="text-xl font-semibold">{session.user.displayName}</h2><p className="mt-1 text-sm text-muted-foreground">{session.institution.name} · {session.user.role}</p></div></div></section>
}
