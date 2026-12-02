/* eslint-disable jsx-a11y/label-has-associated-control */
import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { CheckIcon, FlameIcon, PlusIcon, TrophyIcon } from "lucide-react"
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
import { checkInHabit, createHabit, createTask, getHabits, getTasks, personalSpaceKeys, updateTask } from "@/features/personal-space/api/personal-space-api"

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

export function PersonalSpacePage() {
  const { pathname } = useLocation()
  const queryClient = useQueryClient()
  const habitQuery = useQuery({ queryKey: personalSpaceKeys.habits, queryFn: getHabits })
  const taskQuery = useQuery({ queryKey: personalSpaceKeys.tasks, queryFn: getTasks })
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
  const xp = 1240 + completed * 10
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
              <CardTitle>Research confidence</CardTitle>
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
          title="Achievements"
          description="Recognition for meaningful progress, never passive activity."
        />
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ["First submitted brief", "Academic milestone", "Researcher I"],
            ["Seven-day rhythm", "Habit milestone", "Steady hand"],
            ["Planner prepared", "Productivity milestone", "Clear week"],
          ].map(([title, description, badge]) => (
            <Card key={title} className="text-center">
              <CardHeader>
                <div className="mx-auto flex size-18 items-center justify-center rounded-full border-4 border-primary/30 bg-primary/10">
                  <TrophyIcon className="text-primary" aria-hidden="true" />
                </div>
                <CardTitle>{badge}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="font-medium">{title}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Awarded from an approved mock reward response.
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Level 8 · Emerging Scholar</CardTitle>
            <CardDescription>{xp} XP · 260 XP to Level 9</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-3 rounded-full bg-muted">
              <div className="h-full w-[74%] rounded-full bg-primary" />
            </div>
            <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <FlameIcon className="text-warning" aria-hidden="true" />
              Current study rhythm: 4 days. Reward history is private.
            </p>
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
            ["Goals", "2 active goals", "/student/personal/goals"],
            ["Skills", "Research confidence · 68%", "/student/personal/goals"],
            [
              "Achievements",
              "3 recent badges",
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
