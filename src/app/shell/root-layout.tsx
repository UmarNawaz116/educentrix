import { Link, Outlet } from "react-router-dom"

export function RootLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="fixed top-3 left-3 -translate-y-20 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-transform focus:translate-y-0"
      >
        Skip to main content
      </a>
      <header className="border-b bg-card">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
          <Link
            to="/"
            className="font-heading text-lg font-semibold tracking-tight"
          >
            EduCentrix
          </Link>
          <p className="hidden text-sm text-muted-foreground sm:block">
            University academic management
          </p>
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14"
      >
        <Outlet />
      </main>
    </div>
  )
}
