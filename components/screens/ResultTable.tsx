'use client';

import { motion } from 'framer-motion';

interface ResultRow {
  label: string;
  value: string | number;
  highlight?: boolean;
  color?: 'cyan' | 'green' | 'yellow' | 'red';
}

interface ResultTableProps {
  rows: ResultRow[];
  title?: string;
}

export default function ResultTable({ rows, title }: ResultTableProps) {
  const getValueColor = (color?: string) => {
    switch (color) {
      case 'cyan':
        return 'text-cyber-cyan';
      case 'green':
        return 'text-cyber-green';
      case 'yellow':
        return 'text-cyber-yellow';
      case 'red':
        return 'text-cyber-red';
      default:
        return 'text-white';
    }
  };

  return (
    <div
      className="bg-cyber-dark border-2 border-cyber-gray p-6"
      style={{
        clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 20px 100%, 0 calc(100% - 20px))',
      }}
    >
      {title && (
        <h3 className="text-cyber-cyan text-lg font-mono uppercase tracking-wider mb-4 pb-2 border-b border-cyber-gray">
          {title}
        </h3>
      )}

      <table className="w-full">
        <tbody>
          {rows.map((row, index) => (
            <motion.tr
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`border-b border-cyber-gray/50 last:border-0 ${
                row.highlight ? 'bg-cyber-cyan/10' : ''
              }`}
            >
              <td className="py-3 text-cyber-gray-light font-mono text-sm uppercase tracking-wider">
                {row.label}
              </td>
              <td
                className={`py-3 text-right font-mono text-lg ${getValueColor(row.color)} ${
                  row.highlight ? 'glow-' + (row.color || 'cyan') : ''
                }`}
              >
                {row.value}
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
