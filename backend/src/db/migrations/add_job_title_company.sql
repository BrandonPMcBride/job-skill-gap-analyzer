-- Migration: Add job_title and company columns to job_descriptions table
-- Run this if you have an existing database without these columns

-- Add job_title column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'job_descriptions' 
        AND column_name = 'job_title'
    ) THEN
        ALTER TABLE job_descriptions ADD COLUMN job_title VARCHAR(255);
    END IF;
END $$;

-- Add company column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'job_descriptions' 
        AND column_name = 'company'
    ) THEN
        ALTER TABLE job_descriptions ADD COLUMN company VARCHAR(255);
    END IF;
END $$;
