import {
  BrainCircuitIcon,
  BookOpenIcon,
  Building2Icon,
  CalendarDaysIcon,
  ClipboardCheckIcon,
  FileCheck2Icon,
  GraduationCapIcon,
  LibraryBigIcon,
  SparklesIcon,
  LayoutDashboardIcon,
  UsersIcon,
  type LucideIcon,
  UsersRoundIcon,
} from "lucide-react"

import type { Role } from "@/features/auth/model/session"

export type NavigationItem = {
  label: string
  to: string
  icon: LucideIcon
  description?: string
}

export type NavigationGroup = {
  label: string
  items: readonly NavigationItem[]
}

export const roleNavigation: Record<Role, readonly NavigationGroup[]> = {
  student: [
    {
      label: "Workspace",
      items: [
        { label: "Overview", to: "/student/dashboard", icon: LayoutDashboardIcon, description: "Daily priorities" },
        { label: "Courses", to: "/student/courses", icon: BookOpenIcon, description: "Enrolled learning" },
        { label: "Assignments", to: "/student/assignments", icon: ClipboardCheckIcon, description: "Due work" },
        { label: "Quiz records", to: "/student/quizzes", icon: CalendarDaysIcon, description: "Timed assessments" },
        { label: "Grades", to: "/student/grades", icon: FileCheck2Icon, description: "Published feedback" },
      ],
    },
    {
      label: "Growth",
      items: [
        { label: "Progress", to: "/student/progress", icon: GraduationCapIcon, description: "Recorded activity" },
        { label: "Personal Space", to: "/student/personal", icon: SparklesIcon, description: "Plans and habits" },
      ],
    },
  ],
  faculty: [
    {
      label: "Teaching",
      items: [
        { label: "Overview", to: "/faculty/dashboard", icon: LayoutDashboardIcon, description: "Teaching priorities" },
        { label: "Courses", to: "/faculty/courses", icon: BookOpenIcon, description: "Assigned sections" },
        { label: "Assessments", to: "/faculty/assessments", icon: ClipboardCheckIcon, description: "Assessment schedule" },
        { label: "Quiz records", to: "/faculty/quizzes", icon: CalendarDaysIcon, description: "Scheduled records" },
      ],
    },
    {
      label: "Review",
      items: [
        { label: "Gradebook", to: "/faculty/gradebook", icon: FileCheck2Icon, description: "Grading queue" },
        { label: "Risk Detector", to: "/faculty/insights", icon: BrainCircuitIcon, description: "Assigned-section support review" },
      ],
    },
  ],
  admin: [
    {
      label: "Institution",
      items: [
        { label: "Overview", to: "/admin/dashboard", icon: LayoutDashboardIcon, description: "Institutional pulse" },
        { label: "People", to: "/admin/users", icon: UsersRoundIcon, description: "Students and faculty" },
        { label: "Academic setup", to: "/admin/terms", icon: CalendarDaysIcon, description: "Terms and structure" },
        { label: "Teacher allocation", to: "/admin/sections", icon: BookOpenIcon, description: "Assign faculty to sections" },
        { label: "Enrollment management", to: "/admin/enrollments", icon: UsersRoundIcon, description: "Manage student section access" },
      ],
    },
    {
      label: "Campus",
      items: [
        { label: "Campus events", to: "/admin/campus", icon: Building2Icon, description: "Notices and events" },
        { label: "Resources", to: "/admin/resources", icon: LibraryBigIcon, description: "Published resources" },
        { label: "Teams", to: "/admin/teams", icon: UsersIcon, description: "Operational teams" },
      ],
    },
  ],
}

export const roleNavigationItems = (role: Role) =>
  roleNavigation[role].flatMap((group) => group.items)
