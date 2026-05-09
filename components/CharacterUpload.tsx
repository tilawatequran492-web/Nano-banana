import React, { useState, useCallback } from 'react';
import { ReferenceImage } from '../types';
import { ImageIcon } from './icons/ImageIcon';
import { XCircleIcon } from './icons/XCircleIcon';

interface CharacterUploadProps {
  onImagesAdd: (images: ReferenceImage[]) => void;
  currentImageCount: number;
  maxImages: number;
  isCompact?: boolean;
}

export const CharacterUpload: React.FC<CharacterUploadProps> = ({ onImagesAdd, currentImageCount, maxImages, isCompact }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFiles = useCallback((files: FileList | null) => {
    setError(null);
    if (files) {
      if (currentImageCount + files.length > maxImages) {
        setError(`Cannot exceed ${maxImages} reference images.`);
        return;
      }

      const filePromises = Array.from(files).map(file => {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
          setError('Invalid file type. Please upload jpeg, png, or webp files.');
          return Promise.resolve(null);
        }
        return new Promise<ReferenceImage | null>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            const base64 = (e.target?.result as string).split(',')[1];
            if (base64) {
              resolve({ file, base64, mimeType: file.type });
            } else {
              resolve(null);
            }
          };
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(file);
        });
      });

      Promise.all(filePromises).then(results => {
        const successfullyReadImages = results.filter(Boolean) as ReferenceImage[];
        if (successfullyReadImages.length > 0) {
            onImagesAdd(successfullyReadImages);
        }
      });
    }
  }, [currentImageCount, maxImages, onImagesAdd]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
    // Reset the input value to allow re-uploading the same file
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };
  
  const headerContent = (
    <div className={isCompact ? '' : 'mb-4'}>
        <h2 className={`text-xl font-semibold text-gem-light-blue flex items-center gap-2 ${isCompact ? 'mb-1' : 'mb-4'}`}>
            {!isCompact && <span className="bg-gem-light-blue text-gem-deep-blue rounded-full h-7 w-7 flex items-center justify-center font-bold">1</span>}
            Character References <span className="text-sm font-normal text-gray-400">(Optional)</span>
        </h2>
        {!isCompact && <p className="text-gray-400 ml-9 text-sm">Provide up to {maxImages} images for character consistency.</p>}
    </div>
  );

  return (
    <div className="bg-gem-card border border-gem-border rounded-lg p-6">
        {headerContent}
        <div 
            className={`w-full border-2 border-dashed rounded-xl transition-colors duration-300 ${isDragging ? 'border-gem-teal bg-gem-deep-blue' : 'border-gem-border bg-gem-bg'} ${isCompact ? 'p-4' : 'p-8'}`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
            <label htmlFor="image-upload" className={`flex items-center justify-center cursor-pointer ${isCompact ? 'flex-row gap-4' : 'flex-col'}`}>
                <ImageIcon className={`text-gray-500 ${isCompact ? 'w-8 h-8' : 'w-12 h-12 mb-4'}`}/>
                <div className={isCompact ? 'text-left' : 'text-center'}>
                    <p className="font-semibold text-gray-300">
                        <span className="text-gem-light-blue">Click to upload</span> or drag & drop
                    </p>
                    <p className="text-sm text-gray-500">Add up to {maxImages - currentImageCount} more images</p>
                </div>
            </label>
            <input 
                id="image-upload" 
                type="file" 
                accept="image/png, image/jpeg, image/webp" 
                className="hidden" 
                multiple
                onChange={handleFileChange}
                disabled={currentImageCount >= maxImages}
            />
        </div>

        {error && <p className="text-red-400 text-sm mt-2 text-center">{error}</p>}
    </div>
  );
};