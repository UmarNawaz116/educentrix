# EduCentrix — Sequelize Model Class Diagram

> Source of truth: `apps/api/src/db/models/`. Each class shows TypeScript attributes and ORM associations with their `as` aliases.
> Relationships shown from the **`hasMany` / `hasOne` / `belongsToMany`** side only (inverse `belongsTo` omitted to avoid duplication).

```mermaid
classDiagram
    direction TB

    class User {
        +UUID id
        +String name
        +String email
        +String passwordHash
        +String role
        +String regNo
        +Boolean isActive
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class Course {
        +UUID id
        +String code
        +String title
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class Section {
        +UUID id
        +UUID courseId
        +UUID teacherId
        +String name
        +String semester
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class Enrollment {
        +UUID id
        +UUID studentId
        +UUID sectionId
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class TimetableSlot {
        +UUID id
        +UUID sectionId
        +Int dayOfWeek
        +String startTime
        +String endTime
        +String room
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class Assessment {
        +UUID id
        +UUID sectionId
        +UUID createdBy
        +String type
        +String title
        +String description
        +Date dueDate
        +Decimal maxMarks
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class Submission {
        +UUID id
        +UUID assessmentId
        +UUID studentId
        +String fileUrl
        +String filePublicId
        +Date submittedAt
        +Boolean isLate
        +Decimal marks
        +String feedback
        +Date gradedAt
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class QuizRecord {
        +UUID id
        +UUID assessmentId
        +UUID studentId
        +Boolean attended
        +Decimal score
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class Material {
        +UUID id
        +UUID sectionId
        +UUID uploadedBy
        +String title
        +String fileUrl
        +String filePublicId
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class ParticipationScore {
        +UUID id
        +UUID studentId
        +UUID sectionId
        +String weekStart
        +Int score
        +UUID enteredBy
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class Habit {
        +UUID id
        +UUID userId
        +String name
        +Int[] scheduleDays
        +Date archivedAt
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class HabitLog {
        +UUID id
        +UUID habitId
        +String date
        +String status
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class PlannerBlock {
        +UUID id
        +UUID userId
        +String title
        +Date startAt
        +Date endAt
        +Date completedAt
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class GamificationProfile {
        +UUID id
        +UUID userId
        +Int xp
        +Int level
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class XpTransaction {
        +UUID id
        +UUID userId
        +Int amount
        +String reason
        +String sourceType
        +UUID sourceId
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class Badge {
        +UUID id
        +String code
        +String name
        +String description
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class UserBadge {
        +UUID id
        +UUID userId
        +UUID badgeId
        +Date awardedAt
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class CampusEvent {
        +UUID id
        +UUID createdBy
        +String title
        +String category
        +String description
        +String venue
        +Date eventDate
        +String posterUrl
        +String posterPublicId
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class Notification {
        +UUID id
        +UUID userId
        +String type
        +String title
        +String body
        +String referenceType
        +UUID referenceId
        +String dedupeKey
        +Date readAt
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class UserPreference {
        +UUID id
        +UUID userId
        +Object preferences
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class RiskSnapshot {
        +UUID id
        +UUID studentId
        +String weekStart
        +String label
        +Decimal submissionRate
        +Decimal lateSubmissionRate
        +Decimal missedQuizzes
        +Decimal quizPerformance
        +Decimal assignmentMarks
        +Decimal participationScore
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    class SchedulerLog {
        +UUID id
        +UUID sectionId
        +UUID teacherId
        +UUID assessmentId
        +Date proposedDate
        +Array recommendedDates
        +Date chosenDate
        +Decimal loadAtChoice
        +Boolean overloadWarned
        +Date createdAt
        +Date updatedAt
        +associate(models)$
    }

    %% ── User → everything ────────────────────────────────────────────────────
    User "1" --> "0..*" Section            : taughtSections
    User "1" --> "0..*" Enrollment         : enrollments
    User "1" --> "0..*" Submission         : submissions
    User "1" --> "0..*" QuizRecord         : quizRecords
    User "1" --> "0..*" Material           : uploadedMaterials
    User "1" --> "0..*" ParticipationScore : participationScores
    User "1" --> "0..*" ParticipationScore : enteredParticipationScores
    User "1" --> "0..*" Habit              : habits
    User "1" --> "0..*" PlannerBlock       : plannerBlocks
    User "1" --> "0..1" GamificationProfile: gamificationProfile
    User "1" --> "0..*" XpTransaction      : xpTransactions
    User "1" --> "0..*" UserBadge          : userBadges
    User "1" --> "0..*" CampusEvent        : campusEvents
    User "1" --> "0..*" Notification       : notifications
    User "1" --> "0..1" UserPreference     : preferences
    User "1" --> "0..*" RiskSnapshot       : riskSnapshots
    User "1" --> "0..*" Assessment         : createdAssessments
    User "1" --> "0..*" SchedulerLog       : schedulerLogs
    User "*" --> "*"    Section            : enrolledSections

    %% ── Course ───────────────────────────────────────────────────────────────
    Course "1" --> "0..*" Section          : sections

    %% ── Section ──────────────────────────────────────────────────────────────
    Section "1" --> "0..*" Enrollment         : enrollments
    Section "1" --> "0..*" TimetableSlot      : timetableSlots
    Section "1" --> "0..*" Assessment         : assessments
    Section "1" --> "0..*" Material           : materials
    Section "1" --> "0..*" ParticipationScore : participationScores
    Section "1" --> "0..*" SchedulerLog       : schedulerLogs
    Section "*" --> "*"    User               : students

    %% ── Assessment ───────────────────────────────────────────────────────────
    Assessment "1" --> "0..*" Submission  : submissions
    Assessment "1" --> "0..*" QuizRecord  : quizRecords
    Assessment "1" --> "0..*" SchedulerLog: schedulerLogs

    %% ── Habit ────────────────────────────────────────────────────────────────
    Habit "1" --> "1..*" HabitLog : logs

    %% ── Badge ────────────────────────────────────────────────────────────────
    Badge "1" --> "0..*" UserBadge : userBadges
```

---

## Association alias reference

| Model | Method | ForeignKey | Alias |
|-------|--------|-----------|-------|
| `User` | `hasMany` | `teacherId` | `taughtSections` |
| `User` | `hasMany` | `studentId` | `enrollments` |
| `User` | `hasMany` | `studentId` | `submissions` |
| `User` | `hasMany` | `studentId` | `quizRecords` |
| `User` | `hasMany` | `uploadedBy` | `uploadedMaterials` |
| `User` | `hasMany` | `studentId` | `participationScores` |
| `User` | `hasMany` | `enteredBy` | `enteredParticipationScores` |
| `User` | `hasMany` | `userId` | `habits` |
| `User` | `hasMany` | `userId` | `plannerBlocks` |
| `User` | `hasOne` | `userId` | `gamificationProfile` |
| `User` | `hasMany` | `userId` | `xpTransactions` |
| `User` | `hasMany` | `userId` | `userBadges` |
| `User` | `hasMany` | `createdBy` | `campusEvents` |
| `User` | `hasMany` | `userId` | `notifications` |
| `User` | `hasOne` | `userId` | `preferences` |
| `User` | `hasMany` | `studentId` | `riskSnapshots` |
| `User` | `hasMany` | `createdBy` | `createdAssessments` |
| `User` | `hasMany` | `teacherId` | `schedulerLogs` |
| `User` | `belongsToMany` | `studentId` / `sectionId` | `enrolledSections` |
| `Course` | `hasMany` | `courseId` | `sections` |
| `Section` | `belongsTo` | `courseId` | `course` |
| `Section` | `belongsTo` | `teacherId` | `teacher` |
| `Section` | `hasMany` | `sectionId` | `enrollments` |
| `Section` | `hasMany` | `sectionId` | `timetableSlots` |
| `Section` | `hasMany` | `sectionId` | `assessments` |
| `Section` | `hasMany` | `sectionId` | `materials` |
| `Section` | `hasMany` | `sectionId` | `participationScores` |
| `Section` | `hasMany` | `sectionId` | `schedulerLogs` |
| `Section` | `belongsToMany` | `sectionId` / `studentId` | `students` |
| `Assessment` | `belongsTo` | `sectionId` | `section` |
| `Assessment` | `belongsTo` | `createdBy` | `creator` |
| `Assessment` | `hasMany` | `assessmentId` | `submissions` |
| `Assessment` | `hasMany` | `assessmentId` | `quizRecords` |
| `Assessment` | `hasMany` | `assessmentId` | `schedulerLogs` |
| `Habit` | `hasMany` | `habitId` | `logs` |
| `Badge` | `hasMany` | `badgeId` | `userBadges` |
| `SchedulerLog` | `belongsTo` | `assessmentId` | `assessment` |

