/**
 * Database Setup Script
 * 
 * Runs the database schema to create all tables.
 * 
 * Usage:
 *   node src/db/setup.js
 * 
 * Prerequisites:
 *   - DATABASE_URL environment variable set
 *   - PostgreSQL database created
 *   - Read access to schema.sql file
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const { cleanupDatabase } = require('./cleanup');

dotenv.config();

let pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function setupDatabase(cleanupFirst = false) {
  console.log('🗄️  Setting up database schema...\n');

  try {
    // Clean up existing tables if requested
    if (cleanupFirst) {
      console.log('🧹 Cleaning up existing tables first...\n');
      await cleanupDatabase();
      // Recreate pool after cleanup
      await pool.end();
      pool = new Pool({
        connectionString: process.env.DATABASE_URL,
      });
    }

    // Read the schema file
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');

    // Execute the schema
    console.log('📋 Executing schema.sql...');
    await pool.query(schemaSQL);
    
    console.log('✅ Database schema created successfully!\n');
    
    // Verify tables were created
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    console.log('📊 Created tables:');
    tablesResult.rows.forEach(row => {
      console.log(`   ✓ ${row.table_name}`);
    });
    
    console.log(`\n🎉 Setup complete! ${tablesResult.rows.length} tables created.`);
    
  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    
    // Provide helpful error messages
    if (error.code === '42P01') {
      console.error('\n💡 Tip: Make sure the database exists. Create it with:');
      console.error('   CREATE DATABASE job_skill_gap_analyzer;');
    } else if (error.code === '28P01') {
      console.error('\n💡 Tip: Check your DATABASE_URL in .env file');
    } else if (error.code === '3D000') {
      console.error('\n💡 Tip: Database does not exist. Create it first.');
    }
    
    throw error;
  } finally {
    await pool.end();
  }
}

// Run if called directly
if (require.main === module) {
  // Check for --cleanup flag
  const cleanupFirst = process.argv.includes('--cleanup') || process.argv.includes('-c');
  
  setupDatabase(cleanupFirst)
    .then(() => {
      process.exit(0);
    })
    .catch((err) => {
      console.error('Setup failed:', err);
      process.exit(1);
    });
}

module.exports = { setupDatabase };

