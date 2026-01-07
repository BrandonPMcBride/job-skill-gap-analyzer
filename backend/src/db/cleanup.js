/**
 * Database Cleanup Script
 * 
 * Drops all tables, triggers, and functions to allow for a fresh setup.
 * 
 * Usage:
 *   node src/db/cleanup.js
 * 
 * WARNING: This will delete all data!
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function cleanupDatabase() {
  console.log('🧹 Cleaning up database...\n');

  try {
    // Drop tables in reverse order of dependencies
    const dropStatements = [
      'DROP TABLE IF EXISTS analysis_skills CASCADE;',
      'DROP TABLE IF EXISTS analyses CASCADE;',
      'DROP TABLE IF EXISTS job_skills CASCADE;',
      'DROP TABLE IF EXISTS job_descriptions CASCADE;',
      'DROP TABLE IF EXISTS user_skills CASCADE;',
      'DROP TABLE IF EXISTS user_profiles CASCADE;',
      'DROP TABLE IF EXISTS skills CASCADE;',
      'DROP TABLE IF EXISTS users CASCADE;',
      'DROP TRIGGER IF EXISTS update_users_updated_at ON users;',
      'DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;',
      'DROP FUNCTION IF EXISTS update_updated_at_column();',
    ];

    for (const statement of dropStatements) {
      try {
        await pool.query(statement);
      } catch (error) {
        // Ignore errors for things that don't exist
        if (error.code !== '42P01' && error.code !== '42883') {
          console.error(`  ⚠️  Error: ${error.message}`);
        }
      }
    }

    console.log('✅ Database cleanup complete!\n');
    
  } catch (error) {
    console.error('❌ Error during cleanup:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run if called directly
if (require.main === module) {
  cleanupDatabase()
    .then(() => {
      process.exit(0);
    })
    .catch((err) => {
      console.error('Cleanup failed:', err);
      process.exit(1);
    });
}

module.exports = { cleanupDatabase };

