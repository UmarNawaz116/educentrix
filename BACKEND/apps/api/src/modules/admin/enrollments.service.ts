import { Op } from 'sequelize';
import db from '../../db/models/index.js';
import sequelize from '../../db/sequelize.js';
import { HttpError } from '../auth/guards.js';
import { parseCsv } from '../../utils/csv.js';
import { CsvRowError } from './users.service.js';

export async function getSectionRoster(sectionId: string) {
  const section = await db.Section.findByPk(sectionId);
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }

  const enrollments = await db.Enrollment.findAll({
    where: { sectionId },
    include: [
      {
        model: db.User,
        as: 'student',
        attributes: { exclude: ['passwordHash'] },
      },
    ],
    order: [['createdAt', 'ASC']],
  });

  return enrollments.map((e) => {
    const plain = e.get({ plain: true }) as { id: string; studentId: string; sectionId: string; student: unknown };
    return plain.student;
  });
}

export async function enrollStudents(
  sectionId: string,
  studentIds: string[],
  isSingle: boolean,
) {
  const section = await db.Section.findByPk(sectionId);
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }

  const uniqueIds = Array.from(new Set(studentIds));
  const users = await db.User.findAll({
    where: { id: { [Op.in]: uniqueIds } },
    attributes: ['id', 'role'],
  });

  const userMap = new Map(users.map((u) => [u.id, u]));
  for (const id of uniqueIds) {
    const user = userMap.get(id);
    if (!user) {
      throw new HttpError(404, 'NOT_FOUND', `Student ${id} not found.`);
    }
    if (user.role !== 'student') {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Only users with role=student can be enrolled.');
    }
  }

  const existing = await db.Enrollment.findAll({
    where: { sectionId, studentId: { [Op.in]: uniqueIds } },
    attributes: ['studentId'],
  });
  const existingSet = new Set(existing.map((e) => e.studentId));

  if (isSingle && existingSet.has(uniqueIds[0])) {
    throw new HttpError(409, 'CONFLICT', 'Student is already enrolled in this section.');
  }

  const toEnroll = uniqueIds.filter((id) => !existingSet.has(id));
  const skipped = uniqueIds.filter((id) => existingSet.has(id));

  if (toEnroll.length > 0) {
    await sequelize.transaction(async (transaction) => {
      for (const studentId of toEnroll) {
        await db.Enrollment.create({ sectionId, studentId }, { transaction });
      }
    });
  }

  return {
    enrolledCount: toEnroll.length,
    skippedCount: skipped.length,
    enrolled: toEnroll,
    skipped,
  };
}

export async function removeEnrollment(sectionId: string, studentId: string): Promise<void> {
  const section = await db.Section.findByPk(sectionId);
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }

  const enrollment = await db.Enrollment.findOne({
    where: { sectionId, studentId },
  });
  if (!enrollment) {
    throw new HttpError(404, 'NOT_FOUND', 'Enrollment not found.');
  }

  // Check if student has any submission for an assessment in this section
  const submissionCount = await db.Submission.count({
    where: { studentId },
    include: [
      {
        model: db.Assessment,
        as: 'assessment',
        required: true,
        where: { sectionId },
        attributes: [],
      },
    ],
  });

  if (submissionCount > 0) {
    throw new HttpError(
      409,
      'CONFLICT',
      'Cannot unenroll a student who has submissions in this section.',
    );
  }

  await enrollment.destroy();
}

export async function importEnrollmentsCsv(
  sectionId: string,
  rawCsv: string,
  dryRun: boolean,
) {
  const section = await db.Section.findByPk(sectionId);
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }

  const { headers, rows } = parseCsv(rawCsv);
  if (!headers.includes('regno') || rows.length === 0) {
    throw new HttpError(
      400,
      'CSV_VALIDATION_ERROR',
      !headers.includes('regno')
        ? 'Missing required CSV column: regNo'
        : 'CSV contains no data rows.',
    );
  }

  const errors: CsvRowError[] = [];
  const seenRegNos = new Set<string>();
  const rowEntries: Array<{ rowNumber: number; regNo: string }> = [];

  for (const row of rows) {
    const regNo = (row.values.regno ?? '').trim();
    if (!regNo) {
      errors.push({ row: row.rowNumber, field: 'regNo', message: 'regNo is required.' });
    } else if (seenRegNos.has(regNo)) {
      errors.push({ row: row.rowNumber, field: 'regNo', message: `Duplicate regNo in CSV: ${regNo}` });
    } else {
      seenRegNos.add(regNo);
    }
    rowEntries.push({ rowNumber: row.rowNumber, regNo });
  }

  const students = seenRegNos.size > 0
    ? await db.User.findAll({
        where: { regNo: { [Op.in]: Array.from(seenRegNos) } },
        attributes: ['id', 'regNo', 'role'],
      })
    : [];
  const byRegNo = new Map(students.map((s) => [s.regNo, s]));

  const candidateStudentIds: string[] = [];
  for (const entry of rowEntries) {
    if (!entry.regNo) continue;
    const student = byRegNo.get(entry.regNo);
    if (!student) {
      errors.push({ row: entry.rowNumber, field: 'regNo', message: `Student not found for regNo: ${entry.regNo}` });
    } else if (student.role !== 'student') {
      errors.push({ row: entry.rowNumber, field: 'regNo', message: `User ${entry.regNo} is not a student.` });
    } else {
      candidateStudentIds.push(student.id);
    }
  }

  if (candidateStudentIds.length > 0) {
    const existingEnrollments = await db.Enrollment.findAll({
      where: { sectionId, studentId: { [Op.in]: candidateStudentIds } },
      attributes: ['studentId'],
    });
    const enrolledSet = new Set(existingEnrollments.map((e) => e.studentId));
    for (const entry of rowEntries) {
      const student = byRegNo.get(entry.regNo);
      if (student && enrolledSet.has(student.id)) {
        errors.push({
          row: entry.rowNumber,
          field: 'regNo',
          message: `Student ${entry.regNo} is already enrolled in this section.`,
        });
      }
    }
  }

  if (errors.length > 0) {
    throw new HttpError(400, 'CSV_VALIDATION_ERROR', 'CSV validation failed.', errors);
  }

  if (dryRun) {
    return {
      dryRun: true,
      validCount: candidateStudentIds.length,
      enrolledCount: 0,
    };
  }

  await sequelize.transaction(async (transaction) => {
    for (const studentId of candidateStudentIds) {
      await db.Enrollment.create({ sectionId, studentId }, { transaction });
    }
  });

  return {
    dryRun: false,
    validCount: candidateStudentIds.length,
    enrolledCount: candidateStudentIds.length,
  };
}
