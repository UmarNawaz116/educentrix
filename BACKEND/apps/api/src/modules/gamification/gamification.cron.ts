import cron from 'node-cron';
import {
  runGamificationAutomation,
} from './gamification.automation.service.js';

let isRunning = false;
let isRegistered = false;

function getEffectiveFrom(): Date {
  const value = process.env.GAMIFICATION_EFFECTIVE_FROM;

  if (!value) {
    throw new Error(
      'GAMIFICATION_EFFECTIVE_FROM must be configured.',
    );
  }

  const effectiveFrom = new Date(value);

  if (!Number.isFinite(effectiveFrom.getTime())) {
    throw new Error(
      'GAMIFICATION_EFFECTIVE_FROM must be a valid date.',
    );
  }

  return effectiveFrom;
}

/**
 * Execute gamification deadline processing.
 * Prevents overlapping runs within the same API process.
 */
async function executeGamificationAutomation(
  effectiveFrom: Date,
) {
  if (isRunning) {
    throw new Error(
      'Gamification automation is already running.',
    );
  }

  isRunning = true;

  try {
    return await runGamificationAutomation({
      effectiveFrom,
    });
  } finally {
    isRunning = false;
  }
}

/**
 * Register automatic missed-deadline processing.
 *
 * Schedule: Every 15 minutes, UTC.
 * Disabled by default until explicitly enabled.
 */
export function startGamificationCron(): void {
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  if (process.env.GAMIFICATION_CRON_ENABLED !== 'true') {
    console.info(
      '[Gamification Cron] Disabled by environment configuration.',
    );
    return;
  }

  if (isRegistered) {
    console.warn(
      '[Gamification Cron] Already registered.',
    );
    return;
  }

  let effectiveFrom: Date;

  try {
    effectiveFrom = getEffectiveFrom();
  } catch (error) {
    console.error(
      '[Gamification Cron] Invalid activation configuration:',
      error,
    );
    return;
  }

  cron.schedule(
    '*/15 * * * *',
    async () => {
      if (isRunning) {
        console.warn(
          '[Gamification Cron] Previous execution is still running.',
        );
        return;
      }

      if (Date.now() < effectiveFrom.getTime()) {
        return;
      }

      try {
        const result =
          await executeGamificationAutomation(effectiveFrom);

        if (result.failed > 0) {
          console.error(
            '[Gamification Cron] Execution completed with failures:',
            result.failed,
          );
        } else {
          console.info(
            '[Gamification Cron] Scheduled execution successful.',
          );
        }
      } catch (error) {
        console.error(
          '[Gamification Cron] Scheduled execution failed:',
          error,
        );
      }
    },
    {
      timezone: 'UTC',
      name: 'gamification-missed-deadline-processing',
    },
  );

  isRegistered = true;

  console.info(
    '[Gamification Cron] Registered: Every 15 minutes UTC.',
  );
}

/**
 * Manual execution for controlled use.
 * Requires an explicit activation date.
 */
export async function triggerGamificationAutomationManually(
  effectiveFrom: Date,
) {
  return executeGamificationAutomation(effectiveFrom);
}
