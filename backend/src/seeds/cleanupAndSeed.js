/**
 * Cleanup and Seed Script
 * 
 * 1. Removes duplicate skills (keeps lowest id)
 * 2. Adds unique constraint on name
 * 3. Updates/inserts skills from catalog with category and importance
 * 
 * Usage:
 *   node src/seeds/cleanupAndSeed.js
 */

const { query, pool } = require('../utils/db');
const skillsCatalog = require('../data/skillsCatalog');

async function cleanupAndSeed() {
  console.log('🧹 Starting cleanup and seed...\n');

  try {
    // 1. Remove duplicates (keep lowest id for each name)
    console.log('Step 1: Removing duplicate skills...');
    const deleteResult = await query(`
      DELETE FROM skills a
      USING skills b
      WHERE a.id > b.id AND LOWER(a.name) = LOWER(b.name)
    `);
    console.log(`  ✅ Removed ${deleteResult.rowCount} duplicates\n`);

    // 2. Ensure columns exist
    console.log('Step 2: Ensuring category and importance columns...');
    await query(`
      ALTER TABLE skills 
      ADD COLUMN IF NOT EXISTS category VARCHAR(100)
    `);
    await query(`
      ALTER TABLE skills 
      ADD COLUMN IF NOT EXISTS importance INTEGER
    `);
    console.log('  ✅ Columns ready\n');

    // 3. Add unique constraint if it doesn't exist
    console.log('Step 3: Adding unique constraint on name...');
    try {
      await query(`
        ALTER TABLE skills 
        ADD CONSTRAINT skills_name_unique UNIQUE (name)
      `);
      console.log('  ✅ Unique constraint added\n');
    } catch (err) {
      if (err.code === '42710') {
        console.log('  ⏭️  Unique constraint already exists\n');
      } else {
        throw err;
      }
    }

    // 4. Upsert skills from catalog
    console.log('Step 4: Upserting skills from catalog...');
    let inserted = 0;
    let updated = 0;

    for (const skill of skillsCatalog) {
      const result = await query(
        `INSERT INTO skills (name, category, importance)
         VALUES ($1, $2, $3)
         ON CONFLICT (name) DO UPDATE 
         SET category = EXCLUDED.category,
             importance = EXCLUDED.importance
         RETURNING (xmax = 0) AS inserted`,
        [skill.name, skill.category, skill.importance]
      );

      if (result.rows[0].inserted) {
        console.log(`  ✅ Added: ${skill.name}`);
        inserted++;
      } else {
        console.log(`  🔄 Updated: ${skill.name}`);
        updated++;
      }
    }

    console.log(`\n🎉 Complete: ${inserted} added, ${updated} updated`);

    // 5. Show final count
    const countResult = await query('SELECT COUNT(*) FROM skills');
    console.log(`📊 Total skills in database: ${countResult.rows[0].count}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  cleanupAndSeed()
    .then(() => {
      pool.end();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Script failed:', err);
      pool.end();
      process.exit(1);
    });
}

module.exports = { cleanupAndSeed };

