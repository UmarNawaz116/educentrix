import { Op } from 'sequelize';
import { CreateTimetableSlotBody, UpdateTimetableSlotBody } from '@educentrix/shared';
import db from '../../db/models/index.js';
import { HttpError } from '../auth/guards.js';

async function assertNoRoomOverlap(
  dayOfWeek: number,
  room: string,
  startTime: string,
  endTime: string,
  excludeSlotId?: string,
): Promise<void> {
  // Overlap condition: existing.startTime < newEnd && existing.endTime > newStart
  const overlap = await db.TimetableSlot.findOne({
    where: {
      dayOfWeek,
      room,
      startTime: { [Op.lt]: endTime },
      endTime: { [Op.gt]: startTime },
      ...(excludeSlotId ? { id: { [Op.ne]: excludeSlotId } } : {}),
    },
  });

  if (overlap) {
    throw new HttpError(
      409,
      'CONFLICT',
      `Timetable slot overlaps with an existing slot in room "${room}" on day ${dayOfWeek}.`,
    );
  }
}

export async function listTimetableSlots(sectionId: string) {
  const section = await db.Section.findByPk(sectionId);
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }

  const slots = await db.TimetableSlot.findAll({
    where: { sectionId },
    order: [['dayOfWeek', 'ASC'], ['startTime', 'ASC']],
  });
  return slots.map((s) => s.get({ plain: true }));
}

export async function createTimetableSlot(sectionId: string, input: CreateTimetableSlotBody) {
  const section = await db.Section.findByPk(sectionId);
  if (!section) {
    throw new HttpError(404, 'NOT_FOUND', 'Section not found.');
  }

  await assertNoRoomOverlap(input.dayOfWeek, input.room, input.startTime, input.endTime);

  const slot = await db.TimetableSlot.create({ sectionId, ...input });
  return slot.get({ plain: true });
}

export async function updateTimetableSlot(slotId: string, input: UpdateTimetableSlotBody) {
  const slot = await db.TimetableSlot.findByPk(slotId);
  if (!slot) {
    throw new HttpError(404, 'NOT_FOUND', 'Timetable slot not found.');
  }

  const nextDay = input.dayOfWeek ?? slot.dayOfWeek;
  const nextStart = input.startTime ?? slot.startTime;
  const nextEnd = input.endTime ?? slot.endTime;
  const nextRoom = input.room ?? slot.room;

  if (nextStart >= nextEnd) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'startTime must be strictly before endTime.');
  }

  await assertNoRoomOverlap(nextDay, nextRoom, nextStart, nextEnd, slotId);

  await slot.update(input);
  return slot.get({ plain: true });
}

export async function deleteTimetableSlot(slotId: string): Promise<void> {
  const slot = await db.TimetableSlot.findByPk(slotId);
  if (!slot) {
    throw new HttpError(404, 'NOT_FOUND', 'Timetable slot not found.');
  }
  await slot.destroy();
}

