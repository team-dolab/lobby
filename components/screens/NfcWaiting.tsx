'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface NfcWaitingProps {
  message?: string;
  subMessage?: string;
  onManualEntry?: () => void;
}

export default function NfcWaiting({
  message = 'NFC 카드를 태그해주세요',
  subMessage,
  onManualEntry,
}: NfcWaitingProps) {
  const [dots, setDots] = useState('');

  // Animated dots
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : prev + '.'));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      {/* NFC Icon with pulse effect */}
      <div className="relative mb-8">
        {/* Pulse rings */}
        <motion.div
          className="absolute inset-0 border-2 border-cyber-cyan rounded-full"
          animate={{
            scale: [1, 2],
            opacity: [0.8, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeOut',
          }}
          style={{ width: 120, height: 120 }}
        />
        <motion.div
          className="absolute inset-0 border-2 border-cyber-cyan rounded-full"
          animate={{
            scale: [1, 2],
            opacity: [0.8, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeOut',
            delay: 1,
          }}
          style={{ width: 120, height: 120 }}
        />

        {/* NFC Icon */}
        <motion.div
          className="w-[120px] h-[120px] flex items-center justify-center
                     border-2 border-cyber-cyan rounded-full bg-cyber-dark"
          animate={{
            boxShadow: [
              '0 0 20px rgba(0, 229, 255, 0.3)',
              '0 0 40px rgba(0, 229, 255, 0.5)',
              '0 0 20px rgba(0, 229, 255, 0.3)',
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-16 w-16 text-cyber-cyan"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0"
            />
          </svg>
        </motion.div>
      </div>

      {/* Message */}
      <motion.h2
        className="text-cyber-cyan text-2xl font-mono text-center glow-cyan"
        animate={{ opacity: [1, 0.7, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {message}
        <span className="inline-block w-8 text-left">{dots}</span>
      </motion.h2>

      {/* Sub message */}
      {subMessage && (
        <p className="text-cyber-gray-light text-sm font-mono mt-4 text-center">
          {subMessage}
        </p>
      )}

      {/* Manual entry button */}
      {onManualEntry && (
        <button
          onClick={onManualEntry}
          className="mt-8 text-cyber-gray-light text-sm font-mono underline
                     hover:text-cyber-cyan transition-colors"
        >
          직접 입력하기
        </button>
      )}
    </div>
  );
}
