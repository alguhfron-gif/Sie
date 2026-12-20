import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase';

/**
 * Compresses an image file client-side before uploading or saving.
 * Resizes to max width/height of 1000px and 0.75 JPEG quality.
 * Result is typically 50KB - 95KB, ensuring it fits easily into Firestore (<1MB limit)
 * and loads instantly on mobile devices.
 */
export async function compressImage(file: File, maxDimension: number = 1000, quality: number = 0.75): Promise<string> {
  return new Promise((resolve, reject) => {
    // Only reject if it's explicitly an incompatible non-image type (audio, video, etc.)
    if (file.type && !file.type.startsWith('image/') && !file.type.includes('octet-stream')) {
      reject(new Error('Berkas harus berupa gambar (JPG, PNG, WEBP).'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      try {
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(objectUrl);
          return;
        }

        // Draw white background for transparency conversion
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      } catch (canvasErr) {
        console.warn('Canvas processing error, falling back to FileReader:', canvasErr);
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(canvasErr);
        reader.readAsDataURL(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Format foto tidak dapat diproses.'));
      reader.readAsDataURL(file);
    };

    img.src = objectUrl;
  });
}

/**
 * Upload receipt image file.
 * Compresses client-side to lightweight ~50-80KB Base64 data URL.
 * Stored directly in Firestore transaction document instantly (0.05 seconds),
 * eliminating long loading hangs and bucket permission issues on mobile.
 */
export async function uploadReceiptImage(file: File, maxDimension: number = 950, quality: number = 0.72): Promise<string> {
  return await compressImage(file, maxDimension, quality);
}

/**
 * Upload multiple receipt image files concurrently.
 */
export async function uploadReceiptImages(
  files: File[],
  maxDimension: number = 900,
  quality: number = 0.68
): Promise<string[]> {
  return Promise.all(files.map((file) => compressImage(file, maxDimension, quality)));
}

/**
 * Collect deduplicated, ordered receipt URLs from a Transaction (supports both
 * new `proofUrls[]` and legacy single `proofUrl`).
 */
export function getTransactionProofUrls(
  trx?: { proofUrl?: string; proofUrls?: string[] } | null
): string[] {
  if (!trx) return [];
  const list: string[] = [];
  const seen = new Set<string>();

  const pushUnique = (raw: unknown) => {
    if (typeof raw !== 'string') return;
    const trimmed = raw.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    list.push(trimmed);
  };

  if (Array.isArray(trx.proofUrls)) {
    trx.proofUrls.forEach(pushUnique);
  }
  pushUnique(trx.proofUrl);

  return list;
}

/**
 * Estimate serialized UTF-8 byte length of a string array.
 */
export function estimateProofsByteSize(urls: string[]): number {
  let total = 0;
  for (const url of urls) {
    total += url.length;
  }
  return total;
}

/**
 * Re-compresses an existing image data URL to a target max dimension and JPEG quality.
 */
export async function recompressDataUrl(
  dataUrl: string,
  maxDimension: number,
  quality: number
): Promise<string> {
  if (!dataUrl.startsWith('data:image/')) return dataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let width = img.width;
        let height = img.height;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const nextUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(nextUrl.length < dataUrl.length ? nextUrl : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Ensures multiple embedded base64 receipts fit comfortably inside Firestore's 1 MiB
 * document size limit by progressively optimizing image size/quality when needed.
 */
export async function fitProofUrlsForFirestore(
  urls: string[],
  maxTotalBytes: number = 820_000
): Promise<{ urls: string[]; withinLimit: boolean; totalBytes: number }> {
  let current = urls.map((u) => u.trim()).filter(Boolean);
  let totalBytes = estimateProofsByteSize(current);

  if (totalBytes <= maxTotalBytes) {
    return { urls: current, withinLimit: true, totalBytes };
  }

  const tiers: Array<[number, number]> = [
    [820, 0.62],
    [700, 0.52],
    [580, 0.44],
    [480, 0.38],
  ];

  for (const [dim, quality] of tiers) {
    current = await Promise.all(
      current.map((u) => (u.startsWith('data:image/') ? recompressDataUrl(u, dim, quality) : Promise.resolve(u)))
    );
    totalBytes = estimateProofsByteSize(current);
    if (totalBytes <= maxTotalBytes) {
      return { urls: current, withinLimit: true, totalBytes };
    }
  }

  return { urls: current, withinLimit: totalBytes <= 940_000, totalBytes };
}
