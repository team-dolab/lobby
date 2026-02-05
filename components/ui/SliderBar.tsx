'use client';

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
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!disabled) {
      onChange(Number(e.target.value));
    }
  };

  return (
    <div className={`w-full ${disabled ? 'opacity-50' : ''}`}>
      {/* Value display */}
      {showValue && (
        <div className="text-center mb-6">
          <span className="text-6xl font-tech text-lab-orange">{value}</span>
        </div>
      )}

      {/* Slider track */}
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          className="w-full h-2 bg-lab-border rounded-full appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-6
                     [&::-webkit-slider-thumb]:h-6
                     [&::-webkit-slider-thumb]:bg-lab-orange
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:cursor-pointer
                     [&::-webkit-slider-thumb]:shadow-lg"
        />
      </div>

      {/* Labels */}
      {labels && (
        <div className="flex justify-between mt-4">
          {labels.map((label, index) => (
            <span
              key={index}
              className={`text-xs font-main ${
                index === value - min ? 'text-lab-orange font-bold' : 'text-lab-gray'
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Min/Max indicators */}
      {!labels && (
        <div className="flex justify-between mt-4">
          <span className="text-sm font-tech text-lab-gray">{min}</span>
          <span className="text-sm font-tech text-lab-gray">{max}</span>
        </div>
      )}
    </div>
  );
}
