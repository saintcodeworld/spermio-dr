import { supabase } from './SupabaseClient';
import { InvitationCodeService } from './InvitationCodeService';
import { authService } from './AuthService';

export class InvitationRedemptionService {
  /**
   * Redeem an invitation code for 0.1 SOL
   */
  public async redeemInvitationCode(userId: string, code: string): Promise<{ success: boolean; message: string }> {
    try {
      // Validate code format
      if (!InvitationCodeService.isValidCode(code)) {
        return { success: false, message: 'Invalid invitation code format' };
      }

      // Check if user has already redeemed a code
      const { data: existingRedemption, error: redemptionCheckError } = await supabase
        .from('invitation_redemptions')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (redemptionCheckError && redemptionCheckError.code !== 'PGRST116') {
        console.error('[InvitationRedemption] Error checking existing redemption:', redemptionCheckError);
        return { success: false, message: 'Failed to verify redemption status' };
      }

      if (existingRedemption) {
        return { success: false, message: 'You have already redeemed an invitation code' };
      }

      // Find the invitation code in profiles
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, username, invitation_code')
        .eq('invitation_code', code.toUpperCase())
        .single();

      if (profileError || !profile) {
        return { success: false, message: 'Invitation code not found' };
      }

      // Record the redemption
      const { error: insertError } = await supabase
        .from('invitation_redemptions')
        .insert({
          user_id: userId,
          invitation_code: code.toUpperCase(),
          invited_by_user_id: profile.id,
          reward_amount: 0.1
        });

      if (insertError) {
        console.error('[InvitationRedemption] Failed to record redemption:', insertError);
        return { success: false, message: 'Failed to process redemption' };
      }

      // Add 0.1 SOL to user's balance
      const { error: balanceError } = await supabase
        .from('profiles')
        .update({ 
          account_balance: supabase.rpc('increment_balance', { 
            user_uuid: userId, 
            amount: 0.1 
          })
        })
        .eq('id', userId);

      if (balanceError) {
        console.error('[InvitationRedemption] Failed to update balance:', balanceError);
        // Try alternative approach
        await this.updateBalanceDirectly(userId, 0.1);
      }

      // Update auth service local balance
      await authService.updateBalance(0.1);

      console.log(`[InvitationRedemption] User ${userId} redeemed code ${code} for 0.1 SOL`);
      return { success: true, message: 'Successfully redeemed 0.1 SOL!' };

    } catch (err) {
      console.error('[InvitationRedemption] Redemption error:', err);
      return { success: false, message: 'Redemption failed' };
    }
  }

  /**
   * Check if user has already redeemed an invitation code
   */
  public async hasUserRedeemedCode(userId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('invitation_redemptions')
        .select('id')
        .eq('user_id', userId)
        .single();

      return !error && !!data;
    } catch (err) {
      console.error('[InvitationRedemption] Error checking redemption status:', err);
      return false;
    }
  }

  /**
   * Get user's redemption history
   */
  public async getUserRedemptionHistory(userId: string) {
    try {
      const { data, error } = await supabase
        .from('invitation_redemptions')
        .select(`
          *,
          invited_by:profiles!invitation_redemptions_invited_by_user_id_fkey (
            username
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('[InvitationRedemption] Error fetching redemption history:', err);
      return [];
    }
  }

  /**
   * Direct balance update fallback
   */
  private async updateBalanceDirectly(userId: string, amount: number): Promise<void> {
    try {
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('account_balance')
        .eq('id', userId)
        .single();

      if (currentProfile) {
        const newBalance = (parseFloat(currentProfile.account_balance.toString()) || 0) + amount;
        await supabase
          .from('profiles')
          .update({ account_balance: newBalance })
          .eq('id', userId);
      }
    } catch (err) {
      console.error('[InvitationRedemption] Direct balance update failed:', err);
    }
  }
}

export const invitationRedemptionService = new InvitationRedemptionService();
