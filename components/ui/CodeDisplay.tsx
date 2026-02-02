'use client';

import { motion } from 'framer-motion';

interface CodeDisplayProps {
  code: string;
  length: number;
  masked?: boolean;
  activeIndex?: number;
}

export default function CodeDisplay({
  code,
  length,
  masked = false,
  activeIndex,
}: CodeDisplayProps) {
  const digits = code.split('');

  return (
    <div className="flex gap-3 justify-center">
      {Array.from({ length }).map((_, index) => {
        const digit = digits[index] || '';
        const isFilled = digit !== '';
        const isActive = activeIndex === index || (activeIndex === undefined && index === digits.length);

        return (
          <motion.div
            key={index}
            initial={false}
            animate={
              isFilled
                ? {
                    borderColor: '#00e5ff',
                    scale: [1, 1.1, 1],
                  }
                : {}
            }
            transition={{ duration: 0.15 }}
            className={`
              w-14 h-16 flex items-center justify-center
              border-2 bg-cyber-dark
              text-3xl font-mono text-cyber-cyan
              ${isFilled ? 'border-cyber-cyan' : 'border-cyber-gray'}
              ${isActive ? 'border-cyber-cyan animate-pulse' : ''}
            `}
          >
            {masked && isFilled ? '●' : digit}
          </motion.div>
        );
      })}
    </div>
  );
}
