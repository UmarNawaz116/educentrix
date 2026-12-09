import { Request, Response } from 'express';
import { z } from 'zod';
import { GradeSubmissionBodySchema } from '@educentrix/shared';
import { badRequest } from '../../middleware/errors.js';
import {
  submitAssessmentFile,
  getMySubmission,
  listAssessmentSubmissionsRoster,
  gradeSubmission,
} from './submissions.service.js';

const UuidParam = z.string().uuid();

export async function submitAssessmentHandler(req: Request, res: Response): Promise<void> {
  const assessmentId = UuidParam.safeParse(req.params.id);
  if (!assessmentId.success) {
    badRequest(res, undefined, 'Invalid assessment id.');
    return;
  }

  if (!req.file) {
    badRequest(res, undefined, 'File upload (field "file") is required.');
    return;
  }

  const { submission, isResubmission } = await submitAssessmentFile(
    req.user!,
    assessmentId.data,
    {
      buffer:       req.file.buffer,
      originalName: req.file.originalname,
      mimeType:     req.file.mimetype,
    },
  );

  res.status(isResubmission ? 200 : 201).json(submission);
}

export async function getMySubmissionHandler(req: Request, res: Response): Promise<void> {
  const assessmentId = UuidParam.safeParse(req.params.id);
  if (!assessmentId.success) {
    badRequest(res, undefined, 'Invalid assessment id.');
    return;
  }

  const submission = await getMySubmission(req.user!, assessmentId.data);
  res.json(submission);
}

export async function listSubmissionsRosterHandler(req: Request, res: Response): Promise<void> {
  const assessmentId = UuidParam.safeParse(req.params.id);
  if (!assessmentId.success) {
    badRequest(res, undefined, 'Invalid assessment id.');
    return;
  }

  const roster = await listAssessmentSubmissionsRoster(req.user!, assessmentId.data);
  res.json(roster);
}

export async function gradeSubmissionHandler(req: Request, res: Response): Promise<void> {
  const submissionId = UuidParam.safeParse(req.params.id);
  if (!submissionId.success) {
    badRequest(res, undefined, 'Invalid submission id.');
    return;
  }

  const parsed = GradeSubmissionBodySchema.safeParse(req.body);
  if (!parsed.success) {
    badRequest(res, parsed.error.flatten().fieldErrors);
    return;
  }

  const graded = await gradeSubmission(req.user!, submissionId.data, parsed.data);
  res.json(graded);
}

