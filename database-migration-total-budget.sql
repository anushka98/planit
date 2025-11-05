-- Migration: Add total_budget column to events table
-- Run this in the Neon SQL Editor if you already have an existing database

-- Add the total_budget column to the events table
ALTER TABLE events 
ADD COLUMN IF NOT EXISTS total_budget DECIMAL(10, 2) DEFAULT 0;

-- Optional: Set a default total budget for existing events based on their budget lines
-- Uncomment the following lines if you want to automatically set the total budget
-- to match the sum of all allocated budget lines for existing events

/*
UPDATE events
SET total_budget = (
    SELECT COALESCE(SUM(budgeted), 0)
    FROM budget_lines
    WHERE budget_lines.event_id = events.id
)
WHERE total_budget = 0 OR total_budget IS NULL;
*/

-- Verify the migration
SELECT 
    id, 
    name, 
    total_budget 
FROM events 
LIMIT 5;

