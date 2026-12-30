/**
 * Client-side photo compression targeting ~100 KB (102,400 bytes) using the
 * browser's native Canvas API. Files never leave the user's device.
 */
export const TARGET_UPLOAD_BYTES = 100 * 1024;

export interface CompressedImageResult {
  blob: Blob;
  mime: 'image/jpeg' | 'image/png';
  ext: 'jpg' | 'png';
  originalSize: number;
  finalSize: number;
  compressed: boolean;
}

const IMAGE_STEPS: ReadonlyArray<{ maxDim: number; quality: number }> = [
  { maxDim: 1600, quality: 0.78 },
  { maxDim: 1400, quality: 0.68 },
  { maxDim: 1200, quality: 0.58 },
  { maxDim: 1024, quality: 0.48 },
  { maxDim: 900, quality: 0.40 },
  { maxDim: 768, quality: 0.32 },
  { maxDim: 640, quality: 0.25 },
];

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise(resolve => canvas.toBlob(resolve, mime, quality));
}

function loadBitmap(blob: Blob): Promise<ImageBitmap> {
  return createImageBitmap(blob);
}

/** Draw an image onto a white-backed canvas scaled to fit inside maxDim, then export as JPEG. */
async function renderJpegBlob(bitmap: ImageBitmap, maxDim: number, quality: number): Promise<Blob | null> {
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // White backdrop ensures transparent PNG scans never render with black backgrounds.
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, width, height);

  return canvasToBlob(canvas, 'image/jpeg', quality);
}

/**
 * Re-encode raw JPEG bytes to a smaller JPEG within maxDim and quality.
 * Used when shrinking oversized scanned images embedded inside PDFs.
 */
export async function compressJpegBytes(
  bytes: Uint8Array,
  maxDim: number,
  quality: number
): Promise<Uint8Array | null> {
  if (typeof document === 'undefined' || typeof createImageBitmap === 'undefined') return null;
  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await loadBitmap(new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'image/jpeg' }));
    const blob = await renderJpegBlob(bitmap, maxDim, quality);
    if (!blob || blob.size >= bytes.byteLength) return null;
    return new Uint8Array(await blob.arrayBuffer());
  } catch {
    return null;
  } finally {
    bitmap?.close();
  }
}

/**
 * Compress a JPG or PNG file down to ~100 KB while preserving readability.
 * Files already at or under targetBytes are uploaded unchanged.
 */
export async function compressImageToTarget(
  file: File,
  kind: { mime: 'image/jpeg' | 'image/png'; ext: 'jpg' | 'png' },
  targetBytes = TARGET_UPLOAD_BYTES
): Promise<CompressedImageResult> {
  const originalSize = file.size;
  if (originalSize <= targetBytes) {
    return { blob: file, mime: kind.mime, ext: kind.ext, originalSize, finalSize: originalSize, compressed: false };
  }
  if (typeof document === 'undefined' || typeof createImageBitmap === 'undefined') {
    return { blob: file, mime: kind.mime, ext: kind.ext, originalSize, finalSize: originalSize, compressed: false };
  }

  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await loadBitmap(file);
    let smallest: Blob | null = null;

    for (const step of IMAGE_STEPS) {
      const candidate = await renderJpegBlob(bitmap, step.maxDim, step.quality);
      if (!candidate) continue;
      if (!smallest || candidate.size < smallest.size) {
        smallest = candidate;
      }
      if (candidate.size <= targetBytes) {
        return {
          blob: candidate,
          mime: 'image/jpeg',
          ext: 'jpg',
          originalSize,
          finalSize: candidate.size,
          compressed: true,
        };
      }
    }

    if (smallest && smallest.size < originalSize) {
      return {
        blob: smallest,
        mime: 'image/jpeg',
        ext: 'jpg',
        originalSize,
        finalSize: smallest.size,
        compressed: true,
      };
    }
  } catch {
    /* Fall back cleanly to original file if decoding fails. */
  } finally {
    bitmap?.close();
  }

  return { blob: file, mime: kind.mime, ext: kind.ext, originalSize, finalSize: originalSize, compressed: false };
}
