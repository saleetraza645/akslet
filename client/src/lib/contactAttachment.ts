const targetImageSizeBytes = 2 * 1024 * 1024;
const imageDimensions = [1920, 1440, 1080];
const imageQualities = [0.82, 0.68, 0.54];

export interface ContactImageCompressionResult {
  file: File;
  compressed: boolean;
  message: string;
}

export function formatAttachmentSize(bytes: number): string {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export async function compressContactImage(file: File): Promise<ContactImageCompressionResult> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return { file, compressed: false, message: 'This image format is kept unchanged.' };
  }
  if (file.size <= 256 * 1024) {
    return { file, compressed: false, message: 'Image is already small; sending the original.' };
  }

  let bitmap: ImageBitmap | undefined;
  try {
    if (await hasAnimation(file)) {
      return { file, compressed: false, message: 'Animated images are kept unchanged.' };
    }

    bitmap = await createImageBitmap(file);
    let smallestBlob: Blob | undefined;

    search: for (const maxDimension of imageDimensions) {
      const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image processing is unavailable in this browser.');
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const quality of imageQualities) {
        const blob = await encodeWebp(canvas, quality);
        if (getImageExtension(blob.type) && blob.size < file.size && (!smallestBlob || blob.size < smallestBlob.size)) {
          smallestBlob = blob;
        }
        if (smallestBlob && smallestBlob.size <= targetImageSizeBytes) break search;
      }
    }

    if (!smallestBlob) {
      return { file, compressed: false, message: 'Image could not be reduced; sending the original.' };
    }

    const extension = getImageExtension(smallestBlob.type);
    if (!extension) {
      return { file, compressed: false, message: 'Image could not be reduced; sending the original.' };
    }
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'contact-image';
    const compressedFile = new File([smallestBlob], `${baseName}.${extension}`, {
      type: smallestBlob.type,
      lastModified: file.lastModified,
    });
    return { file: compressedFile, compressed: true, message: 'Image optimized before upload.' };
  } catch {
    return { file, compressed: false, message: 'Image compression was unavailable; sending the original.' };
  } finally {
    bitmap?.close();
  }
}

async function hasAnimation(file: File): Promise<boolean> {
  if (file.type === 'image/gif') return true;
  if (file.type !== 'image/png' && file.type !== 'image/webp') return false;

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (file.type === 'image/png') {
    let offset = 8;
    while (offset + 12 <= bytes.length) {
      const length = readBigEndianLength(bytes, offset);
      const type = readAscii(bytes, offset + 4, 4);
      if (type === 'acTL') return true;
      if (length > bytes.length - offset - 12) break;
      offset += length + 12;
    }
    return false;
  }

  if (readAscii(bytes, 0, 4) !== 'RIFF' || readAscii(bytes, 8, 4) !== 'WEBP') return false;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const length = readLittleEndianLength(bytes, offset + 4);
    const type = readAscii(bytes, offset, 4);
    if (type === 'ANIM' || type === 'ANMF') return true;
    if (length > bytes.length - offset - 8) break;
    offset += length + 8 + (length % 2);
  }
  return false;
}

function readAscii(bytes: Uint8Array, offset: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(offset, offset + length));
}

function readBigEndianLength(bytes: Uint8Array, offset: number): number {
  return bytes[offset] * 0x1000000 + bytes[offset + 1] * 0x10000 + bytes[offset + 2] * 0x100 + bytes[offset + 3];
}

function readLittleEndianLength(bytes: Uint8Array, offset: number): number {
  return bytes[offset] + bytes[offset + 1] * 0x100 + bytes[offset + 2] * 0x10000 + bytes[offset + 3] * 0x1000000;
}

function encodeWebp(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Image encoding failed.'));
    }, 'image/webp', quality);
  });
}

function getImageExtension(mimeType: string): string | undefined {
  if (mimeType === 'image/webp') return 'webp';
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'image/jpeg') return 'jpg';
  return undefined;
}
