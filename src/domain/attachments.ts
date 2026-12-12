import type { MediaAttachment } from '../domain/types';

export interface ProcessedUploadResult {
  attachment: MediaAttachment;
  lifetimeNotice: string;
}

/**
 * Converts a user-selected image file into a compressed JPEG Data URL stored persistently
 * inside localStorage snapshot so completion proofs remain viewable after browser reload.
 * Falls back to a temporary Blob Object URL with a clear explanation if compression fails.
 */
export async function processImageAttachment(
  file: File,
  label: string,
  caption: string,
): Promise<ProcessedUploadResult> {
  const uploadedAtIso = new Date().toISOString();
  const id = `media-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  try {
    const dataUrl = await compressImageToDataUrl(file, 960, 0.72);
    if (dataUrl.length <= 280_000) {
      return {
        attachment: {
          id,
          label,
          url: dataUrl,
          caption: caption || file.name,
          isGeneratedSample: false,
          storageKind: 'persisted_data_url',
          uploadedAtIso,
        },
        lifetimeNotice:
          'Saved persistently in browser storage so this proof stays viewable after reload.',
      };
    }
  } catch {
    // Fallback below
  }

  const objectUrl = URL.createObjectURL(file);
  return {
    attachment: {
      id,
      label,
      url: objectUrl,
      caption: caption || file.name,
      isGeneratedSample: false,
      storageKind: 'temporary_object_url',
      uploadedAtIso,
    },
    lifetimeNotice:
      'Temporary browser preview URL: valid only in this tab until you reload or close the page.',
  };
}

function compressImageToDataUrl(file: File, maxDimension: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No 2D canvas context'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
