import React from 'react';
import { Spinner } from './Spinner';
import { AlertTriangleIcon } from './icons/AlertTriangleIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { PlusCircleIcon } from './icons/PlusCircleIcon';
import { RetryIcon } from './icons/RetryIcon';

interface ImageCardProps {
  prompt: string;
  imageUrl: string | null;
  error: string | null;
  isProcessing: boolean;
  onAddReference: (imageUrl: string) => void;
  onRetry: () => void;
}

export const ImageCard: React.FC<ImageCardProps> = ({ prompt, imageUrl, error, isProcessing, onAddReference, onRetry }) => {
  const downloadFilename = `nano-banana-${prompt.substring(0, 30).replace(/[^a-zA-Z0-9]/g, '_')}.png`;

  const renderError = () => {
    if (!error) return null;

    let displayError = error;
    try {
        const jsonStartIndex = error.indexOf('{');
        if (jsonStartIndex > -1) {
            const jsonString = error.substring(jsonStartIndex);
            const parsedError = JSON.parse(jsonString);
            if (parsedError.error && parsedError.error.message) {
                displayError = parsedError.error.message;
            }
        }
    } catch (e) { /* ignore parsing errors, use original error string */ }

    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urls = Array.from(displayError.matchAll(urlRegex));
    let textPart = displayError;
    urls.forEach(match => {
        textPart = textPart.replace(match[0], '');
    });
    
    textPart = textPart.replace(/For more information on this error, head to:|To monitor your current usage, head to:/g, '').replace(/[\s,.]+$/g, '').trim();

    return (
        <div className="text-xs text-red-500 text-center w-full px-2 space-y-1">
            <p style={{ wordBreak: 'break-word' }}>{textPart}</p>
            {urls.map((match, index) => {
                const url = match[0].replace(/[.,)]*$/, '');
                let linkText = 'More information';
                if (url.includes('usage')) {
                    linkText = 'Monitor usage';
                } else if (url.includes('rate-limits')) {
                    linkText = 'About rate limits';
                }
                return (
                    <a key={index} href={url} target="_blank" rel="noopener noreferrer" className="underline hover:text-red-300 block">
                        {linkText}
                    </a>
                );
            })}
        </div>
    );
  };


  return (
    <div className={`bg-gem-card border border-gem-border rounded-lg overflow-hidden flex flex-col transition-all duration-300 shadow-lg hover:shadow-gem-light-blue/20 hover:border-gem-light-blue/50 ${isProcessing ? 'animate-pulse-border' : ''}`}>
      <style>{`
        @keyframes pulse-border {
          0%, 100% { border-color: #1a3a5a; } /* gem-border */
          50% { border-color: #00F5D4; } /* gem-teal */
        }
        .animate-pulse-border {
          animation: pulse-border 2s infinite;
        }
        .image-fade-in {
          animation: fadeIn 0.5s ease-in-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
      <div className="aspect-square w-full bg-gem-deep-blue flex items-center justify-center relative group">
        {isProcessing && <Spinner />}
        {!isProcessing && imageUrl && (
          <>
            <img src={imageUrl} alt={prompt} className="w-full h-full object-cover image-fade-in" />
            <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <a
                    href={imageUrl}
                    download={downloadFilename}
                    className="bg-gem-deep-blue/60 p-2 rounded-full text-gray-200 backdrop-blur-sm hover:bg-gem-light-blue hover:text-gem-deep-blue transition-all duration-200"
                    aria-label="Download image"
                    title="Download image"
                >
                    <DownloadIcon className="w-5 h-5" />
                </a>
                <button
                  onClick={() => onAddReference(imageUrl)}
                  className="bg-gem-deep-blue/60 p-2 rounded-full text-gray-200 backdrop-blur-sm hover:bg-gem-light-blue hover:text-gem-deep-blue transition-all duration-200"
                  aria-label="Add as reference"
                  title="Add as reference"
              >
                  <PlusCircleIcon className="w-5 h-5" />
              </button>
            </div>
          </>
        )}
        {!isProcessing && !imageUrl && !error && (
            <div className="text-center text-gray-500 p-4">
                <p>Pending...</p>
            </div>
        )}
        {error && (
            <div className="text-center text-red-400 p-4 flex flex-col items-center justify-center gap-2 w-full">
                <AlertTriangleIcon className="w-8 h-8"/>
                <p className="font-semibold">Image Failed</p>
                {renderError()}
                <button
                  onClick={onRetry}
                  className="mt-2 flex items-center gap-2 bg-red-900/50 hover:bg-red-800/70 text-red-200 font-semibold py-1 px-3 rounded-lg transition-colors duration-200"
                  aria-label="Retry generation"
                >
                  <RetryIcon className="w-4 h-4" />
                  Retry
                </button>
            </div>
        )}
      </div>
      <div className="p-4 flex-grow">
        <p className="text-sm text-gray-300">{prompt}</p>
      </div>
    </div>
  );
};