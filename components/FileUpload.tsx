import React, { useCallback, useState } from 'react';
import { FileTextIcon } from './icons/FileTextIcon';

interface FileUploadProps {
  onFileRead: (content: string, name: string) => void;
  onError: (message: string) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileRead, onError }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = useCallback((files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type === 'text/plain') {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          onFileRead(content, file.name);
        };
        reader.onerror = () => {
          onError("Failed to read the file.");
        };
        reader.readAsText(file);
      } else {
        onError("Invalid file type. Please upload a .txt file.");
      }
    }
  }, [onFileRead, onError]);
  
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    handleFileChange(files);
  };


  return (
    <div className="bg-gem-card border border-gem-border rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gem-light-blue mb-4 flex items-center gap-2">
            <span className="bg-gem-light-blue text-gem-deep-blue rounded-full h-7 w-7 flex items-center justify-center font-bold">2</span>
            Upload Prompts File
        </h2>
        <div 
            className={`w-full p-8 border-2 border-dashed rounded-xl transition-colors duration-300 ${isDragging ? 'border-gem-teal bg-gem-deep-blue' : 'border-gem-border bg-gem-bg'}`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
        <label htmlFor="file-upload" className="flex flex-col items-center justify-center cursor-pointer">
            <FileTextIcon className="w-12 h-12 mb-4 text-gray-500"/>
            <p className="text-lg font-semibold text-gray-300">
            <span className="text-gem-light-blue">Click to upload</span> or drag and drop
            </p>
            <p className="text-sm text-gray-500">a .txt file with your prompts</p>
        </label>
        <input 
            id="file-upload" 
            type="file" 
            accept=".txt" 
            className="hidden" 
            onChange={(e) => handleFileChange(e.target.files)}
        />
        </div>
    </div>
  );
};
