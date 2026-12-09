# EduCentrix — Entity-Relationship Diagram

> Source of truth: `apps/api/migrations/`. Generated columns match the migration files exactly.
> **PK** = Primary Key · **FK** = Foreign Key · **UK** = Unique Key

```mermaid
erDiagram

    Users {
        uuid    id          PK
        varchar name
        varchar email       UK
        text    passwordHash
        enum    role
        varchar regNo       UK
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Courses {
        uuid    id      PK
        varchar code    UK
        varchar title
        datetime createdAt
        datetime updatedAt
    }

    Sections {
        uuid    id        PK
        uuid    courseId  FK
        uuid    teacherId FK
        varchar name
        varchar semester
        datetime createdAt
        datetime updatedAt
    }

    Enrollments {
        uuid id        PK
        uuid studentId FK
        uuid sectionId FK
        datetime createdAt
        datetime updatedAt
    }

    TimetableSlots {
        uuid    id        PK
        uuid    sectionId FK
        integer dayOfWeek
        time    startTime
        time    endTime
        varchar room
        datetime createdAt
        datetime updatedAt
    }

    Assessments {
        uuid    id          PK
        uuid    sectionId   FK
        uuid    createdBy   FK
        enum    type
        varchar title
        text    description
        datetime dueDate
        decimal maxMarks
        datetime createdAt
        datetime updatedAt
    }

    Submissions {
        uuid    id           PK
        uuid    assessmentId FK
        uuid    studentId    FK
        text    fileUrl
        text    filePublicId
        datetime submittedAt
        boolean isLate
        decimal marks
        text    feedback
        datetime gradedAt
        datetime createdAt
        datetime updatedAt
    }

    QuizRecords {
        uuid    id           PK
        uuid    assessmentId FK
        uuid    studentId    FK
        boolean attended
        decimal score
        datetime createdAt
        datetime updatedAt
    }

    Materials {
        uuid    id           PK
        uuid    sectionId    FK
        uuid    uploadedBy   FK
        varchar title
        text    fileUrl
        text    filePublicId
        datetime createdAt
        datetime updatedAt
    }

    ParticipationScores {
        uuid    id        PK
        uuid    studentId FK
        uuid    sectionId FK
        date    weekStart
        integer score
        uuid    enteredBy FK
        datetime createdAt
        datetime updatedAt
    }

    Habits {
        uuid    id           PK
        uuid    userId       FK
        varchar name
        integer[] scheduleDays
        datetime archivedAt
        datetime createdAt
        datetime updatedAt
    }

    HabitLogs {
        uuid id       PK
        uuid habitId  FK
        date date
        enum status   "COMPLETED or MISSED"
        datetime createdAt
        datetime updatedAt
    }

    PlannerBlocks {
        uuid     id          PK
        uuid     userId      FK
        varchar  title
        datetime startAt
        datetime endAt
        datetime completedAt
        datetime createdAt
        datetime updatedAt
    }

    GamificationProfiles {
        uuid    id     PK
        uuid    userId FK,UK
        integer xp
        integer level
        datetime createdAt
        datetime updatedAt
    }

    XpTransactions {
        uuid    id         PK
        uuid    userId     FK
        integer amount
        text    reason
        varchar sourceType
        uuid    sourceId
        datetime createdAt
        datetime updatedAt
    }

    Badges {
        uuid    id          PK
        varchar code        UK
        varchar name
        text    description
        datetime createdAt
        datetime updatedAt
    }

    UserBadges {
        uuid     id        PK
        uuid     userId    FK
        uuid     badgeId   FK
        datetime awardedAt
        datetime createdAt
        datetime updatedAt
    }

    CampusEvents {
        uuid    id              PK
        uuid    createdBy       FK
        varchar title
        enum    category
        text    description
        varchar venue
        datetime eventDate
        text    posterUrl
        text    posterPublicId
        datetime createdAt
        datetime updatedAt
    }

    Notifications {
        uuid    id            PK
        uuid    userId        FK
        enum    type
        varchar title
        text    body
        varchar referenceType
        uuid    referenceId
        varchar dedupeKey     UK
        datetime readAt
        datetime createdAt
        datetime updatedAt
    }

    UserPreferences {
        uuid id          PK
        uuid userId      FK,UK
        jsonb preferences
        datetime createdAt
        datetime updatedAt
    }

    RiskSnapshots {
        uuid    id                 PK
        uuid    studentId          FK
        date    weekStart
        enum    label
        decimal submissionRate
        decimal lateSubmissionRate
        decimal missedQuizzes
        decimal quizPerformance
        decimal assignmentMarks
        decimal participationScore
        datetime createdAt
        datetime updatedAt
    }

    SchedulerLogs {
        uuid    id               PK
        uuid    sectionId        FK
        uuid    teacherId        FK
        uuid    assessmentId     FK
        datetime proposedDate
        jsonb   recommendedDates
        datetime chosenDate
        decimal loadAtChoice
        boolean overloadWarned
        datetime createdAt
        datetime updatedAt
    }

    %% ── Core academic hierarchy ──────────────────────────────────────────────
    Courses            ||--o{ Sections            : "contains (courseId)"
    Users              ||--o{ Sections            : "teaches (teacherId)"
    Sections           ||--o{ Enrollments         : "has"
    Users              ||--o{ Enrollments         : "makes (studentId)"
    Sections           ||--o{ TimetableSlots      : "schedules"
    Sections           ||--o{ Assessments         : "has"
    Users              ||--o{ Assessments         : "creates (createdBy)"
    Assessments        ||--o{ Submissions         : "receives"
    Users              ||--o{ Submissions         : "submits (studentId)"
    Assessments        ||--o{ QuizRecords         : "records"
    Users              ||--o{ QuizRecords         : "has (studentId)"
    Sections           ||--o{ Materials           : "contains"
    Users              ||--o{ Materials           : "uploads (uploadedBy)"
    Users              ||--o{ ParticipationScores : "has score (studentId)"
    Users              ||--o{ ParticipationScores : "enters (enteredBy)"
    Sections           ||--o{ ParticipationScores : "tracks"

    %% ── Student tools ────────────────────────────────────────────────────────
    Users              ||--o{ Habits              : "tracks"
    Habits             ||--|{ HabitLogs           : "logs"
    Users              ||--o{ PlannerBlocks       : "plans"

    %% ── Gamification ─────────────────────────────────────────────────────────
    Users              ||--o| GamificationProfiles: "has"
    Users              ||--o{ XpTransactions      : "earns"
    Badges             ||--o{ UserBadges          : "awarded via"
    Users              ||--o{ UserBadges          : "has"

    %% ── Campus & notifications ───────────────────────────────────────────────
    Users              ||--o{ CampusEvents        : "creates"
    Users              ||--o{ Notifications       : "receives"

    %% ── Preferences & analytics ──────────────────────────────────────────────
    Users              ||--o| UserPreferences     : "has"
    Users              ||--o{ RiskSnapshots       : "has (studentId)"

    %% ── Scheduler ────────────────────────────────────────────────────────────
    Sections           ||--o{ SchedulerLogs       : "logs"
    Users              ||--o{ SchedulerLogs       : "owns (teacherId)"
    Assessments        |o--o{ SchedulerLogs       : "linked to (assessmentId)"
```

---

## ENUM values reference

| Table | Column | Values |
|-------|--------|--------|
| `Users` | `role` | `admin`, `teacher`, `student` |
| `Assessments` | `type` | `assignment`, `quiz`, `lab`, `reading` |
| `CampusEvents` | `category` | `event`, `society`, `webinar`, `seminar` |
| `Notifications` | `type` | `academic`, `campus` |
| `RiskSnapshots` | `label` | `low`, `medium`, `high` |

## Composite unique constraints

| Table | Columns |
|-------|---------|
| `Sections` | `(courseId, name, semester)` |
| `Enrollments` | `(studentId, sectionId)` |
| `Submissions` | `(assessmentId, studentId)` |
| `QuizRecords` | `(assessmentId, studentId)` |
| `ParticipationScores` | `(studentId, sectionId, weekStart)` |
| `HabitLogs` | `(habitId, date)` |
| `UserBadges` | `(userId, badgeId)` |
| `XpTransactions` | `(userId, sourceType, sourceId)` |
| `RiskSnapshots` | `(studentId, weekStart)` |

