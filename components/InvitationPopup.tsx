import React, { useState, useEffect } from 'react';
import { InvitationCodeService } from '../services/InvitationCodeService';
import { userInvitationService } from '../services/UserInvitationService';

interface InvitationPopupProps {
  isVisible: boolean;
  onClose: () => void;
  userId?: string;
}

export const InvitationPopup: React.FC<InvitationPopupProps> = ({ isVisible, onClose, userId }) => {
  const [timeLeft, setTimeLeft] = useState(5);
  const [invitationCode, setInvitationCode] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isVisible && userId) {
      // Get stored invitation code or generate a new one
      const loadInvitationCode = async () => {
        try {
          const storedCode = await userInvitationService.getUserInvitationCode(userId);
          if (storedCode) {
            setInvitationCode(storedCode);
          } else {
            // Fallback to generating a new code if none exists
            const code = InvitationCodeService.generateMemorableInvitationCode();
            setInvitationCode(code);
          }
        } catch (err) {
          console.error('[InvitationPopup] Failed to load invitation code:', err);
          // Fallback to generating a new code
          const code = InvitationCodeService.generateMemorableInvitationCode();
          setInvitationCode(code);
        }
      };
      
      loadInvitationCode();
      setTimeLeft(5);
      setCopied(false);
    }
  }, [isVisible, userId]);

  useEffect(() => {
    if (!isVisible || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isVisible, timeLeft, onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(invitationCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy invitation code:', err);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center z-[9999] animate-in fade-in duration-300">
      <div className="bg-gradient-to-br from-gray-900 via-black to-gray-800 p-8 rounded-2xl border border-gray-700 shadow-2xl backdrop-blur-xl max-w-md w-full space-y-6 animate-in zoom-in duration-500">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
          </div>
          
          <h1 className="text-2xl font-black text-white italic uppercase tracking-wider">
            YOU'RE IN!
          </h1>
          
          <p className="text-white/80 text-sm">
            Here's your invitation code
          </p>
        </div>

        {/* Invitation Code Display */}
        <div className="bg-black/30 backdrop-blur-sm border border-gray-600 p-6 rounded-xl space-y-4">
          <div className="text-center">
            <p className="text-2xl font-mono text-white font-bold tracking-wider break-all">
              {invitationCode}
            </p>
          </div>
          
          <button
            onClick={handleCopy}
            className="w-full bg-gray-800 text-white font-black py-3 rounded-lg uppercase tracking-widest hover:bg-gray-700 transition-all transform active:scale-95 shadow-lg border border-gray-600"
          >
            {copied ? '✓ COPIED' : 'COPY CODE'}
          </button>
          
          <div className="text-center space-y-1">
            <p className="text-sm text-blue-400 font-bold">
              Can be redeemed once for 0.1 SOL from dashboard
            </p>
          </div>
        </div>

        {/* Auto-close Timer */}
        <div className="text-center space-y-2">
          <div className="flex justify-center items-center space-x-2">
            <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center border border-gray-600">
              <span className="text-sm font-mono text-white font-bold">{timeLeft}</span>
            </div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">
              Auto-closing in {timeLeft} second{timeLeft !== 1 ? 's' : ''}
            </p>
          </div>
          <p className="text-[8px] text-gray-500 italic">
            This popup cannot be closed manually
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-800 rounded-full h-1 overflow-hidden border border-gray-700">
          <div 
            className="h-full bg-gradient-to-r from-gray-600 to-gray-400 transition-all duration-1000 ease-linear"
            style={{ width: `${(timeLeft / 5) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
};
