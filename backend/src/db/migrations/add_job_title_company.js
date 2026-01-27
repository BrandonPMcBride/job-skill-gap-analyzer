/**
 * Migration: Add job_title and company columns to job_descriptions table
 * 
 * Usage:
 *   node src/db/migrations/add_job_title_company.js
 * 
 * This migration adds job_title and company columns to the job_descriptions table
 * if they don't already exist. Safe to run multiple times.
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function runMigration() {
  console.log('🔄 Running migration: Add job_title and company columns...\n');

  try {
    // Check if job_title column exists
    const jobTitleCheck = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'job_descriptions' 
      AND column_name = 'job_title'
    `);

    if (jobTitleCheck.rows.length === 0) {
      console.log('📝 Adding job_title column...');
      await pool.query('ALTER TABLE job_descriptions ADD COLUMN job_title VARCHAR(255)');
      console.log('✅ Added job_title column\n');
    } else {
      console.log('✓ job_title column already exists\n');
    }

    // Check if company column exists
    const companyCheck = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'job_descriptions' 
      AND column_name = 'company'
    `);

    if (companyCheck.rows.length === 0) {
      console.log('📝 Adding company column...');
      await pool.query('ALTER TABLE job_descriptions ADD COLUMN company VARCHAR(255)');
      console.log('✅ Added company column\n');
    } else {
      console.log('✓ company column already exists\n');
    }

    console.log('🎉 Migration completed successfully!');

  } catch (error) {
    console.error('❌ Error running migration:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run if called directly
if (require.main === module) {
  runMigration()
    .then(() => {
      process.exit(0);
    })
    .catch((err) => {
      console.error('Migration failed:', err);
      process.exit(1);
    });
}

module.exports = { runMigration };
