
'use strict';

const { QueryTypes } = require('sequelize');

const STUDENT_EMAILS = [
  'alice.johnson@educentrix.online',
  'bob.smith@educentrix.online',
  'cara.malik@educentrix.online',
  'student04@educentrix.online',
  'student05@educentrix.online',
  'student06@educentrix.online',
  'student07@educentrix.online',
  'student08@educentrix.online',
  'student09@educentrix.online',
  'student10@educentrix.online',
];

const COURSE_CODE = 'EDUCENTRIX-FYP6';
const SECTION_NAME = 'FYP-1 Demo Section';
const SEMESTER = 'Fall-2026';
const WEEK_START = '2026-11-23';

const ASSESSMENTS = [
  {
    title: 'Weekly Assignment 01',
    type: 'assignment',
    dueDate: '2026-11-24T17:00:00.000Z',
    maxMarks: 100,
  },
  {
    title: 'Weekly Assignment 02',
    type: 'assignment',
    dueDate: '2026-11-26T17:00:00.000Z',
    maxMarks: 100,
  },
  {
    title: 'Practical Lab 01',
    type: 'lab',
    dueDate: '2026-11-28T17:00:00.000Z',
    maxMarks: 100,
  },
  {
    title: 'Weekly Quiz 01',
    type: 'quiz',
    dueDate: '2026-11-25T17:00:00.000Z',
    maxMarks: 100,
  },
  {
    title: 'Weekly Quiz 02',
    type: 'quiz',
    dueDate: '2026-11-27T17:00:00.000Z',
    maxMarks: 100,
  },
];

// Submission plan:
// null = no submission
// on = submitted before deadline
// late = submitted after deadline

const PERFORMANCE = {
  'alice.johnson@educentrix.online': {
    submissions: ['on', 'on', 'on'],
    marks: [90, 88, 92],
    quizzes: [90, 95],
    participation: 92,
  },
  'bob.smith@educentrix.online': {
    submissions: ['on', 'on', 'on'],
    marks: [85, 82, 88],
    quizzes: [80, 85],
    participation: 86,
  },
  'cara.malik@educentrix.online': {
    submissions: ['on', 'on', 'on'],
    marks: [78, 80, 84],
    quizzes: [75, 82],
    participation: 80,
  },
  'student04@educentrix.online': {
    submissions: ['on', 'late', 'on'],
    marks: [70, 65, 72],
    quizzes: [65, 70],
    participation: 65,
  },
  'student05@educentrix.online': {
    submissions: ['on', null, 'on'],
    marks: [68, null, 80],
    quizzes: [70, null],
    participation: 60,
  },
  'student06@educentrix.online': {
    submissions: ['late', 'late', null],
    marks: [55, 60, null],
    quizzes: [50, null],
    participation: 50,
  },
  'student07@educentrix.online': {
    submissions: [null, null, null],
    marks: [null, null, null],
    quizzes: [null, null],
    participation: 25,
  },
  'student08@educentrix.online': {
    submissions: ['late', null, null],
    marks: [35, null, null],
    quizzes: [null, null],
    participation: 20,
  },
  'student09@educentrix.online': {
    submissions: ['on', null, null],
    marks: [40, null, null],
    quizzes: [35, null],
    participation: 30,
  },
  'student10@educentrix.online': {
    submissions: [null, null, null],
    marks: [null, null, null],
    quizzes: [null, null],
    participation: 10,
  },
};

function submittedAt(dueDate, status) {
  const date = new Date(dueDate);

  date.setUTCHours(
    date.getUTCHours() + (status === 'late' ? 2 : -2)
  );

  return date;
}

module.exports = {
  async up(queryInterface) {
    const transaction =
      await queryInterface.sequelize.transaction();

    try {
      // 1. Find existing teacher.

      const teachers = await queryInterface.sequelize.query(
        `SELECT id FROM "Users"
         WHERE email = 'teacher.tariq@educentrix.online'
           AND role = 'teacher'
           AND "isActive" = TRUE`,
        {
          type: QueryTypes.SELECT,
          transaction,
        }
      );

      if (teachers.length !== 1) {
        throw new Error('Expected exactly one active teacher.');
      }

      const teacherId = teachers[0].id;

      // 2. Find existing course and section.

      const sections = await queryInterface.sequelize.query(
        `SELECT s.id
         FROM "Sections" s
         INNER JOIN "Courses" c ON c.id = s."courseId"
         WHERE c.code = $1
           AND s.name = $2
           AND s.semester = $3`,
        {
          bind: [COURSE_CODE, SECTION_NAME, SEMESTER],
          type: QueryTypes.SELECT,
          transaction,
        }
      );

      if (sections.length !== 1) {
        throw new Error('Expected exactly one demo section.');
      }

      const sectionId = sections[0].id;

      // 3. Retrieve ten enrolled students.

      const students = await queryInterface.sequelize.query(
        `SELECT u.id, u.email
         FROM "Users" u
         INNER JOIN "Enrollments" e
           ON e."studentId" = u.id
         WHERE e."sectionId" = $1
           AND u.email = ANY($2)
           AND u.role = 'student'
           AND u."isActive" = TRUE
         ORDER BY u.email`,
        {
          bind: [sectionId, STUDENT_EMAILS],
          type: QueryTypes.SELECT,
          transaction,
        }
      );

      if (students.length !== 10) {
        throw new Error(
          `Expected 10 enrolled students, found ${students.length}.`
        );
      }

      // 4. Prevent duplicate academic activity.

      const existing = await queryInterface.sequelize.query(
        `SELECT COUNT(*)::int AS total
         FROM "Assessments"
         WHERE "sectionId" = $1
           AND title = ANY($2)`,
        {
          bind: [
            sectionId,
            ASSESSMENTS.map((a) => a.title),
          ],
          type: QueryTypes.SELECT,
          transaction,
        }
      );

      if (Number(existing[0].total) !== 0) {
        throw new Error(
          'Demo assessments already exist. Refusing duplicate insertion.'
        );
      }

      const now = new Date();

      // 5. Create five assessments.

      await queryInterface.bulkInsert(
        'Assessments',
        ASSESSMENTS.map((assessment) => ({
          sectionId,
          createdBy: teacherId,
          type: assessment.type,
          title: assessment.title,
          description: 'Synthetic academic data for Phase 6 testing.',
          dueDate: new Date(assessment.dueDate),
          maxMarks: assessment.maxMarks,
          createdAt: now,
          updatedAt: now,
        })),
        { transaction }
      );

      // 6. Retrieve generated assessment IDs.

      const assessmentRows =
        await queryInterface.sequelize.query(
          `SELECT id, title, type, "dueDate", "maxMarks"
           FROM "Assessments"
           WHERE "sectionId" = $1
             AND title = ANY($2)`,
          {
            bind: [
              sectionId,
              ASSESSMENTS.map((a) => a.title),
            ],
            type: QueryTypes.SELECT,
            transaction,
          }
        );

      if (assessmentRows.length !== 5) {
        throw new Error('Assessment verification failed.');
      }

      const assessmentByTitle = new Map(
        assessmentRows.map((a) => [a.title, a])
      );

      const submissionAssessments = [
        assessmentByTitle.get('Weekly Assignment 01'),
        assessmentByTitle.get('Weekly Assignment 02'),
        assessmentByTitle.get('Practical Lab 01'),
      ];

      const quizAssessments = [
        assessmentByTitle.get('Weekly Quiz 01'),
        assessmentByTitle.get('Weekly Quiz 02'),
      ];

      // 7. Generate student submission records.

      const submissions = [];

      for (const student of students) {
        const plan = PERFORMANCE[student.email];

        if (!plan) {
          throw new Error(
            `Missing performance plan: ${student.email}`
          );
        }

        for (let i = 0; i < 3; i++) {
          const status = plan.submissions[i];

          if (!status) continue;

          const assessment = submissionAssessments[i];

          submissions.push({
            assessmentId: assessment.id,
            studentId: student.id,

            fileUrl: `demo://educentrix/${student.email}/assignment-${i + 1}`,
            filePublicId: `demo/${student.email}/assignment-${i + 1}`,

            submittedAt: submittedAt(
              assessment.dueDate,
              status
            ),

            isLate: status === 'late',
            marks: plan.marks[i],
            feedback: 'Synthetic feedback for testing.',
            gradedAt: new Date('2026-11-30T12:00:00.000Z'),

            createdAt: now,
            updatedAt: now,
          });
        }
      }

      if (submissions.length > 0) {
        await queryInterface.bulkInsert(
          'Submissions',
          submissions,
          { transaction }
        );
      }

      // 8. Generate quiz attendance and performance.

      const quizRecords = [];

      for (const student of students) {
        const plan = PERFORMANCE[student.email];

        for (let i = 0; i < 2; i++) {
          const score = plan.quizzes[i];

          quizRecords.push({
            assessmentId: quizAssessments[i].id,
            studentId: student.id,

            attended: score !== null,
            score,

            createdAt: now,
            updatedAt: now,
          });
        }
      }

      await queryInterface.bulkInsert(
        'QuizRecords',
        quizRecords,
        { transaction }
      );

      // 9. Generate weekly participation records.

      const participationRecords = students.map((student) => ({
        studentId: student.id,
        sectionId,
        weekStart: WEEK_START,
        score: PERFORMANCE[student.email].participation,
        enteredBy: teacherId,
        createdAt: now,
        updatedAt: now,
      }));

      await queryInterface.bulkInsert(
        'ParticipationScores',
        participationRecords,
        { transaction }
      );

      // 10. Verify inserted records.

      const [verification] =
        await queryInterface.sequelize.query(
          `SELECT
            (SELECT COUNT(*) FROM "Assessments"
             WHERE "sectionId" = $1
               AND title = ANY($2)) AS assessments,

            (SELECT COUNT(*) FROM "Submissions"
             WHERE "assessmentId" IN (
               SELECT id FROM "Assessments"
               WHERE "sectionId" = $1 AND title = ANY($2)
             )) AS submissions,

            (SELECT COUNT(*) FROM "QuizRecords"
             WHERE "assessmentId" IN (
               SELECT id FROM "Assessments"
               WHERE "sectionId" = $1 AND title = ANY($2)
             )) AS quizzes,

            (SELECT COUNT(*) FROM "ParticipationScores"
             WHERE "sectionId" = $1
               AND "weekStart" = $3) AS participation`,
          {
            bind: [
              sectionId,
              ASSESSMENTS.map((a) => a.title),
              WEEK_START,
            ],
            transaction,
          }
        );

      if (
        Number(verification[0].assessments) !== 5 ||
        Number(verification[0].submissions) !== submissions.length ||
        Number(verification[0].quizzes) !== 20 ||
        Number(verification[0].participation) !== 10
      ) {
        throw new Error('Academic activity verification failed.');
      }

      await transaction.commit();

      console.log('\nPhase 6 academic activity data inserted.');
      console.log({
        students: 10,
        assessments: verification[0].assessments,
        submissions: verification[0].submissions,
        quizzes: verification[0].quizzes,
        participation: verification[0].participation,
        weekStart: WEEK_START,
      });

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down() {
    throw new Error(
      'Automatic rollback disabled to protect academic demo records.'
    );
  },
};
