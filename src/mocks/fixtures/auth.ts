import type { Role, Session } from "@/features/auth/model/session"

type DemoAccount = {
  email: string
  password: string
  session: Session
}

const expiresAt = "2027-01-15T17:00:00.000Z"

function createSession(
  id: string,
  displayName: string,
  role: Role,
  capabilities: string[],
): Session {
  return {
    user: { id, displayName, role, avatarUrl: null },
    institution: {
      id: "inst-northstar",
      name: "Northstar University",
      timezone: "Asia/Karachi",
      locale: "en-PK",
      weekStartsOn: 1,
    },
    capabilities,
    expiresAt,
  }
}

export const demoAccounts: Record<Role, DemoAccount> = {
  student: {
    email: "student.demo@northstar.edu",
    password: "student-demo",
    session: createSession("user-student-001", "Amina Rahman", "student", [
      "courses:read",
      "assignments:read",
      "submissions:write",
    ]),
  },
  faculty: {
    email: "faculty.demo@northstar.edu",
    password: "faculty-demo",
    session: createSession("user-faculty-001", "Dr. Hammad Iqbal", "faculty", [
      "courses:read",
      "assessments:write",
      "grades:write",
    ]),
  },
  admin: {
    email: "admin.demo@northstar.edu",
    password: "admin-demo",
    session: createSession("user-admin-001", "Sana Malik", "admin", [
      "users:read",
      "users:write",
      "institution:write",
    ]),
  },
}

export function findDemoAccount(email: string, password: string) {
  return Object.values(demoAccounts).find(
    (account) => account.email === email && account.password === password,
  )
}
