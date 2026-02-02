'use client';

import { motion } from 'framer-motion';

interface KeypadProps {
  onKeyPress: (key: string) => void;
  onDelete: () => void;
  onClear?: () => void;
  disabled?: boolean;
  showLetters?: boolean;
}

export default function Keypad({
  onKeyPress,
  onDelete,
  onClear,
  disabled = false,
  showLetters = false,
}: KeypadProps) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  const letterMap: Record<string, string> = {
    '1': '',
    '2': 'ABC',
    '3': 'DEF',
    '4': 'GHI',
    '5': 'JKL',
    '6': 'MNO',
    '7': 'PQRS',
    '8': 'TUV',
    '9': 'WXYZ',
    '0': '',
  };

  const handleKeyPress = (key: string) => {
    if (!disabled) {
      onKeyPress(key);
    }
  };

  const KeyButton = ({ keyValue, subText }: { keyValue: string; subText?: string }) => (
    <motion.button
      whileTap={!disabled ? { scale: 0.95 } : undefined}
      onClick={() => handleKeyPress(keyValue)}
      disabled={disabled}
      className={`
        w-20 h-20 flex flex-col items-center justify-center
        bg-cyber-dark border-2 border-cyber-gray
        text-white font-mono text-2xl
        hover:border-cyber-cyan hover:text-cyber-cyan
        active:bg-cyber-cyan active:text-cyber-black
        transition-all duration-100
        disabled:opacity-50 disabled:cursor-not-allowed
      `}
    >
      <span>{keyValue}</span>
      {showLetters && subText && (
        <span className="text-[10px] text-cyber-gray-light mt-1">{subText}</span>
      )}
    </motion.button>
  );

  return (
    <div className="flex flex-col items-center gap-3">
      {/* 1-9 keys */}
      <div className="grid grid-cols-3 gap-3">
        {keys.map((key) => (
          <KeyButton key={key} keyValue={key} subText={letterMap[key]} />
        ))}
      </div>

      {/* Bottom row: Clear, 0, Delete */}
      <div className="grid grid-cols-3 gap-3">
        {/* Clear button */}
        <motion.button
          whileTap={!disabled ? { scale: 0.95 } : undefined}
          onClick={onClear}
          disabled={disabled || !onClear}
          className={`
            w-20 h-20 flex items-center justify-center
            bg-cyber-dark border-2 border-cyber-gray
            text-cyber-gray-light font-mono text-sm
            hover:border-cyber-red hover:text-cyber-red
            active:bg-cyber-red active:text-white
            transition-all duration-100
            disabled:opacity-30 disabled:cursor-not-allowed
          `}
        >
          CLR
        </motion.button>

        {/* 0 key */}
        <KeyButton keyValue="0" subText={letterMap['0']} />

        {/* Delete button */}
        <motion.button
          whileTap={!disabled ? { scale: 0.95 } : undefined}
          onClick={onDelete}
          disabled={disabled}
          className={`
            w-20 h-20 flex items-center justify-center
            bg-cyber-dark border-2 border-cyber-gray
            text-cyber-yellow font-mono
            hover:border-cyber-yellow
            active:bg-cyber-yellow active:text-cyber-black
            transition-all duration-100
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414-6.414a2 2 0 011.414-.586H19a2 2 0 012 2v10a2 2 0 01-2 2h-8.172a2 2 0 01-1.414-.586L3 12z"
            />
          </svg>
        </motion.button>
      </div>
    </div>
  );
}
