-- Migration: Add notes column to vendors table
-- Run this in your Neon SQL Editor to add notes functionality to vendors

-- Add notes column to vendors table
ALTER TABLE vendors 
ADD COLUMN IF NOT EXISTS notes TEXT;

-- Add comment for documentation
COMMENT ON COLUMN vendors.notes IS 'Additional notes or comments about the vendor';

