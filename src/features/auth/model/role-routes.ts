import type { Role } from "./session"

const roleHomePaths: Record<Role, string> = {
  student: "/student/dashboard",
  faculty: "/faculty/dashboard",
  admin: "/admin/dashboard",
}

const roleLabels: Record<Role, string> = {
  student: "Student",
  faculty: "Faculty",
  admin: "Administrator",
}

export function getRoleHome(role: Role) {
  return roleHomePaths[role]
}

export function getRoleLabel(role: Role) {
  return roleLabels[role]
}
