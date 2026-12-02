import { useAuth } from "@/features/auth/model/auth-context"

export function WorkspacePlaceholderPage() {
  const { session } = useAuth()

  return (
    <section className="flex max-w-2xl flex-col gap-4">
      <h1 className="type-page-title">Protected workspace</h1>
      <p className="text-muted-foreground">
        The session guard admitted {session?.user.displayName ?? "this user"}{" "}
        with the{" "}
        <strong className="font-medium text-foreground">
          {session?.user.role ?? "authenticated"}
        </strong>{" "}
        role. Role dashboards are intentionally not part of this foundation
        task.
      </p>
    </section>
  )
}
