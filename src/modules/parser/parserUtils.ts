/**
 * PARSERUTILS.TS - CBT LPKB BINA KARYA
 * Fungsi penolong pembersihan data teks HTML hasil pembacaan berkas impor.
 */

/**
 * Menghapus tag HTML tak teratur dari teks soal
 */
export function cleanHtmlText(html: string): string {
  if (!html) return '';
  return html
    .replace(/<o:p><\/o:p>/g, '') // Hapus tag sisa MS Office
    .replace(/&nbsp;/g, ' ')       // Konversi spasi non-breaking
    .trim();
}

/**
 * Deteksi delimiter pilihan ganda (misal memisahkan "A. Opsi" menjadi ["A", "Opsi"])
 */
export function splitOptionDelimiter(optionText: string): { key: string; value: string } {
  const match = optionText.match(/^([A-Ga-g])[\.\)]\s*(.*)/);
  if (match) {
    return { key: match[1].toUpperCase(), value: match[2].trim() };
  }
  return { key: '', value: optionText.trim() };
}
