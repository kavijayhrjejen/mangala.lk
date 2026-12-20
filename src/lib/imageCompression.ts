import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';

export interface CompressionOptions {
  maxWidthOrHeight?: number;
  maxSizeMB?: number;
  initialQuality?: number;
  /** Optional subtle watermark text (e.g., site name "mangala.lk") drawn onto profile photos */
  watermarkText?: string;
}

export interface CompressedImageResult {
  file: File;
  blob: Blob;
  previewUrl: string;
  originalSizeKB: number;
  compressedSizeKB: number;
  width: number;
  height: number;
}

/**
 * Draws a subtle, semi-transparent anti-screenshot watermark (diagonal center + bottom-right stamp)
 * directly onto the HTML5 Canvas before WebP encoding.
 */
function applyEditorialWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string
) {
  const cleanText = text.trim().toLowerCase();
  if (!cleanText) return;

  // 1. Subtle diagonal center watermark
  ctx.save();
  const diagFontSize = Math.max(16, Math.round(Math.min(width, height) * 0.055));
  ctx.font = `600 ${diagFontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.translate(width / 2, height / 2);
  ctx.rotate((-24 * Math.PI) / 180);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.shadowColor = 'rgba(31, 26, 23, 0.25)';
  ctx.shadowBlur = 4;
  ctx.fillText(cleanText, 0, 0);
  ctx.restore();

  // 2. Neat bottom-right corner stamp
  ctx.save();
  const cornerFontSize = Math.max(11, Math.round(Math.min(width, height) * 0.028));
  ctx.font = `600 ${cornerFontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  const margin = Math.max(10, Math.round(Math.min(width, height) * 0.025));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.shadowColor = 'rgba(31, 26, 23, 0.45)';
  ctx.shadowBlur = 3;
  ctx.fillText(cleanText, width - margin, height - margin);
  ctx.restore();
}

/**
 * Client-side HTML5 Canvas image compression, resizing & optional anti-screenshot watermarking.
 * Converts images to WebP, caps dimensions (default 800px), and iteratively adjusts quality
 * to keep files under 150KB (~50KB-150KB) for Firebase Storage free tier.
 */
export async function compressImageClientSide(
  sourceFile: File,
  options: CompressionOptions = {}
): Promise<CompressedImageResult> {
  const maxDim = options.maxWidthOrHeight ?? 800;
  const maxBytes = (options.maxSizeMB ?? 0.15) * 1024 * 1024;
  const initialQuality = options.initialQuality ?? 0.72;
  const watermarkText = options.watermarkText;

  const originalSizeKB = Math.max(1, Math.round(sourceFile.size / 1024));
  const img = await loadImageFromFile(sourceFile);

  let targetWidth = img.naturalWidth || img.width;
  let targetHeight = img.naturalHeight || img.height;

  if (targetWidth > maxDim || targetHeight > maxDim) {
    if (targetWidth >= targetHeight) {
      targetHeight = Math.round((targetHeight * maxDim) / targetWidth);
      targetWidth = maxDim;
    } else {
      targetWidth = Math.round((targetWidth * maxDim) / targetHeight);
      targetHeight = maxDim;
    }
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not available in this browser.');
  }

  let quality = initialQuality;
  let currentWidth = targetWidth;
  let currentHeight = targetHeight;
  let blob: Blob | null = null;

  for (let attempt = 0; attempt < 7; attempt++) {
    canvas.width = Math.max(64, Math.round(currentWidth));
    canvas.height = Math.max(64, Math.round(currentHeight));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    if (watermarkText) {
      applyEditorialWatermark(ctx, canvas.width, canvas.height, watermarkText);
    }

    blob = await canvasToBlob(canvas, 'image/webp', quality);

    if (blob.size <= maxBytes) {
      break;
    }

    if (quality > 0.36) {
      quality = Math.max(0.32, Number((quality - 0.12).toFixed(2)));
    } else {
      currentWidth *= 0.84;
      currentHeight *= 0.84;
    }
  }

  if (!blob) {
    throw new Error('Failed to compress image.');
  }

  const baseName = sourceFile.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const compressedFile = new File([blob], `${baseName}_${Date.now()}.webp`, {
    type: 'image/webp',
    lastModified: Date.now(),
  });

  const previewUrl = URL.createObjectURL(blob);
  const compressedSizeKB = Math.max(1, Math.round(blob.size / 1024));

  return {
    file: compressedFile,
    blob,
    previewUrl,
    originalSizeKB,
    compressedSizeKB,
    width: canvas.width,
    height: canvas.height,
  };
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode the selected image file.'));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Image encoding failed.'));
      },
      mimeType,
      quality
    );
  });
}

export async function compressAndUploadImage(
  file: File,
  storagePathPrefix: string,
  options: CompressionOptions = {}
): Promise<{ url: string; originalSizeKB: number; compressedSizeKB: number }> {
  const compressed = await compressImageClientSide(file, {
    maxWidthOrHeight: options.maxWidthOrHeight ?? 800,
    maxSizeMB: options.maxSizeMB ?? 0.15,
    initialQuality: options.initialQuality ?? 0.72,
    watermarkText: options.watermarkText,
  });

  const cleanPrefix = storagePathPrefix.replace(/\/+$/, '');
  const storageRef = ref(storage, `${cleanPrefix}/${compressed.file.name}`);

  await uploadBytes(storageRef, compressed.blob, {
    contentType: 'image/webp',
    cacheControl: 'public, max-age=31536000',
  });

  const url = await getDownloadURL(storageRef);
  URL.revokeObjectURL(compressed.previewUrl);

  return {
    url,
    originalSizeKB: compressed.originalSizeKB,
    compressedSizeKB: compressed.compressedSizeKB,
  };
}

/**
 * Upload a compact voice bio audio blob (max ~350KB) to Firebase Storage,
 * falling back to Data URL if Storage bucket rules are not yet deployed.
 */
export async function uploadVoiceBioAudio(
  blob: Blob,
  uid: string
): Promise<{ url: string; sizeKB: number }> {
  const maxBytes = 380 * 1024;
  if (blob.size > maxBytes) {
    throw new Error('Audio bio must be under 380 KB (max 15 seconds).');
  }

  const sizeKB = Math.max(1, Math.round(blob.size / 1024));
  const mime = blob.type || 'audio/webm';
  const ext = mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm';

  try {
    const storageRef = ref(storage, `voiceBios/${uid}/voice_${Date.now()}.${ext}`);
    await uploadBytes(storageRef, blob, {
      contentType: mime,
      cacheControl: 'public, max-age=31536000',
    });
    const url = await getDownloadURL(storageRef);
    return { url, sizeKB };
  } catch {
    // Graceful Data URL fallback if Firebase Storage bucket rules are not yet published
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not read voice note.'));
      reader.readAsDataURL(blob);
    });
    return { url: dataUrl, sizeKB };
  }
}
