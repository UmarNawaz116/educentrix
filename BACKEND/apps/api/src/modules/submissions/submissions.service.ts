import { GradeSubmissionBody } from '@educentrix/shared';
import db from '../../db/models/index.js';
import sequelize from '../../db/sequelize.js';
import {
  ensureAcademicGamificationProfile,
  processAcademicSubmissionXp,
} from '../gamification/academic-gamification.service.js';
import type { AuthUser } from '../../middleware/authenticate.js';
import {
  assertStudentEnrolled,
  assertTeacherOwnsSection,
  HttpError,
} from '../auth/guards.js';
import {
  getStorageService,
  resolveStorageFolder,
} from '../../services/storage/index.js';

export interface UploadedFileInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
}

export async function submitAssessmentFile(
  user: AuthUser,
  assessmentId: string,
  file: UploadedFileInput,
) {
  const assessment = await db.Assessment.findByPk(assessmentId);
  if (!assessment) {
    throw new HttpError(404, 'NOT_FOUND', 'Assessment not found.');
  }

  await assertStudentEnrolled(user, assessment.sectionId);

  if (assessment.type !== 'assignment' && assessment.type !== 'lab') {
    throw new HttpError(
      409,
      'NOT_SUBMITTABLE',
      `Assessments of type "${assessment.type}" do not accept file submissions.`,
    );
  }

  const storage = getStorageService();
  const folder = resolveStorageFolder('submissions');
  const uploaded = await storage.upload(file, folder);

  let oldPublicId: string | null = null;
  let isResubmission = false;

  try {
    const saved = await sequelize.transaction(async (transaction) => {
      await ensureAcademicGamificationProfile(user.id, transaction);
      const existing = await db.Submission.findOne({
        where: { assessmentId, studentId: user.id },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (existing && existing.gradedAt !== null) {
        throw new HttpError(409, 'CONFLICT', 'Submission has already been graded.');
      }

      const submittedAt = new Date();
      const isLate = submittedAt.getTime() > new Date(assessment.dueDate).getTime();

      if (existing) {
        isResubmission = true;
        oldPublicId = existing.filePublicId;
        await existing.update(
          {
            fileUrl:      uploaded.url,
            filePublicId: uploaded.publicId,
            submittedAt,
            isLate,
          },
          { transaction },
        );
        await processAcademicSubmissionXp({
  userId: user.id,
  submissionId: existing.id,
  isLate,
  transaction,
});

return existing.get({ plain: true });
      }

      const created = await db.Submission.create(
        {
          assessmentId,
          studentId:    user.id,
          fileUrl:      uploaded.url,
          filePublicId: uploaded.publicId,
          submittedAt,
          isLate,
        },
        { transaction },
      );
      await processAcademicSubmissionXp({
  userId: user.id,
  submissionId: created.id,
  isLate,
  transaction,
});

return created.get({ plain: true });
    });

    // Delete old stored file only AFTER DB commit; never fail the request if cleanup errors
    if (oldPublicId) {
      try {
        await storage.delete(oldPublicId);
      } catch (cleanupErr) {
        console.error('[storage] Failed to delete superseded submission file:', cleanupErr);
      }
    }

    return { submission: saved, isResubmission };
  } catch (err) {
    // DB write failed or was rejected (e.g. concurrent grade): remove newly uploaded file
    try {
      await storage.delete(uploaded.publicId);
    } catch (cleanupErr) {
      console.error('[storage] Failed to clean up orphaned upload after DB error:', cleanupErr);
    }
    throw err;
  }
}

export async function getMySubmission(user: AuthUser, assessmentId: string) {
  const assessment = await db.Assessment.findByPk(assessmentId);
  if (!assessment) {
    throw new HttpError(404, 'NOT_FOUND', 'Assessment not found.');
  }

  await assertStudentEnrolled(user, assessment.sectionId);

  const submission = await db.Submission.findOne({
    where: { assessmentId, studentId: user.id },
  });
  if (!submission) {
    throw new HttpError(404, 'NOT_FOUND', 'Submission not found.');
  }

  const plain = submission.get({ plain: true });
  if (plain.gradedAt === null) {
    return {
      ...plain,
      marks: null,
      feedback: null,
    };
  }
  return plain;
}

/**
 * Grade (or regrade) a student submission.
 * Acquires a row lock (SELECT ... FOR UPDATE) on the Submission inside a transaction
 * so a concurrent resubmission and grading can never interleave.
 */
export async function gradeSubmission(
  user: AuthUser,
  submissionId: string,
  input: GradeSubmissionBody,
) {
  return sequelize.transaction(async (transaction) => {
    const submission = await db.Submission.findByPk(submissionId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!submission) {
      throw new HttpError(404, 'NOT_FOUND', 'Submission not found.');
    }

    const assessment = await db.Assessment.findByPk(submission.assessmentId, { transaction });
    if (!assessment) {
      throw new HttpError(404, 'NOT_FOUND', 'Assessment not found.');
    }

    await assertTeacherOwnsSection(user, assessment.sectionId);

    const maxMarks = Number(assessment.maxMarks);
    if (input.marks > maxMarks) {
      throw new HttpError(
        400,
        'VALIDATION_ERROR',
        `marks (${input.marks}) cannot exceed assessment maxMarks (${maxMarks}).`,
      );
    }

    await submission.update(
      {
        marks:    input.marks,
        feedback: input.feedback !== undefined ? input.feedback : submission.feedback,
        gradedAt: new Date(),
      },
      { transaction },
    );

    return submission.get({ plain: true });
  });
}

export type RosterSubmissionStatus = 'submitted' | 'late' | 'missing' | 'graded';

export async function listAssessmentSubmissionsRoster(
  user: AuthUser,
  assessmentId: string,
) {
  const assessment = await db.Assessment.findByPk(assessmentId);
  if (!assessment) {
    throw new HttpError(404, 'NOT_FOUND', 'Assessment not found.');
  }

  await assertTeacherOwnsSection(user, assessment.sectionId);

  const [enrollments, submissions] = await Promise.all([
    db.Enrollment.findAll({
      where: { sectionId: assessment.sectionId },
      include: [
        {
          model: db.User,
          as: 'student',
          attributes: ['id', 'name', 'email', 'regNo'],
        },
      ],
      order: [['createdAt', 'ASC']],
    }),
    db.Submission.findAll({
      where: { assessmentId },
    }),
  ]);

  const submissionByStudent = new Map(submissions.map((s) => [s.studentId, s]));

  return enrollments.map((enrollment) => {
    const plainEnroll = enrollment.get({ plain: true }) as unknown as {
      studentId: string;
      student: { id: string; name: string; email: string; regNo: string | null };
    };
    const sub = submissionByStudent.get(plainEnroll.studentId);

    let status: RosterSubmissionStatus = 'missing';
    if (sub) {
      if (sub.gradedAt !== null) {
        status = 'graded';
      } else if (sub.isLate) {
        status = 'late';
      } else {
        status = 'submitted';
      }
    }

    return {
      studentId:   plainEnroll.student.id,
      name:        plainEnroll.student.name,
      email:       plainEnroll.student.email,
      regNo:       plainEnroll.student.regNo,
      status,
      fileUrl:     sub?.fileUrl ?? null,
      submittedAt: sub?.submittedAt ?? null,
      marks:       sub?.marks !== null && sub?.marks !== undefined ? Number(sub.marks) : null,
    };
  });
}
