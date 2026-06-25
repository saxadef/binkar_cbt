/**
 * FULLSCREEN.TS - CBT LPKB BINA KARYA
 * Modul pemantau dan pemaksa mode layar penuh (fullscreen) selama ujian aktif.
 */

/**
 * Memaksa peramban masuk ke mode fullscreen
 */
export function requestFullscreen(): void {
  const elem = document.documentElement;
  try {
    if (elem.requestFullscreen) {
      elem.requestFullscreen();
    }
  } catch (err) {
    console.error('Gagal masuk mode layar penuh:', err);
  }
}

/**
 * Memantau apakah browser keluar dari mode fullscreen
 */
export function onFullscreenChange(callback: (isFullscreen: boolean) => void): () => void {
  const handler = () => {
    const isFull = !!document.fullscreenElement;
    callback(isFull);
  };

  document.addEventListener('fullscreenchange', handler);
  return () => document.removeEventListener('fullscreenchange', handler);
}
