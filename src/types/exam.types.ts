/**
 * EXAM.TYPES.TS - CBT LPKB BINA KARYA
 * Definisi tipe data untuk ujian dan sesi ujian peserta.
 */

import { QuestionType } from './question.types';

export type ExamMode = 'latihan' | 'ujian';

export interface Exam {
  examId: string;            // ID Unik Ujian
  title: string;             // Judul Ujian
  packageId: string;         // Paket Soal yang digunakan
  mode: ExamMode;            // Mode: 'latihan' atau 'ujian'
  timer: number;             // Durasi ujian dalam menit
  retake: boolean;           // Apakah boleh diulang
  scoreVisibility: boolean;  // Apakah nilai langsung tampil setelah selesai
  historyVisibility: boolean;// Apakah riwayat pengerjaan bisa dilihat user
  leaderboardVisibility: boolean; // Apakah papan peringkat diaktifkan
  antiCheat: boolean;        // Apakah sistem anti-kecurangan diaktifkan
  navigationVisibility: boolean; // Apakah navigasi soal / minimap diaktifkan
  randomQuestions: boolean;  // Apakah urutan soal diacak
  randomAnswers: boolean;    // Apakah pilihan jawaban diacak (khusus MCQ)
  difficultyDist: {          // Distribusi kesulitan jika diacak otomatis (easy%, mid%, hard%)
    easy: number;
    mid: number;
    hard: number;
  };
  kkm: number;               // Kriteria Ketuntasan Minimal (skala 100)
  scheduledStartTime?: string; // Tanggal dan jam mulai ujian (ISO string)
  scheduledEndTime?: string;   // Tanggal dan jam akhir ujian (ISO string)
  weightingConfig?: { [type in QuestionType]?: number }; // Konfigurasi bobot per tipe soal
}

export interface ExamSession {
  sessionId: string;         // ID Unik Sesi Ujian Peserta
  examId: string;            // ID Ujian terkait
  userId: string;            // ID User yang mengerjakan
  username?: string;         // Nama/Username pengguna
  status: 'active' | 'submitted' | 'paused' | 'kicked'; // Status pengerjaan
  startTime: string;         // Waktu mulai ujian (ISO String)
  endTime?: string;          // Waktu submit ujian (ISO String)
  remainingTime: number;     // Sisa waktu pengerjaan dalam detik
  violations: number;        // Jumlah pelanggaran anti-cheat (max 3 sebelum ditendang)
  answers: Record<string, string[]>; // Jawaban user (ID Soal -> Array jawaban pilihan/teks)
  score?: number;            // Nilai akhir (skala 100)
  isCorrected: boolean;      // Apakah esai / jawaban manual sudah dikoreksi guru
  gradedBy?: string;         // Username admin yang mengoreksi
  feedback?: string;         // Catatan korektor
}
