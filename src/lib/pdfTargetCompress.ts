/**
 * Targeted PDF compression for scanned hospital reports/prescriptions.
 * Only re-encodes embedded JPEG image streams (/Filter /DCTDecode) so vector
 * text, fonts, page sizes, and page order stay sharp and intact.
 * Runs completely locally in the browser; never touches digitally signed PDFs.
 */
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream } from '@cantoo/pdf-lib';
import { compressJpegBytes, TARGET_UPLOAD_BYTES } from './imageCompress';

const PDF_IMAGE_STEPS: ReadonlyArray<{ maxDim: number; quality: number }> = [
  { maxDim: 1400, quality: 0.65 },
  { maxDim: 1150, quality: 0.50 },
  { maxDim: 950, quality: 0.38 },
  { maxDim: 800, quality: 0.28 },
  { maxDim: 680, quality: 0.22 },
];

function isDigitallySigned(doc: PDFDocument): boolean {
  const sigFlags = doc.catalog.lookupMaybe(PDFName.of('AcroForm'), PDFDict)?.get(PDFName.of('SigFlags'));
  return sigFlags instanceof PDFNumber && sigFlags.asNumber() > 0;
}

function isSingleDctDecode(filter: unknown): boolean {
  if (filter === PDFName.of('DCTDecode')) return true;
  return filter instanceof PDFArray && filter.size() === 1 && filter.get(0) === PDFName.of('DCTDecode');
}

function isJpegImageStream(obj: unknown): obj is PDFRawStream {
  if (!(obj instanceof PDFRawStream)) return false;
  if (obj.dict.get(PDFName.of('Subtype')) !== PDFName.of('Image')) return false;
  // Only re-encode plain single-filter JPEG images; skip JPX, Flate, CCITT, masks, or multi-filter chains.
  if (!isSingleDctDecode(obj.dict.get(PDFName.of('Filter')))) return false;
  if (obj.dict.has(PDFName.of('SMask')) || obj.dict.has(PDFName.of('Mask'))) return false;
  return obj.getContents().byteLength > 8 * 1024;
}

function pageCountMatches(bytes: Uint8Array, expected: number): Promise<boolean> {
  return PDFDocument.load(bytes, { updateMetadata: false })
    .then(d => d.getPageCount() === expected)
    .catch(() => false);
}

/**
 * Try shrinking embedded JPEG streams inside a PDF until total file size is
 * at or below targetBytes (~100 KB). Returns null if no smaller valid copy was produced.
 */
export async function compressPdfImagesToTarget(
  input: Uint8Array,
  targetBytes = TARGET_UPLOAD_BYTES
): Promise<Uint8Array | null> {
  if (input.byteLength <= targetBytes) return null;
  if (typeof document === 'undefined' || typeof createImageBitmap === 'undefined') return null;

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
      let changed = 0;

      for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
        if (!isJpegImageStream(obj)) continue;
        const original = obj.getContents();
        const smaller = await compressJpegBytes(original, step.maxDim, step.quality);
        if (!smaller || smaller.byteLength >= original.byteLength) continue;

        const newDict = obj.dict.clone(doc.context);
        // Update Width/Height metadata when we downscaled the embedded image.
        try {
          const bmp = await createImageBitmap(new Blob([smaller as Uint8Array<ArrayBuffer>], { type: 'image/jpeg' }));
          newDict.set(PDFName.of('Width'), PDFNumber.of(bmp.width));
          newDict.set(PDFName.of('Height'), PDFNumber.of(bmp.height));
          bmp.close();
        } catch {
          continue;
        }
        newDict.set(PDFName.of('Length'), PDFNumber.of(smaller.byteLength));
        newDict.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB'));
        newDict.set(PDFName.of('BitsPerComponent'), PDFNumber.of(8));
        newDict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
        newDict.delete(PDFName.of('DecodeParms'));

        doc.context.assign(ref, PDFRawStream.of(newDict, smaller));
        changed += 1;
      }

      if (changed === 0) return best; // No JPEG images to shrink; stop early.

      const out = await doc.save({ useObjectStreams: true, updateFieldAppearances: false });
      if (out.byteLength < bestSize && (await pageCountMatches(out, expectedPages))) {
        best = out;
        bestSize = out.byteLength;
        if (bestSize <= targetBytes) return best;
      }
    } catch {
      /* Try next compression step or keep best so far. */
    }
  }

  return best;
}
