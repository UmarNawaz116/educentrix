import { Op, type Transaction, UniqueConstraintError } from 'sequelize';
import db from '../../db/models/index.js';
import sequelize from '../../db/sequelize.js';
import { HttpError } from '../auth/guards.js';
import badgeService from '../gamification/badge.service.js';
import { getBadgeProgress } from '../gamification/badge-progress.service.js';
import { xpService } from '../gamification/xp.service.js';
import { PLANNER_ERRORS, PLANNER_RULES } from './planner.constants.js';
import type {
  CreatePlannerBlockInput,
  PlannerBlockResponse,
  PlannerCompletionResult,
  PlannerListFilters,
  PlannerServiceTransaction,
  UpdatePlannerBlockInput,
} from './planner.types.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ISO_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/i;
const MAX_DURATION_MS = PLANNER_RULES.MAXIMUM_DURATION_MINUTES * 60_000;
const MIN_DURATION_MS = PLANNER_RULES.MINIMUM_DURATION_MINUTES * 60_000;

export class PlannerServiceError extends HttpError {
  constructor(
    code: string,
    message: string,
    status: number,
  ) {
    super(status, code, message);
    this.name = 'PlannerServiceError';
  }
}

function invalidInput(message: string): PlannerServiceError {
  return new PlannerServiceError(PLANNER_ERRORS.INVALID_INPUT, message, 400);
}

function validateUuid(value: string, field: string): void {
  if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
    throw invalidInput(`${field} must be a valid UUID.`);
  }
}

function validateTitle(value: string): string {
  if (
    typeof value !== 'string' ||
    value.trim().length === 0 ||
    value.trim().length > PLANNER_RULES.MAXIMUM_TITLE_LENGTH
  ) {
    throw invalidInput(`title must contain 1 to ${PLANNER_RULES.MAXIMUM_TITLE_LENGTH} characters.`);
  }
  return value.trim();
}

function parseTimestamp(value: string, field: string): Date {
  if (typeof value !== 'string' || !ISO_TIMESTAMP_PATTERN.test(value)) {
    throw invalidInput(`${field} must be an ISO 8601 timestamp with a timezone.`);
  }
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  if (calendarDate.toISOString().slice(0, 10) !== value.slice(0, 10)) {
    throw invalidInput(`${field} must be a valid timestamp.`);
  }
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) {
    throw invalidInput(`${field} must be a valid timestamp.`);
  }
  return date;
}

function parseRangeBoundary(value: string, field: string, endOfDate: boolean): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.toISOString().slice(0, 10) !== value) {
      throw invalidInput(`${field} must be a valid date or timestamp.`);
    }
    if (endOfDate) date.setUTCHours(23, 59, 59, 999);
    return date;
  }
  return parseTimestamp(value, field);
}

function validateRange(startAt: Date, endAt: Date): void {
  const duration = endAt.getTime() - startAt.getTime();
  if (duration < MIN_DURATION_MS || duration > MAX_DURATION_MS) {
    throw new PlannerServiceError(
      PLANNER_ERRORS.INVALID_TIME_RANGE,
      'A planner block must last between 1 minute and 24 hours.',
      400,
    );
  }
}

function toResponse(block: {
  id: string;
  userId: string;
  title: string;
  startAt: Date;
  endAt: Date;
  completedAt: Date | null;
}): PlannerBlockResponse {
  return {
    id: block.id,
    userId: block.userId,
    title: block.title,
    startAt: block.startAt,
    endAt: block.endAt,
    completedAt: block.completedAt,
    isCompleted: block.completedAt !== null,
  };
}

async function findOwnedBlock(
  userId: string,
  blockId: string,
  transaction?: Transaction,
  lock = false,
) {
  validateUuid(userId, 'userId');
  validateUuid(blockId, 'id');
  const block = await db.PlannerBlock.findOne({
    where: { id: blockId, userId },
    transaction,
    ...(lock && transaction ? { lock: transaction.LOCK.UPDATE } : {}),
  });
  if (!block) {
    throw new PlannerServiceError(
      PLANNER_ERRORS.NOT_FOUND,
      'Planner block not found.',
      404,
    );
  }
  return block;
}

export const plannerService = {
  async createBlock(input: CreatePlannerBlockInput): Promise<PlannerBlockResponse> {
    validateUuid(input.userId, 'userId');
    const title = validateTitle(input.title);
    const startAt = parseTimestamp(input.startAt, 'startAt');
    const endAt = parseTimestamp(input.endAt, 'endAt');
    validateRange(startAt, endAt);

    const block = await db.PlannerBlock.create({
      userId: input.userId,
      title,
      startAt,
      endAt,
    });
    return toResponse(block);
  },

  async updateBlock(
    userId: string,
    blockId: string,
    input: UpdatePlannerBlockInput,
  ): Promise<PlannerBlockResponse> {
    validateUuid(userId, 'userId');
    const updates: UpdatePlannerBlockInput = {};
    if (input.title !== undefined) updates.title = validateTitle(input.title);
    if (input.startAt !== undefined) updates.startAt = input.startAt;
    if (input.endAt !== undefined) updates.endAt = input.endAt;
    if (Object.keys(updates).length === 0) {
      throw invalidInput('At least one planner block field must be provided.');
    }

    return sequelize.transaction(async (transaction) => {
      const block = await findOwnedBlock(userId, blockId, transaction, true);
      if (block.completedAt) {
        throw new PlannerServiceError(
          PLANNER_ERRORS.ALREADY_COMPLETED,
          'Completed planner blocks cannot be updated.',
          409,
        );
      }
      const startAt = updates.startAt === undefined
        ? block.startAt
        : parseTimestamp(updates.startAt, 'startAt');
      const endAt = updates.endAt === undefined
        ? block.endAt
        : parseTimestamp(updates.endAt, 'endAt');
      validateRange(startAt, endAt);
      await block.update({
        ...(updates.title !== undefined ? { title: updates.title } : {}),
        ...(updates.startAt !== undefined ? { startAt } : {}),
        ...(updates.endAt !== undefined ? { endAt } : {}),
      }, { transaction });
      return toResponse(block);
    });
  },

  async deleteBlock(userId: string, blockId: string): Promise<void> {
    validateUuid(userId, 'userId');
    await sequelize.transaction(async (transaction) => {
      const block = await findOwnedBlock(userId, blockId, transaction, true);
      if (block.completedAt) {
        throw new PlannerServiceError(
          PLANNER_ERRORS.ALREADY_COMPLETED,
          'Completed planner blocks cannot be deleted.',
          409,
        );
      }
      await block.destroy({ transaction });
    });
  },

  async getBlock(userId: string, blockId: string): Promise<PlannerBlockResponse> {
    const block = await findOwnedBlock(userId, blockId);
    return toResponse(block);
  },

  async listBlocks(
    userId: string,
    filters: PlannerListFilters = {},
  ): Promise<PlannerBlockResponse[]> {
    validateUuid(userId, 'userId');
    const where: Record<string, unknown> = { userId };
    if (filters.from || filters.to) {
      const range: Record<symbol, Date> = {};
      if (filters.from) range[Op.gte] = parseRangeBoundary(filters.from, 'from', false);
      if (filters.to) range[Op.lte] = parseRangeBoundary(filters.to, 'to', true);
      if (filters.from && filters.to && range[Op.gte].getTime() > range[Op.lte].getTime()) {
        throw invalidInput('from must be earlier than or equal to to.');
      }
      where.startAt = range;
    }
    if (filters.completed !== undefined) {
      where.completedAt = filters.completed ? { [Op.not]: null } : null;
    }

    const blocks = await db.PlannerBlock.findAll({
      where,
      order: [['startAt', 'ASC'], ['id', 'ASC']],
    });
    return blocks.map(toResponse);
  },

  async completeBlock(
    userId: string,
    blockId: string,
    options: PlannerServiceTransaction = {},
  ): Promise<PlannerCompletionResult> {
    validateUuid(userId, 'userId');
    validateUuid(blockId, 'id');

    const completeWithinTransaction = async (transaction: Transaction) => {
      const block = await findOwnedBlock(userId, blockId, transaction, true);
      if (block.completedAt) {
        return { block: toResponse(block), xpAwarded: 0, alreadyCompleted: true };
      }

      const completedAt = new Date();
      await block.update({ completedAt }, { transaction });
      const xpResult = await xpService.processTransaction({
        userId,
        amount: PLANNER_RULES.XP_PER_COMPLETED_BLOCK,
        reason: 'STUDY_BLOCK_COMPLETED',
        sourceType: 'STUDY_BLOCK',
        sourceId: block.id,
        transaction,
      });

      const referenceDate = new Date().toISOString().slice(0, 10);
      const progress = await getBadgeProgress(
        userId,
        referenceDate,
        transaction,
      );
      await badgeService.evaluateAndAward({ userId, ...progress, transaction });

      return {
        block: toResponse(block),
        xpAwarded: xpResult.appliedAmount,
        alreadyCompleted: false,
      };
    };

    try {
      if (options.transaction) return await completeWithinTransaction(options.transaction);
      return await sequelize.transaction(completeWithinTransaction);
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        throw new PlannerServiceError(
          PLANNER_ERRORS.COMPLETION_IN_PROGRESS,
          'Planner block completion is already being processed.',
          409,
        );
      }
      throw error;
    }
  },
};

export default plannerService;
