# Database Setup

This directory contains the database schema and setup scripts for the Job Skill Gap Analyzer application.

## Files

- `schema.sql` - Complete database schema with all tables, indexes, and triggers

## Setup Instructions

### 1. Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE job_skill_gap_analyzer;

# Exit psql
\q
```

### 2. Set Environment Variable

Add to your `backend/.env` file:

```
DATABASE_URL=postgresql://username:password@localhost:5432/job_skill_gap_analyzer
```

Replace `username` and `password` with your PostgreSQL credentials.

### 3. Run Schema

```bash
# Option 1: Using psql
psql -U username -d job_skill_gap_analyzer -f src/db/schema.sql

# Option 2: Using connection string
psql $DATABASE_URL -f src/db/schema.sql
```

### 4. Seed Skills Data

After creating the schema, populate the skills table:

```bash
cd backend
node src/seeds/seedSkills.js
```

Or use the cleanup and seed script:

```bash
node src/seeds/cleanupAndSeed.js
```

## Database Schema Overview

### Core Tables

- **users** - User accounts for authentication
- **user_profiles** - User skill profiles (one per user)
- **skills** - Catalog of all available skills
- **user_skills** - Skills associated with user profiles

### Job Analysis Tables

- **job_descriptions** - Stored job postings
- **job_skills** - Skills required by jobs
- **analyses** - Analysis records (links jobs to users)
- **analysis_skills** - Skills in analyses with matched/missing status

## Relationships

- `users` → `user_profiles` (1:1)
- `user_profiles` → `user_skills` (1:many)
- `user_profiles` → `analyses` (1:many)
- `analyses` → `job_descriptions` (many:1)
- `analyses` → `analysis_skills` (1:many)
- `job_descriptions` → `job_skills` (1:many)

## Notes

- All foreign keys use `ON DELETE CASCADE` to maintain referential integrity
- Indexes are created on frequently queried columns
- Timestamps are automatically managed with triggers
- The `analyses` table has both `profile_id` and `user_id` for flexible querying

