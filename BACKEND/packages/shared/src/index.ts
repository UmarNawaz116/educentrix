import { z } from 'zod'

// ── Health ────────────────────────────────────────────────────────────────────
export const HealthResponseSchema = z.object({
  ok: z.literal(true),
})
export type HealthResponse = z.infer<typeof HealthResponseSchema>

// ── Standard error envelope  { error: { code, message } } ────────────────────
export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
})
export type ApiError = z.infer<typeof ApiErrorSchema>

export const UserRoleSchema = z.enum(['admin', 'teacher', 'student'])
export type UserRole = z.infer<typeof UserRoleSchema>

// ── Auth ──────────────────────────────────────────────────────────────────────
export const LoginBodySchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
})
export type LoginBody = z.infer<typeof LoginBodySchema>

/** Shape of the JWT payload stored inside the token */
export const JwtPayloadSchema = z.object({
  sub: z.string().uuid(),
  role: UserRoleSchema,
  iat: z.number().optional(),
  exp: z.number().optional(),
})
export type JwtPayload = z.infer<typeof JwtPayloadSchema>

/** Successful login response */
export const LoginResponseSchema = z.object({
  token: z.string(),
  user: z.object({
    id: z.string().uuid(),
    name: z.string(),
    email: z.string().email(),
    role: UserRoleSchema,
  }),
})
export type LoginResponse = z.infer<typeof LoginResponseSchema>

export const UpdateMeBodySchema = z
  .object({
    name: z.string().trim().min(1).max(150),
  })
  .strict()
export type UpdateMeBody = z.infer<typeof UpdateMeBodySchema>

export const ChangePasswordBodySchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8),
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    message: 'New password must differ from current password.',
    path: ['newPassword'],
  })
export type ChangePasswordBody = z.infer<typeof ChangePasswordBodySchema>

// ── User management (admin only) ──────────────────────────────────────────────
export const CreateUserBodySchema = z
  .object({
    name: z.string().trim().min(1).max(150),
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(8).optional(),
    role: UserRoleSchema,
    regNo: z.string().trim().min(1).max(50).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === 'student' && !data.regNo) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'regNo is required for students.',
        path: ['regNo'],
      })
    }
    if (data.role !== 'student' && data.regNo !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'regNo is forbidden for non-students.',
        path: ['regNo'],
      })
    }
  })
export type CreateUserBody = z.infer<typeof CreateUserBodySchema>

export const UpdateUserBodySchema = z.object({
  name: z.string().trim().min(1).max(150).optional(),
  email: z.string().trim().toLowerCase().email().max(254).optional(),
  role: UserRoleSchema.optional(),
  isActive: z.boolean().optional(),
  regNo: z.string().trim().min(1).max(50).nullable().optional(),
})
export type UpdateUserBody = z.infer<typeof UpdateUserBodySchema>

export const ResetPasswordBodySchema = z.object({
  password: z.string().min(8).optional(),
})
export type ResetPasswordBody = z.infer<typeof ResetPasswordBodySchema>

// ── Shared Pagination ─────────────────────────────────────────────────────────
export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})
export type PaginationQuery = z.infer<typeof PaginationQuerySchema>

export const ListUsersQuerySchema = PaginationQuerySchema.extend({
  role: UserRoleSchema.optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  search: z.string().trim().min(1).optional(),
})
export type ListUsersQuery = z.infer<typeof ListUsersQuerySchema>

export const UserResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
  role: UserRoleSchema,
  regNo: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})
export type UserResponse = z.infer<typeof UserResponseSchema>

// ── Courses ───────────────────────────────────────────────────────────────────
export const CreateCourseBodySchema = z.object({
  code: z.string().trim().min(1).max(20),
  title: z.string().trim().min(1).max(200),
})
export type CreateCourseBody = z.infer<typeof CreateCourseBodySchema>

export const UpdateCourseBodySchema = z.object({
  code: z.string().trim().min(1).max(20).optional(),
  title: z.string().trim().min(1).max(200).optional(),
})
export type UpdateCourseBody = z.infer<typeof UpdateCourseBodySchema>

// ── Sections ──────────────────────────────────────────────────────────────────
export const CreateSectionBodySchema = z.object({
  courseId: z.string().uuid(),
  teacherId: z.string().uuid(),
  name: z.string().trim().min(1).max(50),
  semester: z.string().trim().min(1).max(20),
})
export type CreateSectionBody = z.infer<typeof CreateSectionBodySchema>

export const UpdateSectionBodySchema = z.object({
  courseId: z.string().uuid().optional(),
  teacherId: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(50).optional(),
  semester: z.string().trim().min(1).max(20).optional(),
})
export type UpdateSectionBody = z.infer<typeof UpdateSectionBodySchema>

// ── Enrollments ───────────────────────────────────────────────────────────────
export const CreateEnrollmentsBodySchema = z
  .object({
    studentId: z.string().uuid().optional(),
    studentIds: z.array(z.string().uuid()).min(1).optional(),
  })
  .refine((d) => Boolean(d.studentId || (d.studentIds && d.studentIds.length > 0)), {
    message: 'Provide studentId or studentIds.',
  })
export type CreateEnrollmentsBody = z.infer<typeof CreateEnrollmentsBodySchema>

// ── Timetable Slots ───────────────────────────────────────────────────────────
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/

export const CreateTimetableSlotBodySchema = z
  .object({
    dayOfWeek: z.number().int().min(0).max(6),
    startTime: z.string().regex(TIME_REGEX, 'startTime must be HH:MM or HH:MM:SS'),
    endTime: z.string().regex(TIME_REGEX, 'endTime must be HH:MM or HH:MM:SS'),
    room: z.string().trim().min(1).max(50),
  })
  .refine((d) => d.startTime < d.endTime, {
    message: 'startTime must be strictly before endTime.',
    path: ['endTime'],
  })
export type CreateTimetableSlotBody = z.infer<typeof CreateTimetableSlotBodySchema>

export const UpdateTimetableSlotBodySchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6).optional(),
  startTime: z.string().regex(TIME_REGEX, 'startTime must be HH:MM or HH:MM:SS').optional(),
  endTime: z.string().regex(TIME_REGEX, 'endTime must be HH:MM or HH:MM:SS').optional(),
  room: z.string().trim().min(1).max(50).optional(),
})
export type UpdateTimetableSlotBody = z.infer<typeof UpdateTimetableSlotBodySchema>

// ── CSV Import ────────────────────────────────────────────────────────────────
export const CsvBodySchema = z.object({
  csv: z.string().min(1),
})
export type CsvBody = z.infer<typeof CsvBodySchema>

// ── Assessments & Submissions ─────────────────────────────────────────────────
export const AssessmentTypeSchema = z.enum(['assignment', 'quiz', 'lab', 'reading'])
export type AssessmentType = z.infer<typeof AssessmentTypeSchema>

export const CreateAssessmentBodySchema = z.object({
  type: AssessmentTypeSchema,
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).nullable().optional(),
  dueDate: z.string().datetime({ offset: true }),
  maxMarks: z.coerce.number().positive(),
})
export type CreateAssessmentBody = z.infer<typeof CreateAssessmentBodySchema>

export const UpdateAssessmentBodySchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(5000).nullable().optional(),
    dueDate: z.string().datetime({ offset: true }).optional(),
    maxMarks: z.coerce.number().positive().optional(),
  })
  .strict()
export type UpdateAssessmentBody = z.infer<typeof UpdateAssessmentBodySchema>

export const ListAssessmentsQuerySchema = PaginationQuerySchema.extend({
  type: AssessmentTypeSchema.optional(),
  upcoming: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
})
export type ListAssessmentsQuery = z.infer<typeof ListAssessmentsQuerySchema>

// ── Grading (Phase 5B) ────────────────────────────────────────────────────────
const maxTwoDecimals = (val: number) => Math.abs(val * 100 - Math.round(val * 100)) < 1e-9

export const GradeSubmissionBodySchema = z.object({
  marks: z
    .number()
    .min(0)
    .refine(maxTwoDecimals, { message: 'marks may have at most 2 decimal places.' }),
  feedback: z.string().trim().max(2000).nullable().optional(),
})
export type GradeSubmissionBody = z.infer<typeof GradeSubmissionBodySchema>

// ── Quiz Records (Phase 5B) ───────────────────────────────────────────────────
export const QuizRecordItemSchema = z
  .object({
    studentId: z.string().uuid(),
    attended: z.boolean(),
    score: z
      .number()
      .min(0)
      .refine(maxTwoDecimals, { message: 'score may have at most 2 decimal places.' })
      .nullable()
      .optional(),
  })
  .superRefine((item, ctx) => {
    if (!item.attended && item.score !== undefined && item.score !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'score must be null when attended is false.',
        path: ['score'],
      })
    }
  })
export type QuizRecordItem = z.infer<typeof QuizRecordItemSchema>

export const UpsertQuizRecordsBodySchema = z
  .array(QuizRecordItemSchema)
  .min(1)
  .max(500)
export type UpsertQuizRecordsBody = z.infer<typeof UpsertQuizRecordsBodySchema>

// ── Materials (Phase 5B) ──────────────────────────────────────────────────────
export const CreateMaterialBodySchema = z.object({
  title: z.string().trim().min(1).max(200),
})
export type CreateMaterialBody = z.infer<typeof CreateMaterialBodySchema>

export const ListMaterialsQuerySchema = PaginationQuerySchema
export type ListMaterialsQuery = z.infer<typeof ListMaterialsQuerySchema>

// ── Participation (Phase 5B) ──────────────────────────────────────────────────
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/

export function isUtcMonday(dateStr: string): boolean {
  if (!DATE_ONLY_REGEX.test(dateStr)) return false
  const d = new Date(`${dateStr}T00:00:00.000Z`)
  if (Number.isNaN(d.getTime())) return false
  return d.toISOString().slice(0, 10) === dateStr && d.getUTCDay() === 1
}

export const UtcMondayDateSchema = z
  .string()
  .regex(DATE_ONLY_REGEX, 'weekStart must be YYYY-MM-DD')
  .refine(isUtcMonday, { message: 'weekStart must be a Monday in UTC.' })

export const ParticipationScoreItemSchema = z.object({
  studentId: z.string().uuid(),
  score: z.number().int().min(0).max(100),
})
export type ParticipationScoreItem = z.infer<typeof ParticipationScoreItemSchema>

export const UpsertParticipationBodySchema = z.object({
  weekStart: UtcMondayDateSchema,
  scores: z.array(ParticipationScoreItemSchema).min(1).max(500),
})
export type UpsertParticipationBody = z.infer<typeof UpsertParticipationBodySchema>

export const ListParticipationQuerySchema = z.object({
  weekStart: UtcMondayDateSchema,
})
export type ListParticipationQuery = z.infer<typeof ListParticipationQuerySchema>
