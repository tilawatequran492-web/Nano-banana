import React from 'react';
import { ReferenceImage } from '../types';
import { XCircleIcon } from './icons/XCircleIcon';

interface ReferenceImageListProps {
  images: ReferenceImage[];
  onImagesChange: (images: ReferenceImage[]) => void;
}

export const ReferenceImageList: React.FC<ReferenceImageListProps> = ({ images, onImagesChange }) => {
  const removeImage = (indexToRemove: number) => {
    onImagesChange(images.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="bg-gem-card border border-gem-border rounded-lg p-4">
      <h3 className="text-base font-semibold text-gray-300 mb-3">Active References ({images.length})</h3>
      {images.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-4">No character references added.</p>
      ) : (
        <div className="flex flex-wrap gap-3">
          {images.map((image, index) => (
            <div key={`${image.file.name}-${index}`} className="relative group">
              <img
                src={URL.createObjectURL(image.file)}
                alt={`Reference ${index + 1}`}
                className="w-16 h-16 object-cover rounded-md border-2 border-gem-border group-hover:border-gem-light-blue/50 transition-colors"
              />
              <button 
                  onClick={() => removeImage(index)}
                  className="absolute -top-2 -right-2 bg-gray-800 rounded-full text-red-500 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                  aria-label="Remove image"
              >
                  <XCircleIcon className="w-6 h-6"/>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
