import { ArrowUpRightIcon, ShieldCheckIcon } from "lucide-react"
import { Link, Outlet } from "react-router-dom"

import { AcademicConstellation } from "@/assets/brand/academic-constellation"
import { EduCentrixLogo } from "@/assets/brand/educentrix-logo"
import { AuroraOrbit, GraphicLighting, KnowledgeUniverse } from "@/shared/ui/liquid-aurora-graphics"
import knowledgeAtmosphere from "@/assets/liquid-aurora/variants/aurora-knowledge-atmosphere.png"

export function AuthLayout() {
  return (
    <div className="auth-page min-h-screen bg-background text-foreground min-[1024px]:grid min-[1024px]:grid-cols-[minmax(0,1.1fr)_minmax(34rem,0.9fr)]">
      <a
        href="#main-content"
        className="fixed top-3 left-3 z-50 -translate-y-20 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform focus:translate-y-0"
      >
        Skip to main content
      </a>
      <aside className="auth-visual relative hidden min-h-screen flex-col justify-between overflow-hidden bg-sidebar px-12 py-11 text-sidebar-foreground min-[1024px]:flex xl:px-16">
        <AcademicConstellation className="absolute -right-24 top-1/2 w-[42rem] -translate-y-1/2 text-sidebar-primary opacity-60" />
        <img className="auth-visual-atmosphere" src={knowledgeAtmosphere} alt="" aria-hidden="true" />
        <AuroraOrbit className="auth-orbit auth-orbit-one" />
        <AuroraOrbit className="auth-orbit auth-orbit-two" />
        <Link
          to="/login"
          className="relative flex items-center gap-3 font-heading text-lg font-semibold"
        >
          <EduCentrixLogo className="h-10 w-auto" />
        </Link>
        <div className="auth-visual-content relative max-w-lg">
          <div className="auth-art-stage" aria-label="Crystalline academic knowledge universe">
            <KnowledgeUniverse className="auth-knowledge-art" />
            <GraphicLighting className="auth-art-light" />
            <span className="auth-art-node auth-art-node-one" aria-hidden="true" />
            <span className="auth-art-node auth-art-node-two" aria-hidden="true" />
          </div>
          <p className="auth-kicker">A calmer way to study</p>
          <h1 className="font-heading text-5xl font-bold tracking-[-0.04em] text-balance xl:text-6xl">
            Bring every idea into orbit.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-sidebar-foreground/75">
            EduCentrix brings courses, commitments and progress into one
            focused academic workspace.
          </p>
          <div className="mt-10 flex items-center gap-3 text-sm font-medium text-sidebar-foreground/80">
            <span className="flex size-9 items-center justify-center rounded-lg bg-sidebar-accent text-sidebar-primary"><ArrowUpRightIcon className="size-4" aria-hidden="true" /></span>
            <span>Designed for today&apos;s academic decisions.</span>
          </div>
        </div>
        <div className="auth-privacy relative flex max-w-md items-start gap-3 border-t border-sidebar-border pt-6 text-sm leading-6 text-sidebar-foreground/70">
          <ShieldCheckIcon
            className="mt-0.5 size-4 shrink-0 text-sidebar-primary"
            aria-hidden="true"
          />
          <p>
            Your institution verifies access on its server. This interface only
            helps you find the work available to you.
          </p>
        </div>
      </aside>
      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center justify-between border-b px-5 min-[1024px]:hidden">
          <Link
            to="/login"
            className="flex items-center gap-2 font-heading font-semibold"
          >
            <EduCentrixLogo className="h-9 w-auto" />
          </Link>
          <span className="text-xs text-muted-foreground">
            Northstar University
          </span>
        </header>
        <main
          id="main-content"
          tabIndex={-1}
          className="auth-main mx-auto flex w-full max-w-md flex-1 items-center px-5 py-10 sm:px-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}
