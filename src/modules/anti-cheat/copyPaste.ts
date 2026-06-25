/**
 * COPYPASTE.TS - CBT LPKB BINA KARYA
 * Menonaktifkan fungsi klik kanan (context menu) dan salin-tempel (copy, cut, paste) keyboard.
 */

/**
 * Blokir aksi copy, paste, cut, dan klik kanan pada halaman ujian
 */
export function disableCopyPasteAndRightClick(): () => void {
  const preventDefault = (e: Event) => e.preventDefault();
  
  document.addEventListener('copy', preventDefault);
  document.addEventListener('paste', preventDefault);
  document.addEventListener('cut', preventDefault);
  document.addEventListener('contextmenu', preventDefault);

  return () => {
    document.removeEventListener('copy', preventDefault);
    document.removeEventListener('paste', preventDefault);
    document.removeEventListener('cut', preventDefault);
    document.removeEventListener('contextmenu', preventDefault);
  };
}
