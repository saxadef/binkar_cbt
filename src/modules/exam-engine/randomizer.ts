/**
 * RANDOMIZER.TS - CBT LPKB BINA KARYA
 * Pengacak opsi pilihan jawaban (MCQ) guna meminimalisir tindak kecurangan user.
 */

import { shuffleArray } from '../../utils/helpers';

/**
 * Mengacak daftar opsi pilihan ganda secara aman
 */
export function randomizeOptions(options: string[]): string[] {
  if (!options || options.length <= 1) return options;
  return shuffleArray(options);
}
