import { apiRequest } from "@/shared/api/client"
import type { DemoGoal, DemoHabit, DemoSkill, DemoTask } from "@/mocks/demo-store"

export const personalSpaceKeys = { habits: ["personal-space", "habits"] as const, tasks: ["personal-space", "tasks"] as const, goals: ["personal-space", "goals"] as const, skills: ["personal-space", "skills"] as const, rewards: ["personal-space", "rewards"] as const, achievements: ["personal-space", "achievements"] as const }
export const getHabits = () => Promise.reject<{ data: DemoHabit[] }>(new Error("Habits are unavailable in the verified backend contract."))
export const createHabit = (name: string) => Promise.reject<{ data: DemoHabit }>(new Error(`Habits are unavailable in the verified backend contract (${name}).`))
export const checkInHabit = (id: string, completed: boolean) => Promise.reject<{ data: { habit: DemoHabit } }>(new Error(`Habits are unavailable in the verified backend contract (${id}:${String(completed)}).`))
export const getTasks = () => apiRequest<DemoTask[]>({ method: "get", url: "/planner" }).then((data) => ({ data }))
export const createTask = (title: string) => apiRequest<DemoTask>({ method: "post", url: "/planner", data: { title, startAt: new Date().toISOString(), endAt: new Date(Date.now() + 60 * 60 * 1000).toISOString() } }).then((data) => ({ data }))
export const updateTask = (id: string, status: DemoTask["status"]) => status === "completed" ? apiRequest<DemoTask>({ method: "post", url: `/planner/${id}/complete` }).then((data) => ({ data })) : apiRequest<DemoTask>({ method: "patch", url: `/planner/${id}`, data: { title: status } }).then((data) => ({ data }))
export const getGoals = (): Promise<{ data: DemoGoal[] }> => Promise.reject(new Error("Goals are unavailable in the verified backend contract."))
export const getSkills = () => apiRequest<{ data: DemoSkill[] }>({ method: "get", url: "/me/skills" })
export const getRewards = () => apiRequest<{ data: { xp: number; level: number; currentLevelXp: number; nextLevelXp: number; streakCount: number } }>({ method: "get", url: "/gamification/me" })
export const getAchievements = () => apiRequest<{ data: { id: string; title: string; description: string; earned: boolean; earnedAt: string | null }[] }>({ method: "get", url: "/gamification/me" })
