import React from 'react';
import { GeneratedImage } from '../types';
import { ImageCard } from './ImageCard';
import { ProgressBar } from './ProgressBar';

interface ImageGridProps {
  images: GeneratedImage[];
  isLoading: boolean;
  processingIndex: number | null;
  onAddReference: (imageUrl: string) => void;
  onRetry: (index: number) => void;
}

export const ImageGrid: React.FC<ImageGridProps> = ({ images, isLoading, processingIndex, onAddReference, onRetry }) => {
  const completedCount = images.filter(img => img.imageUrl || img.error).length;

  return (
    <div className="space-y-6">
      <ProgressBar current={completedCount} total={images.length} />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {images.map((image, index) => (
          <ImageCard
            key={index}
            prompt={image.prompt}
            imageUrl={image.imageUrl}
            error={image.error}
            isProcessing={isLoading && processingIndex === index}
            onAddReference={onAddReference}
            onRetry={() => onRetry(index)}
          />
        ))}
      </div>
    </div>
  );
};
