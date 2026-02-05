import React, { useState } from 'react';
import { UserAccount } from '../types';

interface SeedphraseDisplayProps {
  user: UserAccount;
  onContinue: () => void;
}

export const SeedphraseDisplay: React.FC<SeedphraseDisplayProps> = ({ user, onContinue }) => {
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const handleCopy = async () => {
    if (user.seedphrase && user.seedphrase !== 'PROTECTED_VAULT' && user.seedphrase !== 'RECOVERABLE_IN_SETTINGS') {
      await navigator.clipboard.writeText(user.seedphrase);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleContinue = () => {
    if (confirmed) {
      onContinue();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black/95 backdrop-blur-md p-4">
      <div className="bg-gradient-to-br from-gray-900 via-black to-gray-800 p-8 rounded-2xl border border-gray-700 shadow-2xl backdrop-blur-xl max-w-2xl w-full space-y-6 animate-in zoom-in duration-500">
        
        <div className="text-center space-y-3">
          <h1 className="text-2xl font-black text-white italic uppercase tracking-wider">
            Save Your Recovery Seed
          </h1>
          <p className="text-white/80 text-sm">
            This 12-word phrase is the only way to recover your account if you forget your password.
          </p>
        </div>

        <div className="bg-black/30 backdrop-blur-sm border border-gray-600 p-6 rounded-xl space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Your Recovery Seedphrase</p>
            <button
              onClick={handleCopy}
              className="text-[10px] text-gray-400 hover:text-white font-black uppercase tracking-widest transition-colors"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          
          <div className="bg-black/40 p-6 rounded-xl border border-gray-700">
            <p className="text-sm font-mono text-white leading-relaxed text-center select-all break-all">
              {user.seedphrase && user.seedphrase !== 'PROTECTED_VAULT' && user.seedphrase !== 'RECOVERABLE_IN_SETTINGS' 
                ? user.seedphrase 
                : 'Loading...'}
            </p>
          </div>
          
          <div className="space-y-2">
            <p className="text-[9px] text-yellow-400 text-center">⚠️ Important Security Notice:</p>
            <ul className="text-[9px] text-gray-500 space-y-1 list-disc list-inside">
              <li>Write these words down on paper and store them safely offline</li>
              <li>Never share these words with anyone</li>
              <li>Anyone with these words can access your account</li>
              <li>This is the ONLY way to recover your account if you forget your password</li>
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id="confirm"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="w-4 h-4 rounded border-gray-600 bg-gray-800 text-white focus:ring-gray-500/50"
            />
            <label htmlFor="confirm" className="text-[10px] text-gray-400">
              I have safely saved my 12-word recovery seedphrase
            </label>
          </div>
          
          <button
            onClick={handleContinue}
            disabled={!confirmed}
            className="w-full bg-gray-800 text-white font-black py-3 rounded-lg uppercase tracking-widest hover:bg-gray-700 transition-all transform active:scale-95 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed border border-gray-600"
          >
            Continue to Arena
          </button>
        </div>

      </div>
    </div>
  );
};
