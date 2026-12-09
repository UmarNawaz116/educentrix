import 'dotenv/config';
import { validateEnv } from './config/env.js';
import app from './app.js';
import { startRiskCron } from './modules/risk/risk.cron.js';
import { startGamificationCron } from './modules/gamification/gamification.cron.js';
// Validate required environment variables before startup.
try {
  validateEnv();
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}

const port = Number(process.env.PORT ?? 4000);

app.listen(port, () => {
  console.log(`Educentrix API listening on port ${port}`);

  // Register weekly risk automation exactly once.
  startRiskCron();
  // Register Phase 7 gamification deadline automation.
startGamificationCron();
});
