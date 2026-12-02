import { apiRequest } from "@/shared/api/client"
import type { DemoHabit, DemoTask } from "@/mocks/demo-store"

export const personalSpaceKeys = { habits: ["personal-space", "habits"] as const, tasks: ["personal-space", "tasks"] as const }
export const getHabits = () => apiRequest<{ data: DemoHabit[] }>({ method: "get", url: "/me/habits" })
export const createHabit = (name: string) => apiRequest<{ data: DemoHabit }>({ method: "post", url: "/me/habits", data: { name, schedule: [1, 2, 3, 4, 5] } })
export const checkInHabit = (id: string, completed: boolean) => apiRequest<{ data: { habit: DemoHabit } }>({ method: "put", url: `/me/habits/${id}/checkins/2027-03-16`, data: { completed } })
export const getTasks = () => apiRequest<{ data: DemoTask[] }>({ method: "get", url: "/me/tasks" })
export const createTask = (title: string) => apiRequest<{ data: DemoTask }>({ method: "post", url: "/me/tasks", data: { title, dueAt: "2027-03-16T16:00:00.000Z", status: "todo" } })
export const updateTask = (id: string, status: DemoTask["status"]) => apiRequest<{ data: DemoTask }>({ method: "patch", url: `/me/tasks/${id}`, data: { status } })
