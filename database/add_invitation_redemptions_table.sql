-- Migration script to add invitation_redemptions table
-- Run this script on existing databases to add invitation code redemption tracking

-- Create invitation_redemptions table
CREATE TABLE IF NOT EXISTS invitation_redemptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    invitation_code VARCHAR(50) NOT NULL,
    invited_by_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    reward_amount DECIMAL(20, 10) NOT NULL DEFAULT 0.1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for invitation redemptions
CREATE INDEX IF NOT EXISTS idx_invitation_redemptions_user_id ON invitation_redemptions(user_id);
CREATE INDEX IF NOT EXISTS idx_invitation_redemptions_code ON invitation_redemptions(invitation_code);
CREATE UNIQUE INDEX IF NOT EXISTS idx_invitation_redemptions_unique_user ON invitation_redemptions(user_id);

-- Add comments
COMMENT ON TABLE invitation_redemptions IS 'Tracks invitation code redemptions and rewards';
COMMENT ON COLUMN invitation_redemptions.user_id IS 'User who redeemed the code';
COMMENT ON COLUMN invitation_redemptions.invitation_code IS 'The code that was redeemed';
COMMENT ON COLUMN invitation_redemptions.invited_by_user_id IS 'User who owns the invitation code';
COMMENT ON COLUMN invitation_redemptions.reward_amount IS 'Amount of SOL rewarded for redemption';
