/**
 * Targeted PDF compression for scanned hospital reports, prescriptions and
 * screenshots wrapped in PDFs. Re-encodes embedded JPEG (/DCTDecode) AND
 * lossless zlib (/FlateDecode) image streams locally in the browser using
 * native Canvas + DecompressionStream — vector text, fonts, page sizes and
 * page order stay intact, and digitally signed PDFs are never modified.
 */
import { PDFArray, PDFContext, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream } from '@cantoo/pdf-lib';
import { compressJpegBytes, compressRawRgbaToJpeg, TARGET_UPLOAD_BYTES } from './imageCompress';

const PDF_IMAGE_STEPS: ReadonlyArray<{ maxDim: number; quality: number }> = [
  { maxDim: 1400, quality: 0.65 },
  { maxDim: 1150, quality: 0.50 },
  { maxDim: 950, quality: 0.38 },
  { maxDim: 800, quality: 0.28 },
  { maxDim: 680, quality: 0.22 },
  { maxDim: 560, quality: 0.18 },
];

const MIN_IMAGE_STREAM_BYTES = 2 * 1024;

function isDigitallySigned(doc: PDFDocument): boolean {
  const sigFlags = doc.catalog.lookupMaybe(PDFName.of('AcroForm'), PDFDict)?.get(PDFName.of('SigFlags'));
  return sigFlags instanceof PDFNumber && sigFlags.asNumber() > 0;
}

function singleFilterName(dict: PDFDict, context: PDFContext): PDFName | null {
  const filter = context.lookup(dict.get(PDFName.of('Filter')));
  if (filter instanceof PDFName) return filter;
  if (filter instanceof PDFArray && filter.size() === 1) {
    const first = context.lookup(filter.get(0));
    if (first instanceof PDFName) return first;
  }
  return null;
}

function numberValue(dict: PDFDict, context: PDFContext, key: string): number | null {
  const v = context.lookup(dict.get(PDFName.of(key)));
  return v instanceof PDFNumber ? v.asNumber() : null;
}

function colorComponents(dict: PDFDict, context: PDFContext): 1 | 3 | null {
  const cs = context.lookup(dict.get(PDFName.of('ColorSpace')));
  if (cs === PDFName.of('DeviceRGB')) return 3;
  if (cs === PDFName.of('DeviceGray')) return 1;
  if (cs instanceof PDFArray && cs.size() >= 2 && context.lookup(cs.get(0)) === PDFName.of('ICCBased')) {
    const profile = context.lookup(cs.get(1));
    if (profile instanceof PDFRawStream) {
      const n = numberValue(profile.dict, context, 'N');
      if (n === 3 || n === 1) return n;
    }
  }
  return null;
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

/**
 * Undo PNG row predictors (10..15) emitted inside PDF /FlateDecode image streams.
 * Exported for unit testing.
 */
export function unfilterPngRows(data: Uint8Array, width: number, height: number, bpp: number): Uint8Array | null {
  const rowBytes = width * bpp;
  const stride = rowBytes + 1;
  if (data.byteLength < stride * height) return null;
  const out = new Uint8Array(rowBytes * height);

  for (let y = 0; y < height; y++) {
    const filter = data[y * stride];
    const srcStart = y * stride + 1;
    const dstStart = y * rowBytes;
    const prevStart = (y - 1) * rowBytes;

    for (let x = 0; x < rowBytes; x++) {
      const raw = data[srcStart + x];
      const left = x >= bpp ? out[dstStart + x - bpp] : 0;
      const up = y > 0 ? out[prevStart + x] : 0;
      const upLeft = y > 0 && x >= bpp ? out[prevStart + x - bpp] : 0;

      if (filter === 0) out[dstStart + x] = raw;
      else if (filter === 1) out[dstStart + x] = (raw + left) & 0xff;
      else if (filter === 2) out[dstStart + x] = (raw + up) & 0xff;
      else if (filter === 3) out[dstStart + x] = (raw + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) out[dstStart + x] = (raw + paeth(left, up, upLeft)) & 0xff;
      else return null;
    }
  }
  return out;
}

async function inflateBytes(compressed: Uint8Array): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === 'undefined') return null;
  for (const format of ['deflate', 'deflate-raw'] as const) {
    try {
      const ds = new DecompressionStream(format);
      const stream = new Blob([compressed as Uint8Array<ArrayBuffer>]).stream().pipeThrough(ds);
      return new Uint8Array(await new Response(stream).arrayBuffer());
    } catch {
      /* Try deflate-raw fallback next. */
    }
  }
  return null;
}

async function decodeFlatePixels(
  stream: PDFRawStream,
  context: PDFContext,
  width: number,
  height: number,
  components: 1 | 3
): Promise<Uint8Array | null> {
  const bpc = numberValue(stream.dict, context, 'BitsPerComponent') ?? 8;
  if (bpc !== 8) return null;
  const raw = await inflateBytes(stream.getContents());
  if (!raw) return null;

  const decodeParms = context.lookup(stream.dict.get(PDFName.of('DecodeParms')));
  const predictor = decodeParms instanceof PDFDict ? (numberValue(decodeParms, context, 'Predictor') ?? 1) : 1;
  if (predictor >= 10 && predictor <= 15) {
    return unfilterPngRows(raw, width, height, components);
  }
  if (predictor === 1) {
    return raw.byteLength >= width * height * components ? raw.subarray(0, width * height * components) : null;
  }
  return null;
}

async function decodeSoftMaskAlpha(
  dict: PDFDict,
  context: PDFContext,
  width: number,
  height: number
): Promise<Uint8Array | null> {
  if (!dict.has(PDFName.of('SMask'))) return null;
  const smask = context.lookup(dict.get(PDFName.of('SMask')));
  if (!(smask instanceof PDFRawStream)) return null;
  if (singleFilterName(smask.dict, context) !== PDFName.of('FlateDecode')) return null;
  const sw = numberValue(smask.dict, context, 'Width');
  const sh = numberValue(smask.dict, context, 'Height');
  if (sw !== width || sh !== height) return null;
  return decodeFlatePixels(smask, context, width, height, 1);
}

function toRgba(pixels: Uint8Array, width: number, height: number, components: 1 | 3, alpha: Uint8Array | null): Uint8ClampedArray<ArrayBuffer> {
  const count = width * height;
  const buf = new ArrayBuffer(count * 4);
  const rgba = new Uint8ClampedArray(buf);
  for (let i = 0; i < count; i++) {
    const o = i * 4;
    if (components === 3) {
      const s = i * 3;
      rgba[o] = pixels[s];
      rgba[o + 1] = pixels[s + 1];
      rgba[o + 2] = pixels[s + 2];
    } else {
      const g = pixels[i];
      rgba[o] = g;
      rgba[o + 1] = g;
      rgba[o + 2] = g;
    }
    rgba[o + 3] = alpha ? alpha[i] : 255;
  }
  return rgba;
}

function pageCountMatches(bytes: Uint8Array, expected: number): Promise<boolean> {
  return PDFDocument.load(bytes, { updateMetadata: false })
    .then(d => d.getPageCount() === expected)
    .catch(() => false);
}

/**
 * Try shrinking embedded JPEG and FlateDecode image streams inside a PDF until
 * total file size is at or below targetBytes (~100 KB). Returns null if no
 * smaller valid copy was produced.
 */
export async function compressPdfImagesToTarget(
  input: Uint8Array,
  targetBytes = TARGET_UPLOAD_BYTES
): Promise<Uint8Array | null> {
  if (input.byteLength <= targetBytes) return null;
  if (typeof document === 'undefined') return null;

  let expectedPages = 0;
  try {
    const checkDoc = await PDFDocument.load(input, { updateMetadata: false });
    if (isDigitallySigned(checkDoc)) return null;
    expectedPages = checkDoc.getPageCount();
  } catch {
    return null;
  }

  let best: Uint8Array | null = null;
  let bestSize = input.byteLength;

  for (const step of PDF_IMAGE_STEPS) {
    try {
      const doc = await PDFDocument.load(input, { updateMetadata: false });
      const ctx = doc.context;
      const entries = Array.from(ctx.enumerateIndirectObjects());
      let changed = 0;

      for (const [ref, obj] of entries) {
        if (!(obj instanceof PDFRawStream)) continue;
        if (ctx.lookup(obj.dict.get(PDFName.of('Subtype'))) !== PDFName.of('Image')) continue;
        if (obj.dict.has(PDFName.of('Mask'))) continue;
        const original = obj.getContents();
        if (original.byteLength <= MIN_IMAGE_STREAM_BYTES) continue;

        const filter = singleFilterName(obj.dict, ctx);
        let replacement: { bytes: Uint8Array; width: number; height: number } | null = null;

        if (filter === PDFName.of('DCTDecode') && !obj.dict.has(PDFName.of('SMask'))) {
          const smaller = await compressJpegBytes(original, step.maxDim, step.quality);
          if (smaller && smaller.byteLength < original.byteLength) {
            try {
              const bmp = typeof createImageBitmap !== 'undefined'
                ? await createImageBitmap(new Blob([smaller as Uint8Array<ArrayBuffer>], { type: 'image/jpeg' }))
                : null;
              if (bmp) {
                replacement = { bytes: smaller, width: bmp.width, height: bmp.height };
                bmp.close();
              } else {
                const url = URL.createObjectURL(new Blob([smaller as Uint8Array<ArrayBuffer>], { type: 'image/jpeg' }));
                const dims = await new Promise<{ width: number; height: number }>((resolve, reject) => {
                  const im = new Image();
                  im.onload = () => { URL.revokeObjectURL(url); resolve({ width: im.naturalWidth, height: im.naturalHeight }); };
                  im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
                  im.src = url;
                });
                replacement = { bytes: smaller, width: dims.width, height: dims.height };
              }
            } catch {
              replacement = null;
            }
          }
        } else if (filter === PDFName.of('FlateDecode')) {
          const width = numberValue(obj.dict, ctx, 'Width');
          const height = numberValue(obj.dict, ctx, 'Height');
          const components = colorComponents(obj.dict, ctx);
          if (width && height && components) {
            const hasSmask = obj.dict.has(PDFName.of('SMask'));
            const alpha = hasSmask ? await decodeSoftMaskAlpha(obj.dict, ctx, width, height) : null;
            if (!hasSmask || alpha) {
              const pixels = await decodeFlatePixels(obj, ctx, width, height, components);
              if (pixels) {
                const encoded = await compressRawRgbaToJpeg(toRgba(pixels, width, height, components, alpha), width, height, step.maxDim, step.quality);
                if (encoded && encoded.bytes.byteLength < original.byteLength) {
                  replacement = encoded;
                }
              }
            }
          }
        }

        if (!replacement) continue;

        const newDict = obj.dict.clone(ctx);
        newDict.set(PDFName.of('Width'), PDFNumber.of(replacement.width));
        newDict.set(PDFName.of('Height'), PDFNumber.of(replacement.height));
        newDict.set(PDFName.of('Length'), PDFNumber.of(replacement.bytes.byteLength));
        newDict.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB'));
        newDict.set(PDFName.of('BitsPerComponent'), PDFNumber.of(8));
        newDict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
        newDict.delete(PDFName.of('DecodeParms'));
        newDict.delete(PDFName.of('SMask'));

        ctx.assign(ref, PDFRawStream.of(newDict, replacement.bytes));
        changed += 1;
      }

      if (changed === 0) return best;

      const out = await doc.save({ useObjectStreams: true, updateFieldAppearances: false });
      if (out.byteLength < bestSize && (await pageCountMatches(out, expectedPages))) {
        best = out;
        bestSize = out.byteLength;
        if (bestSize <= targetBytes) return best;
      }
    } catch {
      /* Try next compression step or keep best valid copy so far. */
    }
  }

  return best;
}
