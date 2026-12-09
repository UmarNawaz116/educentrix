import cron from 'node-cron';
import { runWeeklyRiskAutomation } from './risk.automation.service.js';

let isRunning = false;

/**
 * Phase 6 Stage 4C
 *
 * Weekly risk automation scheduler.
 *
 * Schedule: Every Monday at 00:15 UTC.
 */
export function startRiskCron(): void {
  if (process.env.RISK_CRON_ENABLED === 'false') {
    console.info('[Risk Cron] Disabled by environment configuration.');
    return;
  }

  cron.schedule(
    '15 0 * * 1',
    async () => {
      if (isRunning) {
        console.warn('[Risk Cron] Previous execution is still running.');
        return;
      }

      isRunning = true;

      try {
        console.info('[Risk Cron] Starting scheduled execution.');

        await runWeeklyRiskAutomation();

        console.info('[Risk Cron] Scheduled execution successful.');
      } catch (error) {
        console.error('[Risk Cron] Scheduled execution failed:', error);
      } finally {
        isRunning = false;
      }
    },
    {
      timezone: 'UTC',
      name: 'weekly-academic-risk-monitoring',
    },
  );

  console.info(
    '[Risk Cron] Registered: Every Monday at 00:15 UTC.',
  );
}

/**
 * Manual execution for controlled testing.
 */
export async function triggerRiskAutomationManually() {
  if (isRunning) {
    throw new Error('Risk automation is already running.');
  }

  isRunning = true;

  try {
    return await runWeeklyRiskAutomation();
  } finally {
    isRunning = false;
  }
}
