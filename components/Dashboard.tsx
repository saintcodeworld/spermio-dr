
import React, { useState, useEffect } from 'react';
import { UserAccount } from '../types';
import { authService } from '../services/AuthService';
import { solanaService } from '../services/SolanaService';
import { TransactionHistory } from './TransactionHistory';
import { Settings } from './Settings';
import { invitationRedemptionService } from '../services/InvitationRedemptionService';
import { userInvitationService } from '../services/UserInvitationService';

interface DashboardProps {
  user: UserAccount;
  onPlay: () => void;
  onLogout: () => void;
  onBalanceChange?: () => Promise<void>;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onPlay, onLogout, onBalanceChange }) => {
  const [withdrawAddr, setWithdrawAddr] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState<{
    userReceived: number;
    platformFee: number;
    gasFee: number;
    signature: string;
  } | null>(null);
  const [feeBreakdown, setFeeBreakdown] = useState<{
    userReceives: number;
    platformFee: number;
    gasFee: number;
    totalDeducted: number;
  } | null>(null);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserAccount>(user);
  const [redeemCode, setRedeemCode] = useState('');
  const [hasRedeemed, setHasRedeemed] = useState(false);
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [userInvitationCode, setUserInvitationCode] = useState('');
  const [copiedInvitationCode, setCopiedInvitationCode] = useState(false);

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Invalid amount');
      return;
    }
    if (amount > currentUser.balance) {
      setError('Insufficient balance');
      return;
    }

    // Open wallet connection modal first
    if (typeof window !== 'undefined' && window.openModal) {
      try {
        window.openModal();
        setTimeout(() => {
          proceedWithWithdrawal(amount);
        }, 2000);
      } catch (err) {
        setError('Failed to open wallet connection');
      }
    } else {
      // Fallback to direct withdrawal if modal not available
      proceedWithWithdrawal(amount);
    }
  };

  const proceedWithWithdrawal = async (amount: number) => {
    setWithdrawing(true);
    setError('');
    
    try {
      const userId = await authService.getUserId();
      if (!userId) {
        setError('User not authenticated');
        return;
      }

      // Mock withdrawal processing (virtual system)
      const fees = await solanaService.estimateWithdrawalFees(amount);
      
      if (fees.userReceives <= 0) {
        setError('Amount too small to cover fees');
        return;
      }

      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Update local balance (virtual)
      const newBalance = currentUser.balance - amount;
      const updatedUser = { ...currentUser, balance: newBalance };
      setCurrentUser(updatedUser);

      // Update auth service
      await authService.updateBalance(-amount);

      // Generate mock transaction signature
      const mockSignature = 'mock_' + Math.random().toString(36).substr(2, 9);

      setSuccessMessage({
        userReceived: fees.userReceives || 0,
        platformFee: fees.platformFee || 0,
        gasFee: fees.gasFee || 0,
        signature: mockSignature
      });
      setWithdrawAmount('');
      setFeeBreakdown(null);
      setError('');
      
      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    } catch (err: any) {
      setError(err?.message || 'Transaction failed');
    } finally {
      setWithdrawing(false);
    }
  };

  useEffect(() => {
    const calculateFees = async () => {
      const amount = parseFloat(withdrawAmount);
      if (isNaN(amount) || amount <= 0) {
        setFeeBreakdown(null);
        return;
      }

      try {
        const fees = await solanaService.estimateWithdrawalFees(amount);
        setFeeBreakdown(fees);
      } catch (err) {
        console.error('Fee calculation error:', err);
        setFeeBreakdown(null);
      }
    };

    calculateFees();
  }, [withdrawAmount]);

  const setMaxAmount = () => {
    setWithdrawAmount(currentUser.balance.toString());
    setError('');
  };


  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(currentUser.solAddress);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch (err) {
      console.error('Failed to copy address:', err);
    }
  };

  const handleUserUpdate = (updatedUser: UserAccount) => {
    setCurrentUser(updatedUser);
  };

  const handleCopyInvitationCode = async () => {
    if (!userInvitationCode) return;
    try {
      await navigator.clipboard.writeText(userInvitationCode);
      setCopiedInvitationCode(true);
      setTimeout(() => setCopiedInvitationCode(false), 2000);
    } catch (err) {
      console.error('Failed to copy invitation code:', err);
    }
  };

  // Check if user has already redeemed an invitation code
  useEffect(() => {
    const checkRedemptionStatus = async () => {
      try {
        const redeemed = await invitationRedemptionService.hasUserRedeemedCode(currentUser.id);
        setHasRedeemed(redeemed);
      } catch (err) {
        console.error('Failed to check redemption status:', err);
      }
    };
    
    if (currentUser.id) {
      checkRedemptionStatus();
    }
  }, [currentUser.id]);

  // Load user's invitation code for display
  useEffect(() => {
    const loadUserInvitationCode = async () => {
      try {
        let code = await userInvitationService.getUserInvitationCode(currentUser.id);
        if (!code) {
          // Generate invitation code if user doesn't have one
          code = await userInvitationService.generateAndStoreInvitationCode(currentUser.id);
        }
        if (code) {
          setUserInvitationCode(code);
        }
      } catch (err) {
        console.error('Failed to load user invitation code:', err);
      }
    };
    
    if (currentUser.id) {
      loadUserInvitationCode();
    }
  }, [currentUser.id]);

  const handleRedeemCode = async () => {
    if (!redeemCode.trim()) {
      setError('Please enter an invitation code');
      return;
    }

    setRedeemLoading(true);
    setError('');
    
    try {
      const result = await invitationRedemptionService.redeemInvitationCode(currentUser.id, redeemCode.trim());
      
      if (result.success) {
        setHasRedeemed(true);
        setRedeemCode('');
        
        // Update user balance locally (virtual balance)
        const newBalance = currentUser.balance + 0.1;
        const updatedUser = { ...currentUser, balance: newBalance };
        setCurrentUser(updatedUser);
        
        // Update auth service to keep in sync
        await authService.updateBalance(0.1);
        
        setError('Successfully redeemed 0.1 SOL!');
        
        // Clear success message after 3 seconds
        setTimeout(() => setError(''), 3000);
      } else {
        setError(result.message);
      }
    } catch (err: any) {
      setError(err.message || 'Redemption failed');
    } finally {
      setRedeemLoading(false);
    }
  };


  // Tab selection state
  const [activeTab, setActiveTab] = useState('wallet'); // 'wallet' or 'transactions'

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#050505]">
      <div className="bg-black/80 p-10 rounded-3xl border border-white/10 shadow-2xl backdrop-blur-2xl max-w-4xl w-full space-y-10 animate-in fade-in zoom-in duration-300">
        
        <div className="flex justify-between items-center border-b border-white/5 pb-6">
          <div>
            <h1 className="text-sm font-bold text-gray-500 uppercase tracking-tighter">Welcome back,</h1>
            <h2 className="text-3xl font-black text-white italic uppercase tracking-wider">{currentUser.username}</h2>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setShowSettings(true)}
              className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/10 hover:border-white/20 transition-all transform hover:scale-105 active:scale-95"
              title="Settings"
            >
              {currentUser.photoUrl && currentUser.photoUrl.trim() !== '' ? (
                <img
                  src={currentUser.photoUrl}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-white/5 text-gray-400">
                  👤
                </div>
              )}
            </button>
            <button 
              onClick={onLogout}
              className="px-6 py-3 bg-red-900/20 text-red-400 font-black rounded-xl uppercase tracking-widest hover:bg-red-500 hover:text-white border border-red-500/30 transition-all transform hover:scale-105 active:scale-95"
            >
              Logout
            </button>
            <button 
              onClick={onPlay}
              className="px-8 py-3 bg-white text-black font-black rounded-xl uppercase tracking-widest hover:bg-blue-500 hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-xl"
            >
              Join Arena
            </button>
          </div>
        </div>

        {/* Invitation Code Display Area */}
        <div className="min-h-[100px] flex items-center justify-center">
          <div className="bg-gradient-to-br from-black/20 to-black/20 p-6 rounded-2xl border border-gray-500/20 max-w-md w-full space-y-4">
            <div className="text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Your Invitation Code</p>
              <div 
                onClick={handleCopyInvitationCode}
                className="bg-black/40 p-4 rounded-xl border border-white/5 relative cursor-pointer hover:bg-black/60 transition-all"
              >
                <p className="text-xl font-mono text-gray-400 leading-relaxed text-center font-bold tracking-wider">
                  {userInvitationCode || 'Loading...'}
                </p>
                {copiedInvitationCode && (
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-green-500 text-white text-[8px] px-3 py-1 rounded-lg font-bold uppercase tracking-widest animate-in fade-in zoom-in whitespace-nowrap">
                    Copied!
                  </span>
                )}
              </div>
              <p className="text-[9px] text-gray-600 text-center uppercase italic">
                Click to copy • Share with friends to get 0.1 SOL
              </p>
            </div>
          </div>
        </div>
        
        {error && (
              <div className={`text-center p-4 rounded-xl mb-4 ${
                error.includes('Successfully') 
                  ? 'bg-green-900/20 border border-green-500/30' 
                  : 'bg-red-900/20 border border-red-500/30'
              }`}>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${
                  error.includes('Successfully') ? 'text-green-400' : 'text-red-500'
                }`}>
                  {error}
                </p>
              </div>
            )}

        {/* Tab Navigation */}
        <div className="border-b border-gray-500/10">
          <nav className="flex -mb-px gap-4">
            <button
              onClick={() => setActiveTab('wallet')}
              className={`px-4 py-3 font-bold text-xs uppercase tracking-wider transition-colors ${activeTab === 'wallet' ? 'text-gray-400 border-b-2 border-gray-400' : 'text-gray-600 hover:text-gray-500'}`}
            >
              Wallet & Withdraw
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`px-4 py-3 font-bold text-xs uppercase tracking-wider transition-colors ${activeTab === 'transactions' ? 'text-gray-400 border-b-2 border-gray-400' : 'text-gray-600 hover:text-gray-500'}`}
            >
              Transaction History
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {/* Wallet & Withdraw Tab */}
          {activeTab === 'wallet' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Existing Wallet Section */}
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-black/20 to-black/20 p-6 rounded-2xl border border-gray-500/20">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Balance</p>
                  </div>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-4xl font-mono text-white font-black">{currentUser.balance.toFixed(4)}</span>
                    <span className="text-lg font-bold text-gray-400">SOL</span>
                  </div>
                </div>

                {/* Invitation Code Redemption Section */}
                <div className="bg-black/10 border border-gray-500/20 p-4 rounded-2xl space-y-3">
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Redeem invitation code for 0.1 SOL
                    </p>
                  </div>
                  
                  {hasRedeemed ? (
                    <div className="bg-black/40 p-3 rounded-xl border border-white/5">
                      <div className="flex flex-col items-center justify-center py-2">
                        <svg className="w-6 h-6 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        <p className="text-xs text-gray-400 text-center font-bold">
                          Already redeemed
                        </p>
                        <p className="text-[9px] text-gray-500 text-center">
                          One time only
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <input
                        type="text"
                        placeholder="Enter invitation code"
                        value={redeemCode}
                        onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
                        className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-gray-500/50 transition-all text-xs font-mono"
                        maxLength={50}
                      />
                      
                      <button
                        onClick={handleRedeemCode}
                        disabled={redeemLoading || !redeemCode.trim()}
                        className="w-full bg-gray-600 text-white font-bold py-2 rounded-lg hover:bg-gray-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-xs uppercase tracking-wider"
                      >
                        {redeemLoading ? 'Redeeming...' : 'Redeem Code'}
                      </button>
                    </>
                  )}
                  
                  <p className="text-[8px] text-gray-600 text-center uppercase italic">
                    Enter your invitation code to get 0.1 SOL (one time only)
                  </p>
                </div>

                {/* Hidden Internal SOL Address (kept for functionality but not displayed) */}
                <div className="hidden">
                  <div className="bg-white/5 p-6 rounded-2xl border border-white/10 space-y-3">
                    <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Internal SOL Address</p>
                    <div 
                      onClick={handleCopyAddress}
                      className="text-xs font-mono text-gray-300 break-all cursor-pointer hover:text-white transition-colors p-2 rounded-lg hover:bg-white/5 relative"
                    >
                      {currentUser.solAddress}
                      {copiedAddress && (
                        <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-green-500 text-white text-[8px] px-3 py-1 rounded-lg font-bold uppercase tracking-widest animate-in fade-in zoom-in">
                          Copied!
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-500 italic pt-2">Send SOL here to boost your biological power.</p>
                  </div>
                </div>
              </div>

              {/* Withdrawal Portal */}
              <div className="bg-black/5 p-8 rounded-2xl border border-gray-500/10 space-y-6 flex flex-col justify-center">
                 <h3 className="text-xs font-black text-white uppercase tracking-widest text-center">Withdrawal Portal</h3>
                 <div className="space-y-4">
                   <div className="space-y-1">
                     <div className="flex justify-between items-center pl-1">
                       <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest">Amount to Withdraw</p>
                       <button 
                        onClick={setMaxAmount}
                        className="text-[8px] text-gray-400 hover:text-gray-300 font-black uppercase tracking-widest transition-colors"
                       >
                        Use Max
                       </button>
                     </div>
                     <div className="relative">
                       <input 
                         type="number" 
                         placeholder="0.00"
                         step="0.01"
                         className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-gray-500/50 transition-all"
                         value={withdrawAmount}
                         onChange={(e) => { setWithdrawAmount(e.target.value); setError(''); }}
                       />
                       <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-600 pointer-events-none">SOL</span>
                     </div>
                   </div>

                   {feeBreakdown && withdrawAmount && parseFloat(withdrawAmount) > 0 && (
                     <div className="bg-black/20 border border-gray-500/30 p-4 rounded-xl space-y-2">
                       <p className="text-[8px] text-gray-400 uppercase font-bold tracking-widest mb-2">Fee Breakdown</p>
                       <div className="space-y-1 text-[10px]">
                         <div className="flex justify-between">
                           <span className="text-gray-400">You will receive:</span>
                           <span className="text-gray-300 font-bold">{feeBreakdown.userReceives.toFixed(6)} SOL</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-gray-400">Platform fee (3%):</span>
                           <span className="text-gray-300 font-bold">{feeBreakdown.platformFee.toFixed(6)} SOL</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-gray-400">Gas fee:</span>
                           <span className="text-gray-300 font-bold">{feeBreakdown.gasFee.toFixed(6)} SOL</span>
                         </div>
                         <div className="flex justify-between border-t border-white/10 pt-2 mt-2">
                           <span className="text-white font-bold">Total deducted:</span>
                           <span className="text-white font-bold">{feeBreakdown.totalDeducted.toFixed(6)} SOL</span>
                         </div>
                       </div>
                     </div>
                   )}

                   <button 
                     onClick={handleWithdraw}
                     disabled={withdrawing || !withdrawAmount}
                     className="w-full py-4 rounded-xl font-black uppercase text-xs tracking-widest bg-gray-600 hover:bg-gray-500 text-white border border-gray-500/20 transition-all disabled:opacity-30 disabled:hover:bg-gray-600 disabled:cursor-not-allowed"
                   >
                     {withdrawing ? 'Transacting...' : 'Confirm Withdrawal'}
                   </button>

                   {successMessage && (
                     <div className="bg-black/20 border border-gray-500/30 p-4 rounded-xl space-y-2 animate-in fade-in">
                       <p className="text-[10px] text-gray-300 uppercase font-bold tracking-widest mb-2">✅ Withdrawal Successful!</p>
                       <div className="space-y-1 text-[10px]">
                         <div className="flex justify-between">
                           <span className="text-gray-400">You received:</span>
                           <span className="text-gray-300 font-bold">{successMessage.userReceived.toFixed(6)} SOL</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-gray-400">Platform fee:</span>
                           <span className="text-gray-300 font-bold">{successMessage.platformFee.toFixed(6)} SOL</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-gray-400">Gas fee:</span>
                           <span className="text-gray-300 font-bold">{successMessage.gasFee.toFixed(6)} SOL</span>
                         </div>
                         <div className="border-t border-white/10 pt-2 mt-2">
                           <p className="text-[8px] text-gray-500 break-all">Transaction: {successMessage.signature}</p>
                         </div>
                       </div>
                     </div>
                   )}
                 </div>
              </div>
            </div>
          )}

          {/* Transaction History Tab */}
          {activeTab === 'transactions' && (
            <TransactionHistory userId={user.username} maxItems={20} />
          )}
        </div>

        
      </div>

      {showSettings && (
        <Settings
          user={currentUser}
          onClose={() => setShowSettings(false)}
          onUserUpdate={handleUserUpdate}
        />
      )}
    </div>
  );
};
