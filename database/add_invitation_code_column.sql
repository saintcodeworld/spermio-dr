-- Migration script to add invitation_code column to profiles table
-- Run this script on existing databases to add invitation code support

-- Add invitation_code column if it doesn't exist
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS invitation_code VARCHAR(50) UNIQUE;

-- Create index for faster invitation code lookups
CREATE INDEX IF NOT EXISTS idx_profiles_invitation_code ON profiles(invitation_code);

-- Generate invitation codes for existing users (optional)
-- This will update all users who don't have an invitation code yet
UPDATE profiles 
SET invitation_code = (
  SELECT UPPER(
    SUBSTRING(md5(random()::text || profiles.id::text), 1, 4) || '-' ||
    SUBSTRING(md5(random()::text || profiles.username::text), 1, 4) || '-' ||
    SUBSTRING(md5(random()::text || profiles.created_at::text), 1, 4)
  )
)
WHERE invitation_code IS NULL;

COMMENT ON COLUMN profiles.invitation_code IS 'Unique invitation code for user referrals';
