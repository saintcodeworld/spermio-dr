/**
 * Invitation code utilities
 */

export class InvitationCodeService {
  /**
   * Generate a unique invitation code
   * Format: XXXX-XXXX-XXXX (12 characters with dashes)
   */
  static generateInvitationCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    
    for (let i = 0; i < 12; i++) {
      if (i > 0 && i % 4 === 0) {
        code += '-';
      }
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    return code;
  }

  /**
   * Validate invitation code format
   */
  static isValidInvitationCode(code: string): boolean {
    const pattern = /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
    return pattern.test(code);
  }

  /**
   * Validate memorable invitation code format (WORD-WORD-WORD)
   */
  static isValidMemorableCode(code: string): boolean {
    const pattern = /^[A-Z]+-[A-Z]+-[A-Z]+$/;
    return pattern.test(code.toUpperCase());
  }

  /**
   * Validate any invitation code format
   */
  static isValidCode(code: string): boolean {
    return this.isValidInvitationCode(code) || this.isValidMemorableCode(code);
  }

  /**
   * Generate a memorable invitation code with common words
   * Format: WORD-WORD-WORD (easier to remember)
   */
  static generateMemorableInvitationCode(): string {
    const words = [
      'APEX', 'BLAZE', 'COSMIC', 'DRIFT', 'ECHO', 'FLAME', 'GHOST', 'HYPER',
      'ION', 'JUMP', 'KING', 'LUNAR', 'MAGIC', 'NEON', 'OMEGA', 'PHANTOM',
      'QUANTUM', 'RUSH', 'STORM', 'TITAN', 'ULTRA', 'VORTEX', 'WAVE', 'XENO',
      'YOUTH', 'ZENITH', 'ALPHA', 'BETA', 'CYBER', 'DELTA', 'ELITE', 'FORCE'
    ];
    
    const selectWord = () => words[Math.floor(Math.random() * words.length)];
    
    return `${selectWord()}-${selectWord()}-${selectWord()}`;
  }
}
