/**
 * HELPERS.TS - CBT LPKB BINA KARYA
 * Fungsi bantuan umum (utility helper functions) untuk sistem CBT.
 */

/**
 * Acak urutan elemen dalam array menggunakan algoritma Fisher-Yates
 */
export function shuffleArray<T>(array: T[]): T[] {
  const cloned = [...array];
  for (let i = cloned.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned;
}

/**
 * Buat ID unik acak dengan prefiks tertentu
 */
export function generateUniqueId(prefix: string): string {
  const timestamp = new Date().getTime();
  const randomSuffix = Math.floor(Math.random() * 1000);
  return `${prefix}_${timestamp}_${randomSuffix}`;
}

/**
 * Salin teks ke papan klip browser
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Gagal menyalin teks:', err);
    return false;
  }
}
