/**
 * CONSTANTS.TS - CBT LPKB BINA KARYA
 * Nilai konstanta global sistem CBT seperti kategori pelajaran dan tingkatan kesulitan.
 */

export const CBT_CATEGORIES = [
  'TIK',
  'Bahasa Inggris',
  'Bahasa Indonesia',
  'Matematika',
  'Akuntansi',
  'Desain Grafis',
  'Umum'
];

export const QUESTION_DIFFICULTIES = [
  { value: 'easy', label: 'Mudah' },
  { value: 'mid', label: 'Sedang' },
  { value: 'hard', label: 'Sulit' }
];

export const QUESTION_TYPES = [
  { value: 'MCQ', label: 'Pilihan Ganda (Single)' },
  { value: 'MA', label: 'Pilihan Ganda Kompleks' },
  { value: 'TF', label: 'Benar / Salah' },
  { value: 'SA', label: 'Isian Singkat' },
  { value: 'ESSAY', label: 'Uraian / Esai' },
  { value: 'PAIR', label: 'Menjodohkan' },
  { value: 'ORDER', label: 'Mengurutkan' }
];
