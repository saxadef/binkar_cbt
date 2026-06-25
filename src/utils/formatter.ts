/**
 * FORMATTER.TS - CBT LPKB BINA KARYA
 * Utilitas untuk memformat representasi waktu, tanggal, dan data angka.
 */

/**
 * Format durasi waktu detik menjadi format MM:SS atau HH:MM:SS
 */
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  
  const formattedM = m.toString().padStart(2, '0');
  const formattedS = s.toString().padStart(2, '0');
  
  if (h > 0) {
    return `${h.toString().padStart(2, '0')}:${formattedM}:${formattedS}`;
  }
  return `${formattedM}:${formattedS}`;
}

/**
 * Format tanggal ISO ke format lokal Indonesia (id-ID)
 */
export function formatDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch (e) {
    return isoString;
  }
}
