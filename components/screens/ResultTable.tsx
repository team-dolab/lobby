'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

interface ResultRow {
  label: string;
  value: string | number;
  highlight?: boolean;
  color?: 'orange' | 'green' | 'gray' | 'default';
}

interface ResultTableProps {
  rows: ResultRow[];
  title?: string;
  showAnimation?: boolean;
}

export default function ResultTable({ rows, title, showAnimation = true }: ResultTableProps) {
  const [animationStage, setAnimationStage] = useState(showAnimation ? 0 : 3);

  useEffect(() => {
    if (!showAnimation) return;

    // Stage 0: Initial (line expanding)
    // Stage 1: Line expanded (table expanding)
    // Stage 2: Table expanded (content visible)
    const timers: NodeJS.Timeout[] = [];

    timers.push(setTimeout(() => setAnimationStage(1), 1000)); // Line expanded
    timers.push(setTimeout(() => setAnimationStage(2), 2000)); // Table expanded
    timers.push(setTimeout(() => setAnimationStage(3), 2500)); // Content visible

    return () => timers.forEach(clearTimeout);
  }, [showAnimation]);

  const getValueColor = (color?: string) => {
    switch (color) {
      case 'orange':
        return 'text-lab-orange';
      case 'green':
        return 'text-green-500';
      case 'gray':
        return 'text-lab-gray';
      default:
        return 'text-lab-dark';
    }
  };

  return (
    <div className="tech-box">
      {/* Expanding line */}
      {showAnimation && (
        <motion.div
          className="h-0.5 bg-lab-orange mb-4"
          initial={{ width: 0 }}
          animate={{ width: animationStage >= 1 ? '100%' : 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      )}

      {title && (
        <motion.h3
          className="text-lab-orange text-lg font-heading uppercase tracking-wider mb-4 pb-2 border-b border-lab-border"
          initial={showAnimation ? { opacity: 0 } : { opacity: 1 }}
          animate={{ opacity: animationStage >= 2 ? 1 : 0 }}
        >
          {title}
        </motion.h3>
      )}

      <motion.div
        initial={showAnimation ? { maxHeight: 0, opacity: 0 } : { maxHeight: '500px', opacity: 1 }}
        animate={{
          maxHeight: animationStage >= 2 ? '500px' : 0,
          opacity: animationStage >= 2 ? 1 : 0,
        }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className="overflow-hidden"
      >
        <table className="w-full">
          <tbody>
            {rows.map((row, index) => (
              <motion.tr
                key={index}
                initial={showAnimation ? { opacity: 0, x: -20 } : { opacity: 1, x: 0 }}
                animate={{
                  opacity: animationStage >= 3 ? 1 : 0,
                  x: animationStage >= 3 ? 0 : -20,
                }}
                transition={{ delay: showAnimation ? index * 0.1 : 0 }}
                className={`border-b border-lab-border/50 last:border-0 ${
                  row.highlight ? 'bg-lab-orange/10' : ''
                }`}
              >
                <td className="py-3 text-lab-gray font-main text-sm uppercase tracking-wider">
                  {row.label}
                </td>
                <td
                  className={`py-3 text-right font-tech text-lg ${getValueColor(row.color)}`}
                >
                  {row.value}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
