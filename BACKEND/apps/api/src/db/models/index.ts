import User       from './user.model.js';
import Course     from './course.model.js';
import Section    from './section.model.js';
import Enrollment from './enrollment.model.js';
import TimetableSlot      from './timetableSlot.model.js';
import Assessment         from './assessment.model.js';
import Submission         from './submission.model.js';
import QuizRecord         from './quizRecord.model.js';
import Material           from './material.model.js';
import ParticipationScore from './participationScore.model.js';
import Habit              from './habit.model.js';
import HabitLog           from './habitLog.model.js';
import PlannerBlock       from './plannerBlock.model.js';
import GamificationProfile from './gamificationProfile.model.js';
import XpTransaction      from './xpTransaction.model.js';
import Badge              from './badge.model.js';
import UserBadge          from './userBadge.model.js';
import CampusEvent        from './campusEvent.model.js';
import Notification       from './notification.model.js';
import UserPreference     from './userPreference.model.js';
import RiskSnapshot       from './riskSnapshot.model.js';
import SchedulerLog       from './schedulerLog.model.js';

const models = {
  User,
  Course,
  Section,
  Enrollment,
  TimetableSlot,
  Assessment,
  Submission,
  QuizRecord,
  Material,
  ParticipationScore,
  Habit,
  HabitLog,
  PlannerBlock,
  GamificationProfile,
  XpTransaction,
  Badge,
  UserBadge,
  CampusEvent,
  Notification,
  UserPreference,
  RiskSnapshot,
  SchedulerLog,
};

// Run each model's associate() so all relationships are wired up
for (const model of Object.values(models)) {
  if (typeof (model as any).associate === 'function') {
    (model as any).associate(models);
  }
}

export {
  User,
  Course,
  Section,
  Enrollment,
  TimetableSlot,
  Assessment,
  Submission,
  QuizRecord,
  Material,
  ParticipationScore,
  Habit,
  HabitLog,
  PlannerBlock,
  GamificationProfile,
  XpTransaction,
  Badge,
  UserBadge,
  CampusEvent,
  Notification,
  UserPreference,
  RiskSnapshot,
  SchedulerLog,
};

export default models;

