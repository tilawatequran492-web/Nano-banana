import React, { useState, useCallback, useRef, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { ImageGrid } from './components/ImageGrid';
import { CharacterUpload } from './components/CharacterUpload';
import { ReferenceImageList } from './components/ReferenceImageList';
import { GenerationControls } from './components/GenerationControls';
import { Toast } from './components/Toast';
import { generateImageFromPrompt } from './services/geminiService';
import { GeneratedImage, ReferenceImage, AspectRatio, ToastMessage } from './types';
import { BananaIcon } from './components/icons/BananaIcon';

const MAX_REF_IMAGES = 10;

const App: React.FC = () => {
  const [prompts, setPrompts] = useState<string[]>([]);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [referenceImages, setReferenceImages] = useState<ReferenceImage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string>('');
  const [processingIndex, setProcessingIndex] = useState<number | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const referenceImagesRef = useRef(referenceImages);
  useEffect(() => {
    referenceImagesRef.current = referenceImages;
  }, [referenceImages]);

  const showToast = (message: string, type: 'success' | 'error', duration = 3000) => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, duration);
  };

  const handleFileRead = useCallback((content: string, name: string) => {
    const parsedPrompts = content
      .split('\n')
      .map(p => p.trim())
      .filter(p => p.length > 0);

    if (parsedPrompts.length === 0) {
      showToast("The uploaded file is empty or contains no valid prompts.", 'error');
      setPrompts([]);
      setGeneratedImages([]);
      setFileName('');
      return;
    }
    
    setPrompts(parsedPrompts);
    setGeneratedImages(parsedPrompts.map(p => ({ prompt: p, imageUrl: null, error: null })));
    setFileName(name);
  }, []);

  const handlePromptFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
        const file = files[0];
        if (file.type === 'text/plain') {
            const reader = new FileReader();
            reader.onload = (event) => {
                const content = event.target?.result as string;
                handleFileRead(content, file.name);
            };
            reader.onerror = () => {
                showToast("Failed to read the file.", 'error');
            };
            reader.readAsText(file);
        } else {
            showToast("Invalid file type. Please upload a .txt file.", 'error');
        }
    }
    if (e.target) e.target.value = '';
  }, [handleFileRead]);

  const runGeneration = async (indices: number[]) => {
    const newImages: GeneratedImage[] = [...generatedImages];
    for (const i of indices) {
      setProcessingIndex(i);
      // Clear previous error before retrying
      if (newImages[i].error) {
        newImages[i].error = null;
        setGeneratedImages([...newImages]);
      }
      try {
        const referenceImageData = referenceImagesRef.current.map(img => ({
          data: img.base64,
          mimeType: img.mimeType,
        }));

        const imageUrl = await generateImageFromPrompt(prompts[i], referenceImageData, aspectRatio);
        newImages[i] = { ...newImages[i], imageUrl, error: null };
        setGeneratedImages([...newImages]);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
        console.error(`Failed to generate image for prompt: "${prompts[i]}"`, err);
        newImages[i] = { ...newImages[i], imageUrl: null, error: errorMessage };
        setGeneratedImages([...newImages]);
      }
    }
  };

  const handleGenerateImages = async () => {
    setIsLoading(true);
    const indicesToGenerate = prompts.map((_, i) => i);
    await runGeneration(indicesToGenerate);
    setProcessingIndex(null);
    setIsLoading(false);
  };

  const handleRetryImage = async (index: number) => {
    setIsLoading(true);
    await runGeneration([index]);
    setProcessingIndex(null);
    setIsLoading(false);
  };

  const handleAddReference = async (imageUrl: string) => {
    if (referenceImages.length >= MAX_REF_IMAGES) {
      showToast(`Cannot add more than ${MAX_REF_IMAGES} reference images.`, 'error');
      return;
    }

    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      const file = new File([blob], `generated-ref-${Date.now()}.png`, { type: blob.type });

      const base64 = imageUrl.split(',')[1];
      if (!base64) throw new Error("Could not extract base64 data from image URL.");
      
      const newReferenceImage: ReferenceImage = { file, base64, mimeType: file.type };

      setReferenceImages(prev => [...prev, newReferenceImage]);
      showToast('Added generated image as a reference!', 'success');
    } catch (e) {
      console.error("Failed to add generated image as reference", e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred";
      showToast(`Could not add image as a reference: ${errorMessage}`, 'error');
    }
  };

  const handleAddReferenceImages = (newImages: ReferenceImage[]) => {
    setReferenceImages(prev => [...prev, ...newImages].slice(0, MAX_REF_IMAGES));
  };
  
  const resetState = () => {
    setPrompts([]);
    setGeneratedImages([]);
    setReferenceImages([]);
    setFileName('');
    setToast(null);
    setIsLoading(false);
    setProcessingIndex(null);
  };

  return (
    <div className="min-h-screen font-sans">
      <main className="container mx-auto p-4 md:p-8">
        {toast && <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}
        <header className="text-center mb-8">
          <div className="flex justify-center items-center gap-4 mb-4">
            <BananaIcon className="w-12 h-12 text-yellow-300" />
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-gem-teal to-gem-light-blue">
              Nano Banana Batch Imager
            </h1>
          </div>
          <p className="text-lg text-gray-400 max-w-3xl mx-auto">
            Use reference images for consistency and a text file of prompts to bring your stories to life.
          </p>
        </header>

        {prompts.length === 0 ? (
          <div className="w-full max-w-4xl mx-auto space-y-8">
            <CharacterUpload onImagesAdd={handleAddReferenceImages} currentImageCount={referenceImages.length} maxImages={MAX_REF_IMAGES} />
            <FileUpload onFileRead={handleFileRead} onError={(msg) => showToast(msg, 'error')} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full max-w-7xl mx-auto">
            <div className="lg:col-span-1 space-y-6">
              <GenerationControls
                fileName={fileName}
                promptCount={prompts.length}
                aspectRatio={aspectRatio}
                onAspectRatioChange={setAspectRatio}
                onGenerate={handleGenerateImages}
                onClear={resetState}
                onFileChange={handlePromptFileChange}
                isLoading={isLoading}
              />
              <CharacterUpload
                onImagesAdd={handleAddReferenceImages}
                currentImageCount={referenceImages.length}
                maxImages={MAX_REF_IMAGES}
                isCompact
              />
              <ReferenceImageList images={referenceImages} onImagesChange={setReferenceImages} />
            </div>

            <div className="lg:col-span-2">
              <ImageGrid 
                images={generatedImages} 
                isLoading={isLoading}
                processingIndex={processingIndex}
                onAddReference={handleAddReference}
                onRetry={handleRetryImage}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
