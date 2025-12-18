/**
 * Seed Script - Populates the skills table from skillsCatalog
 * 
 * Usage:
 *   node src/seeds/seedSkills.js
 * 
 * Prerequisites:
 *   - DATABASE_URL environment variable set
 *   - skills table exists
 */

const { query, pool } = require('../utils/db');
const skillsCatalog = require('../data/skillsCatalog');

async function ensureColumns() {
  console.log('📋 Ensuring skills table has required columns...\n');

  // Add category column if it doesn't exist
  await query(`
    ALTER TABLE skills 
    ADD COLUMN IF NOT EXISTS category VARCHAR(100)
  `);

  // Add importance column if it doesn't exist
  await query(`
    ALTER TABLE skills 
    ADD COLUMN IF NOT EXISTS importance INTEGER CHECK (importance BETWEEN 1 AND 5)
  `);

  console.log('  ✅ Columns ready (category, importance)\n');
}

async function seedSkills() {
  console.log('🌱 Starting skills seed...\n');

  // First, ensure the table has the required columns
  await ensureColumns();

  let inserted = 0;
  let skipped = 0;

  for (const skill of skillsCatalog) {
    try {
      // Insert skill if it doesn't already exist (by name)
      const result = await query(
        `INSERT INTO skills (name, category, importance)
         VALUES ($1, $2, $3)
         ON CONFLICT (name) DO NOTHING
         RETURNING id`,
        [skill.name, skill.category, skill.importance]
      );

      if (result.rowCount > 0) {
        console.log(`  ✅ Added: ${skill.name} (${skill.category})`);
        inserted++;
      } else {
        console.log(`  ⏭️  Skipped (exists): ${skill.name}`);
        skipped++;
      }
    } catch (error) {
      console.error(`  ❌ Error adding ${skill.name}:`, error.message);
    }
  }

  console.log(`\n🌱 Seed complete: ${inserted} added, ${skipped} skipped`);
}

// Run if called directly
if (require.main === module) {
  seedSkills()
    .then(() => {
      pool.end();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      pool.end();
      process.exit(1);
    });
}

module.exports = { seedSkills };

