import {
  CheckCircle2Icon,
  ChevronRightIcon,
  CircleAlertIcon,
  LoaderCircleIcon,
  PaletteIcon,
  SparklesIcon,
} from "lucide-react"
import type { ReactNode } from "react"

import { EduCentrixLogo } from "@/assets/brand/educentrix-logo"
import {
  type AppearanceSettings,
  useAppearance,
} from "@/app/providers/appearance-provider"
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card"
import { Input } from "@/shared/ui/input"
import { Separator } from "@/shared/ui/separator"
import { Skeleton } from "@/shared/ui/skeleton"
import { Switch } from "@/shared/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/shared/ui/toggle-group"

const accentOptions = [
  ["iris", "Indigo"],
  ["ocean", "Ocean"],
  ["forest", "Forest"],
  ["plum", "Amethyst"],
] as const satisfies readonly (readonly [
  AppearanceSettings["accent"],
  string,
])[]

const modeOptions = [
  ["light", "Light"],
  ["dark", "Dark"],
  ["system", "System"],
] as const satisfies readonly (readonly [AppearanceSettings["mode"], string])[]

const fontOptions = [
  ["90", "90%"],
  ["100", "100%"],
  ["112.5", "112%"],
  ["125", "125%"],
] as const satisfies readonly (readonly [
  AppearanceSettings["fontScale"],
  string,
])[]

function PreferenceGroup({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      {children}
    </div>
  )
}

export function DesignSystemPage() {
  const { appearance, updateAppearance } = useAppearance()

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-8 sm:px-6 lg:px-8">
      <header className="grid gap-6 border-b pb-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="flex max-w-2xl flex-col gap-4">
          <EduCentrixLogo className="h-11 w-auto" />
          <div className="flex flex-col gap-2">
            <h1 className="type-page-title text-balance">
              A precise system for academic work.
            </h1>
            <p className="max-w-prose text-muted-foreground">
              Interactive reference surface for the EduCentrix foundations. All
              controls write to the local preference adapter used by the app.
            </p>
          </div>
        </div>
        <Badge variant="secondary" className="h-7 px-3">
          <SparklesIcon aria-hidden="true" /> Foundation preview
        </Badge>
      </header>

      <section
        aria-labelledby="preferences-heading"
        className="grid gap-5 lg:grid-cols-[18rem_1fr]"
      >
        <div>
          <h2
            id="preferences-heading"
            className="type-section-title text-xl"
          >
            Your working environment
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Preferences persist only in this browser during the foundation
            phase. Server-synced preferences await the approved API contract.
          </p>
        </div>
        <Card>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <PreferenceGroup label="Accent theme">
              <ToggleGroup
                aria-label="Accent theme"
                onValueChange={(values) => {
                  const [value] = values
                  if (value) {
                    updateAppearance({
                      accent: value as AppearanceSettings["accent"],
                    })
                  }
                }}
                spacing={0}
                value={[appearance.accent]}
              >
                {accentOptions.map(([value, label]) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    className="flex-1 text-xs"
                  >
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </PreferenceGroup>
            <PreferenceGroup label="Appearance">
              <ToggleGroup
                aria-label="Appearance mode"
                onValueChange={(values) => {
                  const [value] = values
                  if (value) {
                    updateAppearance({
                      mode: value as AppearanceSettings["mode"],
                    })
                  }
                }}
                spacing={0}
                value={[appearance.mode]}
              >
                {modeOptions.map(([value, label]) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    className="flex-1 text-xs"
                  >
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </PreferenceGroup>
            <PreferenceGroup label="Text size">
              <ToggleGroup
                aria-label="Text size"
                onValueChange={(values) => {
                  const [value] = values
                  if (value) {
                    updateAppearance({
                      fontScale: value as AppearanceSettings["fontScale"],
                    })
                  }
                }}
                spacing={0}
                value={[appearance.fontScale]}
              >
                {fontOptions.map(([value, label]) => (
                  <ToggleGroupItem
                    key={value}
                    value={value}
                    className="flex-1 text-xs"
                  >
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </PreferenceGroup>
            <div className="grid gap-3">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Accessibility
              </p>
              <div className="flex min-h-11 items-center justify-between gap-3 rounded-lg border px-3 text-sm">
                High contrast
                <Switch
                  aria-label="High contrast"
                  checked={appearance.contrast === "high"}
                  onCheckedChange={(checked) =>
                    updateAppearance({
                      contrast: checked ? "high" : "standard",
                    })
                  }
                />
              </div>
              <div className="flex min-h-11 items-center justify-between gap-3 rounded-lg border px-3 text-sm">
                Reduce motion
                <Switch
                  aria-label="Reduce motion"
                  checked={appearance.motion === "reduced"}
                  onCheckedChange={(checked) =>
                    updateAppearance({ motion: checked ? "reduced" : "full" })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section
        aria-labelledby="components-heading"
        className="grid gap-5 lg:grid-cols-[18rem_1fr]"
      >
        <div>
          <h2
            id="components-heading"
            className="type-section-title text-xl"
          >
            Type, color, and feedback
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Typography and action</CardTitle>
              <CardDescription>
                Manrope guides hierarchy. Inter carries academic detail.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div>
                <p className="font-heading text-2xl font-semibold tracking-tight">
                  Term progress
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  6 active courses · Spring 2027
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button>
                  Primary action{" "}
                  <ChevronRightIcon data-icon="inline-end" aria-hidden="true" />
                </Button>
                <Button variant="outline">Secondary action</Button>
                <Button variant="ghost">Quiet action</Button>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Color communicates status</CardTitle>
              <CardDescription>
                Text and icon cues accompany every color state.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Badge>
                <CheckCircle2Icon aria-hidden="true" /> Submitted
              </Badge>
              <Badge variant="secondary">
                <PaletteIcon aria-hidden="true" /> In review
              </Badge>
              <Badge variant="destructive">
                <CircleAlertIcon aria-hidden="true" /> Needs attention
              </Badge>
              <Badge variant="outline">No due date</Badge>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Form states</CardTitle>
              <CardDescription>
                Labels remain visible and errors persist near the input.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <label
                className="flex flex-col gap-1.5 text-sm font-medium"
                htmlFor="preview-email"
              >
                University email
                <Input
                  id="preview-email"
                  placeholder="name@university.edu"
                  type="email"
                />
              </label>
              <label
                className="flex flex-col gap-1.5 text-sm font-medium"
                htmlFor="invalid-preview"
              >
                Invitation code
                <Input
                  aria-describedby="preview-error"
                  aria-invalid="true"
                  id="invalid-preview"
                  value=""
                  placeholder="Required"
                  readOnly
                />
                <span
                  id="preview-error"
                  className="text-sm font-normal text-destructive"
                >
                  Enter the code provided by your institution.
                </span>
              </label>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Async and system states</CardTitle>
              <CardDescription>
                Stable layout makes updates legible.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center gap-3 text-sm">
                <LoaderCircleIcon className="animate-spin" aria-hidden="true" />{" "}
                Updating academic summary
              </div>
              <Skeleton className="h-9 w-full" />
              <Alert>
                <CircleAlertIcon aria-hidden="true" />
                <AlertTitle>Connection paused</AlertTitle>
                <AlertDescription>
                  Your work is still visible. Retry when the connection returns.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>
      </section>

      <section
        aria-labelledby="dashboard-heading"
        className="grid gap-5 lg:grid-cols-[18rem_1fr]"
      >
        <div>
          <h2
            id="dashboard-heading"
            className="type-section-title text-xl"
          >
            Widget visibility
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Student controls are reflected immediately in the live dashboard and
            stored locally until a server preference contract is approved.
          </p>
        </div>
        <Card>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            {(["schedule", "progress", "notifications"] as const).map(
              (widget) => (
                <label
                  key={widget}
                  className="flex min-h-16 items-center justify-between gap-3 rounded-lg border px-3 text-sm capitalize"
                >
                  {widget === "schedule"
                    ? "Weekly planner"
                    : widget === "progress"
                      ? "Academic progress"
                      : "Notifications"}
                  <Switch
                    aria-label={`Show ${widget} widget`}
                    checked={appearance.dashboardWidgets[widget]}
                    onCheckedChange={(checked) =>
                      updateAppearance({
                        dashboardWidgets: {
                          ...appearance.dashboardWidgets,
                          [widget]: checked,
                        },
                      })
                    }
                  />
                </label>
              ),
            )}
          </CardContent>
          <CardFooter className="text-sm text-muted-foreground">
            The live dashboard keeps its summary visible even when all optional
            widgets are hidden.
          </CardFooter>
        </Card>
      </section>

      <Separator />
      <p className="pb-4 text-sm text-muted-foreground">
        Learn. Connect. Grow.
      </p>
    </main>
  )
}
