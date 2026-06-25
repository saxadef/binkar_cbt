/**
 * ACTIVITYMONITOR.TS - CBT LPKB BINA KARYA
 * Koordinator pemantau aktivitas user gabungan (fullscreen, tab, inspect keys).
 */

import { onFullscreenChange } from './fullscreen';
import { onTabSwitch } from './tabSwitch';
import { preventInspectKeys } from './devTools';
import { disableCopyPasteAndRightClick } from './copyPaste';

/**
 * Menginisialisasi sistem pengamanan penuh pada halaman ujian aktif
 */
export function initializeSecurityEngine(onViolation: (reason: string) => void): () => void {
  const cleanups: Array<() => void> = [];

  // 1. Pantau tab browser ditutup atau dialihkan
  cleanups.push(
    onTabSwitch(() => {
      onViolation('Meninggalkan/memindahkan tab halaman ujian.');
    })
  );

  // 2. Pantau jika keluar dari Fullscreen
  cleanups.push(
    onFullscreenChange((isFull) => {
      if (!isFull) {
        onViolation('Keluar dari mode layar penuh (Fullscreen).');
      }
    })
  );

  // 3. Blokir tombol inspeksi element (F12, dll)
  cleanups.push(preventInspectKeys());

  // 4. Blokir klik kanan & copy paste
  cleanups.push(disableCopyPasteAndRightClick());

  // Return gabungan pembersih event listener
  return () => {
    cleanups.forEach((cleanup) => {
      try {
        cleanup();
      } catch (e) {}
    });
  };
}
