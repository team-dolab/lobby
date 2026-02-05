'use client';

import { motion } from 'framer-motion';

interface CodeDisplayProps {
  code: string;
  length: number;
  masked?: boolean;
  activeIndex?: number;
  label?: string;
}

export default function CodeDisplay({
  code,
  length,
  masked = false,
  activeIndex,
  label,
}: CodeDisplayProps) {
  const digits = code.split('');

  // Create display string with dashes
  const displayChars = Array.from({ length }).map((_, index) => {
    const digit = digits[index] || '';
    if (masked && digit) {
      return '●';
    }
    return digit || '-';
  });

  return (
    <div className="tech-box">
      {label && (
        <div className="text-lab-gray text-xs font-tech uppercase tracking-wider mb-4">
          {label}
        </div>
      )}
      <div className="flex justify-center items-center gap-2">
        {displayChars.map((char, index) => {
          const isFilled = digits[index] !== undefined && digits[index] !== '';
          const isActive = activeIndex === index || (activeIndex === undefined && index === digits.length);

          return (
            <motion.span
              key={index}
              initial={false}
              animate={
                isFilled
                  ? {
                      scale: [1, 1.1, 1],
                    }
                  : {}
              }
              transition={{ duration: 0.15 }}
              className={`
                text-4xl font-tech
                ${isFilled ? 'text-lab-orange' : 'text-lab-border'}
                ${isActive ? 'text-lab-orange' : ''}
              `}
            >
              {char}
            </motion.span>
          );
        })}
      </div>
    </div>
  );
}
