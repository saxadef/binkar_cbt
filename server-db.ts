/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { User, Admin, Question, QuestionPackage, Exam, ExamSession, SystemLog, Announcement } from './src/types';

// Path penyimpanan file database simulasi lokal
const DB_FILE = path.join(process.cwd(), 'cbt_local_database.json');

// Interface struktur data untuk Database JSON kita
export interface LocalDBSchema {
  users: User[];
  admins: Admin[];
  questions: Question[];
  packages: QuestionPackage[];
  exams: Exam[];
  sessions: ExamSession[];
  logs: SystemLog[];
  announcements: Announcement[];
  packageQuestions: { packageId: string; questionId: string; order?: number }[];
  antiCheat: any[];
}

// Data awal (Seed Data) agar aplikasi tidak kosong saat pertama kali dibuka
const SEED_DATA: LocalDBSchema = {
  antiCheat: [],
  users: [
    { userId: '1001', name: 'Budi Santoso', nickname: 'Budi', role: 'user', status: 'active' },
    { userId: '1002', name: 'Siti Aminah', nickname: 'Siti', role: 'user', status: 'active' },
    { userId: '1003', name: 'Rian Hidayat', nickname: 'Rian', role: 'user', status: 'active' }
  ],
  // ==========================================
  // SEED DATA ADMIN
  // ==========================================
  admins: [],
  packages: [
    { packageId: 'PKG001', name: 'Paket Dasar Komputer', description: 'Kumpulan soal dasar-dasar pengoperasian komputer dan sistem operasi.', category: 'TIK' },
    { packageId: 'PKG002', name: 'Paket Bahasa Inggris Komunikasi', description: 'Kumpulan soal bahasa Inggris sehari-hari untuk komunikasi kerja.', category: 'Bahasa Inggris' }
  ],
  questions: [
    // Soal Pilihan Ganda (MCQ)
    {
      questionId: 'Q001',
      type: 'MCQ',
      text: '<p>Manakah dari perangkat berikut yang termasuk dalam perangkat keras masukan (input device)?</p>',
      options: ['Mouse', 'Monitor', 'Printer', 'Speaker'],
      correctAnswers: ['Mouse'],
      difficulty: 'easy',
      score: 10,
      category: 'TIK',
      materi: 'Hardware',
      packageId: 'PKG001'
    },
    // Soal Pilihan Ganda Jawaban Ganda (MA)
    {
      questionId: 'Q002',
      type: 'MA',
      text: '<p>Pilihlah aplikasi yang berfungsi sebagai web browser (pilih 2 jawaban benar)!</p>',
      options: ['Google Chrome', 'Microsoft Word', 'Mozilla Firefox', 'Adobe Photoshop'],
      correctAnswers: ['Google Chrome', 'Mozilla Firefox'],
      difficulty: 'easy',
      score: 15,
      category: 'TIK',
      materi: 'Software',
      packageId: 'PKG001'
    },
    // Soal Jawaban Singkat (SA)
    {
      questionId: 'Q003',
      type: 'SA',
      text: '<p>Apakah kepanjangan dari RAM pada sistem komputer?</p>',
      options: [],
      correctAnswers: ['Random Access Memory'],
      difficulty: 'mid',
      score: 15,
      category: 'TIK',
      materi: 'Hardware',
      packageId: 'PKG001'
    },
    // Soal Benar / Salah (TF)
    {
      questionId: 'Q004',
      type: 'TF',
      text: '<p>Linux merupakan salah satu contoh sistem operasi komputer yang bersifat open-source (sumber terbuka).</p>',
      options: ['Benar', 'Salah'],
      correctAnswers: ['Benar'],
      difficulty: 'easy',
      score: 10,
      category: 'TIK',
      materi: 'Sistem Operasi',
      packageId: 'PKG001'
    },
    // Soal Menjodohkan (PAIR)
    {
      questionId: 'Q005',
      type: 'PAIR',
      text: '<p>Jodohkan istilah perangkat lunak berikut dengan definisinya yang tepat!</p>',
      options: [
        'A. Microsoft Word == 1. Pengolah Kata',
        'B. Microsoft Excel == 2. Pengolah Angka',
        'C. Microsoft PowerPoint == 3. Media Presentasi'
      ],
      correctAnswers: [
        'A. Microsoft Word == 1. Pengolah Kata',
        'B. Microsoft Excel == 2. Pengolah Angka',
        'C. Microsoft PowerPoint == 3. Media Presentasi'
      ],
      difficulty: 'mid',
      score: 20,
      category: 'TIK',
      materi: 'Software',
      packageId: 'PKG001'
    },
    // Soal Mengurutkan (ORDER)
    {
      questionId: 'Q006',
      type: 'ORDER',
      text: '<p>Urutkan langkah mematikan komputer berbasis Windows dengan benar!</p>',
      options: [
        'Klik tombol Start/Menu',
        'Tutup semua aplikasi yang terbuka',
        'Klik tombol Power',
        'Pilih opsi Shut Down'
      ],
      correctAnswers: [
        'Tutup semua aplikasi yang terbuka',
        'Klik tombol Start/Menu',
        'Klik tombol Power',
        'Pilih opsi Shut Down'
      ],
      difficulty: 'mid',
      score: 15,
      category: 'TIK',
      materi: 'Sistem Operasi',
      packageId: 'PKG001'
    },
    // Soal Esai (ESSAY)
    {
      questionId: 'Q007',
      type: 'ESSAY',
      text: '<p>Jelaskan apa fungsi utama dari sistem operasi pada komputer dan sebutkan 2 contohnya!</p>',
      options: [],
      // Pencocokan kata kunci otomatis untuk koreksi awal (kata_kunci:bobot)
      correctAnswers: ['fungsi:3', 'mengelola:2', 'windows:2.5', 'linux:2.5'],
      difficulty: 'hard',
      score: 15,
      category: 'TIK',
      materi: 'Sistem Operasi',
      packageId: 'PKG001'
    }
  ],
  exams: [
    {
      examId: 'EXM001',
      title: 'Ujian Uji Coba Dasar Komputer (CBT)',
      packageId: 'PKG001',
      mode: 'ujian',
      timer: 30, // 30 Menit
      retake: true,
      scoreVisibility: true,
      historyVisibility: true,
      leaderboardVisibility: true,
      antiCheat: true, // Anti kecurangan aktif
      navigationVisibility: true,
      randomQuestions: false,
      randomAnswers: false,
      difficultyDist: { easy: 40, mid: 40, hard: 20 },
      kkm: 70
    },
    {
      examId: 'EXM002',
      title: 'Latihan Mandiri Mandiri Software Office',
      packageId: 'PKG001',
      mode: 'latihan',
      timer: 15,
      retake: true,
      scoreVisibility: true,
      historyVisibility: true,
      leaderboardVisibility: false,
      antiCheat: false, // Anti kecurangan nonaktif
      navigationVisibility: true,
      randomQuestions: true,
      randomAnswers: true,
      difficultyDist: { easy: 50, mid: 50, hard: 0 },
      kkm: 65
    }
  ],
  sessions: [],
  logs: [
    {
      logId: 'L001',
      userId: 'system',
      username: 'Sistem',
      role: 'system',
      action: 'INITIALIZE',
      timestamp: new Date().toISOString(),
      details: 'Database simulasi sistem CBT LPKB Bina Karya diinisialisasi.'
    }
  ],
  announcements: [
    {
      id: 'ANN001',
      title: 'Selamat Datang di CBT LPKB BINA KARYA',
      content: '<p>Selamat datang di portal Computer Based Test (CBT) LPKB BINA KARYA. Silakan pilih ujian yang tersedia pada dashboard Anda. Selamat mengerjakan dengan jujur!</p>',
      date: new Date().toISOString().split('T')[0],
      active: true
    },
    {
      id: 'ANN002',
      title: 'Aturan Pencegahan Kecurangan (Anti-Cheat)',
      content: '<p>Sistem ini dilengkapi dengan teknologi pendeteksi perpindahan tab, pemicuan layar penuh (fullscreen), dan tombol salin/tempel (copy/paste) yang dinonaktifkan. Pelanggaran 3x berturut-turut akan menyebabkan Anda dikeluarkan dari ujian secara otomatis!</p>',
      date: new Date().toISOString().split('T')[0],
      active: true
    }
  ],
  packageQuestions: [
    { packageId: 'PKG001', questionId: 'Q001', order: 1 },
    { packageId: 'PKG001', questionId: 'Q002', order: 2 },
    { packageId: 'PKG001', questionId: 'Q003', order: 3 },
    { packageId: 'PKG001', questionId: 'Q004', order: 4 },
    { packageId: 'PKG001', questionId: 'Q005', order: 5 },
    { packageId: 'PKG001', questionId: 'Q006', order: 6 },
    { packageId: 'PKG001', questionId: 'Q007', order: 7 }
  ]
};

/**
 * Membaca database lokal dari file JSON.
 * // Berfungsi untuk membaca seluruh data dari file database simulasi lokal
 */
export function readLocalDB(): LocalDBSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      // Jika file database belum ada, buat baru dengan data awal (seed)
      fs.writeFileSync(DB_FILE, JSON.stringify(SEED_DATA, null, 2), 'utf8');
      return SEED_DATA;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const db = JSON.parse(raw);
    
    // Auto-migrate: populate packageQuestions from questions if not exists
    if (!db.packageQuestions) {
      db.packageQuestions = [];
      db.questions.forEach((q: any) => {
        if (q.packageId) {
          db.packageQuestions.push({
            packageId: q.packageId,
            questionId: q.questionId,
            order: q.order
          });
        }
      });
      // Simpan database hasil migrasi
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
    }

    if (!db.antiCheat) {
      db.antiCheat = [];
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
    }
    return db;
  } catch (e) {
    console.error('Gagal membaca database lokal, menggunakan data awal:', e);
    return SEED_DATA;
  }
}

/**
 * Menyimpan data kembali ke database file JSON lokal.
 * // Berfungsi untuk memproses penyimpanan perubahan data agar persisten di server-side
 */
export function writeLocalDB(data: LocalDBSchema): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('Gagal menyimpan perubahan ke database lokal:', e);
  }
}

/**
 * Mencatat aktivitas ke dalam log audit sistem secara lokal.
 * // Berfungsi untuk merekam setiap aktivitas transaksi krusial ke dalam tabel log
 */
export function logAction(userId: string, username: string, role: 'admin' | 'instructor' | 'user' | 'system', action: string, details: string): void {
  const db = readLocalDB();
  const newLog: SystemLog = {
    logId: 'LOG_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    userId,
    username,
    role,
    action: action as any,
    timestamp: new Date().toISOString(),
    details
  };
  db.logs.unshift(newLog); // Tambahkan log di baris paling atas
  // Batasi maksimal 1000 log untuk menghemat space
  if (db.logs.length > 1000) {
    db.logs = db.logs.slice(0, 1000);
  }
  writeLocalDB(db);
}
