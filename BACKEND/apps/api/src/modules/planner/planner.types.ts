import type { Transaction } from 'sequelize';

export interface CreatePlannerBlockInput {
  userId: string;
  title: string;
  startAt: string;
  endAt: string;
}

export interface UpdatePlannerBlockInput {
  title?: string;
  startAt?: string;
  endAt?: string;
}

export interface PlannerBlockResponse {
  id: string;
  userId: string;
  title: string;
  startAt: Date;
  endAt: Date;
  completedAt: Date | null;
  isCompleted: boolean;
}

export interface PlannerCompletionResult {
  block: PlannerBlockResponse;
  xpAwarded: number;
  alreadyCompleted: boolean;
}

export interface PlannerListFilters {
  from?: string;
  to?: string;
  completed?: boolean;
}

export interface PlannerServiceTransaction {
  transaction?: Transaction;
}