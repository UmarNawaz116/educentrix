import { QueryTypes } from 'sequelize';
import sequelize from '../../db/sequelize.js';

interface EnrolledSectionRow {
  sectionId: string;
  sectionName: string;
  semester: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
}

interface SubmissionAggRow {
  sectionId: string;
  dueSoFar: number;
  submitted: number;
  late: number;
  missing: number;
  gradedCount: number;
  marksPctSum: number;
}

interface QuizAggRow {
  sectionId: string;
  attended: number;
  missed: number;
  scoredCount: number;
  quizPctSum: number;
}

interface UpcomingRow {
  id: string;
  sectionId: string;
  courseCode: string;
  courseTitle: string;
  sectionName: string;
  type: 'assignment' | 'quiz' | 'lab' | 'reading';
  title: string;
  dueDate: Date;
  maxMarks: string | number;
  submissionId: string | null;
  isLate: boolean | null;
  gradedAt: Date | null;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export async function getStudentProgress(studentId: string, now: Date = new Date()) {
  const windowEnd = new Date(now.getTime() + 14 * 86_400_000);

  const [sections, subAggs, quizAggs, upcomingRows] = await Promise.all([
    sequelize.query<EnrolledSectionRow>(
      `
      SELECT
        s.id          AS "sectionId",
        s.name        AS "sectionName",
        s.semester    AS "semester",
        c.id          AS "courseId",
        c.code        AS "courseCode",
        c.title       AS "courseTitle"
      FROM "Enrollments" e
      JOIN "Sections" s ON s.id = e."sectionId"
      JOIN "Courses"  c ON c.id = s."courseId"
      WHERE e."studentId" = :studentId
      ORDER BY c.code ASC, s.name ASC
      `,
      { replacements: { studentId }, type: QueryTypes.SELECT },
    ),
    sequelize.query<SubmissionAggRow>(
      `
      SELECT
        e."sectionId" AS "sectionId",
        COUNT(a.id) FILTER (WHERE a."dueDate" <= :now)::int AS "dueSoFar",
        COUNT(sub.id)::int AS "submitted",
        COUNT(sub.id) FILTER (WHERE sub."isLate" = true)::int AS "late",
        COUNT(a.id) FILTER (WHERE a."dueDate" <= :now AND sub.id IS NULL)::int AS "missing",
        COUNT(sub.id) FILTER (WHERE sub."gradedAt" IS NOT NULL)::int AS "gradedCount",
        COALESCE(
          SUM((sub.marks::float / a."maxMarks"::float) * 100.0)
            FILTER (WHERE sub."gradedAt" IS NOT NULL),
          0
        )::float AS "marksPctSum"
      FROM "Enrollments" e
      JOIN "Assessments" a
        ON a."sectionId" = e."sectionId"
       AND a.type IN ('assignment', 'lab')
      LEFT JOIN "Submissions" sub
        ON sub."assessmentId" = a.id
       AND sub."studentId" = :studentId
      WHERE e."studentId" = :studentId
      GROUP BY e."sectionId"
      `,
      { replacements: { studentId, now }, type: QueryTypes.SELECT },
    ),
    sequelize.query<QuizAggRow>(
      `
      SELECT
        e."sectionId" AS "sectionId",
        COUNT(qr.id) FILTER (WHERE qr.attended = true)::int AS "attended",
        COUNT(qr.id) FILTER (WHERE qr.attended = false)::int AS "missed",
        COUNT(qr.id) FILTER (WHERE qr.attended = true AND qr.score IS NOT NULL)::int AS "scoredCount",
        COALESCE(
          SUM((qr.score::float / a."maxMarks"::float) * 100.0)
            FILTER (WHERE qr.attended = true AND qr.score IS NOT NULL),
          0
        )::float AS "quizPctSum"
      FROM "Enrollments" e
      JOIN "Assessments" a
        ON a."sectionId" = e."sectionId"
       AND a.type = 'quiz'
      LEFT JOIN "QuizRecords" qr
        ON qr."assessmentId" = a.id
       AND qr."studentId" = :studentId
      WHERE e."studentId" = :studentId
      GROUP BY e."sectionId"
      `,
      { replacements: { studentId }, type: QueryTypes.SELECT },
    ),
    sequelize.query<UpcomingRow>(
      `
      SELECT
        a.id          AS "id",
        a."sectionId" AS "sectionId",
        c.code        AS "courseCode",
        c.title       AS "courseTitle",
        s.name        AS "sectionName",
        a.type        AS "type",
        a.title       AS "title",
        a."dueDate"   AS "dueDate",
        a."maxMarks"  AS "maxMarks",
        sub.id        AS "submissionId",
        sub."isLate"  AS "isLate",
        sub."gradedAt" AS "gradedAt"
      FROM "Enrollments" e
      JOIN "Sections"    s   ON s.id = e."sectionId"
      JOIN "Courses"     c   ON c.id = s."courseId"
      JOIN "Assessments" a   ON a."sectionId" = e."sectionId"
      LEFT JOIN "Submissions" sub
        ON sub."assessmentId" = a.id
       AND sub."studentId" = :studentId
      WHERE e."studentId" = :studentId
        AND a."dueDate" > :now
        AND a."dueDate" <= :windowEnd
      ORDER BY a."dueDate" ASC
      `,
      { replacements: { studentId, now, windowEnd }, type: QueryTypes.SELECT },
    ),
  ]);

  const subBySection = new Map(subAggs.map((r) => [r.sectionId, r]));
  const quizBySection = new Map(quizAggs.map((r) => [r.sectionId, r]));

  let totalDueSoFar = 0;
  let totalSubmitted = 0;
  let totalLate = 0;
  let totalMissing = 0;
  let totalGradedCount = 0;
  let totalMarksPctSum = 0;

  let totalAttended = 0;
  let totalMissed = 0;
  let totalScoredCount = 0;
  let totalQuizPctSum = 0;

  const sectionSummaries = sections.map((sec) => {
    const sub = subBySection.get(sec.sectionId);
    const quiz = quizBySection.get(sec.sectionId);

    const dueSoFar = sub?.dueSoFar ?? 0;
    const submitted = sub?.submitted ?? 0;
    const late = sub?.late ?? 0;
    const missing = sub?.missing ?? 0;
    const gradedCount = sub?.gradedCount ?? 0;
    const marksPctSum = sub?.marksPctSum ?? 0;

    const attended = quiz?.attended ?? 0;
    const missed = quiz?.missed ?? 0;
    const scoredCount = quiz?.scoredCount ?? 0;
    const quizPctSum = quiz?.quizPctSum ?? 0;

    totalDueSoFar += dueSoFar;
    totalSubmitted += submitted;
    totalLate += late;
    totalMissing += missing;
    totalGradedCount += gradedCount;
    totalMarksPctSum += marksPctSum;

    totalAttended += attended;
    totalMissed += missed;
    totalScoredCount += scoredCount;
    totalQuizPctSum += quizPctSum;

    return {
      sectionId:   sec.sectionId,
      sectionName: sec.sectionName,
      semester:    sec.semester,
      course: {
        id:    sec.courseId,
        code:  sec.courseCode,
        title: sec.courseTitle,
      },
      submissions: {
        dueSoFar,
        submitted,
        late,
        missing,
        averageMarksPct: gradedCount > 0 ? round2(marksPctSum / gradedCount) : null,
      },
      quizzes: {
        attended,
        missed,
        averageQuizPct: scoredCount > 0 ? round2(quizPctSum / scoredCount) : null,
      },
    };
  });

  const upcoming = upcomingRows.map((row) => {
    let status: 'pending' | 'submitted' | 'late' | 'graded' = 'pending';
    if (row.type === 'assignment' || row.type === 'lab') {
      if (row.gradedAt !== null) {
        status = 'graded';
      } else if (row.submissionId !== null) {
        status = row.isLate ? 'late' : 'submitted';
      }
    }

    return {
      id:          row.id,
      sectionId:   row.sectionId,
      courseCode:  row.courseCode,
      courseTitle: row.courseTitle,
      sectionName: row.sectionName,
      type:        row.type,
      title:       row.title,
      dueDate:     row.dueDate,
      maxMarks:    Number(row.maxMarks),
      status,
    };
  });

  return {
    overall: {
      submissions: {
        dueSoFar:        totalDueSoFar,
        submitted:       totalSubmitted,
        late:            totalLate,
        missing:         totalMissing,
        averageMarksPct: totalGradedCount > 0 ? round2(totalMarksPctSum / totalGradedCount) : null,
      },
      quizzes: {
        attended:       totalAttended,
        missed:         totalMissed,
        averageQuizPct: totalScoredCount > 0 ? round2(totalQuizPctSum / totalScoredCount) : null,
      },
    },
    sections: sectionSummaries,
    upcoming,
  };
}

