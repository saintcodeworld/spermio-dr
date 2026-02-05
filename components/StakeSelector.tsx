
import React, { useState, useEffect } from 'react';
import { Room, ROOM_CONFIGS } from '../types';
import { roomManager } from '../services/RoomManager';

interface StakeSelectorProps {
  balance: number;
  onConfirm: (roomId: string, entryFee: number) => void;
  onCancel: () => void;
}

export const StakeSelector: React.FC<StakeSelectorProps> = ({ balance, onConfirm, onCancel }) => {
  const [error, setError] = useState('');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [mockPlayers, setMockPlayers] = useState([3, 7, 5, 9, 4, 6, 8, 2, 5, 3]);

  useEffect(() => {
    setRooms(roomManager.getAvailableRooms());
  }, []);

  // Organic player count movement
  useEffect(() => {
    const interval = setInterval(() => {
      setMockPlayers(prev => {
        const newPlayers = [...prev];
        const randomIndex = Math.floor(Math.random() * newPlayers.length);
        const change = Math.random() > 0.5 ? 1 : -1;
        newPlayers[randomIndex] = Math.max(1, Math.min(15, newPlayers[randomIndex] + change));
        return newPlayers;
      });
    }, 2000 + Math.random() * 3000); // Random interval between 2-5 seconds

    return () => clearInterval(interval);
  }, []);

  // Get dynamic player count with smooth transitions
  const getDynamicPlayerCount = () => {
    const baseCount = mockPlayers[0];
    const fluctuation = Math.sin(Date.now() / 1000) * 2;
    return Math.max(1, Math.round(baseCount + fluctuation));
  };

  const handleJoinRoom = (room: Room) => {
    // Free rooms (0 SOL) are always joinable for testing
    if (room.entryFee > 0 && balance < room.entryFee) {
      setError('Insufficient balance');
      return;
    }
    onConfirm(room.id, room.entryFee);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-[#050505]">
      {/* Beta Version Notice */}
      <div className="mb-6 bg-yellow-500/10 border border-yellow-500/30 px-6 py-3 rounded-2xl backdrop-blur-sm max-w-2xl w-full">
        <div className="flex items-center justify-center gap-3">
          <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
          <p className="text-yellow-400 text-xs font-black uppercase tracking-widest text-center">
            BETA VERSION • Currently Playing with Bots Only
          </p>
          <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
        </div>
      </div>

      <div className="bg-black/90 p-10 rounded-[2.5rem] border border-white/10 shadow-2xl backdrop-blur-3xl max-w-2xl w-full text-center space-y-8 animate-in fade-in zoom-in duration-300">
        <h2 className="text-3xl font-black text-white italic uppercase tracking-wider">Select Arena Room</h2>
        
        <div className="flex justify-center">
          {rooms.map((room) => (
            <div key={room.id} className="bg-gradient-to-br from-white/5 to-black p-6 rounded-2xl border border-white/10">
              <div className="space-y-4">
                <h3 className="text-2xl font-mono text-white mb-2">
                  BETA TESTING
                </h3>
                {room.entryFee === 0 && (
                  <p className="text-[10px] text-green-400 uppercase tracking-widest">Testing Mode</p>
                )}
                <div className="space-y-2">
                  <p className="text-xs text-gray-400 flex items-center justify-center gap-2">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                    Active Players: 
                    <span className="text-green-400 font-mono font-bold transition-all duration-1000">
                      {getDynamicPlayerCount()}
                    </span>
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                  </p>
                  <p className="text-[9px] text-gray-500 italic">Bot opponents for testing</p>
                </div>
                <button 
                  onClick={() => handleJoinRoom(room)}
                  className="w-full py-3 bg-white text-black font-black rounded-xl uppercase tracking-widest hover:bg-blue-500 hover:text-white transition-all"
                >
                  Join Room
                </button>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
            <p className="text-red-400 text-xs font-bold uppercase tracking-wider">{error}</p>
          </div>
        )}

        <button
          onClick={onCancel}
          className="w-full bg-transparent text-gray-500 font-bold py-2 uppercase text-[10px] tracking-widest hover:text-white transition-colors"
        >
          Back to Dashboard
        </button>

        <div className="bg-white/5 p-4 rounded-xl">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Available Balance</p>
          <p className="text-xl font-mono text-blue-400">{balance.toFixed(4)} SOL</p>
        </div>
      </div>
    </div>
  );
};
