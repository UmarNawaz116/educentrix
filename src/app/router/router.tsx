import { lazy, Suspense } from "react"
import { createBrowserRouter, Outlet } from "react-router-dom"

import type { Role } from "@/features/auth/model/session"
import { PageLoading } from "@/shared/ui/page-state"

import { RequireAuth } from "./require-auth"
import { RouteErrorPage } from "./route-error-page"
import { AppShell } from "../shell/app-shell"
import { AuthLayout } from "@/features/auth/ui/auth-layout"

const EntryPage = lazy(async () => {
  const module = await import("@/app/pages/entry-page")
  return { default: module.EntryPage }
})

const LoginPage = lazy(async () => {
  const module = await import("@/features/auth/ui/login-page")
  return { default: module.LoginPage }
})

const InvitationRegistrationPage = lazy(async () => {
  const module = await import("@/features/auth/ui/invitation-registration-page")
  return { default: module.InvitationRegistrationPage }
})

const PasswordRecoveryPage = lazy(async () => {
  const module = await import("@/features/auth/ui/password-recovery-page")
  return { default: module.PasswordRecoveryPage }
})

const PasswordResetPage = lazy(async () => {
  const module = await import("@/features/auth/ui/password-reset-page")
  return { default: module.PasswordResetPage }
})

const OnboardingPage = lazy(async () => {
  const module = await import("@/features/auth/ui/onboarding-page")
  return { default: module.OnboardingPage }
})

const ForbiddenPage = lazy(async () => {
  const module = await import("@/app/pages/forbidden-page")
  return { default: module.ForbiddenPage }
})

const NotFoundPage = lazy(async () => {
  const module = await import("@/app/pages/not-found-page")
  return { default: module.NotFoundPage }
})

const AppPlaceholderPage = lazy(async () => {
  const module = await import("@/app/pages/app-placeholder-page")
  return { default: module.AppPlaceholderPage }
})

const ProfilePage = lazy(async () => {
  const module = await import("@/app/pages/profile-page")
  return { default: module.ProfilePage }
})

const AppearancePage = lazy(async () => {
  const module = await import("@/app/pages/appearance-page")
  return { default: module.AppearancePage }
})

const DesignSystemPage = lazy(async () => {
  const module = await import("@/app/pages/design-system-page")
  return { default: module.DesignSystemPage }
})

const LiquidAuroraLabPage = lazy(async () => {
  const module = await import("@/app/pages/liquid-aurora-lab-page")
  return { default: module.LiquidAuroraLabPage }
})

const EmailVerificationPage = lazy(async () => {
  const module = await import("@/features/auth/ui/email-verification-page")
  return { default: module.EmailVerificationPage }
})

const OfflinePage = lazy(async () => {
  const module = await import("@/app/pages/offline-page")
  return { default: module.OfflinePage }
})

const StudentPortalPage = lazy(async () => {
  const module = await import("@/features/student/ui/student-portal-page")
  return { default: module.StudentPortalPage }
})

const StudentDashboardPage = lazy(async () => {
  const module = await import("@/features/student/ui/student-dashboard-page")
  return { default: module.StudentDashboardPage }
})

const StudentCoursesPage = lazy(async () => {
  const module = await import("@/features/student/ui/student-courses-page")
  return { default: module.StudentCoursesPage }
})

const StudentCourseWorkspacePage = lazy(async () => {
  const module = await import("@/features/student/ui/student-courses-page")
  return { default: module.StudentCourseWorkspacePage }
})

const StudentAssessmentsPage = lazy(async () => {
  const module = await import("@/features/student/ui/student-assessments-page")
  return { default: module.StudentAssessmentsPage }
})

const StudentAssessmentDetailPage = lazy(async () => {
  const module = await import("@/features/student/ui/student-assessments-page")
  return { default: module.StudentAssessmentDetailPage }
})

const StudentQuizzesPage = lazy(async () => {
  const module = await import("@/features/student/ui/student-academic-records-page")
  return { default: module.StudentQuizzesPage }
})

const StudentQuizRecordPage = lazy(async () => {
  const module = await import("@/features/student/ui/student-academic-records-page")
  return { default: module.StudentQuizRecordPage }
})

const StudentGradesPage = lazy(async () => {
  const module = await import("@/features/student/ui/student-academic-records-page")
  return { default: module.StudentGradesPage }
})

const StudentProgressPage = lazy(async () => {
  const module = await import("@/features/student/ui/student-academic-records-page")
  return { default: module.StudentProgressPage }
})

const StudentCalendarPage = lazy(async () => {
  const module = await import("@/features/student/ui/student-calendar-page")
  return { default: module.StudentCalendarPage }
})

const FacultyPortalPage = lazy(async () => {
  const module = await import("@/features/faculty/ui/faculty-portal-page")
  return { default: module.FacultyPortalPage }
})

const PersonalSpacePage = lazy(async () => {
  const module =
    await import("@/features/personal-space/ui/personal-space-page")
  return { default: module.PersonalSpacePage }
})
const CampusLifePage = lazy(async () => {
  const module = await import("@/features/campus/ui/campus-life-page")
  return { default: module.CampusLifePage }
})
const NotificationCenterPage = lazy(async () => {
  const module =
    await import("@/features/notifications/ui/notification-center-page")
  return { default: module.NotificationCenterPage }
})

const AdminPortalPage = lazy(async () => {
  const module = await import("@/features/administration/ui/admin-portal-page")
  return { default: module.AdminPortalPage }
})

const AdminDashboardPage = lazy(async () => {
  const module =
    await import("@/features/administration/ui/admin-dashboard-page")
  return { default: module.AdminDashboardPage }
})

const allRoles: readonly Role[] = ["student", "faculty", "admin"]

function LazyBoundary() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Outlet />
    </Suspense>
  )
}

export const appRoutes = [
  {
    path: "/",
    element: <Outlet />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <LazyBoundary />,
        children: [
          { index: true, element: <EntryPage /> },
          { path: "design-system", element: <DesignSystemPage /> },
          { path: "liquid-aurora", element: <LiquidAuroraLabPage /> },
          { path: "offline", element: <OfflinePage /> },
          {
            element: <AuthLayout />,
            children: [
              { path: "login", element: <LoginPage /> },
              { path: "register", element: <InvitationRegistrationPage /> },
              { path: "forgot-password", element: <PasswordRecoveryPage /> },
              { path: "reset-password", element: <PasswordResetPage /> },
              { path: "verify-email", element: <EmailVerificationPage /> },
            ],
          },
          {
            element: (
              <RequireAuth allowedRoles={allRoles}>
                <AppShell />
              </RequireAuth>
            ),
            children: [
              { path: "onboarding", element: <OnboardingPage /> },
              { path: "forbidden", element: <ForbiddenPage /> },
              { path: "profile", element: <ProfilePage /> },
              { path: "settings/appearance", element: <AppearancePage /> },
              { path: "settings/:section?", element: <AppPlaceholderPage /> },
              { path: "search", element: <AppPlaceholderPage /> },
              { path: "notifications", element: <NotificationCenterPage /> },
              {
                path: "student",
                element: (
                  <RequireAuth allowedRoles={["student"]}>
                    <Outlet />
                  </RequireAuth>
                ),
                children: [
                  { path: "dashboard", element: <StudentDashboardPage /> },
                  { path: "courses", element: <StudentCoursesPage /> },
                  { path: "courses/:courseId", element: <StudentCourseWorkspacePage /> },
                  { path: "assignments", element: <StudentAssessmentsPage /> },
                  { path: "assignments/:assessmentId", element: <StudentAssessmentDetailPage /> },
                  { path: "quizzes", element: <StudentQuizzesPage /> },
                  { path: "quizzes/:assessmentId", element: <StudentQuizRecordPage /> },
                  { path: "grades", element: <StudentGradesPage /> },
                  { path: "progress", element: <StudentProgressPage /> },
                  { path: "calendar", element: <StudentCalendarPage /> },
                  { path: "timetable", element: <StudentCalendarPage /> },
                  { path: "personal/*", element: <PersonalSpacePage /> },
                  { path: "campus/*", element: <CampusLifePage /> },
                  { path: "*", element: <StudentPortalPage /> },
                ],
              },
              {
                path: "faculty",
                element: (
                  <RequireAuth allowedRoles={["faculty"]}>
                    <Outlet />
                  </RequireAuth>
                ),
                children: [
                  { path: "dashboard", element: <FacultyPortalPage /> },
                  { path: "*", element: <FacultyPortalPage /> },
                ],
              },
              {
                path: "admin",
                element: (
                  <RequireAuth allowedRoles={["admin"]}>
                    <Outlet />
                  </RequireAuth>
                ),
                children: [
                  { path: "dashboard", element: <AdminDashboardPage /> },
                  { path: "*", element: <AdminPortalPage /> },
                ],
              },
            ],
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]

export const router = createBrowserRouter(appRoutes)
