import React from 'react';

interface ProgressBarProps {
  current: number;
  total: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ current, total }) => {
  const percentage = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="w-full" aria-live="polite">
        <div className="flex justify-between items-center mb-1 text-sm">
            <span className="font-semibold text-gray-300">Generation Progress</span>
            <span className="text-gray-400">{current} / {total}</span>
        </div>
      <div className="w-full bg-gem-deep-blue rounded-full h-2.5 border border-gem-border">
        <div
          className="bg-gradient-to-r from-gem-teal to-gem-light-blue h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};
