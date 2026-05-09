import React from 'react';
import { AspectRatio } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';
import { FileEditIcon } from './icons/FileEditIcon';

interface GenerationControlsProps {
  fileName: string;
  promptCount: number;
  aspectRatio: AspectRatio;
  onAspectRatioChange: (ratio: AspectRatio) => void;
  onGenerate: () => void;
  onClear: () => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isLoading: boolean;
}

const aspectRatios: { value: AspectRatio; label: string }[] = [
  { value: '1:1', label: 'Square' },
  { value: '16:9', label: 'Landscape' },
  { value: '9:16', label: 'Portrait' },
];

export const GenerationControls: React.FC<GenerationControlsProps> = ({
  fileName,
  promptCount,
  aspectRatio,
  onAspectRatioChange,
  onGenerate,
  onClear,
  onFileChange,
  isLoading,
}) => {
  return (
    <div className="bg-gem-card border border-gem-border rounded-lg p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gem-light-blue">Prompts Loaded</h2>
        <p className="text-gray-400 text-sm">
          Found <span className="font-bold text-gem-teal">{promptCount}</span> prompts in <span className="font-mono bg-gem-deep-blue px-2 py-1 rounded">{fileName}</span>.
        </p>
        <label htmlFor="prompt-file-change" className="mt-3 inline-flex items-center gap-2 bg-gem-border hover:bg-gem-deep-blue text-gem-light-blue font-semibold py-2 px-3 rounded-lg transition-colors duration-200 cursor-pointer text-sm">
          <FileEditIcon className="w-4 h-4" />
          <span>Change File</span>
          <input 
              id="prompt-file-change"
              type="file"
              accept=".txt"
              className="hidden"
              onChange={onFileChange}
          />
        </label>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-400 mb-2">Aspect Ratio</h3>
        <div className="flex bg-gem-deep-blue p-1 rounded-lg">
          {aspectRatios.map(ratio => (
            <button
              key={ratio.value}
              onClick={() => onAspectRatioChange(ratio.value)}
              className={`flex-1 px-3 py-1 text-sm font-semibold rounded-md transition-colors duration-200 ${aspectRatio === ratio.value ? 'bg-gem-light-blue text-gem-deep-blue' : 'text-gray-300 hover:bg-gem-border'}`}
            >
              {ratio.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button
          onClick={onClear}
          className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200"
        >
          Clear All
        </button>
        <button
          onClick={onGenerate}
          disabled={isLoading}
          className="flex-[2] flex items-center justify-center gap-2 bg-gradient-to-r from-gem-teal to-gem-light-blue text-gem-deep-blue font-bold py-2 px-6 rounded-lg transition-transform duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
        >
          <SparklesIcon className="w-5 h-5" />
          {isLoading ? 'Generating...' : `Generate ${promptCount} Images`}
        </button>
      </div>
    </div>
  );
};
