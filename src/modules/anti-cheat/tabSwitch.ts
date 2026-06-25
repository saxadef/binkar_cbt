/**
 * TABSWITCH.TS - CBT LPKB BINA KARYA
 * Mendeteksi perpindahan tab browser atau meminimalkan jendela ujian.
 */

/**
 * Mendeteksi saat pengguna menyembunyikan tab ujian (pindah tab browser)
 */
export function onTabSwitch(callback: () => void): () => void {
  const handler = () => {
    if (document.hidden) {
      callback();
    }
  };

  document.addEventListener('visibilitychange', handler);
  return () => document.removeEventListener('visibilitychange', handler);
}
