---
name: EduCentrix Academic Modernism
status: implemented-foundation
platform: web
framework: React Vite
component-system: shadcn-ui
accessibility-target: WCAG 2.2 AA
---

# EduCentrix Design System

## Design intent

EduCentrix uses Academic Modernism for operational university software: rational grids, strong typographic hierarchy, precise data presentation, calm surfaces, and restrained brand color. The experience is premium because it is coherent and dependable, not because it adds visual effects.

The application is an **Operate** surface. Scanability, task completion, consistency, privacy, and familiar academic workflows outrank expressive marketing patterns. Do not use ornamental dashboards, excessive cards, large decorative gradients, glassmorphism, autoplay motion, or generic AI imagery.

## Design principles

1. **One information hierarchy.** Page title, context, status, and primary action appear in a predictable order.
2. **Evidence before decoration.** Charts, risk summaries, and scheduler recommendations always show timestamps, labels, explanations, and text alternatives.
3. **Quiet density.** Dense academic information uses alignment, typography, grouping, and separators before containers or shadows.
4. **Role confidence.** The shell and page headers make the active role, institution, course, section, and term clear without exposing unauthorized destinations.
5. **Accessible by default.** Keyboard, screen reader, 200 percent zoom, reduced motion, high contrast, and font scaling are designed states.

## Color roles

These are semantic roles, not feature-level hex values. Feature components use token utilities only.

### Light mode

| Role                 | Value     | Use                                             | Verified contrast                            |
| -------------------- | --------- | ----------------------------------------------- | -------------------------------------------- |
| `background`         | `#F7F8FC` | Page canvas                                     | With `foreground`: 15.05:1                   |
| `foreground`         | `#15213C` | Primary text and icons                          | With `background`: 15.05:1                   |
| `surface`            | `#FFFFFF` | Menus, dialogs, selected data surfaces          | Test paired foreground during implementation |
| `primary`            | `#4338CA` | Primary action and active navigation            | With white: 7.90:1                           |
| `primary-foreground` | `#FFFFFF` | Text/icons on primary                           | 7.90:1                                       |
| `accent`             | `#0F766E` | Secondary emphasis, positive non-status accents | With white: 5.47:1                           |
| `muted`              | `#EEF1F7` | Subtle bands and selected neutral rows          | Must retain `foreground` hierarchy           |
| `muted-foreground`   | `#526078` | Secondary text                                  | Verify 4.5:1 minimum on each surface         |
| `border`             | `#D8DEEA` | Structural hairlines                            | Not used as the only state signal            |
| `ring`               | `#4338CA` | Focus indicator                                 | 2px minimum with offset                      |

### Accent themes

Theme choice is independent of light, dark, high-contrast, and font-scale settings.

| Theme        | Light primary | On-primary | Dark primary | Dark on-primary |
| ------------ | ------------- | ---------- | ------------ | --------------- |
| Iris default | `#4338CA`     | `#FFFFFF`  | `#A5B4FC`    | `#0B1224`       |
| Ocean        | `#1767A0`     | `#FFFFFF`  | `#7DD3FC`    | `#0B1224`       |
| Forest       | `#0F766E`     | `#FFFFFF`  | `#5EEAD4`    | `#0B1224`       |
| Plum         | `#8A437E`     | `#FFFFFF`  | `#F0ABFC`    | `#0B1224`       |

The verified primary-text contrast ratios are 5.47:1 or greater in light mode and 9.35:1 or greater in dark mode. Hover, pressed, disabled, chart, and status variants still require implementation-time contrast tests.

### Dark and high-contrast modes

- Dark canvas: `#0B1224`; dark surface: `#15213C`; dark foreground: `#F7F8FC`.
- Dark mode uses the light accent values in the table above; it does not invert arbitrary component colors.
- High contrast is an independent override that increases text, border, focus, and selected-state separation while preserving theme identity.
- Success, warning, danger, risk, and chart states require an icon or text label in addition to color.

## Typography

- **Manrope**: page titles, dashboard display figures, role-level headings, and brand wordmark when available.
- **Inter**: body text, controls, tables, forms, navigation, charts, and long reading.
- **System fallback**: `ui-sans-serif, system-ui, sans-serif`; the application remains usable if web fonts fail.
- Default body size is `1rem` with 1.5 line height. User font scale supports 90, 100, 112.5, and 125 percent without clipping.
- Minimum persistent UI text is 0.75rem; body and form copy should normally be 0.875rem or 1rem.
- Use tabular numerals for marks, dates, workload scores, counts, and comparison tables.
- Display type is never used to reduce legibility in dense tables or forms.

## Brand assets

- The EduCentrix mark is a geometric open book split around a central spine and connected upward to represent academic growth. It is delivered as semantic SVG in `src/assets/brand/educentrix-logo.tsx` and works in horizontal, mark, and monochrome variants.
- `AcademicConstellation` is the supporting geometric artwork for brand-led, non-operational moments such as authentication. It is intentionally not used behind dense academic data.
- Use Lucide as the product icon set. Do not use emoji or mix icon families in the interface.

## Spatial system

- Base unit: 4px; scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- Controls: 40px default height; icon-only and mobile touch targets have at least a 44 by 44px hit area.
- Radius: 4px small indicators, 8px controls, 12px cards and popovers, 16px large dialog/hero regions, pill only for badges and segmented statuses.
- Elevation: canvas and cards use borders first; menus use one soft shadow; dialogs use one deeper shadow. Nested cards and glass layers are prohibited.
- Content width is determined by task. Reading content targets 65 to 75 characters; data pages can use the full viewport with bounded columns.

## Responsive layout

| Viewport         | Layout                                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------------------- |
| 320 to 767px     | Four-column grid, 16px gutters, mobile top bar and four primary bottom destinations plus a More sheet |
| 768 to 1023px    | Eight-column grid, collapsible navigation rail or drawer                                              |
| 1024px and above | Twelve-column grid, 248px collapsible sidebar, 64px top bar, 24 to 32px content margins               |

Required verification widths are 360, 768, 1024, and 1440px, plus 200 percent zoom. Tables may scroll in a labelled region or switch to an accessible record layout; core actions remain available without horizontal page scrolling.

## Navigation and page anatomy

1. Skip link.
2. Application header with institution, role, search when available, notifications, and account menu.
3. Sidebar, rail, or mobile navigation containing only authorized destinations.
4. Breadcrumbs for nested academic context.
5. Page header with title, supporting context, status/as-of information, and at most one primary action.
6. Primary content with loading, empty, error, stale, permission, and success states.
7. Optional contextual tabs for course or entity subroutes; browser back and deep links preserve context.

## Component specification

Use existing shadcn components before custom primitives. Layout classes may position components; semantic component styling belongs in centralized variants and tokens.

### Foundation components

- `AppShell`, `Sidebar`, `MobileNav`, `Topbar`, `Breadcrumb`, `PageHeader`, `SkipLink`.
- `Button`, `ButtonGroup`, `Badge`, `StatusLabel`, `Alert`, `Tooltip`, `Toast`, `Separator`.
- `FieldGroup`, `Field`, `InputGroup`, `Select`, `Combobox`, `Checkbox`, `RadioGroup`, `Switch`, `Textarea`, `DateTimePicker`.
- `Tabs`, `Dialog`, `AlertDialog`, `Sheet`, `Drawer`, `Popover`, `Command`, `Pagination`.
- `Table`, `DataTable`, `Card`, `Item`, `Avatar` with fallback, `Skeleton`, `Spinner`, `Progress`, `Empty`, `ErrorState`.

### Domain components

- `CourseRow`, `DeadlineRow`, `AssessmentStatus`, `SubmissionReceipt`, `GradeSummary`.
- `FileUploader`, `FilePreview`, `Calendar`, `TimetableGrid`.
- `SchedulerDay`, `SchedulerRecommendation`, `OverrideConfirmation`.
- `RiskEvidence`, `RiskTrend`, `InsightStatus`.
- `HabitHeatmap`, `PlannerItem`, `GoalProgress`, `SkillCard`, `AchievementBadge`, `RewardSummary`.
- `CampusEventCard`, `CampusEventPreview`, `NotificationItem`, `PreferencePanel`.

Every interactive component documents default, hover, focus-visible, active, disabled, loading, invalid, and permission-denied behavior where applicable. Dialogs, sheets, and drawers always have accessible titles and restore focus to their trigger.

## Forms and feedback

- Forms use `FieldGroup` and `Field`, visible labels, descriptions, and inline error associations.
- Validate on blur and submit; preserve user input after server errors.
- Prevent duplicate submission and expose upload progress, cancellation, retry, and server receipts.
- Destructive or irreversible actions use explicit confirmation and state the affected entity.
- Success messages explain what changed and where it is visible. A toast never replaces persistent evidence such as a submission receipt or published status.

## Data visualization

- Use Recharts only when a chart improves a comparison or trend; otherwise show a number, table, or labelled progress bar.
- Time trends use line charts with distinct line styles as well as colors.
- Threshold and target comparisons use bars or bullet-style displays with the value and target in text.
- Every chart includes a title, unit, time range, legend, visible values where practical, keyboard-accessible tooltip behavior, and an adjacent table or structured text alternative.
- Risk views never imply causation, certainty, diagnosis, or punishment. Unknown, insufficient-data, stale, and unavailable are distinct states.

## Motion and three-dimensional effects

- Microinteraction duration: 120 to 180ms; drawers and modal transitions: 180 to 260ms; route feedback must not delay navigation.
- Animate opacity and transform; avoid layout animation of width and height on dense operational screens.
- Respect `prefers-reduced-motion` and the explicit reduced-motion preference.
- No continuous background motion, cursor tracking, parallax, flashing, or decorative chart values.
- Three-dimensional treatment is optional and limited to login, onboarding, or achievement presentation after compulsory workflows pass performance and accessibility gates. It requires a static fallback.
- `ContentReveal` is the shared Motion-for-React primitive. It only reveals page-level groups, begins from an already readable state, and disables itself for both operating-system and explicit product reduced-motion preferences.

## Implemented foundation

- The shell uses a compact role workspace rail, a utility header, a mobile four-destination navigation band, and task-bounded content width. The active role and institution remain visible without presenting route guards as security.
- Dashboard information uses metric bands, evidence-led split surfaces, structured lists, and bordered data groups instead of a uniform card grid. Student visibility preferences remain device-local until a server preference contract is approved.
- Shared primitives now include elevated-but-bounded `Card`, compact `MetricBand`, `DashboardWidget`, `StatusLabel`, `DataTable`, accessible inputs, dialog, progress, and state components. Surfaces rely on semantic tokens, not feature-level colors.
- The `/design-system` route is the interactive component showcase: it demonstrates all accent themes, light/dark/system appearances, high contrast, font scaling, reduced motion, form/error/loading examples, and student widget visibility.

## Content and privacy

- Use fictional names and records in demos.
- Do not expose risk data, private productivity, grades, contact details, or file URLs outside authorized scope.
- Labels use supportive academic language. Prefer “Needs review” or “Limited recent data” over stigmatizing labels when policy permits.
- No lorem ipsum, fabricated institutional claims, invented prediction confidence, or placeholder action that appears functional.

## Do and do not

| Do                                                      | Do not                                          |
| ------------------------------------------------------- | ----------------------------------------------- |
| Use hierarchy, alignment, separators, and whitespace    | Wrap every metric or sentence in a card         |
| Show one primary action per region                      | Compete with multiple filled actions            |
| Use semantic tokens and named component variants        | Use raw hex values in feature components        |
| Show evidence, timestamps, units, and text alternatives | Rely on color, hover, or chart shape alone      |
| Use motion to confirm cause and effect                  | Add decorative page-load choreography           |
| Keep role and academic context visible                  | Duplicate separate visual systems for each role |

## Design-system acceptance criteria

- All semantic foreground/background pairs meet WCAG 2.2 AA in light, dark, and high-contrast modes.
- Theme, mode, high contrast, reduced motion, font scale, and widget visibility are independent and persist through the approved preference adapter.
- A component showcase presents foundations, state matrices, long/empty/error/loading/disabled cases, do/don't pairs, and one realistic screen for each role.
- No route has horizontal page overflow at 360px or 200 percent zoom.
- Keyboard order matches visual order; focus is never hidden by sticky UI.
- Charts expose equivalent tabular or structured values.
- Motion-off and no-font-load fallbacks remain fully usable.

## Known gaps requiring approval

- Final status palette and institution branding assets.
- Licensed/self-hosted font files versus privacy-safe font packaging.
- Exact dashboard widget catalog and which widgets can be hidden.
- Whether student-facing risk terminology may expose Low, Medium, and High labels or must use supportive copy.
- Whether a component showcase is development-only or an authenticated administrator route.
