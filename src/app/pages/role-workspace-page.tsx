import { useAuth } from "@/features/auth/model/auth-context"
import { getRoleLabel } from "@/features/auth/model/role-routes"
import { Badge } from "@/shared/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"

const homeCopy = {
  student: {
    title: "Learning overview",
    description:
      "A calm starting point for your courses, deadlines, and academic planning.",
    focus:
      "Your dashboard data will appear here when the approved student API is connected.",
  },
  faculty: {
    title: "Teaching overview",
    description:
      "A focused view of your assigned courses, upcoming assessments, and grading work.",
    focus:
      "Your teaching data will appear here when the approved faculty API is connected.",
  },
  admin: {
    title: "Institution overview",
    description:
      "A controlled starting point for academic structure, people, and institutional operations.",
    focus:
      "Institutional data will appear here when the approved administration API is connected.",
  },
} as const

export function RoleWorkspacePage() {
  const { session } = useAuth()

  if (!session) {
    return null
  }

  const copy = homeCopy[session.user.role]

  return (
    <section className="flex max-w-4xl flex-col gap-8">
      <header className="flex flex-col gap-3 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm text-muted-foreground">
            Welcome back, {session.user.displayName.split(" ")[0]}
          </p>
          <h1 className="mt-1 type-page-title">{copy.title}</h1>
          <p className="mt-3 text-muted-foreground">{copy.description}</p>
        </div>
        <Badge variant="secondary">
          {getRoleLabel(session.user.role)} demo
        </Badge>
      </header>

      <Card className="max-w-3xl ring-1 ring-border">
        <CardHeader>
          <CardTitle>Workspace foundation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
          <p>{copy.focus}</p>
          <p>
            This shell uses the returned role to organize navigation. It does
            not grant permissions; the API remains the authorization authority.
          </p>
        </CardContent>
      </Card>
    </section>
  )
}
