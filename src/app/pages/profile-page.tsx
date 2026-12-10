import { ArrowUpRight, Building2, Mail, ShieldCheck, Sparkles } from "lucide-react"
import { Link } from "react-router-dom"
import { useAuth } from "@/features/auth/model/auth-context"
import { Avatar, AvatarFallback } from "@/shared/ui/avatar"
import { Badge } from "@/shared/ui/badge"

export function ProfilePage() {
  const { session } = useAuth()
  if (!session) return null
  const initials = session.user.displayName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()
  return <section className="profile-studio"><header className="profile-studio__header"><div><p className="type-eyebrow">Workspace / Identity</p><h1 className="type-page-title mt-2">Your profile</h1><p className="mt-2 max-w-2xl text-muted-foreground">A calm home for your academic identity, workspace access, and personal atmosphere.</p></div><Link className="profile-studio__appearance" to="/settings/appearance"><Sparkles size={16} aria-hidden="true" />Open appearance studio<ArrowUpRight size={16} aria-hidden="true" /></Link></header><div className="profile-studio__hero"><div className="profile-studio__identity"><div className="profile-studio__avatar"><Avatar className="size-24"><AvatarFallback>{initials}</AvatarFallback></Avatar><span className="profile-studio__orb" aria-hidden="true" /></div><div><Badge variant="secondary">{session.user.role}</Badge><h2>{session.user.displayName}</h2><p>{session.institution.name}</p></div></div><div className="profile-studio__hero-note"><span className="type-eyebrow">Session verified</span><strong>Ready for the next chapter.</strong><small>Identity is supplied by the authenticated workspace session.</small></div></div><div className="profile-studio__details"><div className="profile-detail"><Mail size={18} aria-hidden="true" /><div><span>University account</span><strong>Institutional account</strong></div></div><div className="profile-detail"><Building2 size={18} aria-hidden="true" /><div><span>Institution</span><strong>{session.institution.name}</strong></div></div><div className="profile-detail"><ShieldCheck size={18} aria-hidden="true" /><div><span>Access scope</span><strong>Authenticated {session.user.role} workspace</strong></div></div></div></section>
}
