export interface GeneratedImage {
  prompt: string;
  imageUrl: string | null;
  error: string | null;
}

export interface ReferenceImage {
  file: File;
  base64: string;
  mimeType: string;
}

export type AspectRatio = '1:1' | '16:9' | '9:16';

export interface ToastMessage {
  message: string;
  type: 'success' | 'error';
}
