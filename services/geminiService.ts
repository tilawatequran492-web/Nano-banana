
import { GoogleGenAI, Modality } from "@google/genai";
import { AspectRatio } from "../types";

export async function generateImageFromPrompt(
  prompt: string,
  referenceImages: { data: string; mimeType: string }[],
  aspectRatio: AspectRatio
): Promise<string> {
  const API_KEY = process.env.API_KEY;

  if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });

  // If there are no reference images, use Imagen for better control, especially aspect ratio.
  if (referenceImages.length === 0) {
    try {
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/png',
          aspectRatio: aspectRatio,
        },
      });

      if (response.generatedImages && response.generatedImages.length > 0 && response.generatedImages[0].image?.imageBytes) {
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/png;base64,${base64ImageBytes}`;
      }
      
      if (response.promptFeedback?.blockReason) {
        throw new Error(`Request was blocked by Imagen: ${response.promptFeedback.blockReason}`);
      }

      throw new Error("No image data found in Imagen API response.");
    } catch (error) {
        console.error("Error generating image with Imagen:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
        throw new Error(`Failed to generate image with Imagen: ${errorMessage}`);
    }
  }

  // If there are reference images, use gemini-2.5-flash-image.
  const imageParts = referenceImages.map(image => ({
    inlineData: {
      data: image.data,
      mimeType: image.mimeType,
    }
  }));
  
  // Use strong prompt engineering for aspect ratio with gemini-2.5-flash-image
  let instruction: string;
  switch (aspectRatio) {
    case '16:9':
      instruction = "Generate a visually stunning, high-resolution image in a widescreen 16:9 landscape aspect ratio.";
      break;
    case '9:16':
      instruction = "Generate a visually stunning, high-resolution image in a vertical 9:16 portrait aspect ratio.";
      break;
    case '1:1':
    default:
      instruction = "Generate a visually stunning, high-resolution image in a square 1:1 aspect ratio.";
      break;
  }
  const finalPrompt = `${instruction} The scene should depict: ${prompt}`;
  
  const textPart = { text: finalPrompt };

  const parts = [...imageParts, textPart];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
          responseModalities: [Modality.IMAGE],
      },
    });

    const candidates = response.candidates;
    if (candidates && candidates.length > 0 && candidates[0].content?.parts) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData) {
          const base64ImageBytes: string = part.inlineData.data;
          return `data:image/png;base64,${base64ImageBytes}`;
        }
      }
    }
    
    if (response.promptFeedback?.blockReason) {
      throw new Error(`Request was blocked: ${response.promptFeedback.blockReason}`);
    }

    throw new Error("No image data found in API response.");
  } catch (error) {
    console.error("Error generating image with Gemini:", error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    throw new Error(`Failed to generate image: ${errorMessage}`);
  }
}
