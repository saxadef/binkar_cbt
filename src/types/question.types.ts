/**
 * QUESTION.TYPES.TS - CBT LPKB BINA KARYA
 * Definisi tipe data untuk soal dan paket soal.
 */

export type QuestionType = 
  | 'MCQ'    // Pilihan Ganda (Multiple Choice)
  | 'MA'     // Jawaban Ganda (Multiple Answer)
  | 'SA'     // Jawaban Singkat (Short Answer)
  | 'ESSAY'  // Esai / Long Answer (Koreksi manual & kata kunci)
  | 'PAIR'   // Menjodohkan (Pair Matching)
  | 'TF'     // Benar / Salah (True False)
  | 'ORDER'; // Mengurutkan (Ordering)

export type QuestionDifficulty = 'easy' | 'mid' | 'hard' | 'unspecified';

export interface Question {
  questionId: string;        // ID Unik Soal
  type: QuestionType;        // Jenis Soal (MCQ, SA, ESSAY, dll)
  text: string;              // Konten Teks Soal (mendukung HTML / Rich Text)
  options: string[];         // Daftar pilihan jawaban (untuk MCQ, MA, PAIR, ORDER)
  correctAnswers: string[];  // Kunci jawaban benar (array string untuk mendukung MA/PAIR/ORDER)
  difficulty: QuestionDifficulty; // Tingkat kesulitan soal
  score?: number;            // Bobot nilai manual untuk soal ini (bisa kosong untuk manual scoring default)
  category: string;          // Kategori (misal: "Matematika", "Bahasa Inggris")
  materi: string;            // Materi pembelajaran terkait
  /** @deprecated Use packageQuestions table instead */
  packageId?: string;        
  /** @deprecated Use packageQuestions table instead */
  packageIds?: string[];     
  mediaUrl?: string;         // URL Media Gambar / Audio jika ada
  mediaType?: 'image' | 'audio' | 'none'; // Jenis media yang dilampirkan
  maxAudioPlays?: number;    // Batas pemutaran audio (untuk listening)
  stimulus?: string;         // Teks Bacaan / Wacana bersayap untuk beberapa soal
  order?: number;            // Urutan soal di dalam paket
}

export interface PackageQuestion {
  relationId: string;
  packageId: string;
  questionId: string;
  createdAt: string;
}

export interface QuestionPackage {
  packageId: string;         // ID Unik Paket Soal
  name: string;              // Nama Paket Soal (misal: "Ujian Akhir Semester Ganjil")
  description: string;       // Deskripsi singkat paket soal
  category: string;          // Kategori Paket
  weightingConfig?: { [type in QuestionType]?: number }; // Konfigurasi bobot per tipe soal
  
  // Konfigurasi Tampilan Ujian
  randomizeQuestions?: boolean; // Acak urutan soal
  randomizeOptions?: boolean;   // Acak urutan pilihan ganda
  showQuestionNumbers?: boolean; // Tampilkan nomor soal
  showOptionLabels?: boolean;    // Tampilkan abjad (A, B, C) di pilihan
}
