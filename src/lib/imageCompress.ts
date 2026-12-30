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
  { maxDim: 560, quality: 0.22 },
  { maxDim: 480, quality: 0.18 },
];

type DrawableImage = {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
};

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise(resolve => canvas.toBlob(resolve, mime, quality));
}

/**
 * Decode an image Blob using createImageBitmap first, falling back to an
 * HTMLImageElement object URL for browsers/WebViews where createImageBitmap fails.
 */
async function loadDrawableImage(blob: Blob): Promise<DrawableImage> {
  if (typeof createImageBitmap !== 'undefined') {
    try {
      const bitmap = await createImageBitmap(blob);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      /* Fall back to HTMLImageElement below. */
    }
  }

  return new Promise<DrawableImage>((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: () => URL.revokeObjectURL(url),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image'));
    };
    img.src = url;
  });
}

/** Draw an image onto a white-backed canvas scaled to fit inside maxDim, then export as JPEG. */
async function renderJpegBlob(img: DrawableImage, maxDim: number, quality: number): Promise<Blob | null> {
  if (!img.width || !img.height) return null;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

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
  ctx.drawImage(img.source, 0, 0, width, height);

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
  if (typeof document === 'undefined') return null;
  let img: DrawableImage | null = null;
  try {
    img = await loadDrawableImage(new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'image/jpeg' }));
    const blob = await renderJpegBlob(img, maxDim, quality);
    if (!blob || blob.size >= bytes.byteLength) return null;
    return new Uint8Array(await blob.arrayBuffer());
  } catch {
    return null;
  } finally {
    img?.cleanup();
  }
}

/**
 * Encode raw RGBA pixel data (flattened onto a white background) as a resized JPEG.
 * Used when shrinking /FlateDecode images embedded inside PDFs.
 */
export async function compressRawRgbaToJpeg(
  rgba: Uint8ClampedArray<ArrayBuffer>,
  srcWidth: number,
  srcHeight: number,
  maxDim: number,
  quality: number
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  if (typeof document === 'undefined' || srcWidth <= 0 || srcHeight <= 0) return null;
  try {
    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = srcWidth;
    srcCanvas.height = srcHeight;
    const srcCtx = srcCanvas.getContext('2d');
    if (!srcCtx) return null;
    srcCtx.putImageData(new ImageData(rgba, srcWidth, srcHeight), 0, 0);

    const scale = Math.min(1, maxDim / Math.max(srcWidth, srcHeight));
    const width = Math.max(1, Math.round(srcWidth * scale));
    const height = Math.max(1, Math.round(srcHeight * scale));

    const outCanvas = document.createElement('canvas');
    outCanvas.width = width;
    outCanvas.height = height;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return null;
    outCtx.fillStyle = '#FFFFFF';
    outCtx.fillRect(0, 0, width, height);
    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = 'high';
    outCtx.drawImage(srcCanvas, 0, 0, width, height);

    const blob = await canvasToBlob(outCanvas, 'image/jpeg', quality);
    if (!blob) return null;
    return { bytes: new Uint8Array(await blob.arrayBuffer()), width, height };
  } catch {
    return null;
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
  if (originalSize <= targetBytes || typeof document === 'undefined') {
    return { blob: file, mime: kind.mime, ext: kind.ext, originalSize, finalSize: originalSize, compressed: false };
  }

  let img: DrawableImage | null = null;
  try {
    img = await loadDrawableImage(file);
    let smallest: Blob | null = null;

    for (const step of IMAGE_STEPS) {
      const candidate = await renderJpegBlob(img, step.maxDim, step.quality);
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
    img?.cleanup();
  }

  return { blob: file, mime: kind.mime, ext: kind.ext, originalSize, finalSize: originalSize, compressed: false };
}
