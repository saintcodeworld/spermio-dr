import { supabase } from './SupabaseClient';
import { InvitationCodeService } from './InvitationCodeService';

export class UserInvitationService {
  /**
   * Generate and store invitation code for a user
   */
  public async generateAndStoreInvitationCode(userId: string): Promise<string> {
    try {
      // Check if user already has an invitation code
      const existingCode = await this.getUserInvitationCode(userId);
      if (existingCode) {
        return existingCode;
      }

      // Generate new invitation code
      const invitationCode = InvitationCodeService.generateMemorableInvitationCode();

      // Store in database
      const { error } = await supabase
        .from('profiles')
        .update({ invitation_code: invitationCode })
        .eq('id', userId);

      if (error) {
        console.error('[UserInvitation] Failed to store invitation code:', error);
        throw new Error('Failed to store invitation code');
      }

      console.log('[UserInvitation] Generated and stored invitation code for user:', userId);
      return invitationCode;
    } catch (err) {
      console.error('[UserInvitation] Error generating invitation code:', err);
      throw err;
    }
  }

  /**
   * Get user's invitation code
   */
  public async getUserInvitationCode(userId: string): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('invitation_code')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('[UserInvitation] Failed to fetch invitation code:', error);
        return null;
      }

      return data?.invitation_code || null;
    } catch (err) {
      console.error('[UserInvitation] Error fetching invitation code:', err);
      return null;
    }
  }

  /**
   * Check if user has an invitation code
   */
  public async hasInvitationCode(userId: string): Promise<boolean> {
    const code = await this.getUserInvitationCode(userId);
    return code !== null;
  }
}

export const userInvitationService = new UserInvitationService();
