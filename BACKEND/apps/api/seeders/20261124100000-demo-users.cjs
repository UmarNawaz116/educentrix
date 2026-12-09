'use strict';

require('dotenv/config');

// ---------------------------------------------------------------------------
// bcrypt with graceful fallback to pure-JS bcryptjs
// ---------------------------------------------------------------------------
let bcrypt;
try {
  bcrypt = require('bcrypt');
  bcrypt.hashSync('x', 1); // smoke-test: throws if native module not compiled
} catch (_e) {
  try {
    bcrypt = require('bcryptjs');
    console.warn('[seeder] bcrypt native module unavailable – using bcryptjs');
  } catch (_e2) {
    throw new Error(
      'Neither bcrypt nor bcryptjs is available.\n' +
        'Run:  npm install bcryptjs --workspace=@educentrix/api',
    );
  }
}

const { QueryTypes } = require('sequelize');

// ---------------------------------------------------------------------------
// Seed data constants
// ---------------------------------------------------------------------------
const SEEDED_EMAILS = [
  'admin@educentrix.online',
  'teacher.tariq@educentrix.online',
  'alice.johnson@educentrix.online',
  'bob.smith@educentrix.online',
  'cara.malik@educentrix.online',
];

const STUDENT_EMAILS = [
  'alice.johnson@educentrix.online',
  'bob.smith@educentrix.online',
  'cara.malik@educentrix.online',
];

// ---------------------------------------------------------------------------
module.exports = {
  async up(queryInterface) {
    // 1. Resolve seed password ------------------------------------------------
    let plainPassword = process.env.SEED_DEFAULT_PASSWORD;
    let generated = false;

    if (!plainPassword) {
      const rand = () => Math.random().toString(36).slice(2);
      plainPassword = `${rand()}${rand()}`.slice(0, 10) + 'A1!';
      generated = true;
    }

    const passwordHash = await bcrypt.hash(plainPassword, 12);

    if (generated) {
      console.log('\n╔══════════════════════════════════════════════╗');
      console.log('║   SEED_DEFAULT_PASSWORD not set in .env      ║');
      console.log('║   Generated password for all seed users:     ║');
      console.log(`║   ${plainPassword.padEnd(44)}║`);
      console.log('╚══════════════════════════════════════════════╝\n');
    }

    // 2. Build user rows -------------------------------------------------------
    const now = new Date();

    const users = [
      {
        name: 'Ayesha Nawaz',
        email: 'admin@educentrix.online',
        passwordHash,
        role: 'admin',
        regNo: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Dr. Tariq Mehmood',
        email: 'teacher.tariq@educentrix.online',
        passwordHash,
        role: 'teacher',
        regNo: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Alice Johnson',
        email: 'alice.johnson@educentrix.online',
        passwordHash,
        role: 'student',
        regNo: 'FA21-BCS-001',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Bob Smith',
        email: 'bob.smith@educentrix.online',
        passwordHash,
        role: 'student',
        regNo: 'FA21-BCS-002',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        name: 'Cara Malik',
        email: 'cara.malik@educentrix.online',
        passwordHash,
        role: 'student',
        regNo: 'FA21-BCS-003',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ];

    // 3. Insert users – ON CONFLICT DO NOTHING on unique email -----------------
    await queryInterface.bulkInsert('Users', users, { ignoreDuplicates: true });

    // 4. Fetch student IDs (by email, not by returned rows) -------------------
    const studentRows = await queryInterface.sequelize.query(
      'SELECT id FROM "Users" WHERE email = ANY($1)',
      { bind: [STUDENT_EMAILS], type: QueryTypes.SELECT },
    );

    if (studentRows.length === 0) return; // nothing more to do (all existed)

    // 5. Insert GamificationProfiles for students – ON CONFLICT DO NOTHING ----
    const profileRows = studentRows.map((r) => ({
      userId: r.id,
      xp: 0,
      level: 1,
      createdAt: now,
      updatedAt: now,
    }));

    await queryInterface.bulkInsert('GamificationProfiles', profileRows, {
      ignoreDuplicates: true,
    });

    // 6. Insert UserPreferences for students – ON CONFLICT DO NOTHING ----------
    const prefRows = studentRows.map((r) => ({
      userId: r.id,
      preferences: JSON.stringify({}),
      createdAt: now,
      updatedAt: now,
    }));

    await queryInterface.bulkInsert('UserPreferences', prefRows, {
      ignoreDuplicates: true,
    });
  },

  // ---------------------------------------------------------------------------
  async down(queryInterface) {
    // Delete GamificationProfiles first (FK is RESTRICT, must go before Users)
    await queryInterface.sequelize.query(
      `DELETE FROM "GamificationProfiles"
       WHERE "userId" IN (SELECT id FROM "Users" WHERE email = ANY($1))`,
      { bind: [STUDENT_EMAILS] },
    );

    // Delete UserPreferences (would CASCADE anyway, but be explicit)
    await queryInterface.sequelize.query(
      `DELETE FROM "UserPreferences"
       WHERE "userId" IN (SELECT id FROM "Users" WHERE email = ANY($1))`,
      { bind: [STUDENT_EMAILS] },
    );

    // Delete the seeded users
    await queryInterface.sequelize.query(
      'DELETE FROM "Users" WHERE email = ANY($1)',
      { bind: [SEEDED_EMAILS] },
    );
  },
};

