'use client';

import { motion } from 'framer-motion';

interface SliderBarProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  labels?: string[];
  showValue?: boolean;
  disabled?: boolean;
}

export default function SliderBar({
  value,
  min,
  max,
  onChange,
  labels,
  showValue = true,
  disabled = false,
}: SliderBarProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  const handleSliderClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newValue = Math.round(min + percentage * (max - min));
    onChange(Math.max(min, Math.min(max, newValue)));
  };

  return (
    <div className={`w-full ${disabled ? 'opacity-50' : ''}`}>
      {/* Value display */}
      {showValue && (
        <div className="text-center mb-4">
          <span className="text-4xl font-mono text-cyber-cyan glow-cyan">{value}</span>
        </div>
      )}

      {/* Slider track */}
      <div
        className="relative h-8 bg-cyber-dark border-2 border-cyber-gray cursor-pointer"
        onClick={handleSliderClick}
      >
        {/* Filled portion */}
        <motion.div
          className="absolute top-0 left-0 h-full bg-cyber-cyan/30 border-r-2 border-cyber-cyan"
          initial={false}
          animate={{ width: `${percentage}%` }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        />

        {/* Thumb */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-full bg-cyber-cyan"
          style={{ left: `calc(${percentage}% - 8px)` }}
          initial={false}
          animate={{ left: `calc(${percentage}% - 8px)` }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        />

        {/* Tick marks */}
        <div className="absolute inset-0 flex justify-between px-1">
          {Array.from({ length: max - min + 1 }).map((_, i) => (
            <div
              key={i}
              className="w-0.5 h-full bg-cyber-gray opacity-50"
            />
          ))}
        </div>
      </div>

      {/* Labels */}
      {labels && (
        <div className="flex justify-between mt-2">
          {labels.map((label, index) => (
            <span
              key={index}
              className={`text-xs font-mono ${
                index === value - min ? 'text-cyber-cyan' : 'text-cyber-gray-light'
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Min/Max indicators */}
      {!labels && (
        <div className="flex justify-between mt-2">
          <span className="text-xs font-mono text-cyber-gray-light">{min}</span>
          <span className="text-xs font-mono text-cyber-gray-light">{max}</span>
        </div>
      )}
    </div>
  );
}
