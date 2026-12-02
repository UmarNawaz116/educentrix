import { useEffect, useRef, useState } from "react"
import { ArrowRightIcon, CommandIcon, SearchIcon } from "lucide-react"
import { useNavigate } from "react-router-dom"

import { useAuth } from "@/features/auth/model/auth-context"
import { roleNavigationItems } from "@/app/shell/navigation"
import { Input } from "@/shared/ui/input"

export function CommandPalette() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState("")

  const open = () => dialogRef.current?.showModal()
  const close = () => {
    dialogRef.current?.close()
    setQuery("")
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        open()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  if (!session) return null
  const items = roleNavigationItems(session.user.role).filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <>
      <button
        type="button"
        aria-keyshortcuts="Control+K Meta+K"
        className="hidden min-w-64 items-center gap-2 rounded-lg border border-border bg-surface-raised px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:flex"
        onClick={open}
      >
        <SearchIcon className="size-4" aria-hidden="true" /> Search your
        workspace{" "}
        <kbd className="ml-auto rounded border bg-muted px-1.5 py-0.5 text-xs">
          Ctrl K
        </kbd>
      </button>
      <button
        aria-label="Search your workspace Ctrl K"
        className="inline-flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
        onClick={open}
        type="button"
      >
        <SearchIcon className="size-4" aria-hidden="true" />
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Search your workspace"
        className="m-auto w-[min(92vw,38rem)] rounded-xl border bg-popover p-0 text-popover-foreground shadow-lg backdrop:bg-foreground/35"
      >
        <div className="flex items-center gap-2 border-b px-4 py-1">
          <CommandIcon
            className="size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            placeholder="Search your workspace"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="max-h-80 overflow-auto p-2" aria-live="polite">
          {items.length ? (
            items.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.to}
                  type="button"
                  className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted focus-visible:bg-muted"
                  onClick={() => {
                    close()
                    void navigate(item.to)
                  }}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{item.label}</span>
                    {item.description ? <span className="mt-0.5 block text-xs text-muted-foreground">{item.description}</span> : null}
                  </span>
                  <ArrowRightIcon className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                </button>
              )
            })
          ) : (
            <p className="px-3 py-6 text-sm text-muted-foreground">
              No matching destinations.
            </p>
          )}
        </div>
        <div className="border-t px-4 py-2 text-xs text-muted-foreground">
          Ctrl K opens · Esc closes
        </div>
      </dialog>
    </>
  )
}
