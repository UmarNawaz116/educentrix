
'use strict';

const bcrypt = require('bcrypt');
const { QueryTypes } = require('sequelize');

const TEACHER_EMAIL = 'teacher.tariq@educentrix.online';

const COURSE = {
  code: 'EDUCENTRIX-FYP6',
  title: 'EduCentrix Academic Risk Management',
};

const SECTION = {
  name: 'FYP-1 Demo Section',
  semester: 'Fall-2026',
};

const STUDENTS = [
  { name: 'David Wilson', email: 'student04@educentrix.online', regNo: 'DEMO-BCS-004' },
  { name: 'Emma Brown', email: 'student05@educentrix.online', regNo: 'DEMO-BCS-005' },
  { name: 'James Miller', email: 'student06@educentrix.online', regNo: 'DEMO-BCS-006' },
  { name: 'Sophia Davis', email: 'student07@educentrix.online', regNo: 'DEMO-BCS-007' },
  { name: 'Noah Garcia', email: 'student08@educentrix.online', regNo: 'DEMO-BCS-008' },
  { name: 'Olivia Martinez', email: 'student09@educentrix.online', regNo: 'DEMO-BCS-009' },
  { name: 'Liam Anderson', email: 'student10@educentrix.online', regNo: 'DEMO-BCS-010' },
];

const EXISTING_STUDENT_EMAILS = [
  'alice.johnson@educentrix.online',
  'bob.smith@educentrix.online',
  'cara.malik@educentrix.online',
];

const ALL_STUDENT_EMAILS = [
  ...EXISTING_STUDENT_EMAILS,
  ...STUDENTS.map((student) => student.email),
];

module.exports = {
  async up(queryInterface) {
    const password = process.env.SEED_DEFAULT_PASSWORD;

    if (!password) {
      throw new Error(
        'SEED_DEFAULT_PASSWORD must be set to the existing demo-user password.'
      );
    }

    const now = new Date();
    const passwordHash = await bcrypt.hash(password, 12);

    const transaction = await queryInterface.sequelize.transaction();

    try {
      // 1. Add seven new students without modifying existing users.

      const userRows = STUDENTS.map((student) => ({
        ...student,
        passwordHash,
        role: 'student',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      }));

      await queryInterface.bulkInsert(
        'Users',
        userRows,
        { transaction, ignoreDuplicates: true }
      );

      // 2. Retrieve and validate all ten students.

      const students = await queryInterface.sequelize.query(
        `SELECT id, email, role, "isActive"
         FROM "Users"
         WHERE email = ANY($1)`,
        {
          bind: [ALL_STUDENT_EMAILS],
          type: QueryTypes.SELECT,
          transaction,
        }
      );

      if (students.length !== 10) {
        throw new Error(
          `Expected 10 students, found ${students.length}.`
        );
      }

      if (students.some(
        (student) =>
          student.role !== 'student' || !student.isActive
      )) {
        throw new Error(
          'One or more demo student accounts are inactive or have an incorrect role.'
        );
      }

      // 3. Retrieve existing teacher.

      const teachers = await queryInterface.sequelize.query(
        `SELECT id FROM "Users"
         WHERE email = $1
           AND role = 'teacher'
           AND "isActive" = TRUE`,
        {
          bind: [TEACHER_EMAIL],
          type: QueryTypes.SELECT,
          transaction,
        }
      );

      if (teachers.length !== 1) {
        throw new Error('Existing active teacher account not found.');
      }

      const teacherId = teachers[0].id;

      // 4. Create course only if it does not already exist.

      let courses = await queryInterface.sequelize.query(
        `SELECT id, title
         FROM "Courses"
         WHERE code = $1`,
        {
          bind: [COURSE.code],
          type: QueryTypes.SELECT,
          transaction,
        }
      );

      if (courses.length === 0) {
        await queryInterface.bulkInsert(
          'Courses',
          [{
            ...COURSE,
            createdAt: now,
            updatedAt: now,
          }],
          { transaction }
        );

        courses = await queryInterface.sequelize.query(
          `SELECT id, title
           FROM "Courses"
           WHERE code = $1`,
          {
            bind: [COURSE.code],
            type: QueryTypes.SELECT,
            transaction,
          }
        );
      }

      if (courses.length !== 1 || courses[0].title !== COURSE.title) {
        throw new Error('Course already exists with unexpected details.');
      }

      const courseId = courses[0].id;

      // 5. Create section only if it does not already exist.

      let sections = await queryInterface.sequelize.query(
        `SELECT id, "teacherId"
         FROM "Sections"
         WHERE "courseId" = $1
           AND name = $2
           AND semester = $3`,
        {
          bind: [courseId, SECTION.name, SECTION.semester],
          type: QueryTypes.SELECT,
          transaction,
        }
      );

      if (sections.length === 0) {
        await queryInterface.bulkInsert(
          'Sections',
          [{
            courseId,
            teacherId,
            ...SECTION,
            createdAt: now,
            updatedAt: now,
          }],
          { transaction }
        );

        sections = await queryInterface.sequelize.query(
          `SELECT id, "teacherId"
           FROM "Sections"
           WHERE "courseId" = $1
             AND name = $2
             AND semester = $3`,
          {
            bind: [courseId, SECTION.name, SECTION.semester],
            type: QueryTypes.SELECT,
            transaction,
          }
        );
      }

      if (sections.length !== 1 ||
          sections[0].teacherId !== teacherId) {
        throw new Error(
          'Section exists with unexpected teacher assignment.'
        );
      }

      const sectionId = sections[0].id;

      // 6. Enroll all ten students.

      const enrollmentRows = students.map((student) => ({
        studentId: student.id,
        sectionId,
        createdAt: now,
        updatedAt: now,
      }));

      await queryInterface.bulkInsert(
        'Enrollments',
        enrollmentRows,
        { transaction, ignoreDuplicates: true }
      );

      // 7. Verify enrollment count.

      const enrollmentCount = await queryInterface.sequelize.query(
        `SELECT COUNT(*)::int AS total
         FROM "Enrollments"
         WHERE "sectionId" = $1
           AND "studentId" = ANY($2)`,
        {
          bind: [sectionId, students.map((s) => s.id)],
          type: QueryTypes.SELECT,
          transaction,
        }
      );

      if (Number(enrollmentCount[0].total) !== 10) {
        throw new Error('Expected exactly ten student enrollments.');
      }

      await transaction.commit();

      console.log('\nPhase 6 academic demo setup completed.');
      console.log({
        students: 10,
        newStudents: 7,
        teachers: 1,
        courses: 1,
        sections: 1,
        enrollments: 10,
        courseCode: COURSE.code,
        section: SECTION.name,
      });

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down() {
    throw new Error(
      'Automatic rollback disabled to protect existing demo accounts and academic records.'
    );
  },
};
