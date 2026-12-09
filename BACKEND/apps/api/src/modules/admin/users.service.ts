import crypto from 'node:crypto';
import { Op, Transaction } from 'sequelize';
import { z } from 'zod';
import {
  CreateUserBody,
  UpdateUserBody,
  ListUsersQuery,
} from '@educentrix/shared';
import db from '../../db/models/index.js';
import sequelize from '../../db/sequelize.js';
import { hashPassword } from '../auth/auth.service.js';
import { HttpError } from '../auth/guards.js';
import { parseCsv } from '../../utils/csv.js';

function generateRandomPassword(): string {
  return crypto.randomBytes(12).toString('base64url');
}

function toSafeUser(user: { get: (opts: { plain: true }) => unknown }): Record<string, unknown> {
  const plain = user.get({ plain: true }) as Record<string, unknown>;
  delete plain.passwordHash;
  return plain;
}

async function ensureStudentExtras(userId: string, transaction: Transaction): Promise<void> {
  await db.GamificationProfile.findOrCreate({
    where: { userId },
    defaults: { userId, xp: 0, level: 1 },
    transaction,
  });
  await db.UserPreference.findOrCreate({
    where: { userId },
    defaults: { userId, preferences: {} },
    transaction,
  });
}

export async function createUser(input: CreateUserBody) {
  const email = input.email.trim().toLowerCase();
  const existingEmail = await db.User.findOne({ where: { email } });
  if (existingEmail) {
    throw new HttpError(409, 'CONFLICT', 'A user with this email already exists.');
  }

  if (input.regNo) {
    const existingReg = await db.User.findOne({ where: { regNo: input.regNo } });
    if (existingReg) {
      throw new HttpError(409, 'CONFLICT', 'A user with this regNo already exists.');
    }
  }

  const wasGenerated = !input.password;
  const plainPassword = input.password ?? generateRandomPassword();
  const passwordHash = await hashPassword(plainPassword);

  const created = await sequelize.transaction(async (transaction) => {
    const user = await db.User.create(
      {
        name: input.name,
        email,
        passwordHash,
        role: input.role,
        regNo: input.role === 'student' ? (input.regNo ?? null) : null,
        isActive: true,
      },
      { transaction },
    );

    if (input.role === 'student') {
      await ensureStudentExtras(user.id, transaction);
    }

    return user;
  });

  return {
    user: toSafeUser(created),
    ...(wasGenerated ? { generatedPassword: plainPassword } : {}),
  };
}

export async function listUsers(query: ListUsersQuery) {
  const where: Record<string, unknown> = {};
  if (query.role !== undefined) where.role = query.role;
  if (query.isActive !== undefined) where.isActive = query.isActive;
  if (query.search) {
    const pattern = `%${query.search}%`;
    Object.assign(where, {
      [Op.or]: [
        { name: { [Op.iLike]: pattern } },
        { email: { [Op.iLike]: pattern } },
        { regNo: { [Op.iLike]: pattern } },
      ],
    });
  }

  const offset = (query.page - 1) * query.limit;
  const { rows, count } = await db.User.findAndCountAll({
    where,
    attributes: { exclude: ['passwordHash'] },
    order: [['createdAt', 'DESC']],
    limit: query.limit,
    offset,
  });

  return {
    items: rows.map((u) => u.get({ plain: true })),
    total: count,
    page: query.page,
    limit: query.limit,
  };
}

export async function getUserById(id: string) {
  const user = await db.User.findByPk(id, {
    attributes: { exclude: ['passwordHash'] },
  });
  if (!user) {
    throw new HttpError(404, 'NOT_FOUND', 'User not found.');
  }
  return user.get({ plain: true });
}

export async function updateUser(
  actorId: string,
  targetId: string,
  input: UpdateUserBody,
) {
  return sequelize.transaction(async (transaction) => {
    const user = await db.User.findByPk(targetId, { transaction });
    if (!user) {
      throw new HttpError(404, 'NOT_FOUND', 'User not found.');
    }

    // Self-protection: admin cannot deactivate themselves or change their own role
    if (actorId === targetId) {
      if (input.isActive === false) {
        throw new HttpError(409, 'CONFLICT', 'Admins cannot deactivate their own account.');
      }
      if (input.role !== undefined && input.role !== user.role) {
        throw new HttpError(409, 'CONFLICT', 'Admins cannot change their own role.');
      }
    }

    // Last-active-admin protection (enforced in service layer with DB check)
    const isDeactivatingAdmin = user.role === 'admin' && user.isActive && input.isActive === false;
    const isDemotingAdmin =
      user.role === 'admin' && user.isActive && input.role !== undefined && input.role !== 'admin';

    if (isDeactivatingAdmin || isDemotingAdmin) {
      const activeAdmins = await db.User.count({
        where: { role: 'admin', isActive: true },
        transaction,
      });
      if (activeAdmins <= 1) {
        throw new HttpError(409, 'CONFLICT', 'Cannot deactivate or demote the last active admin.');
      }
    }

    const nextRole = input.role ?? user.role;
    const nextRegNo = input.regNo !== undefined ? input.regNo : user.regNo;

    if (nextRole === 'student' && !nextRegNo) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'regNo is required for students.');
    }
    if (nextRole !== 'student' && nextRegNo !== null) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'regNo is forbidden for non-students.');
    }

    if (input.email !== undefined) {
      const normalizedEmail = input.email.trim().toLowerCase();
      if (normalizedEmail !== user.email) {
        const dupEmail = await db.User.findOne({
          where: { email: normalizedEmail, id: { [Op.ne]: targetId } },
          transaction,
        });
        if (dupEmail) {
          throw new HttpError(409, 'CONFLICT', 'A user with this email already exists.');
        }
      }
    }

    if (input.regNo && input.regNo !== user.regNo) {
      const dupReg = await db.User.findOne({
        where: { regNo: input.regNo, id: { [Op.ne]: targetId } },
        transaction,
      });
      if (dupReg) {
        throw new HttpError(409, 'CONFLICT', 'A user with this regNo already exists.');
      }
    }

    await user.update(
      {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.email !== undefined ? { email: input.email.trim().toLowerCase() } : {}),
        ...(input.role !== undefined ? { role: input.role } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.regNo !== undefined ? { regNo: input.regNo } : {}),
      },
      { transaction },
    );

    if (nextRole === 'student') {
      await ensureStudentExtras(user.id, transaction);
    }

    return toSafeUser(user);
  });
}

export async function resetUserPassword(targetId: string, suppliedPassword?: string) {
  const user = await db.User.findByPk(targetId);
  if (!user) {
    throw new HttpError(404, 'NOT_FOUND', 'User not found.');
  }

  const wasGenerated = !suppliedPassword;
  const plainPassword = suppliedPassword ?? generateRandomPassword();
  const passwordHash = await hashPassword(plainPassword);
  await user.update({ passwordHash });

  return {
    ok: true,
    ...(wasGenerated ? { generatedPassword: plainPassword } : {}),
  };
}

export interface CsvRowError {
  row: number;
  field: string;
  message: string;
}

const emailValidator = z.string().trim().toLowerCase().email().max(254);

export async function importStudentsCsv(rawCsv: string, dryRun: boolean) {
  const { headers, rows } = parseCsv(rawCsv);
  const requiredHeaders = ['name', 'email', 'regno'];
  const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h));

  if (missingHeaders.length > 0 || rows.length === 0) {
    throw new HttpError(
      400,
      'CSV_VALIDATION_ERROR',
      missingHeaders.length > 0
        ? `Missing required CSV columns: ${missingHeaders.join(', ')}`
        : 'CSV contains no data rows.',
    );
  }

  const errors: CsvRowError[] = [];
  const seenEmails = new Set<string>();
  const seenRegNos = new Set<string>();

  const normalizedRows: Array<{ rowNumber: number; name: string; email: string; regNo: string }> = [];

  for (const row of rows) {
    const name = (row.values.name ?? '').trim();
    const rawEmail = (row.values.email ?? '').trim().toLowerCase();
    const regNo = (row.values.regno ?? '').trim();

    if (!name) {
      errors.push({ row: row.rowNumber, field: 'name', message: 'Name is required.' });
    }

    const emailCheck = emailValidator.safeParse(rawEmail);
    if (!emailCheck.success) {
      errors.push({ row: row.rowNumber, field: 'email', message: 'Invalid email address.' });
    } else if (seenEmails.has(rawEmail)) {
      errors.push({ row: row.rowNumber, field: 'email', message: `Duplicate email in CSV: ${rawEmail}` });
    } else {
      seenEmails.add(rawEmail);
    }

    if (!regNo) {
      errors.push({ row: row.rowNumber, field: 'regNo', message: 'regNo is required for students.' });
    } else if (seenRegNos.has(regNo)) {
      errors.push({ row: row.rowNumber, field: 'regNo', message: `Duplicate regNo in CSV: ${regNo}` });
    } else {
      seenRegNos.add(regNo);
    }

    normalizedRows.push({ rowNumber: row.rowNumber, name, email: rawEmail, regNo });
  }

  // Check DB collisions for all candidate emails and regNos
  if (seenEmails.size > 0) {
    const existingEmails = await db.User.findAll({
      where: { email: { [Op.in]: Array.from(seenEmails) } },
      attributes: ['email'],
    });
    const existingEmailSet = new Set(existingEmails.map((u) => u.email));
    for (const r of normalizedRows) {
      if (r.email && existingEmailSet.has(r.email)) {
        errors.push({ row: r.rowNumber, field: 'email', message: `Email already exists: ${r.email}` });
      }
    }
  }

  if (seenRegNos.size > 0) {
    const existingRegs = await db.User.findAll({
      where: { regNo: { [Op.in]: Array.from(seenRegNos) } },
      attributes: ['regNo'],
    });
    const existingRegSet = new Set(existingRegs.map((u) => u.regNo));
    for (const r of normalizedRows) {
      if (r.regNo && existingRegSet.has(r.regNo)) {
        errors.push({ row: r.rowNumber, field: 'regNo', message: `regNo already exists: ${r.regNo}` });
      }
    }
  }

  if (errors.length > 0) {
    throw new HttpError(400, 'CSV_VALIDATION_ERROR', 'CSV validation failed.', errors);
  }

  if (dryRun) {
    return {
      dryRun: true,
      validCount: normalizedRows.length,
      createdCount: 0,
      users: [],
    };
  }

  // Hash passwords before opening transaction to minimize lock duration
  const prepared = await Promise.all(
    normalizedRows.map(async (r) => {
      const plainPassword = generateRandomPassword();
      const passwordHash = await hashPassword(plainPassword);
      return { ...r, plainPassword, passwordHash };
    }),
  );

  const createdUsers = await sequelize.transaction(async (transaction) => {
    const out: Array<{
      id: string;
      name: string;
      email: string;
      regNo: string;
      generatedPassword: string;
    }> = [];

    for (const item of prepared) {
      const user = await db.User.create(
        {
          name: item.name,
          email: item.email,
          passwordHash: item.passwordHash,
          role: 'student',
          regNo: item.regNo,
          isActive: true,
        },
        { transaction },
      );
      await ensureStudentExtras(user.id, transaction);
      out.push({
        id: user.id,
        name: user.name,
        email: user.email,
        regNo: item.regNo,
        generatedPassword: item.plainPassword,
      });
    }

    return out;
  });

  return {
    dryRun: false,
    validCount: createdUsers.length,
    createdCount: createdUsers.length,
    users: createdUsers,
  };
}
