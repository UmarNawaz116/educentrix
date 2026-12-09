import { Request, Response } from 'express';
import { getStudentProgress } from './progress.service.js';

export async function getStudentProgressHandler(req: Request, res: Response): Promise<void> {
  const progress = await getStudentProgress(req.user!.id);
  res.json(progress);
}

