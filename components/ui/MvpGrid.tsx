'use client';

import { motion } from 'framer-motion';
import { PLAYER_COLORS } from '@/constants/theme';

interface MvpGridProps {
  selectedPlayer: number | null;
  onSelect: (playerNumber: number) => void;
  disabledPlayers?: number[];
  currentPlayerNumber?: number; // 자신의 번호 (투표 불가)
}

export default function MvpGrid({
  selectedPlayer,
  onSelect,
  disabledPlayers = [],
  currentPlayerNumber,
}: MvpGridProps) {
  const players = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="grid grid-cols-4 gap-3">
      {players.map((playerNum) => {
        const isDisabled =
          disabledPlayers.includes(playerNum) || playerNum === currentPlayerNumber;
        const isSelected = selectedPlayer === playerNum;
        const playerColor = PLAYER_COLORS[playerNum];

        return (
          <motion.button
            key={playerNum}
            whileTap={!isDisabled ? { scale: 0.95 } : undefined}
            onClick={() => !isDisabled && onSelect(playerNum)}
            disabled={isDisabled}
            className={`
              aspect-square flex items-center justify-center
              border-2 bg-cyber-dark
              text-lg font-mono
              transition-all duration-100
              ${isDisabled ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
              ${
                isSelected
                  ? 'border-cyber-cyan bg-cyber-cyan text-cyber-black'
                  : 'border-cyber-gray hover:border-cyber-cyan hover:text-cyber-cyan'
              }
            `}
            style={{
              borderColor: isSelected ? '#00e5ff' : undefined,
            }}
          >
            <div className="flex flex-col items-center">
              {/* Player color indicator */}
              <div
                className="w-4 h-4 rounded-full mb-1"
                style={{
                  backgroundColor: playerColor,
                  border: playerNum === 10 || playerNum === 12 ? '1px solid #4a4a5a' : 'none',
                }}
              />
              <span>{playerNum}</span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
