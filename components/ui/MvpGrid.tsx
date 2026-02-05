'use client';

import { motion } from 'framer-motion';

interface MvpGridProps {
  selectedPlayer: number | null;
  onSelect: (playerNumber: number) => void;
  disabledPlayers?: number[];
  currentPlayerNumber?: number;
}

export default function MvpGrid({
  selectedPlayer,
  onSelect,
  disabledPlayers = [],
  currentPlayerNumber,
}: MvpGridProps) {
  const players = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="grid grid-cols-6 gap-2">
      {players.map((playerNum) => {
        const isDisabled =
          disabledPlayers.includes(playerNum) || playerNum === currentPlayerNumber;
        const isSelected = selectedPlayer === playerNum;

        return (
          <motion.button
            key={playerNum}
            whileTap={!isDisabled ? { scale: 0.95 } : undefined}
            onClick={() => !isDisabled && onSelect(playerNum)}
            disabled={isDisabled}
            className={`
              aspect-square flex items-center justify-center
              border bg-white
              text-lg font-tech
              transition-all duration-100
              ${isDisabled ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
              ${
                isSelected
                  ? 'border-lab-orange bg-lab-orange text-white'
                  : 'border-lab-border hover:border-lab-orange hover:text-lab-orange'
              }
            `}
          >
            <span>{playerNum}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
