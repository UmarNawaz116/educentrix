
/**
 * Centralised business constants for EduCentrix API.
 * All numerical rules live here — never inline magic numbers elsewhere.
 */

// ── Scheduler configuration ───────────────────────────────────────────────────

/** Workload points assigned to each assessment type */
export const SCHEDULER_WEIGHTS = {
  assignment: 5,
  quiz: 3,
  lab: 2,
  reading: 1,
} as const;

/** Planning window in days */
export const SCHEDULER_WINDOW_DAYS = 14;

/** Section workload evaluation percentile (75th percentile) */
export const SCHEDULER_SECTION_PERCENTILE = 0.75;

/** Proximity multipliers for existing assessments */
export const SCHEDULER_PROXIMITY_MULTIPLIERS = {
  0: 1.00,
  1: 0.50,
  2: 0.25,
} as const;

/** Relative recommendation bands */
export const SCHEDULER_BAND_PERCENTILES = {
  best: 0.25,
  moderate: 0.75,
} as const;

/** Maximum recommended assessment dates */
export const SCHEDULER_MAX_RECOMMENDATIONS = 3;

// ── Risk engine ───────────────────────────────────────────────────────────────

export const RISK_THRESHOLDS = {
  /** Submission rate below this → at-risk signal */
  submissionRate: 0.6,
  /** Habit adherence below this → at-risk signal */
  habitAdherence: 0.5,
  /** Participation score below this → at-risk signal */
  participation: 40,
} as const;

export const RISK_WEIGHTS = {
  submissionRate: 0.4,
  habitAdherence: 0.3,
  participation: 0.3,
} as const;

/** Composite score above this threshold → label "high" risk */
export const RISK_HIGH_THRESHOLD = 0.7;
/** Composite score above this threshold → label "medium" risk */
export const RISK_MEDIUM_THRESHOLD = 0.4;

// ── XP values ─────────────────────────────────────────────────────────────────

export const XP_VALUES = {
  habitLog: 10,
  submissionOnTime: 20,
  submissionLate: 5,
  plannerBlock: 5,
  assessmentBonus: 15,
} as const;

// ── Auth ──────────────────────────────────────────────────────────────────────

/** Minimum length required for JWT_SECRET at startup */
export const JWT_MIN_SECRET_LENGTH = 32;

/** Token lifetime */
export const JWT_EXPIRES_IN = '7d';

/** bcrypt salt rounds */
export const BCRYPT_ROUNDS = 12;

// ── File uploads ──────────────────────────────────────────────────────────────

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_UPLOAD_EXTENSIONS = [
  'pdf',
  'doc',
  'docx',
  'ppt',
  'pptx',
  'xls',
  'xlsx',
  'zip',
  'txt',
  'png',
  'jpg',
] as const;

export const ALLOWED_UPLOAD_MIME_BY_EXT: Record<string, readonly string[]> = {
  pdf: ['application/pdf'],
  doc: ['application/msword'],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  ppt: ['application/vnd.ms-powerpoint'],
  pptx: ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  xls: ['application/vnd.ms-excel'],
  xlsx: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  zip: ['application/zip', 'application/x-zip-compressed', 'multipart/x-zip'],
  txt: ['text/plain'],
  png: ['image/png'],
  jpg: ['image/jpeg'],
};
