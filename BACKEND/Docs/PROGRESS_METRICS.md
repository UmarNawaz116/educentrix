# Student Progress Metrics Specification

Canonical metric definitions shared by **`GET /api/v1/student/progress`** (Phase 5B) and the **Risk Detector** (Phase 6).

---

## Time Window

All date comparisons use a single UTC reference timestamp `now` (`Date`, defaulting to `new Date()`):

- **Due so far**: `Assessments.dueDate <= now`
- **Upcoming**: `now < Assessments.dueDate <= now + 14 days`

---

## Submission Metrics (`assignment` and `lab` only)

Only `Assessments` with `type IN ('assignment', 'lab')` count toward submission statistics (`quiz` and `reading` are excluded).

| Metric | Definition | Empty / No Data |
|---|---|---|
| `dueSoFar` | Count of `assignment`/`lab` assessments with `dueDate <= now` | `0` |
| `submitted` | Count of `Submissions` rows for this student on `assignment`/`lab` assessments | `0` |
| `late` | Count of `Submissions` rows for this student with `isLate = true` | `0` |
| `missing` | Count of `assignment`/`lab` assessments with `dueDate <= now` and **no** `Submissions` row for this student | `0` |
| `averageMarksPct` | Mean of `(Submissions.marks / Assessments.maxMarks) * 100` over **graded** submissions (`gradedAt IS NOT NULL`) only, rounded to 2 decimal places | `null` |

---

## Quiz Metrics (`quiz` only)

| Metric | Definition | Empty / No Data |
|---|---|---|
| `attended` | Count of `QuizRecords` rows for this student with `attended = true` | `0` |
| `missed` | Count of `QuizRecords` rows for this student with `attended = false` (quizzes with **no** `QuizRecords` row yet are unrecorded and **not** counted as missed) | `0` |
| `averageQuizPct` | Mean of `(QuizRecords.score / Assessments.maxMarks) * 100` over attended quizzes with a non-null `score` (`attended = true AND score IS NOT NULL`), rounded to 2 decimal places | `null` |

---

## Overall Aggregation (Pooled)

`overall` is computed **pooled** across every row of all enrolled sections — **never** as the unweighted mean of section means:

- `overall.averageMarksPct = sum(marks / maxMarks * 100 across all graded submissions) / totalGradedSubmissions` (`null` if `0` graded submissions).
- `overall.averageQuizPct = sum(score / maxMarks * 100 across all attended & scored quizzes) / totalScoredQuizzes` (`null` if `0` scored quizzes).
- Count metrics (`dueSoFar`, `submitted`, `late`, `missing`, `attended`, `missed`) are summed across all enrolled sections.

---

## Upcoming Assessments (Next 14 Days)

Assessments across all enrolled sections with `now < dueDate <= now + 14 days`, ordered by `dueDate ASC`.

Per-student `status`:
- For `quiz` and `reading` types: always `'pending'`.
- For `assignment` and `lab`:
  - `'graded'` if `Submissions.gradedAt IS NOT NULL`
  - `'late'` if submitted with `isLate = true` and not yet graded
  - `'submitted'` if submitted on time and not yet graded
  - `'pending'` if no submission exists

