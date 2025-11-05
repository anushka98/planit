-- Migration: Make Guest Email Optional
-- Description: Removes the NOT NULL constraint from the email column in the guests table
-- Date: 2025-11-05

-- Step 1: Drop NOT NULL constraint from email column
ALTER TABLE guests 
ALTER COLUMN email DROP NOT NULL;

-- Verification query (run this after migration to verify)
-- SELECT column_name, is_nullable, data_type 
-- FROM information_schema.columns 
-- WHERE table_name = 'guests' AND column_name = 'email';

-- Expected result: is_nullable should be 'YES'

