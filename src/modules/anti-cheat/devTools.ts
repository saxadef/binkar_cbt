/**
 * DEVTOOLS.TS - CBT LPKB BINA KARYA
 * Mendeteksi penekanan tombol inspeksi Developer Tools (F12, Ctrl+Shift+I).
 */

/**
 * Memantau penekanan tombol pintas inspect element peramban
 */
export function preventInspectKeys(): () => void {
  const handler = (e: KeyboardEvent) => {
    // Blokir F12
    if (e.key === 'F12') {
      e.preventDefault();
    }
    // Blokir Ctrl+Shift+I atau Ctrl+Shift+J atau Ctrl+Shift+C
    if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) {
      e.preventDefault();
    }
    // Blokir Ctrl+U (Source Code view)
    if (e.ctrlKey && e.key === 'u') {
      e.preventDefault();
    }
  };

  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}
