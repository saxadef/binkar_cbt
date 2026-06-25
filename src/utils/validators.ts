/**
 * VALIDATORS.TS - CBT LPKB BINA KARYA
 * Fungsi validator data masukan formulir user dan bank soal.
 */

/**
 * Validasi ID User - minimal 4 digit alfanumerik
 */
export function isValidUserId(userId: string): boolean {
  const cleanId = userId.trim();
  return cleanId.length >= 4 && /^[a-zA-Z0-9]+$/.test(cleanId);
}

/**
 * Validasi Nama Panggilan User (Nickname) - minimal 2 karakter, huruf saja
 */
export function isValidNickname(nickname: string): boolean {
  const cleanNick = nickname.trim();
  return cleanNick.length >= 2 && /^[a-zA-Z]+$/.test(cleanNick);
}

/**
 * Validasi format file impor - pastikan berekstensi .docx atau .xlsx
 */
export function isValidFileExtension(fileName: string, type: 'excel' | 'word'): boolean {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (type === 'excel') {
    return ext === 'xlsx' || ext === 'xls';
  }
  return ext === 'docx' || ext === 'doc';
}
