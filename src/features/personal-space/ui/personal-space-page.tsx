/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable @typescript-eslint/restrict-template-expressions, jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */
import { useEffect, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowRightIcon, CalendarDaysIcon, CheckCircle2Icon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, FlameIcon, GiftIcon, HistoryIcon, LockKeyholeIcon, PencilIcon, PlusIcon, SparklesIcon, TrophyIcon, XIcon } from "lucide-react"
import { Link, useLocation } from "react-router-dom"

import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card"
import { Input } from "@/shared/ui/input"
import { PageError, PageLoading } from "@/shared/ui/page-state"
import { checkInHabit, createHabit, createTask, getAchievements, getGoals, getHabits, getRewards, getSkills, getTasks, personalSpaceKeys, updateTask } from "@/features/personal-space/api/personal-space-api"
import { getCalendar, studentAcademicKeys } from "@/features/student/api/student-academic-api"
import achievementMedallion from "@/assets/liquid-aurora/variants/aurora-achievement-medallion.png"
import type { DemoGoal, DemoSkill, DemoTask } from "@/mocks/demo-store"

type Habit = {
  id: string
  title: string
  category: string
  completed: boolean
  streak: number
  longest: number
}
type Task = {
  id: string
  title: string
  priority: "High" | "Medium" | "Low"
  completed: boolean
  academic?: boolean
}

const heatmap = Array.from({ length: 90 }, (_, index) => (index * 7 + 3) % 5)
const academicDeadlines = [
  "Research brief · Tomorrow, 17:00",
  "Statistics problem set · Mon, 17 Mar",
]

function Header({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
      <div>
        <h1 className="type-page-title">{title}</h1>
        <p className="mt-2 text-muted-foreground">{description}</p>
      </div>
      {action}
    </header>
  )
}

function Heatmap() {
  return (
    <div>
      <div
        className="grid grid-cols-15 gap-1"
        aria-label="Ninety-day habit activity heatmap; each cell has a completion count"
      >
        <span className="sr-only">
          Ninety-day habit activity. Use the labelled daily history below for
          exact values.
        </span>
        {heatmap.map((count, index) => (
          <button
            type="button"
            key={index}
            tabIndex={0}
            aria-label={`Day ${String(index + 1)}: ${String(count)} completed habits`}
            className={
              count === 0
                ? "size-3 rounded-sm bg-muted"
                : count < 3
                  ? "size-3 rounded-sm bg-primary/40"
                  : "size-3 rounded-sm bg-primary"
            }
          />
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        90 days · Every square has a keyboard label; intensity indicates
        completed habits.
      </p>
    </div>
  )
}

function PersonalSpaceOverviewPage() {
  const queryClient = useQueryClient(); const habitsQuery = useQuery({ queryKey: personalSpaceKeys.habits, queryFn: getHabits }); const tasksQuery = useQuery({ queryKey: personalSpaceKeys.tasks, queryFn: getTasks }); const goalsQuery = useQuery({ queryKey: personalSpaceKeys.goals, queryFn: getGoals }); const skillsQuery = useQuery({ queryKey: personalSpaceKeys.skills, queryFn: getSkills }); const rewardsQuery = useQuery({ queryKey: personalSpaceKeys.rewards, queryFn: getRewards })
  const updateTaskMutation = useMutation({ mutationFn: ({ id, completed }: { id: string; completed: boolean }) => updateTask(id, completed ? "completed" : "todo"), onSuccess: () => queryClient.invalidateQueries({ queryKey: personalSpaceKeys.tasks }) }); const habits = habitsQuery.data?.data ?? []; const tasks = tasksQuery.data?.data ?? []; const completedHabits = habits.filter((habit) => habit.checkins.some((checkin) => checkin.date === "2027-03-16" && checkin.completed)).length; const activity = Array.from({ length: 90 }, (_, index) => { const date = new Date("2027-03-16T00:00:00Z"); date.setUTCDate(date.getUTCDate() - (89 - index)); const key = date.toISOString().slice(0, 10); return { key, count: habits.reduce((total, habit) => total + (habit.checkins.some((checkin) => checkin.date === key && checkin.completed) ? 1 : 0), 0) } }); const pendingTasks = tasks.filter((task) => task.status !== "completed"); const nextTask = pendingTasks[0]
  if (habitsQuery.isLoading || tasksQuery.isLoading || goalsQuery.isLoading || skillsQuery.isLoading || rewardsQuery.isLoading) return <PageLoading label="Loading personal space" />
  if (habitsQuery.isError || tasksQuery.isError || goalsQuery.isError || skillsQuery.isError || rewardsQuery.isError) return <PageError error={{ kind: "server", code: "PERSONAL_SPACE_UNAVAILABLE", message: "Personal Space could not be loaded right now." }} onRetry={() => { void habitsQuery.refetch(); void tasksQuery.refetch(); void goalsQuery.refetch(); void skillsQuery.refetch(); void rewardsQuery.refetch() }} />
  return <section className="personal-overview-page"><div className="personal-overview-ambient" aria-hidden="true" /><header className="personal-overview-hero glass-surface"><div><p className="type-eyebrow">Private workspace · Spring 2027</p><h1 className="type-page-title mt-2">Personal Space <span className="personal-overview-spark">✦</span></h1><p className="mt-3 max-w-2xl text-muted-foreground">A gentle home for today’s focus, habits, tasks, and the small progress that belongs to you.</p></div><div className="personal-level-orbit"><strong>Lv {rewardsQuery.data?.data.level ?? 0}</strong><small>{rewardsQuery.data?.data.xp ?? 0} XP</small></div></header><div className="personal-overview-summary"><div><span>Today’s habits</span><strong>{completedHabits}<small> / {habits.length}</small></strong><p>checked in</p></div><div className="personal-summary-jade"><span>Open tasks</span><strong>{pendingTasks.length}</strong><p>personal and academic</p></div><div className="personal-summary-gold"><span>Current streak</span><strong>{rewardsQuery.data?.data.streakCount ?? 0}<small> days</small></strong><p>from rewards service</p></div></div><div className="personal-overview-grid"><div className="personal-overview-main"><section className="personal-focus-card glass-surface"><div className="personal-section-heading"><div><p className="type-eyebrow">Today’s focus</p><h2>{nextTask?.title ?? "Your plan is clear"}</h2></div><Badge variant="secondary">{pendingTasks.length} open</Badge></div><p className="personal-focus-copy">{nextTask ? "Keep one meaningful task in view, then let the rest of your rhythm follow." : "There are no open tasks supplied by your connected personal-space records."}</p><div className="personal-focus-actions"><Link className="personal-primary-link" to="/student/personal/planner">Open weekly planner <ArrowRightIcon className="size-4" /></Link>{nextTask ? <button className="personal-complete-button" type="button" onClick={() => updateTaskMutation.mutate({ id: nextTask.id, completed: true })}><CheckIcon className="size-4" />Complete next task</button> : null}</div></section><section className="personal-heatmap-card glass-surface"><div className="personal-section-heading"><div><p className="type-eyebrow">90-day rhythm</p><h2>Habit activity heatmap</h2></div><span>Connected check-ins</span></div><div className="personal-heatmap" aria-label="Ninety-day habit activity heatmap">{activity.map((item) => <span key={item.key} className={`personal-heatmap-cell level-${String(Math.min(item.count, 3))}`} title={`${item.key}: ${String(item.count)} completed habits`} aria-label={`${item.key}: ${String(item.count)} completed habits`} />)}</div><div className="personal-heatmap-meta"><span>Less</span><i className="level-0" /><i className="level-1" /><i className="level-2" /><i className="level-3" /><span>More</span></div></section><section className="personal-plan-card glass-surface"><div className="personal-section-heading"><div><p className="type-eyebrow">Weekly plan</p><h2>Open tasks and goals</h2></div><Link to="/student/personal/goals">View goals <ArrowRightIcon className="size-4" /></Link></div><div className="personal-task-list">{tasks.slice(0, 4).map((task) => <label key={task.id} className={task.status === "completed" ? "is-done" : ""}><input type="checkbox" checked={task.status === "completed"} onChange={() => updateTaskMutation.mutate({ id: task.id, completed: task.status !== "completed" })} /><span><strong>{task.title}</strong><small>{task.source === "academic" ? "Academic" : "Personal"} · {task.status}</small></span></label>)}{!tasks.length ? <p className="text-sm text-muted-foreground">No tasks are available yet.</p> : null}</div></section></div><aside className="personal-overview-aside"><div className="personal-habits-card glass-surface"><p className="type-eyebrow">Streak and habits</p><div className="personal-streak"><FlameIcon className="size-5" aria-hidden="true" /><strong>{rewardsQuery.data?.data.streakCount ?? 0}</strong><span>day streak</span></div><p>{completedHabits} of {habits.length} habits completed today.</p><Link to="/student/personal/habits">Track habits <ArrowRightIcon className="size-4" /></Link></div><div className="personal-signal-card glass-surface"><p className="type-eyebrow">Your private signals</p><div><strong>{goalsQuery.data?.data.length ?? 0}</strong><span>active goals</span></div><div><strong>{skillsQuery.data?.data.length ?? 0}</strong><span>skills in progress</span></div><Link to="/student/personal/goals">Open goals and skills <ArrowRightIcon className="size-4" /></Link></div><div className="personal-privacy-card glass-surface"><TrophyIcon className="size-5" aria-hidden="true" /><div><strong>Private by default</strong><p>Personal progress stays separate from academic assessment records.</p></div></div></aside></div></section>
}

export function PersonalSpacePage() {
  const { pathname } = useLocation()
  if (pathname === "/student/personal" || pathname === "/student/personal/") return <PersonalSpaceOverviewPage />
  if (pathname === "/student/personal/habits" || pathname === "/student/personal/habits/") return <HabitTrackerPage />
  if (pathname === "/student/personal/planner" || pathname === "/student/personal/planner/") return <WeeklyPlannerPage />
  if (pathname === "/student/personal/goals" || pathname === "/student/personal/goals/") return <GoalsSkillsPage />
  if (pathname === "/student/personal/achievements" || pathname === "/student/personal/achievements/") return <AchievementsPage />
  return <LegacyPersonalSpacePage />
}

function AchievementsPage() {
  const rewardsQuery = useQuery({ queryKey: personalSpaceKeys.rewards, queryFn: getRewards })
  const achievementsQuery = useQuery({ queryKey: personalSpaceKeys.achievements, queryFn: getAchievements })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [celebratedId, setCelebratedId] = useState<string | null>(null)
  const [message, setMessage] = useState("")
  const rewards = rewardsQuery.data?.data
  const achievements = achievementsQuery.data?.data ?? []
  const selected = achievements.find((item) => item.id === selectedId) ?? achievements[0]
  const levelProgress = rewards ? Math.min(100, Math.round((rewards.currentLevelXp / Math.max(rewards.nextLevelXp, 1)) * 100)) : 0
  const celebrate = (id: string) => {
    const key = `educentrix.achievement-celebrated.${id}`
    if (window.localStorage.getItem(key)) { setMessage("Already celebrated in this browser — your reward was not replayed."); return }
    window.localStorage.setItem(key, "true")
    setCelebratedId(id)
    setMessage("Milestone marked as celebrated. The approved API currently exposes rewards as read-only.")
  }
  if (rewardsQuery.isLoading || achievementsQuery.isLoading) return <PageLoading label="Loading achievements and XP" />
  if (rewardsQuery.isError || achievementsQuery.isError) return <PageError error={{ kind: "server", code: "ACHIEVEMENTS_UNAVAILABLE", message: "Achievements and XP could not be loaded right now." }} onRetry={() => { void rewardsQuery.refetch(); void achievementsQuery.refetch() }} />
  return <section className="achievements-page"><div className="achievements-ambient" aria-hidden="true" /><header className="achievements-hero glass-surface"><div className="achievements-hero-copy"><p className="type-eyebrow">Private workspace · reward constellation</p><h1 className="type-page-title mt-2">Achievements & XP <span className="achievements-spark">✦</span></h1><p className="mt-3 max-w-2xl text-muted-foreground">A quiet gallery of earned momentum — every badge is connected to your learning records, never a decorative placeholder.</p><div className="achievements-hero-actions"><span><TrophyIcon aria-hidden="true" /> Level {rewards?.level ?? 0}</span><span><FlameIcon aria-hidden="true" /> {rewards?.streakCount ?? 0} day streak</span></div></div><div className="achievements-trophy-wrap"><div className="achievements-orbit" style={{ "--xp-progress": `${String(levelProgress * 3.6)}deg` } as React.CSSProperties}><img src={achievementMedallion} alt="Aurora crystal achievement medallion" /><span>{levelProgress}%<small>to next level</small></span></div></div></header><div className="achievements-summary"><div><span>Total XP</span><strong>{rewards?.xp ?? 0}</strong><p>from the rewards service</p></div><div className="achievements-summary-jade"><span>Current level</span><strong>{rewards?.level ?? 0}</strong><p>{rewards?.currentLevelXp ?? 0} XP in this level</p></div><div className="achievements-summary-gold"><span>Badges collected</span><strong>{achievements.filter((item) => item.earned).length}<small> / {achievements.length}</small></strong><p>earned milestones</p></div></div>{message ? <div className="achievements-toast" role="status"><CheckCircle2Icon aria-hidden="true" /><span>{message}</span><button type="button" aria-label="Dismiss celebration message" onClick={() => setMessage("")}><XIcon /></button></div> : null}<div className="achievements-layout"><section className="achievements-gallery glass-surface"><div className="achievements-section-heading"><div><p className="type-eyebrow">Collectible gallery</p><h2>Milestones in orbit</h2></div><Badge variant="secondary">{achievements.length} records</Badge></div><div className="achievement-grid">{achievements.map((achievement, index) => <button type="button" key={achievement.id} className={`achievement-badge ${achievement.earned ? "is-earned" : "is-locked"} ${selected?.id === achievement.id ? "is-selected" : ""}`} style={{ "--badge-delay": `${String(index * 70)}ms` } as React.CSSProperties} onClick={() => setSelectedId(achievement.id)} aria-pressed={selected?.id === achievement.id}><span className="achievement-badge-art">{achievement.earned ? <SparklesIcon aria-hidden="true" /> : <LockKeyholeIcon aria-hidden="true" />}</span><strong>{achievement.title}</strong><small>{achievement.earned ? "Collected" : "Locked · keep learning"}</small></button>)}{!achievements.length ? <div className="achievements-empty"><GiftIcon /><h3>No milestones yet</h3><p>New connected achievements will appear here when the academic service publishes them.</p></div> : null}</div></section><aside className="achievements-side"><section className="achievement-detail glass-surface"><div className="achievements-section-heading"><div><p className="type-eyebrow">Selected badge</p><h2>{selected?.title ?? "Choose a milestone"}</h2></div><SparklesIcon aria-hidden="true" /></div>{selected ? <><p>{selected.description}</p><div className="achievement-detail-status"><span className={selected.earned ? "is-earned" : "is-locked"}>{selected.earned ? "Earned" : "Locked"}</span>{selected.earnedAt ? <time>{new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(selected.earnedAt))}</time> : <span>Not published yet</span>}</div>{selected.earned ? <Button className="w-full" onClick={() => celebrate(selected.id)}><SparklesIcon data-icon="inline-start" aria-hidden="true" />{celebratedId === selected.id ? "Celebrated" : "Celebrate milestone"}</Button> : <p className="achievement-locked-note"><LockKeyholeIcon />Complete the connected learning activity to unlock this badge.</p>}</> : <p className="text-sm text-muted-foreground">Select a badge to reveal its record.</p>}</section><section className="achievement-history glass-surface"><div className="achievements-section-heading"><div><p className="type-eyebrow">Reward history</p><h2>Your level runway</h2></div><HistoryIcon aria-hidden="true" /></div><div className="achievement-level-line"><span style={{ width: `${String(levelProgress)}%` }} /></div><p>{rewards?.currentLevelXp ?? 0} / {rewards?.nextLevelXp ?? 0} XP toward the next level</p><div className="achievement-history-row"><FlameIcon aria-hidden="true" /><span>Current streak</span><strong>{rewards?.streakCount ?? 0} days</strong></div><p className="achievement-contract-note">Celebration is persisted locally until a reward mutation endpoint is approved; no XP is fabricated or replayed.</p></section></aside></div></section>
}

function GoalsSkillsPage() {
  const goalsQuery = useQuery({ queryKey: personalSpaceKeys.goals, queryFn: getGoals })
  const skillsQuery = useQuery({ queryKey: personalSpaceKeys.skills, queryFn: getSkills })
  const [localGoals, setLocalGoals] = useState<DemoGoal[] | null>(null)
  const [localSkills, setLocalSkills] = useState<DemoSkill[] | null>(null)
  const [selected, setSelected] = useState<{ kind: "goal" | "skill"; id: string } | null>(null)
  const [filter, setFilter] = useState<"all" | "goals" | "skills">("all")
  const [editorOpen, setEditorOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [targetDate, setTargetDate] = useState("")
  const [progress, setProgress] = useState("0")
  const [level, setLevel] = useState("Developing")
  const [formError, setFormError] = useState("")
  const goals = localGoals ?? goalsQuery.data?.data ?? []
  const skills = localSkills ?? skillsQuery.data?.data ?? []
  const selectedGoal = selected?.kind === "goal" ? goals.find((goal) => goal.id === selected.id) : undefined
  const selectedSkill = selected?.kind === "skill" ? skills.find((skill) => skill.id === selected.id) : undefined
  const openEditor = (kind: "goal" | "skill", id?: string) => { const goal = kind === "goal" ? goals.find((item) => item.id === id) : undefined; const skill = kind === "skill" ? skills.find((item) => item.id === id) : undefined; setSelected(id ? { kind, id } : null); setTitle(goal?.title ?? skill?.name ?? ""); setTargetDate(goal?.targetDate ?? ""); setProgress(String(goal?.progress ?? skill?.progress ?? 0)); setLevel(skill?.level ?? "Developing"); setFormError(""); setEditorOpen(true) }
  const saveEditor = () => { const value = Number(progress); if (!title.trim()) { setFormError("Add a clear name before saving."); return } if (!Number.isFinite(value) || value < 0 || value > 100) { setFormError("Progress must be between 0 and 100."); return } if (targetDate && Number.isNaN(new Date(`${targetDate}T00:00:00Z`).getTime())) { setFormError("Choose a valid target date."); return } if (selected?.kind === "goal") setLocalGoals(goals.map((goal) => goal.id === selected.id ? { ...goal, title: title.trim(), targetDate: targetDate || null, progress: value, status: value >= 100 ? "completed" : "active" } : goal)); else if (selected?.kind === "skill") setLocalSkills(skills.map((skill) => skill.id === selected.id ? { ...skill, name: title.trim(), progress: value, level } : skill)); else if (filter === "skills") setLocalSkills([...skills, { id: `skill-local-${String(Date.now())}`, userId: "local", name: title.trim(), level, progress: value }]); else setLocalGoals([...goals, { id: `goal-local-${String(Date.now())}`, userId: "local", title: title.trim(), status: value >= 100 ? "completed" : "active", targetDate: targetDate || null, progress: value }]); setEditorOpen(false) }
  const totalProgress = goals.length ? Math.round(goals.reduce((sum, goal) => sum + goal.progress, 0) / goals.length) : 0
  if (goalsQuery.isLoading || skillsQuery.isLoading) return <PageLoading label="Loading goals and skills" />
  if (goalsQuery.isError || skillsQuery.isError) return <PageError error={{ kind: "server", code: "GOALS_SKILLS_UNAVAILABLE", message: "Goals and skills could not be loaded right now." }} onRetry={() => { void goalsQuery.refetch(); void skillsQuery.refetch() }} />
  return <section className="goals-skills-page"><div className="goals-skills-ambient" aria-hidden="true" /><header className="goals-skills-hero glass-surface"><div><p className="type-eyebrow">Private workspace · intentional progress</p><h1 className="type-page-title mt-2">Goals & Skills <span className="goals-skills-spark">✦</span></h1><p className="mt-3 max-w-2xl text-muted-foreground">Turn a broad ambition into a visible milestone path, then let the skills underneath it grow at a pace that feels yours.</p></div><div className="goals-orbit"><SparklesIcon aria-hidden="true" /><strong>{totalProgress}%</strong><small>goal momentum</small></div></header><div className="goals-summary"><div><span>Active goals</span><strong>{goals.filter((goal) => goal.status === "active").length}</strong><p>milestone paths in view</p></div><div className="goals-summary-jade"><span>Skills in motion</span><strong>{skills.length}</strong><p>private development signals</p></div><div className="goals-summary-gold"><span>Next target</span><strong>{goals.find((goal) => goal.targetDate)?.targetDate ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${goals.find((goal) => goal.targetDate)?.targetDate}T00:00:00Z`)) : "—"}</strong><p>from your goal records</p></div></div><div className="goals-toolbar glass-surface"><div><p className="type-eyebrow">Your private map</p><h2>Milestone paths</h2></div><div className="goals-toolbar-actions"><div className="goals-filter" role="tablist" aria-label="Goals and skills filter">{([["all", "All"], ["goals", "Goals"], ["skills", "Skills"]] as const).map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={filter === value} className={filter === value ? "is-selected" : ""} onClick={() => setFilter(value)}>{label}</button>)}</div><Button onClick={() => openEditor(filter === "skills" ? "skill" : "goal")}><PlusIcon data-icon="inline-start" aria-hidden="true" />New {filter === "skills" ? "skill" : "goal"}</Button></div></div><div className="goals-skills-layout"><div className="goal-paths">{filter !== "skills" && goals.map((goal, index) => <article className="goal-path glass-surface" key={goal.id} style={{ "--goal-delay": `${String(index * 70)}ms` } as React.CSSProperties} onClick={() => setSelected({ kind: "goal", id: goal.id })}><div className="goal-path-top"><span className="goal-index">0{index + 1}</span><Badge variant={goal.status === "completed" ? "default" : "secondary"}>{goal.status}</Badge><button type="button" aria-label={`Edit ${goal.title}`} onClick={(event) => { event.stopPropagation(); openEditor("goal", goal.id) }}><PencilIcon /></button></div><h3>{goal.title}</h3><p>{goal.targetDate ? `Target ${new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(`${goal.targetDate}T00:00:00Z`))}` : "No target date set"}</p><div className="goal-progress"><i style={{ width: `${String(goal.progress)}%` }} /></div><div className="goal-progress-meta"><span>{goal.progress}% complete</span><strong>{goal.progress >= 100 ? "Milestone reached" : "Keep the thread"}</strong></div><div className="goal-milestones"><span className={goal.progress >= 25 ? "is-reached" : ""}>Define</span><span className={goal.progress >= 50 ? "is-reached" : ""}>Practice</span><span className={goal.progress >= 75 ? "is-reached" : ""}>Apply</span><span className={goal.progress >= 100 ? "is-reached" : ""}>Share</span></div></article>)}{filter !== "goals" && skills.map((skill, index) => <article className="skill-path glass-surface" key={skill.id} style={{ "--goal-delay": `${String((index + goals.length) * 70)}ms` } as React.CSSProperties} onClick={() => setSelected({ kind: "skill", id: skill.id })}><div className="skill-path-icon"><SparklesIcon aria-hidden="true" /></div><div className="skill-path-copy"><div className="goal-path-top"><span className="goal-index">Skill</span><Badge variant="outline">{skill.level}</Badge><button type="button" aria-label={`Edit ${skill.name}`} onClick={(event) => { event.stopPropagation(); openEditor("skill", skill.id) }}><PencilIcon /></button></div><h3>{skill.name}</h3><p>Progress history · {skill.level} practice</p><div className="goal-progress skill-progress"><i style={{ width: `${String(skill.progress)}%` }} /></div><div className="goal-progress-meta"><span>{skill.progress}% developing</span><strong>{skill.progress >= 75 ? "Ready to demonstrate" : "Next practice"}</strong></div></div></article>)}{!goals.length && !skills.length ? <div className="goals-empty"><SparklesIcon /><h2>Your map is ready for its first marker</h2><p>Create a goal or skill to begin a private progress trail.</p><Button onClick={() => openEditor("goal")}>Create first goal</Button></div> : null}</div><aside className="goal-detail-column"><section className="goal-detail-panel glass-surface"><div className="goal-detail-heading"><div><p className="type-eyebrow">Selected context</p><h2>{selectedGoal?.title ?? selectedSkill?.name ?? "Choose a path"}</h2></div>{selected ? <button type="button" aria-label="Close selected context" onClick={() => setSelected(null)}><XIcon /></button> : null}</div>{selectedGoal ? <><p>{selectedGoal.progress}% complete · {selectedGoal.status}</p><div className="goal-ring" style={{ "--goal-progress": `${String(selectedGoal.progress * 3.6)}deg` } as React.CSSProperties}><strong>{selectedGoal.progress}%</strong><small>goal progress</small></div><Button className="w-full" onClick={() => openEditor("goal", selectedGoal.id)}><PencilIcon data-icon="inline-start" aria-hidden="true" />Edit goal</Button></> : selectedSkill ? <><p>{selectedSkill.level} · progress and practice signal</p><div className="skill-detail-bar"><i style={{ width: `${String(selectedSkill.progress)}%` }} /></div><p className="mt-2 text-sm text-muted-foreground">Update progress after a meaningful practice session.</p><Button className="w-full" onClick={() => openEditor("skill", selectedSkill.id)}><PencilIcon data-icon="inline-start" aria-hidden="true" />Edit skill</Button></> : <div className="goal-detail-empty"><CheckCircle2Icon /><p>Select a goal or skill to reveal its editor and current path.</p></div>}</section><section className="goals-privacy-note"><LockKeyholeIcon aria-hidden="true" /><div><strong>Private by default</strong><p>These signals are personal and separate from published academic assessment records.</p></div></section></aside></div>{editorOpen ? <div className="goal-editor-overlay" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setEditorOpen(false) }}><section className="goal-editor-drawer" role="dialog" aria-modal="true" aria-labelledby="goal-editor-title"><div className="goal-editor-heading"><div><p className="type-eyebrow">Edit path</p><h2 id="goal-editor-title">{selected ? "Refine your progress" : `Create a ${filter === "skills" ? "skill" : "goal"}`}</h2></div><button type="button" aria-label="Close editor" onClick={() => setEditorOpen(false)}><XIcon /></button></div><label>Name<Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Research confidence" /></label>{filter !== "skills" || selected?.kind === "goal" ? <label>Target date<Input type="date" value={targetDate} min="2027-01-01" onChange={(event) => setTargetDate(event.target.value)} /></label> : null}<label>Progress, 0–100<Input type="number" min="0" max="100" value={progress} onChange={(event) => setProgress(event.target.value)} /></label>{filter === "skills" || selected?.kind === "skill" ? <label>Level<select value={level} onChange={(event) => setLevel(event.target.value)}><option>Exploring</option><option>Developing</option><option>Applied</option><option>Fluent</option></select></label> : null}{formError ? <p className="goal-form-error" role="alert">{formError}</p> : null}<div className="goal-editor-actions"><Button variant="ghost" onClick={() => setEditorOpen(false)}>Cancel</Button><Button onClick={saveEditor}>Save progress</Button></div><p className="goal-contract-note">The approved demo contract currently exposes goal and skill reads only; edits remain in this private browser session until write endpoints are approved.</p></section></div> : null}</section>
}

function WeeklyPlannerPage() {
  const queryClient = useQueryClient()
  const tasksQuery = useQuery({ queryKey: personalSpaceKeys.tasks, queryFn: getTasks })
  const calendarQuery = useQuery({ queryKey: studentAcademicKeys.calendar, queryFn: getCalendar })
  const [weekOffset, setWeekOffset] = useState(0)
  const [selectedDate, setSelectedDate] = useState("2027-03-16")
  const [quickTask, setQuickTask] = useState("")
  const refreshTasks = () => queryClient.invalidateQueries({ queryKey: personalSpaceKeys.tasks })
  const createMutation = useMutation({ mutationFn: createTask, onSuccess: () => { setQuickTask(""); void refreshTasks() } })
  const updateMutation = useMutation({ mutationFn: ({ id, status }: { id: string; status: DemoTask["status"] }) => updateTask(id, status), onSuccess: refreshTasks })
  const weekStart = new Date("2027-03-15T00:00:00Z")
  weekStart.setUTCDate(weekStart.getUTCDate() + weekOffset * 7)
  const weekDates = Array.from({ length: 7 }, (_, index) => { const date = new Date(weekStart); date.setUTCDate(date.getUTCDate() + index); return date })
  const weekEnd = new Date(weekDates[6] ?? weekStart); weekEnd.setUTCHours(23, 59, 59, 999)
  const tasks = tasksQuery.data?.data ?? []
  const academicRecords: DemoTask[] = (calendarQuery.data?.data.assessments ?? []).filter((assessment) => assessment.status === "published").map((assessment) => ({ id: `academic-${assessment.id}`, userId: "academic", title: assessment.title, notes: assessment.description, dueAt: assessment.dueAt, status: "todo", source: "academic", sourceId: assessment.id, readOnly: true }))
  const weekTasks = [...tasks, ...academicRecords].filter((task) => { const due = new Date(task.dueAt); return due >= weekStart && due <= weekEnd })
  const academicTasks = weekTasks.filter((task) => task.source === "academic")
  const personalTasks = weekTasks.filter((task) => task.source === "personal")
  const selectedTasks = weekTasks.filter((task) => task.dueAt.slice(0, 10) === selectedDate)
  const openTasks = weekTasks.filter((task) => task.status !== "completed")
  const formatDate = (date: Date) => new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date)
  const submitQuickTask = () => { if (quickTask.trim()) createMutation.mutate(quickTask.trim()) }
  const movePersonalTask = (task: DemoTask, status: DemoTask["status"]) => { if (!task.readOnly) updateMutation.mutate({ id: task.id, status }) }
  if (tasksQuery.isLoading || calendarQuery.isLoading) return <PageLoading label="Loading weekly planner" />
  if (tasksQuery.isError || calendarQuery.isError) return <PageError error={{ kind: "server", code: "PLANNER_UNAVAILABLE", message: "The weekly planner could not be loaded right now." }} onRetry={() => { void tasksQuery.refetch(); void calendarQuery.refetch() }} />
  return <section className="weekly-planner-page"><div className="weekly-planner-ambient" aria-hidden="true" /><header className="weekly-planner-hero glass-surface"><div><p className="type-eyebrow">Private workspace · Spring 2027</p><h1 className="type-page-title mt-2">Weekly Planner <span className="weekly-planner-spark">✦</span></h1><p className="mt-3 max-w-2xl text-muted-foreground">Shape the week around real academic deadlines, then make room for the personal commitments that move you forward.</p></div><div className="weekly-planner-orbit"><CalendarDaysIcon aria-hidden="true" /><strong>{openTasks.length}</strong><small>open this week</small></div></header><div className="weekly-planner-summary"><div><span>Academic deadlines</span><strong>{academicTasks.length}</strong><p>fixed commitments</p></div><div className="weekly-summary-jade"><span>Personal tasks</span><strong>{personalTasks.length}</strong><p>editable in this workspace</p></div><div className="weekly-summary-gold"><span>Week window</span><strong>{formatDate(weekStart)}</strong><p>through {formatDate(weekEnd)}</p></div></div><section className="weekly-planner-controls glass-surface"><div><p className="type-eyebrow">Plan the next seven days</p><h2>{formatDate(weekStart)} – {formatDate(weekEnd)}</h2></div><div className="weekly-week-controls"><button type="button" aria-label="Previous week" onClick={() => setWeekOffset((value) => value - 1)}><ChevronLeftIcon /></button><button type="button" onClick={() => { setWeekOffset(0); setSelectedDate("2027-03-16") }}>This week</button><button type="button" aria-label="Next week" onClick={() => setWeekOffset((value) => value + 1)}><ChevronRightIcon /></button></div></section><div className="weekly-planner-layout"><div className="weekly-planner-main"><section className="weekly-day-strip" aria-label="Select planner day">{weekDates.map((date) => { const iso = date.toISOString().slice(0, 10); const count = weekTasks.filter((task) => task.dueAt.slice(0, 10) === iso).length; return <button type="button" key={iso} className={selectedDate === iso ? "is-selected" : ""} onClick={() => setSelectedDate(iso)}><span>{new Intl.DateTimeFormat("en", { weekday: "short" }).format(date)}</span><strong>{String(date.getUTCDate())}</strong><small>{count} {count === 1 ? "item" : "items"}</small></button> })}</section><section className="weekly-lanes-panel glass-surface"><div className="weekly-panel-heading"><div><p className="type-eyebrow">Task lanes</p><h2>Momentum for the week</h2></div><span>{weekTasks.length} connected records</span></div><div className="weekly-lanes"><div className="weekly-lane weekly-lane-focus"><h3>Focus queue <span>{weekTasks.filter((task) => task.status === "todo").length}</span></h3>{weekTasks.filter((task) => task.status === "todo").map((task) => <PlannerTaskCard key={task.id} task={task} onMove={movePersonalTask} />)}</div><div className="weekly-lane weekly-lane-progress"><h3>In motion <span>{weekTasks.filter((task) => task.status === "in_progress").length}</span></h3>{weekTasks.filter((task) => task.status === "in_progress").map((task) => <PlannerTaskCard key={task.id} task={task} onMove={movePersonalTask} />)}<button className="weekly-lane-add" type="button" onClick={() => { setQuickTask(""); document.getElementById("planner-quick-add")?.focus() }}><PlusIcon />Add a personal task</button></div><div className="weekly-lane weekly-lane-done"><h3>Completed <span>{weekTasks.filter((task) => task.status === "completed").length}</span></h3>{weekTasks.filter((task) => task.status === "completed").map((task) => <PlannerTaskCard key={task.id} task={task} onMove={movePersonalTask} />)}</div>{!weekTasks.length ? <p className="weekly-empty">No connected tasks fall inside this week. Add a personal task or move to another week.</p> : null}</div></section></div><aside className="weekly-planner-aside"><section className="weekly-agenda-panel glass-surface"><div className="weekly-panel-heading"><div><p className="type-eyebrow">Selected day</p><h2>{new Intl.DateTimeFormat("en", { weekday: "long", month: "short", day: "numeric" }).format(new Date(`${selectedDate}T00:00:00Z`))}</h2></div><Badge variant="secondary">{selectedTasks.length} items</Badge></div><div className="weekly-agenda-list">{selectedTasks.map((task) => <div key={task.id}><span className={`weekly-agenda-dot ${task.source === "academic" ? "academic" : "personal"}`} /><div><strong>{task.title}</strong><small>{task.source === "academic" ? "Academic deadline · fixed" : "Personal task · editable"}</small></div><time>{new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(task.dueAt))}</time></div>)}{!selectedTasks.length ? <p className="text-sm text-muted-foreground">Nothing scheduled for this day yet.</p> : null}</div></section><section className="weekly-quick-add glass-surface"><p className="type-eyebrow">Quick add</p><h2>Make the next step visible</h2><div className="weekly-quick-form"><Input id="planner-quick-add" aria-label="New personal task" placeholder="e.g. Review lecture notes" value={quickTask} onChange={(event) => setQuickTask(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") submitQuickTask() }} /><Button onClick={submitQuickTask} disabled={!quickTask.trim() || createMutation.isPending}><PlusIcon data-icon="inline-start" aria-hidden="true" />Add task</Button></div><p className="weekly-contract-note">New personal tasks use the connected demo task contract and land on the current study day. Academic commitments are synchronized and cannot be edited here.</p></section><section className="weekly-deadline-card"><LockKeyholeIcon aria-hidden="true" /><div><p className="type-eyebrow">Academic rail</p><h2>{academicTasks.length ? `${String(academicTasks.length)} fixed deadline${academicTasks.length === 1 ? "" : "s"} in view` : "No academic deadlines in view"}</h2><p>Course deadlines stay tied to the academic source of truth.</p></div><Link to="/student/assignments" aria-label="Open assignments"><ArrowRightIcon /></Link></section></aside></div></section>
}

function PlannerTaskCard({ task, onMove }: { task: DemoTask; onMove: (task: DemoTask, status: DemoTask["status"]) => void }) {
  const nextStatus: DemoTask["status"] = task.status === "todo" ? "in_progress" : task.status === "in_progress" ? "completed" : "todo"
  return <article className={`planner-task-card ${task.status === "completed" ? "is-complete" : ""}`}><div className="planner-task-card-top"><span className={`planner-task-source ${task.source === "academic" ? "is-academic" : ""}`}>{task.source === "academic" ? "Academic" : "Personal"}</span>{task.readOnly ? <LockKeyholeIcon className="size-4" aria-label="Academic commitment is locked" /> : null}</div><h4>{task.title}</h4><p>{new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric" }).format(new Date(task.dueAt))}</p><div className="planner-task-actions">{task.readOnly ? <span>Fixed commitment</span> : <button type="button" onClick={() => onMove(task, nextStatus)}>{task.status === "completed" ? "Reopen" : task.status === "in_progress" ? "Complete" : "Start"}</button>}</div></article>
}

function HabitTrackerPage() {
  const queryClient = useQueryClient()
  const habitsQuery = useQuery({ queryKey: personalSpaceKeys.habits, queryFn: getHabits })
  const rewardsQuery = useQuery({ queryKey: personalSpaceKeys.rewards, queryFn: getRewards })
  const [selectedDate, setSelectedDate] = useState("2027-03-16")
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null)
  const [newHabit, setNewHabit] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState("")
  const [archivedIds, setArchivedIds] = useState<string[]>([])
  const habits = habitsQuery.data?.data.filter((habit) => !archivedIds.includes(habit.id)) ?? []
  const selectedHabit = habits.find((habit) => habit.id === selectedHabitId) ?? habits[0]
  const refresh = () => queryClient.invalidateQueries({ queryKey: personalSpaceKeys.habits })
  const createMutation = useMutation({ mutationFn: createHabit, onSuccess: () => { setNewHabit(""); void refresh() } })
  const checkInMutation = useMutation({ mutationFn: ({ id, completed }: { id: string; completed: boolean }) => checkInHabit(id, completed), onSuccess: refresh })
  const dates = Array.from({ length: 90 }, (_, index) => { const date = new Date("2027-03-16T00:00:00Z"); date.setUTCDate(date.getUTCDate() - (89 - index)); return date.toISOString().slice(0, 10) })
  const completedToday = habits.filter((habit) => habit.checkins.some((checkin) => checkin.date === selectedDate && checkin.completed)).length
  const activeDays = dates.filter((date) => habits.some((habit) => habit.checkins.some((checkin) => checkin.date === date && checkin.completed))).length
  const longestStreak = habits.reduce((best, habit) => Math.max(best, dates.reduce((run, date) => { const completed = habit.checkins.some((checkin) => checkin.date === date && checkin.completed); return completed ? run + 1 : 0 }, 0)), 0)
  const selectedHistory = selectedHabit?.checkins.filter((checkin) => checkin.date >= (dates[0] ?? "")).sort((a, b) => b.date.localeCompare(a.date)) ?? []
  const submitHabit = () => { if (newHabit.trim()) createMutation.mutate(newHabit.trim()) }
  const toggleHabit = (id: string, completed: boolean) => checkInMutation.mutate({ id, completed })
  if (habitsQuery.isLoading || rewardsQuery.isLoading) return <PageLoading label="Loading habit tracker" />
  if (habitsQuery.isError || rewardsQuery.isError) return <PageError error={{ kind: "server", code: "HABITS_UNAVAILABLE", message: "Habit records could not be loaded right now." }} onRetry={() => { void habitsQuery.refetch(); void rewardsQuery.refetch() }} />
  return <section className="habit-tracker-page"><div className="habit-tracker-ambient" aria-hidden="true" /><header className="habit-tracker-hero glass-surface"><div><p className="type-eyebrow">Private workspace · 90-day rhythm</p><h1 className="type-page-title mt-2">Habit Tracker <span className="habit-tracker-spark">✦</span></h1><p className="mt-3 max-w-2xl text-muted-foreground">Turn small, repeatable actions into a visible rhythm. Your check-ins stay private to this workspace.</p></div><div className="habit-level-orbit"><strong>{rewardsQuery.data?.data.streakCount ?? 0}</strong><small>day streak</small></div></header><div className="habit-metric-row"><div><span>Today’s check-ins</span><strong>{completedToday}<small> / {habits.length}</small></strong><p>{selectedDate === "2027-03-16" ? "selected today" : selectedDate}</p></div><div className="habit-metric-jade"><span>Active days</span><strong>{activeDays}</strong><p>in the last 90 days</p></div><div className="habit-metric-gold"><span>Longest run</span><strong>{longestStreak}<small> days</small></strong><p>calculated from check-ins</p></div></div><div className="habit-tracker-grid"><div className="habit-tracker-main"><section className="habit-heatmap-panel glass-surface"><div className="habit-panel-heading"><div><p className="type-eyebrow">Activity field</p><h2>90-day habit heatmap</h2></div><span>{activeDays} active days</span></div><div className="habit-heatmap" aria-label="Ninety-day habit completion heatmap">{dates.map((date) => { const count = habits.filter((habit) => habit.checkins.some((checkin) => checkin.date === date && checkin.completed)).length; return <button key={date} className={`habit-heatmap-cell level-${String(Math.min(count, 3))} ${selectedDate === date ? "is-selected" : ""}`} type="button" onClick={() => setSelectedDate(date)} title={`${date}: ${String(count)} completed habits`} aria-label={`${date}: ${String(count)} completed habits`} /> })}</div><div className="habit-heatmap-footer"><span>Less</span><i className="level-0" /><i className="level-1" /><i className="level-2" /><i className="level-3" /><span>More</span></div></section><section className="habit-list-panel glass-surface"><div className="habit-panel-heading"><div><p className="type-eyebrow">Your rituals</p><h2>Habit controls</h2></div><Badge variant="secondary">{habits.length} active</Badge></div><div className="habit-list">{habits.map((habit) => { const completed = habit.checkins.some((checkin) => checkin.date === selectedDate && checkin.completed); return <article key={habit.id} className={`habit-row ${selectedHabit?.id === habit.id ? "is-selected" : ""}`}><button className="habit-row-main" type="button" onClick={() => setSelectedHabitId(habit.id)}><span className={`habit-check ${completed ? "is-complete" : ""}`}>{completed ? "✓" : ""}</span><span><strong>{habit.name}</strong><small>{completed ? "Checked in" : "Ready for a check-in"} · current {habit.currentStreak} days</small></span></button><div className="habit-row-actions">{editingId === habit.id ? <><Input value={editingName} onChange={(event) => setEditingName(event.target.value)} aria-label={`Edit ${habit.name}`} /><Button size="sm" onClick={() => { setEditingId(null); setEditingName("") }}>Save</Button></> : <><Button size="sm" variant={completed ? "secondary" : "default"} onClick={() => toggleHabit(habit.id, !completed)}>{completed ? "Undo" : "Complete"}</Button><Button size="sm" variant="ghost" onClick={() => { setEditingId(habit.id); setEditingName(habit.name) }}>Edit</Button><Button size="sm" variant="ghost" onClick={() => setArchivedIds((current) => [...current, habit.id])}>Archive</Button></>}</div></article> })}</div><div className="habit-add-row"><Input value={newHabit} onChange={(event) => setNewHabit(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") submitHabit() }} placeholder="Add a small ritual" aria-label="Add a small ritual" /><Button onClick={submitHabit} disabled={createMutation.isPending}><PlusIcon data-icon="inline-start" aria-hidden="true" />Add habit</Button></div><p className="habit-contract-note">Edit and archive are kept in this active demo view because the approved habits contract currently exposes create and check-in only.</p></section></div><aside className="habit-tracker-aside"><section className="habit-selected-panel glass-surface"><p className="type-eyebrow">Selected day</p><h2>{selectedDate}</h2><p>{completedToday} of {habits.length} habits completed.</p><div className="habit-day-picker">{dates.slice(-7).map((date) => <button key={date} className={selectedDate === date ? "is-selected" : ""} type="button" onClick={() => setSelectedDate(date)}>{date.slice(-2)}</button>)}</div></section><section className="habit-history-panel glass-surface"><div className="habit-panel-heading"><div><p className="type-eyebrow">Selected habit</p><h2>{selectedHabit?.name ?? "Choose a ritual"}</h2></div><FlameIcon className="size-5" aria-hidden="true" /></div>{selectedHistory.length ? <div className="habit-history-list">{selectedHistory.slice(0, 6).map((checkin) => <div key={checkin.date}><span className={checkin.completed ? "is-complete" : ""}>{checkin.completed ? "✓" : "·"}</span><strong>{checkin.date}</strong><small>{checkin.completed ? "Completed" : "Skipped"}</small></div>)}</div> : <p className="text-sm text-muted-foreground">No check-ins recorded in this window yet.</p>}</section></aside></div></section>
}

export function LegacyPersonalSpacePage() {
  const { pathname } = useLocation()
  const queryClient = useQueryClient()
  const habitQuery = useQuery({ queryKey: personalSpaceKeys.habits, queryFn: getHabits })
  const taskQuery = useQuery({ queryKey: personalSpaceKeys.tasks, queryFn: getTasks })
  const goalsQuery = useQuery({ queryKey: personalSpaceKeys.goals, queryFn: getGoals })
  const skillsQuery = useQuery({ queryKey: personalSpaceKeys.skills, queryFn: getSkills })
  const rewardsQuery = useQuery({ queryKey: personalSpaceKeys.rewards, queryFn: getRewards })
  const achievementsQuery = useQuery({ queryKey: personalSpaceKeys.achievements, queryFn: getAchievements })
  const [celebrationId, setCelebrationId] = useState<string | null>(null)
  useEffect(() => {
    const earned = achievementsQuery.data?.data.find((achievement) => achievement.earned)
    if (!earned || typeof window === "undefined") return
    const key = `educentrix.achievement-seen.${earned.id}`
    if (!window.localStorage.getItem(key)) {
      window.localStorage.setItem(key, "1")
      window.setTimeout(() => setCelebrationId(earned.id), 0)
    }
  }, [achievementsQuery.data])
  const [localHabits, setHabits] = useState<Habit[]>([
    {
      id: "water",
      title: "Hydrate before class",
      category: "Wellbeing",
      completed: true,
      streak: 8,
      longest: 16,
    },
    {
      id: "review",
      title: "Review lecture notes",
      category: "Academic",
      completed: false,
      streak: 4,
      longest: 12,
    },
  ])
  const [localTasks, setTasks] = useState<Task[]>([
    {
      id: "t1",
      title: "Outline research brief",
      priority: "High",
      completed: false,
      academic: true,
    },
    {
      id: "t2",
      title: "Plan Thursday study block",
      priority: "Medium",
      completed: false,
    },
  ])
  const [newHabit, setNewHabit] = useState("")
  const [newTask, setNewTask] = useState("")
  const habits = habitQuery.data?.data.map((habit) => ({ id: habit.id, title: habit.name, category: "Personal", completed: habit.checkins.some((checkin) => checkin.date === "2027-03-16" && checkin.completed), streak: habit.currentStreak, longest: habit.currentStreak })) ?? localHabits
  const tasks = taskQuery.data?.data.map((task) => ({ id: task.id, title: task.title, priority: "Medium" as const, completed: task.status === "completed", academic: task.source === "academic" })) ?? localTasks
  const refreshHabits = () => queryClient.invalidateQueries({ queryKey: personalSpaceKeys.habits })
  const refreshTasks = () => queryClient.invalidateQueries({ queryKey: personalSpaceKeys.tasks })
  const createHabitMutation = useMutation({ mutationFn: createHabit, onSuccess: refreshHabits })
  const checkInMutation = useMutation({ mutationFn: ({ id, completed }: { id: string; completed: boolean }) => checkInHabit(id, completed), onSuccess: refreshHabits })
  const createTaskMutation = useMutation({ mutationFn: createTask, onSuccess: refreshTasks })
  const updateTaskMutation = useMutation({ mutationFn: ({ id, completed }: { id: string; completed: boolean }) => updateTask(id, completed ? "completed" : "todo"), onSuccess: refreshTasks })
  const completed = habits.filter((habit) => habit.completed).length
  const xp = rewardsQuery.data?.data.xp ?? 0
  const addHabit = () => {
    if (!newHabit.trim()) return
    createHabitMutation.mutate(newHabit.trim())
    setNewHabit("")
  }
  const addTask = () => {
    if (!newTask.trim()) return
    createTaskMutation.mutate(newTask.trim())
    setNewTask("")
  }
  const view = pathname.split("/").at(-1)
  if (view === "habits")
    return (
      <section className="flex flex-col gap-6">
        <Header
          title="Habit tracker"
          description="Private by default · demo data stays in this browser session."
          action={
            <Badge variant="secondary">
              {completed}/{habits.length} today
            </Badge>
          }
        />
        <Card>
          <CardHeader>
            <CardTitle>Today’s habits</CardTitle>
            <CardDescription>
              Small, intentional actions — no passive-activity rewards.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {habits.map((habit) => (
              <div
                key={habit.id}
                className="flex items-center justify-between gap-3 border-b pb-3 last:border-0"
              >
                <label className="flex min-w-0 items-center gap-3">
                  <input
                    checked={habit.completed}
                    type="checkbox"
                    onChange={() =>
                      (checkInMutation.mutate({ id: habit.id, completed: !habit.completed }), setHabits((current) =>
                        current.map((item) =>
                          item.id === habit.id
                            ? {
                                ...item,
                                completed: !item.completed,
                                streak: item.completed
                                  ? Math.max(0, item.streak - 1)
                                  : item.streak + 1,
                              }
                            : item,
                        ),
                      ))
                    }
                  />
                  <span>
                    <b>{habit.title}</b>
                    <small className="block text-muted-foreground">
                      {habit.category} · {habit.streak} day current streak ·
                      best {habit.longest}
                    </small>
                  </span>
                </label>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setHabits((current) =>
                      current.filter((item) => item.id !== habit.id),
                    )
                  }
                >
                  Archive
                </Button>
              </div>
            ))}
            <div className="flex gap-2">
              <Input
                value={newHabit}
                onChange={(event) => setNewHabit(event.target.value)}
                placeholder="New habit"
                aria-label="New habit"
              />
              <Button onClick={addHabit}>
                <PlusIcon data-icon="inline-start" aria-hidden="true" />
                Add
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Activity history</CardTitle>
            <CardDescription>
              Completion frequency over the last ninety days.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Heatmap />
          </CardContent>
        </Card>
      </section>
    )
  if (view === "planner")
    return (
      <section className="flex flex-col gap-6">
        <Header
          title="Weekly planner"
          description="A keyboard-first personal agenda alongside academic deadlines."
        />
        <Card>
          <CardHeader>
            <CardTitle>Today’s agenda</CardTitle>
            <CardDescription>
              Academic deadlines are shown from the existing student demo data.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {academicDeadlines.map((deadline) => (
              <div
                key={deadline}
                className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm"
              >
                <b>Academic deadline</b>
                <span className="mt-1 block">{deadline}</span>
              </div>
            ))}
            {tasks.map((task) => (
              <label
                key={task.id}
                className="flex items-center gap-3 border-b pb-3"
              >
                <input
                  checked={task.completed}
                  type="checkbox"
                    onChange={() =>
                      (updateTaskMutation.mutate({ id: task.id, completed: !task.completed }), setTasks((current) =>
                      current.map((item) =>
                        item.id === task.id
                          ? { ...item, completed: !item.completed }
                          : item,
                        ),
                      ))
                  }
                />
                <span
                  className={
                    task.completed ? "text-muted-foreground line-through" : ""
                  }
                >
                  {task.title}
                  <small className="ml-2 text-muted-foreground">
                    {task.priority}
                  </small>
                </span>
              </label>
            ))}
            <div className="flex gap-2">
              <Input
                value={newTask}
                onChange={(event) => setNewTask(event.target.value)}
                placeholder="Add a personal task"
                aria-label="Add a personal task"
              />
              <Button onClick={addTask}>Add task</Button>
            </div>
          </CardContent>
        </Card>
        <div className="grid gap-3 sm:grid-cols-7">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <div key={day} className="min-h-28 rounded-lg border p-3">
              <b className="text-sm">{day}</b>
              <p className="mt-3 text-xs text-muted-foreground">
                Keyboard scheduling alternative: edit tasks above.
              </p>
            </div>
          ))}
        </div>
      </section>
    )
  if (view === "goals")
    return (
      <section className="flex flex-col gap-6">
        <Header
          title="Goals and skills"
          description="Personal progress is private and separate from academic assessment."
          action={
            <Button>
              <PlusIcon data-icon="inline-start" aria-hidden="true" />
              New goal
            </Button>
          }
        />
        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{skillsQuery.data?.data[0]?.name ?? "Private skill"}</CardTitle>
              <CardDescription>Academic skill · Target 30 Apr</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-heading text-3xl">68%</p>
              <div className="mt-3 h-2 rounded-full bg-muted">
                <div className="h-full w-[68%] rounded-full bg-primary" />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                Milestone: annotate three peer-reviewed articles.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Weekly wellbeing rhythm</CardTitle>
              <CardDescription>
                Personal goal · 4 of 5 milestones
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-heading text-3xl">80%</p>
              <div className="mt-3 h-2 rounded-full bg-muted">
                <div className="h-full w-[80%] rounded-full bg-success" />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                Skill history: planning consistency improved this month.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    )
  if (view === "achievements")
    return (
      <section className="flex flex-col gap-6">
        <Header
          title="Achievement Studio"
          description="A private collection of milestones returned by your academic record."
          action={<Badge variant="secondary">Level {rewardsQuery.data?.data.level ?? "—"}</Badge>}
        />
        {celebrationId && (
          <Card className="border-warning/40 bg-warning/10">
            <CardContent className="flex items-center justify-between gap-4 py-4">
              <p className="font-medium">A new milestone is ready to celebrate.</p>
              <Button variant="ghost" onClick={() => setCelebrationId(null)}>Dismiss</Button>
            </CardContent>
          </Card>
        )}
        <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-background to-warning/10">
          <CardContent className="grid items-center gap-6 py-6 md:grid-cols-[auto_1fr]">
            <img src={achievementMedallion} alt="Aurora achievement medallion" className="mx-auto size-32 object-contain drop-shadow-xl" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Current progression</p>
              <p className="mt-1 font-heading text-4xl">{xp} XP</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Level {rewardsQuery.data?.data.level ?? "—"} · {rewardsQuery.data?.data.streakCount ?? 0} day current streak
              </p>
              <div className="mt-4 h-3 rounded-full bg-muted" aria-label="Progress to next level">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-warning transition-[width] duration-500 motion-reduce:transition-none"
                  style={{ width: `${String(Math.min(100, Math.max(0, ((rewardsQuery.data?.data.currentLevelXp ?? 0) / Math.max(1, rewardsQuery.data?.data.nextLevelXp ?? 1)) * 100)))}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Progress is presented from the rewards service response.</p>
            </div>
          </CardContent>
        </Card>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {(achievementsQuery.data?.data ?? []).map((achievement) => (
            <Card key={achievement.id} className={achievement.earned ? "border-warning/40" : "opacity-75"}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex size-14 items-center justify-center rounded-full border border-warning/40 bg-warning/10">
                    <TrophyIcon className={achievement.earned ? "text-warning" : "text-muted-foreground"} aria-hidden="true" />
                  </div>
                  <Badge variant={achievement.earned ? "default" : "outline"}>{achievement.earned ? "Unlocked" : "Locked"}</Badge>
                </div>
                <CardTitle className="mt-4">{achievement.title}</CardTitle>
                <CardDescription>{achievement.description}</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {achievement.earned && achievement.earnedAt ? `Earned ${new Date(achievement.earnedAt).toLocaleDateString()}` : "Keep progressing to unlock this milestone."}
              </CardContent>
            </Card>
          ))}
          {!achievementsQuery.isPending && (achievementsQuery.data?.data.length ?? 0) === 0 && (
            <Card className="md:col-span-2 lg:col-span-3"><CardContent className="py-10 text-center text-muted-foreground">No achievement records are available yet.</CardContent></Card>
          )}
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Reward history</CardTitle>
            <CardDescription>Reward events remain private and are shown only when supplied by the service.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><FlameIcon className="text-warning" aria-hidden="true" /> Current streak: {rewardsQuery.data?.data.streakCount ?? 0} days.</p>
          </CardContent>
        </Card>
      </section>
    )
  return (
    <section className="flex flex-col gap-7">
      <Header
        title="Personal Space"
        description="Your private academic rhythm, goals, and intentional progress."
        action={<Badge variant="secondary">Level 8 · {xp} XP</Badge>}
      />
      <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <CardHeader>
            <CardTitle>Today’s personal plan</CardTitle>
            <CardDescription>
              Two academic deadlines and{" "}
              {tasks.filter((task) => !task.completed).length} personal tasks
              remain.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {academicDeadlines.map((deadline) => (
              <p key={deadline} className="text-sm">
                <CheckIcon
                  className="mr-2 inline text-primary"
                  aria-hidden="true"
                />
                {deadline}
              </p>
            ))}
            <Link
              className="text-sm font-medium text-primary hover:underline"
              to="/student/personal/planner"
            >
              Open weekly planner
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Habit overview</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-4xl">
              {completed}/{habits.length}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Completed today
            </p>
            <Link
              className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
              to="/student/personal/habits"
            >
              Track habits
            </Link>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {(
          [
            ["Goals", String(goalsQuery.data?.data.length ?? 0) + " active goals", "/student/personal/goals"],
            ["Skills", String(skillsQuery.data?.data.length ?? 0) + " private skills", "/student/personal/goals"],
            [
              "Achievements",
              String(achievementsQuery.data?.data.length ?? 0) + " recent badges",
              "/student/personal/achievements",
            ],
          ] as const
        ).map(([title, detail, to]) => (
          <Link
            key={title}
            to={to}
            className="rounded-xl border bg-card p-5 hover:bg-muted/50"
          >
            <h2 className="type-section-title">{title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{detail}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
