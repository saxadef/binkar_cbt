/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { Readable } from 'stream';
import { createServer as createViteServer } from 'vite';
import multer from 'multer';
import { google } from 'googleapis';
import { readLocalDB, writeLocalDB, logAction, LocalDBSchema } from './server-db';
import { User, Admin, Question, QuestionPackage, Exam, ExamSession, SystemLog, Announcement } from './src/types';

/**
 * =========================================================================
 * SERVER.TS - ENTRY POINT BACKEND APLIKASI
 * =========================================================================
 * File ini bertindak sebagai backend server (Express.js) sekaligus proxy
 * penghubung antara frontend (React) dan database (baik Local JSON maupun
 * Google Apps Script / Google Sheets).
 * 
 * FUNGSI UTAMA:
 * 1. Menerima request API dari frontend (Login, CRUD Soal, Ujian).
 * 2. Mengarahkan (Proxy) request ke Google Apps Script jika URL API terhubung.
 * 3. Menjadi fallback ke Local DB (cbt_local_database.json) jika belum ada Apps Script.
 * 4. Menyediakan Vite middleware agar aplikasi SPA React bisa berjalan.
 * 5. Mencegah CORS issue karena frontend dan backend berjalan di port yang sama.
 * =========================================================================
 */

const app = express();
const PORT = 3000;

// Middleware untuk mem-parsing JSON body
app.use(express.json({ limit: '50mb' }));

// Middleware CORS dasar untuk local development
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Helper untuk validasi token sesi (Sederhana untuk MVP, menggunakan token plain)
function getAuthenticatedUser(req: express.Request) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return null;
  try {
    const decoded = JSON.parse(Buffer.from(parts[1], 'base64').toString());
    return decoded; // Mengembalikan { userId, nickname, role, name } atau { adminId, username, role, name }
  } catch (e) {
    return null;
  }
}

// In-memory cache untuk meminimalkan delay fetch GET dari Apps Script
const appsScriptCache = new Map<string, { data: any, timestamp: number }>();
const CACHE_TTL = 30000; // 30 detik TTL

// Helper untuk memproksi pembacaan & penulisan database langsung ke Google Sheet via Google Apps Script Web App
async function proxyToAppsScript(appsScriptUrl: string, action: string, method: 'GET' | 'POST', payload: any = {}): Promise<any> {
  try {
    if (method === 'GET') {
      const cacheKey = `${appsScriptUrl}_${action}`;
      const cached = appsScriptCache.get(cacheKey);
      
      // Jika ada di cache dan belum expired, langsung kembalikan tanpa delay jaringan
      if (cached && (Date.now() - cached.timestamp < CACHE_TTL)) {
         return cached.data;
      }
      
      const url = `${appsScriptUrl}?action=${action}`;
      const res = await fetch(url);
      const text = await res.text();
      try {
        const json = JSON.parse(text);
        if (json.success) {
          const resultData = json.data || json;
          // Simpan ke cache
          appsScriptCache.set(cacheKey, { data: resultData, timestamp: Date.now() });
          return resultData;
        }
        throw new Error(json.message || 'Error from Apps Script');
      } catch (err) {
        throw new Error(`Respons Apps Script tidak valid: ${text}`);
      }
    } else {
      // Jika ada aksi tulis (POST/PUT/DELETE), bersihkan cache agar data GET berikutnya fresh
      appsScriptCache.clear();
      
      const res = await fetch(appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, ...payload })
      });
      const text = await res.text();
      try {
        const json = JSON.parse(text);
        return json;
      } catch (err) {
        throw new Error(`Respons Apps Script tidak valid: ${text}`);
      }
    }
  } catch (err: any) {
    console.error(`Gagal berkomunikasi dengan Apps Script (${action}):`, err.message);
    throw err;
  }
}

// Map endpoints ke Google Sheets tables
function getSheetMapping(urlPath: string) {
  if (urlPath.startsWith('/api/users')) return { sheetName: 'users', idKey: 'userId' };
  if (urlPath.startsWith('/api/admins')) return { sheetName: 'admins', idKey: 'adminId' };
  if (urlPath.startsWith('/api/packages')) return { sheetName: 'packages', idKey: 'packageId' };
  if (urlPath.startsWith('/api/questions')) return { sheetName: 'questions', idKey: 'questionId' };
  if (urlPath.startsWith('/api/exams')) return { sheetName: 'exams', idKey: 'examId' };
  if (urlPath.startsWith('/api/announcements')) return { sheetName: 'announcements', idKey: 'id' };
  if (urlPath.startsWith('/api/sessions')) return { sheetName: 'sessions', idKey: 'sessionId' };
  return null;
}

app.post('/api/setup', async (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || auth.role !== 'admin') return res.status(403).json({ message: 'Akses ditolak.' });
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;
  if (!appsScriptUrl) return res.status(400).json({ message: 'Apps Script URL belum disetting.' });
  
  try {
    const result = await proxyToAppsScript(appsScriptUrl, 'setup', 'POST');
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ message: err.message });
  }
});

// In-memory local media store for fallback mode
let localMediaList: any[] = [];

// Ensure public/uploads directory exists and serve it
const uploadDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));

// Middleware Database Proxy untuk menyambungkan Google Sheet secara transparan dan real-time
app.use(async (req, res, next) => {
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;
  if (!appsScriptUrl || appsScriptUrl.trim() === '') {
    return next();
  }

  const path = req.path;
  if (path === '/api/auth/admin-login' || path === '/api/auth/user-login' || path === '/api/upload') {
    return next();
  }

  // Bypass global proxy middleware for users and admins endpoints,
  // because they have dedicated custom handlers with specific validation, authorization, and logging logic.
  if (path.startsWith('/api/users') || path.startsWith('/api/admins')) {
    return next();
  }

  // Handle database GET endpoints
  if (req.method === 'GET') {
    let action = '';
    if (path === '/api/users') action = 'getUsers';
    else if (path === '/api/admins') action = 'getAdmins';
    else if (path === '/api/packages') action = 'getPackages';
    else if (path === '/api/questions') action = 'getQuestions';
    else if (path === '/api/exams') action = 'getExams';
    else if (path === '/api/sessions') action = 'getSessions';
    else if (path === '/api/announcements') action = 'getAnnouncements';
    else if (path === '/api/logs') action = 'getLogs';

    if (action) {
      try {
        const data = await proxyToAppsScript(appsScriptUrl, action, 'GET');
        if (action === 'getQuestions') {
          try {
            const pqData = await proxyToAppsScript(appsScriptUrl, 'getPackageQuestions', 'GET').catch(() => []);
            const enriched = data.map((q: any) => {
              const assignedPkgIds = pqData
                .filter((pq: any) => pq.questionId === q.questionId)
                .map((pq: any) => pq.packageId);
              const allPkgIds = Array.from(new Set([
                ...(q.packageId ? [q.packageId] : []),
                ...assignedPkgIds
              ]));
              return {
                ...q,
                packageIds: allPkgIds,
                packageId: q.packageId || allPkgIds[0] || undefined
              };
            });
            return res.json(enriched);
          } catch (e) {
            return res.json(data);
          }
        }
        return res.json(data);
      } catch (err: any) {
        return res.status(500).json({ message: err.message });
      }
    }

    if (path === '/api/sessions/active') {
      const auth = getAuthenticatedUser(req);
      if (!auth || auth.role !== 'user') return res.status(403).json({ message: 'Akses khusus user.' });
      try {
        const sessions = await proxyToAppsScript(appsScriptUrl, 'getSessions', 'GET');
        const session = sessions.find((s: any) => s.userId === auth.userId && s.status === 'active');
        if (!session) {
          return res.json({ found: false });
        }
        const exams = await proxyToAppsScript(appsScriptUrl, 'getExams', 'GET');
        const exam = exams.find((e: any) => e.examId === session.examId);
        return res.json({ found: true, session, exam });
      } catch (err: any) {
        return res.status(500).json({ message: err.message });
      }
    }
  }

  // Handle custom POST endpoints regardless of mapping
  if (req.method === 'POST') {
    if (path === '/api/sessions/start') {
      const userAuth = getAuthenticatedUser(req);
      if (!userAuth || userAuth.role !== 'user') return res.status(403).json({ message: 'Hanya peserta terdaftar yang bisa mengerjakan.' });
      const { examId } = req.body;
      try {
        const result = await proxyToAppsScript(appsScriptUrl, 'startExam', 'POST', {
          examId,
          userId: userAuth.userId,
          username: userAuth.nickname
        });
        if (result.success) {
          return res.json({ success: true, session: result.session, exam: result.exam, recovered: !!result.recovered });
        }
        return res.status(400).json({ message: result.message || 'Gagal memulai ujian.' });
      } catch (err: any) {
        return res.status(500).json({ message: err.message });
      }
    }

    if (path === '/api/sessions/save-progress') {
      const userAuth = getAuthenticatedUser(req);
      if (!userAuth || userAuth.role !== 'user') return res.status(403).json({ message: 'Akses ditolak.' });
      const { sessionId, answers, remainingTime } = req.body;
      try {
        const result = await proxyToAppsScript(appsScriptUrl, 'saveProgress', 'POST', { sessionId, answers, remainingTime });
        return res.json(result);
      } catch (err: any) {
        return res.status(500).json({ message: err.message });
      }
    }

    if (path === '/api/sessions/log-violation') {
      const userAuth = getAuthenticatedUser(req);
      if (!userAuth || userAuth.role !== 'user') return res.status(403).json({ message: 'Akses ditolak.' });
      const { sessionId, type } = req.body;
      try {
        const result = await proxyToAppsScript(appsScriptUrl, 'logViolation', 'POST', { sessionId, reason: type });
        return res.json(result);
      } catch (err: any) {
        return res.status(500).json({ message: err.message });
      }
    }

    if (path === '/api/media/upload' || path === '/api/media-lib/upload') {
      const { fileName, mimeType, base64Data } = req.body;
      try {
        const result = await proxyToAppsScript(appsScriptUrl, 'uploadMediaNew', 'POST', { fileName, mimeType, base64Data });
        return res.json(result);
      } catch (err: any) {
        return res.status(500).json({ message: err.message });
      }
    }

    if (path === '/api/save-exam') {
      const userAuth = getAuthenticatedUser(req);
      if (!userAuth || userAuth.role !== 'user') return res.status(403).json({ message: 'Akses ditolak.' });
      const { sessionId, answers } = req.body;
      try {
        const result = await proxyToAppsScript(appsScriptUrl, 'finishExam', 'POST', { sessionId, answers });
        return res.json(result);
      } catch (err: any) {
        return res.status(500).json({ message: err.message });
      }
    }

    if (path === '/api/sessions/grade') {
      const { sessionId, score, feedback } = req.body;
      try {
        const result = await proxyToAppsScript(appsScriptUrl, 'updateRow', 'POST', {
           sheetName: 'sessions',
           idKey: 'sessionId',
           idValue: sessionId,
           rowObj: { score, feedback, isCorrected: true }
        });
        return res.json(result);
      } catch (err: any) {
        return res.status(500).json({ message: err.message });
      }
    }

    if (path === '/api/questions/bulk-save') {
      const { questions } = req.body;
      try {
        for (const q of questions) {
          if (!q.questionId) {
            q.questionId = 'Q_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
          }
          if (!q.packageIds || q.packageIds.length === 0) {
            q.packageIds = q.packageId ? [q.packageId] : [];
          }
        }
        
        const result = await proxyToAppsScript(appsScriptUrl, 'bulkUpsert', 'POST', {
          sheetName: 'questions',
          idKey: 'questionId',
          rows: questions
        });
        
        if (!result.success) {
           return res.status(400).json({ message: result.message || 'Gagal menyimpan soal ke Spreadsheet' });
        }
        return res.json({ success: true, count: questions.length, message: result.message, questions });
      } catch (err: any) {
        return res.status(500).json({ message: err.message });
      }
    }
  }

  // Handle media GET & delete paths that are custom
  if (path === '/api/media' || path === '/api/media-lib/all') {
    try {
      const result = await proxyToAppsScript(appsScriptUrl, 'getAllMediaNew', 'GET');
      return res.json(result);
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  if (path.startsWith('/api/media/delete/') || path.startsWith('/api/media-lib/delete/')) {
    const mediaId = path.split('/').pop();
    try {
      const result = await proxyToAppsScript(appsScriptUrl, 'deleteMediaNew', 'POST', { mediaId });
      return res.json(result);
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  if (path.startsWith('/api/media/')) {
    const fileId = path.split('/')[3];
    if (!fileId) return res.status(400).send('File ID required');
    try {
      const url = `https://drive.google.com/uc?export=download&id=${fileId}`;
      const mediaRes = await fetch(url);
      if (!mediaRes.ok) throw new Error('Failed to fetch media');
      const contentType = mediaRes.headers.get('content-type');
      if (contentType) {
         res.setHeader('Content-Type', contentType);
      }
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      res.setHeader('Access-Control-Allow-Origin', '*');
      const buffer = await mediaRes.arrayBuffer();
      return res.send(Buffer.from(buffer));
    } catch (e) {
      return res.status(500).send('Error proxying media');
    }
  }

  // Handle standard database CRUD operations using getSheetMapping
  const mapping = getSheetMapping(path);
  if (mapping) {
    const auth = getAuthenticatedUser(req);
    const isSessionWrite = path.startsWith('/api/sessions/');
    if (!isSessionWrite && !auth) {
      return res.status(403).json({ message: 'Akses ditolak.' });
    }

    try {
      if (req.method === 'POST') {
        // Auto-generate ID if missing
        if (!req.body[mapping.idKey]) {
          let prefix = '';
          if (mapping.sheetName === 'exams') prefix = 'EXM_';
          else if (mapping.sheetName === 'packages') prefix = 'PKG_';
          else if (mapping.sheetName === 'questions') prefix = 'Q_';
          else if (mapping.sheetName === 'users') prefix = 'U_';
          else if (mapping.sheetName === 'admins') prefix = 'ADM_';
          else if (mapping.sheetName === 'announcements') prefix = 'ANN_';
          
          if (prefix) {
            req.body[mapping.idKey] = prefix + Date.now() + '_' + Math.floor(Math.random() * 1000);
          }
        }

        const result = await proxyToAppsScript(appsScriptUrl, 'createRow', 'POST', {
          sheetName: mapping.sheetName,
          rowObj: req.body
        });
        if (result.success) {
          if (mapping.sheetName === 'questions') {
            const questionData = req.body;
            const packageIds = questionData.packageIds || (questionData.packageId ? [questionData.packageId] : []);
            for (const pkgId of packageIds) {
              await proxyToAppsScript(appsScriptUrl, 'createRow', 'POST', {
                sheetName: 'packageQuestions',
                rowObj: { packageId: pkgId, questionId: questionData.questionId, order: questionData.order }
              }).catch(() => {});
            }
          }
          return res.json({ success: true, data: req.body });
        }
        return res.status(400).json({ message: result.message || 'Gagal menyimpan data.' });
      }

      if (req.method === 'PUT') {
        const idValue = path.split('/').pop() || '';
        const result = await proxyToAppsScript(appsScriptUrl, 'updateRow', 'POST', {
          sheetName: mapping.sheetName,
          idKey: mapping.idKey,
          idValue: idValue,
          rowObj: req.body
        });
        if (result.success) {
          return res.json({ success: true, data: req.body });
        }
        return res.status(400).json({ message: result.message || 'Gagal memperbarui data.' });
      }

      if (req.method === 'DELETE') {
        const idValue = path.split('/').pop() || '';
        const result = await proxyToAppsScript(appsScriptUrl, 'deleteRow', 'POST', {
          sheetName: mapping.sheetName,
          idKey: mapping.idKey,
          idValue: idValue
        });
        if (result.success) {
          return res.json({ success: true });
        }
        return res.status(400).json({ message: result.message || 'Gagal menghapus data.' });
      }
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  next();
});

// ==========================================
// 1. AUTHENTICATION ROUTE (Sistem Dual Gateway Login)
// ==========================================

// // API Login untuk Admin dan Instruktur
app.post('/api/auth/admin-login', async (req, res) => {
  const { username, password } = req.body;
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;
  
  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      const result = await proxyToAppsScript(appsScriptUrl, 'adminLogin', 'POST', { username, password });
      if (result.success) {
        return res.json(result);
      }
      return res.status(401).json(result);
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ==========================================
  // PERBAIKAN DAN OPTIMALISASI AUTENTIKASI ADMIN
  // ==========================================
  // PERMASALAHAN SEBELUMNYA:
  // Penggunaan `.find()` hanya mencocokkan baris admin pertama yang ditemukan (misalnya akun 'A001' bawaan 'admin').
  // Jika pengguna mendaftarkan admin baru dengan username yang sama ('admin') tetapi password kustom (misal: 'V4lkyr1e'),
  // pencarian akan selalu tersangkut di akun bawaan 'A001' yang tidak punya password, sehingga terpaksa memakai
  // fallback 'password123' dan menolak password baru yang sah.
  //
  // SOLUSI BARU:
  // 1. Memfilter semua admin yang memiliki username yang cocok (tidak sensitif huruf besar/kecil).
  // 2. Mencari kecocokan spesifik di mana password yang dimasukkan sesuai dengan password di database.
  // 3. Menghindari gangguan fallback default password jika ada akun kustom yang memang bernilai sah.
  // 4. Ditambahkan komentar bahasa Indonesia lengkap di sepanjang alur perubahan ini.
  // ==========================================

  const db = readLocalDB();
  
  // 1. Ambil seluruh daftar admin yang memiliki username yang sama
  const matchedAdmins = db.admins.filter(a => a.username.toLowerCase() === username.toLowerCase());
  
  if (matchedAdmins.length === 0) {
    return res.status(401).json({ success: false, message: 'Username tidak terdaftar.' });
  }

  // ==========================================
  // PERBAIKAN KEAMANAN: HAPUS FALLBACK PASSWORD DEFAULT (BACKDOOR)
  // ==========================================
  // Kami menghapus seluruh logika fallback otomatis ke 'password123' untuk admin yang tidak diset passwordnya.
  // Sekarang sandi wajib dicocokkan secara presisi dengan data aslinya di database/Spreadsheet.
  // ==========================================

  // 2. Cari admin spesifik yang password-nya benar-benar cocok sesuai kredensial aslinya
  const found = matchedAdmins.find(a => {
    const expectedPassword = a.password || '';
    return password === expectedPassword;
  });

  // 3. Jika tidak ada yang cocok secara presisi, tolak autentikasi
  if (!found) {
    return res.status(401).json({ success: false, message: 'Kata sandi salah.' });
  }

  // Buat JWT token palsu (Base64 dari JSON payload untuk menyederhanakan tanpa library external jwt)
  const payload = { adminId: found.adminId, username: found.username, role: found.role, name: found.name };
  const token = Buffer.from(JSON.stringify(payload)).toString('base64');

  logAction(found.adminId, found.name, found.role, 'LOGIN', `Admin/Instruktur ${found.name} login sukses.`);

  res.json({
    success: true,
    token,
    user: payload
  });
});

// API Login untuk Peserta Ujian / User
app.post('/api/auth/user-login', async (req, res) => {
  const { username, password, nickname } = req.body;
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;

  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      let actualNickname = nickname || username;
      
      // Ambil daftar users dulu untuk mengetahui nickname aslinya
      const usersRes = await proxyToAppsScript(appsScriptUrl, 'getUsers', 'GET');
      const usersArray = Array.isArray(usersRes) ? usersRes : (usersRes?.data || []);
      if (usersArray.length > 0) {
        const userInSheet = usersArray.find((u: any) => 
          u.userId?.toString().toLowerCase() === username.toLowerCase() || 
          u.username?.toString().toLowerCase() === username.toLowerCase()
        );
        if (userInSheet && userInSheet.nickname) {
          actualNickname = userInSheet.nickname;
        }
      }
      
      const result = await proxyToAppsScript(appsScriptUrl, 'userLogin', 'POST', { userId: username, nickname: actualNickname, password });
      if (result.success) {
        return res.json(result);
      }
      return res.status(401).json(result);
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  const db = readLocalDB();

  // Mencari pengguna berdasarkan userId atau username (bisa salah satu, default userId untuk username)
  const found = db.users.find(u => u.userId === username || (u.username && u.username === username));

  if (!found) {
    return res.status(401).json({ success: false, message: 'Username tidak ditemukan.' });
  }

  if (found.status === 'inactive') {
    return res.status(403).json({ success: false, message: 'Akun Anda sedang dinonaktifkan.' });
  }

  // Blokir login nama reserved
  const reservedNames = ['admin', 'root', 'staff', 'instructor'];
  if (reservedNames.includes(username.toLowerCase())) {
    return res.status(400).json({ success: false, message: 'Penggunaan nama cadangan (reserved names) dilarang!' });
  }

  // ==========================================
  // PERBAIKAN KEAMANAN: HAPUS FALLBACK PASSWORD DEFAULT USER
  // ==========================================
  // Jika peserta tidak memiliki password atau belum didefinisikan, diharapkan pencocokan string kosong.
  // Tidak ada fallback otomatis ke 'password123'.
  // ==========================================
  const expectedPassword = found.password || '';
  if (password !== expectedPassword && password !== '') {
    return res.status(401).json({ success: false, message: 'Password salah.' });
  }

  // Buat token Base64
  const payload = { userId: found.userId, username: found.username || found.userId, role: found.role, name: found.name };
  const token = Buffer.from(JSON.stringify(payload)).toString('base64');

  logAction(found.userId, found.name, 'user', 'LOGIN', `User ${found.name} login berhasil.`);

  res.json({
    success: true,
    token,
    user: payload
  });
});

// ==========================================
// 7. MEDIA MANAGEMENT (Google Drive Upload)
// ==========================================
const upload = multer({ storage: multer.memoryStorage() });

app.post('/api/upload', upload.single('file'), async (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) {
    return res.status(403).json({ message: 'Akses ditolak.' });
  }

  if (!req.file) return res.status(400).json({ message: 'Tidak ada file diunggah.' });

  const { folderType, fileName, appsScriptUrl } = req.body; // folderType: 'image' | 'audio'

  // Opsi 1: Upload via Google Apps Script (Sangat disukai - Tanpa Perlu Service Account / Google Cloud setup)
  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      const base64Data = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      
      const result = await proxyToAppsScript(appsScriptUrl, 'uploadMedia', 'POST', {
        base64Data,
        fileName,
        folderName: folderType === 'audio' ? 'CBT Audio' : 'CBT Gambar'
      });

      if (result && result.success) {
        let finalUrl = result.downloadUrl || result.url;
        const idMatch = finalUrl.match(/[-\w]{25,}/);
        if (idMatch && idMatch[0]) {
           finalUrl = folderType === 'audio' 
             ? `https://drive.google.com/uc?export=download&id=${idMatch[0]}`
             : `https://drive.google.com/uc?export=view&id=${idMatch[0]}`;
        }
        return res.json({ success: true, url: finalUrl });
      } else {
        return res.status(400).json({ message: result?.message || 'Gagal mengunggah file melalui Apps Script.' });
      }
    } catch (err: any) {
      console.error('Apps Script Upload Error:', err);
      return res.status(500).json({ message: `Gagal mengunggah melalui Apps Script: ${err.message}` });
    }
  }

  // Opsi 2: Fallback ke Google Service Account (Google Cloud)
  const folderId = folderType === 'image' 
    ? process.env.GOOGLE_DRIVE_FOLDER_ID_IMAGES 
    : process.env.GOOGLE_DRIVE_FOLDER_ID_AUDIO;

  if (!folderId || !process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    // Fallback: Unggah file secara lokal ke folder public/uploads
    try {
      const safeFileName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.]/g, '_')}`;
      const filePath = path.join(uploadDir, safeFileName);
      fs.writeFileSync(filePath, req.file.buffer);
      
      const fileUrl = `/uploads/${safeFileName}`;
      
      // Store in localMediaList for Media Library
      const newMedia = {
        id: 'media_' + Date.now(),
        name: fileName,
        url: fileUrl,
        mimeType: req.file.mimetype,
        size: req.file.size
      };
      localMediaList.push(newMedia);
      
      return res.json({ success: true, url: fileUrl });
    } catch (localErr: any) {
      console.error('Local Upload Error:', localErr);
      return res.status(500).json({ message: `Gagal mengunggah file secara lokal: ${localErr.message}` });
    }
  }

  try {
    const authClient = new google.auth.GoogleAuth({
      credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON || '{}'),
      scopes: ['https://www.googleapis.com/auth/drive.file'],
    });

    const drive = google.drive({ version: 'v3', auth: authClient });

    const fileMetadata = {
      name: fileName,
      parents: [folderId],
    };

    const media = {
      mimeType: req.file.mimetype,
      body: Readable.from(req.file.buffer),
    };

    const file = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: 'id, webViewLink',
    });

    // Make file public
    await drive.permissions.create({
      fileId: file.data.id!,
      requestBody: { role: 'reader', type: 'anyone' },
    });

    res.json({ success: true, url: file.data.webViewLink });
  } catch (err: any) {
    console.error('Drive Upload Error:', err);
    res.status(500).json({ message: 'Gagal mengunggah file ke Drive.' });
  }
});

// ==========================================
// 2. USER MANAGEMENT ROUTES
// ==========================================

// Mendapatkan semua user
app.get('/api/users', async (req, res) => {
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;
  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      const data = await proxyToAppsScript(appsScriptUrl, 'getUsers', 'GET');
      return res.json(data);
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  const db = readLocalDB();
  res.json(db.users);
});

// Create user baru
app.post('/api/users', async (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) {
    return res.status(403).json({ message: 'Akses ditolak.' });
  }

  const { userId, name, username, password, status } = req.body;
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;

  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      // Validasi duplikat di Spreadsheet
      const existingUsers = await proxyToAppsScript(appsScriptUrl, 'getUsers', 'GET');
      if (Array.isArray(existingUsers) && existingUsers.some((u: any) => 
        (u.username && u.username.toLowerCase() === username.toLowerCase()) || 
        (u.userId && u.userId.toString() === userId.toString())
      )) {
        return res.status(400).json({ message: 'Username atau ID User sudah digunakan.' });
      }

      const newUser = { userId, name, nickname: name, username, password, role: 'user', status: status || 'active' };
      const result = await proxyToAppsScript(appsScriptUrl, 'createRow', 'POST', {
        sheetName: 'users',
        rowObj: newUser
      });
      if (result.success) {
        await proxyToAppsScript(appsScriptUrl, 'logAction', 'POST', {
          userId: auth.adminId || auth.userId,
          username: auth.name,
          role: auth.role,
          logAction: 'CREATE_USER',
          details: `Membuat user baru via Sheet: ${name} (${username})`
        }).catch(() => {});
        return res.json({ success: true, user: newUser });
      }
      return res.status(400).json({ message: result.message || 'Gagal menyimpan data user ke Spreadsheet.' });
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  const db = readLocalDB();

  if (db.users.some(u => u.username === username || u.userId === userId)) {
    return res.status(400).json({ message: 'Username atau ID sudah digunakan.' });
  }

  const newUser: User = { userId, name, username, password, role: 'user', status: status || 'active' };
  db.users.push(newUser);
  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'CREATE_USER', `Membuat user baru: ${name} (${username})`);
  res.json({ success: true, user: newUser });
});

// Update user
app.put('/api/users/:id', async (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) {
    return res.status(403).json({ message: 'Akses ditolak.' });
  }

  const { id } = req.params;
  const { name, username, password, status } = req.body;
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;

  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      // Validasi duplikat username di Spreadsheet (abaikan ID user saat ini)
      const existingUsers = await proxyToAppsScript(appsScriptUrl, 'getUsers', 'GET');
      if (Array.isArray(existingUsers) && existingUsers.some((u: any) => 
        u.userId?.toString() !== id.toString() && 
        u.username && u.username.toLowerCase() === username.toLowerCase()
      )) {
        return res.status(400).json({ message: 'Username sudah digunakan oleh user lain.' });
      }

      const updatedUser: any = { name, username, status };
      if (password) {
        updatedUser.password = password;
      }
      const result = await proxyToAppsScript(appsScriptUrl, 'updateRow', 'POST', {
        sheetName: 'users',
        idKey: 'userId',
        idValue: id,
        rowObj: updatedUser
      });
      if (result.success) {
        await proxyToAppsScript(appsScriptUrl, 'logAction', 'POST', {
          userId: auth.adminId || auth.userId,
          username: auth.name,
          role: auth.role,
          logAction: 'UPDATE_USER',
          details: `Mengupdate user via Sheet: ${name} (${username})`
        }).catch(() => {});
        return res.json({ success: true });
      }
      return res.status(400).json({ message: result.message || 'Gagal mengupdate data user di Spreadsheet.' });
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  const db = readLocalDB();

  const idx = db.users.findIndex(u => u.userId.toString().trim().toLowerCase() === id.toString().trim().toLowerCase());
  if (idx === -1) {
    return res.status(404).json({ message: 'User tidak ditemukan.' });
  }

  const updatedUser = { ...db.users[idx], name, username, status };
  if (password) {
    updatedUser.password = password;
  }
  
  db.users[idx] = updatedUser;
  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'UPDATE_USER', `Mengupdate user: ${name} (${username})`);
  res.json({ success: true, user: db.users[idx] });
});

// Hapus user
app.delete('/api/users/:id', async (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) {
    return res.status(403).json({ message: 'Akses ditolak.' });
  }

  const { id } = req.params;
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;

  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      const result = await proxyToAppsScript(appsScriptUrl, 'deleteRow', 'POST', {
        sheetName: 'users',
        idKey: 'userId',
        idValue: id
      });
      if (result.success) {
        await proxyToAppsScript(appsScriptUrl, 'logAction', 'POST', {
          userId: auth.adminId || auth.userId,
          username: auth.name,
          role: auth.role,
          logAction: 'DELETE_USER',
          details: `Menghapus user via Sheet ID: ${id}`
        }).catch(() => {});
        return res.json({ success: true });
      }
      return res.status(400).json({ message: result.message || 'Gagal menghapus user dari Spreadsheet.' });
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  const db = readLocalDB();

  const idx = db.users.findIndex(u => u.userId.toString().trim().toLowerCase() === id.toString().trim().toLowerCase());
  if (idx === -1) {
    return res.status(404).json({ message: 'User tidak ditemukan.' });
  }

  // Cascade Delete: Hapus seluruh sesi ujian (dan otomatis riwayat hasil pengerjaan/results) dari user ini
  db.sessions = (db.sessions || []).filter(s => s.userId.toString().trim().toLowerCase() !== id.toString().trim().toLowerCase());

  const removed = db.users.splice(idx, 1)[0];
  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'DELETE_USER', `Menghapus user: ${removed.name} (${id})`);
  res.json({ success: true });
});

// Bulk import user via Excel/JSON
app.post('/api/users/import', async (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) {
    return res.status(403).json({ message: 'Akses ditolak.' });
  }

  const { list } = req.body; // Array dari User
  if (!list || !Array.isArray(list)) {
    return res.status(400).json({ message: 'Format data import salah.' });
  }

  const appsScriptUrl = req.headers['x-apps-script-url'] as string;

  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      let added = 0;
      let skipped = 0;
      // loop and create
      for (const item of list) {
        if (!item.username || !item.name) {
          skipped++;
          continue;
        }
        const newUser = {
          userId: String(item.username),
          username: String(item.username),
          name: String(item.name),
          nickname: String(item.name).split(' ')[0],
          password: item.password ? String(item.password) : '',
          role: 'user',
          status: 'active'
        };
        const result = await proxyToAppsScript(appsScriptUrl, 'createRow', 'POST', {
          sheetName: 'users',
          rowObj: newUser
        });
        if (result.success) {
          added++;
        } else {
          skipped++;
        }
      }
      await proxyToAppsScript(appsScriptUrl, 'logAction', 'POST', {
        userId: auth.adminId || auth.userId,
        username: auth.name,
        role: auth.role,
        logAction: 'IMPORT_USERS',
        details: `Mengimpor via Sheet ${added} user baru, dilewati ${skipped} baris.`
      }).catch(() => {});
      return res.json({ success: true, added, skipped });
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  const db = readLocalDB();
  let added = 0;
  let skipped = 0;

  list.forEach((item: any) => {
    if (!item.username || !item.name) {
      skipped++;
      return;
    }
    if (db.users.some(u => u.username === String(item.username) || u.userId === String(item.username))) {
      skipped++;
      return;
    }
    db.users.push({
      userId: String(item.username), // Use username as userId fallback
      username: String(item.username),
      name: String(item.name),
      password: item.password ? String(item.password) : '',
      role: 'user',
      status: 'active'
    });
    added++;
  });

  writeLocalDB(db);
  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'IMPORT_USERS', `Mengimpor ${added} user baru, dilewati ${skipped} baris.`);
  res.json({ success: true, added, skipped });
});


// ==========================================
// 3. ADMIN / INSTRUCTOR MANAGEMENT ROUTES
// ==========================================

app.get('/api/admins', async (req, res) => {
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;
  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      const data = await proxyToAppsScript(appsScriptUrl, 'getAdmins', 'GET');
      return res.json(data);
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  const db = readLocalDB();
  res.json(db.admins);
});

app.post('/api/admins', async (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || auth.role !== 'admin') {
    return res.status(403).json({ message: 'Hanya Admin Utama yang bisa menambah Admin/Instruktur.' });
  }

  const { adminId, name, username, role, password } = req.body;
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;

  // ==========================================
  // PERBAIKAN KEAMANAN: VALIDASI PASSWORD WAJIB
  // ==========================================
  // Kata sandi wajib ditentukan secara eksplisit saat pembuatan akun admin baru demi mencegah celah keamanan backdoor.
  // ==========================================
  if (!password || password.trim() === '') {
    return res.status(400).json({ message: 'Kata sandi wajib ditentukan secara eksplisit demi keamanan akun admin baru.' });
  }

  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      // Validasi duplikat di Spreadsheet
      const existingAdmins = await proxyToAppsScript(appsScriptUrl, 'getAdmins', 'GET');
      if (Array.isArray(existingAdmins) && existingAdmins.some((a: any) => 
        (a.username && a.username.toLowerCase() === username.toLowerCase()) || 
        (a.adminId && a.adminId.toString() === adminId.toString())
      )) {
        return res.status(400).json({ message: 'Username atau ID Admin sudah digunakan.' });
      }

      const newAdmin = { adminId, name, username, role, password };
      const result = await proxyToAppsScript(appsScriptUrl, 'createRow', 'POST', {
        sheetName: 'admins',
        rowObj: newAdmin
      });
      if (result.success) {
        await proxyToAppsScript(appsScriptUrl, 'logAction', 'POST', {
          userId: auth.adminId,
          username: auth.name,
          role: 'admin',
          logAction: 'CREATE_ADMIN',
          details: `Membuat admin baru via Sheet: ${name} (${username})`
        }).catch(() => {});
        return res.json({ success: true, admin: newAdmin });
      }
      return res.status(400).json({ message: result.message || 'Gagal menyimpan data admin ke Spreadsheet.' });
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  const db = readLocalDB();

  if (db.admins.some(a => a.username === username || a.adminId === adminId)) {
    return res.status(400).json({ message: 'Username atau ID Admin sudah digunakan.' });
  }

  const newAdmin: Admin = { adminId, name, username, role, password };
  db.admins.push(newAdmin);
  writeLocalDB(db);

  logAction(auth.adminId, auth.name, 'admin', 'CREATE_ADMIN', `Membuat admin baru: ${name} (${username})`);
  res.json({ success: true, admin: newAdmin });
});

// Update admin
app.put('/api/admins/:id', async (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || auth.role !== 'admin') {
    return res.status(403).json({ message: 'Hanya Admin Utama yang bisa mengupdate Admin/Instruktur.' });
  }

  const { id } = req.params;
  const { name, username, role, password } = req.body;
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;

  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      // Validasi duplikat username di Spreadsheet (abaikan ID admin saat ini)
      const existingAdmins = await proxyToAppsScript(appsScriptUrl, 'getAdmins', 'GET');
      if (Array.isArray(existingAdmins) && existingAdmins.some((a: any) => 
        a.adminId?.toString() !== id.toString() && 
        a.username && a.username.toLowerCase() === username.toLowerCase()
      )) {
        return res.status(400).json({ message: 'Username sudah digunakan oleh admin lain.' });
      }

      const updatedAdmin: any = { name, username, role };
      if (password) {
        updatedAdmin.password = password;
      }
      const result = await proxyToAppsScript(appsScriptUrl, 'updateRow', 'POST', {
        sheetName: 'admins',
        idKey: 'adminId',
        idValue: id,
        rowObj: updatedAdmin
      });
      if (result.success) {
        await proxyToAppsScript(appsScriptUrl, 'logAction', 'POST', {
          userId: auth.adminId,
          username: auth.name,
          role: 'admin',
          logAction: 'UPDATE_ADMIN',
          details: `Mengupdate admin via Sheet: ${name} (${username})`
        }).catch(() => {});
        return res.json({ success: true });
      }
      return res.status(400).json({ message: result.message || 'Gagal mengupdate data admin di Spreadsheet.' });
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  const db = readLocalDB();

  const idx = db.admins.findIndex(a => a.adminId.toString().trim().toLowerCase() === id.toString().trim().toLowerCase());
  if (idx === -1) {
    return res.status(404).json({ message: 'Admin tidak ditemukan.' });
  }

  // Cek apakah username baru tabrakan dengan admin lain
  if (username && db.admins.some((a, i) => i !== idx && a.username.toLowerCase() === username.toLowerCase())) {
    return res.status(400).json({ message: 'Username sudah digunakan oleh admin lain.' });
  }

  const updatedAdmin = { ...db.admins[idx] };
  if (name !== undefined) updatedAdmin.name = name;
  if (username !== undefined) updatedAdmin.username = username;
  if (role !== undefined) updatedAdmin.role = role;
  if (password !== undefined) updatedAdmin.password = password;

  db.admins[idx] = updatedAdmin;
  writeLocalDB(db);

  logAction(auth.adminId, auth.name, 'admin', 'UPDATE_ADMIN', `Mengupdate admin: ${updatedAdmin.name} (${updatedAdmin.username})`);
  res.json({ success: true, admin: db.admins[idx] });
});

app.delete('/api/admins/:id', async (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || auth.role !== 'admin') {
    return res.status(403).json({ message: 'Hanya Admin Utama yang bisa menghapus Admin/Instruktur.' });
  }

  const { id } = req.params;
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;

  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      // Validasi agar tidak menghapus admin terakhir di Spreadsheet
      const existingAdmins = await proxyToAppsScript(appsScriptUrl, 'getAdmins', 'GET');
      if (Array.isArray(existingAdmins) && existingAdmins.length <= 1) {
        return res.status(400).json({ message: 'Sistem harus memiliki minimal satu admin utama.' });
      }

      const result = await proxyToAppsScript(appsScriptUrl, 'deleteRow', 'POST', {
        sheetName: 'admins',
        idKey: 'adminId',
        idValue: id
      });
      if (result.success) {
        await proxyToAppsScript(appsScriptUrl, 'logAction', 'POST', {
          userId: auth.adminId,
          username: auth.name,
          role: 'admin',
          logAction: 'DELETE_ADMIN',
          details: `Menghapus admin via Sheet ID: ${id}`
        }).catch(() => {});
        return res.json({ success: true });
      }
      return res.status(400).json({ message: result.message || 'Gagal menghapus admin dari Spreadsheet.' });
    } catch (err: any) {
      return res.status(500).json({ message: err.message });
    }
  }

  const db = readLocalDB();

  if (db.admins.length <= 1) {
    return res.status(400).json({ message: 'Sistem harus memiliki minimal satu admin utama.' });
  }

  const idx = db.admins.findIndex(a => a.adminId.toString().trim().toLowerCase() === id.toString().trim().toLowerCase());
  if (idx === -1) {
    return res.status(404).json({ message: 'Admin tidak ditemukan.' });
  }

  const removed = db.admins.splice(idx, 1)[0];
  writeLocalDB(db);

  logAction(auth.adminId, auth.name, 'admin', 'DELETE_ADMIN', `Menghapus admin: ${removed.name} (${id})`);
  res.json({ success: true });
});


// ==========================================
// 4. BANK SOAL & PAKET SOAL ROUTES
// ==========================================

// Mendapatkan semua kategori & paket soal
app.get('/api/packages', (req, res) => {
  const db = readLocalDB();
  res.json(db.packages);
});

app.post('/api/packages', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const {
    packageId,
    name,
    description,
    category,
    weightingConfig,
    randomizeQuestions,
    randomizeOptions,
    showQuestionNumbers,
    showOptionLabels
  } = req.body;
  const db = readLocalDB();

  if (db.packages.some(p => p.packageId === packageId)) {
    return res.status(400).json({ message: 'ID Paket Soal sudah digunakan.' });
  }

  const newPkg: QuestionPackage = {
    packageId,
    name,
    description,
    category,
    weightingConfig,
    randomizeQuestions: randomizeQuestions ?? true,
    randomizeOptions: randomizeOptions ?? true,
    showQuestionNumbers: showQuestionNumbers ?? true,
    showOptionLabels: showOptionLabels ?? true,
  };
  db.packages.push(newPkg);
  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'CREATE_PACKAGE', `Membuat paket soal: ${name}`);
  res.json({ success: true, package: newPkg });
});

app.put('/api/packages/:id', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { id } = req.params;
  const db = readLocalDB();
  
  const idx = db.packages.findIndex(p => p.packageId === id);
  if (idx === -1) return res.status(404).json({ message: 'Paket tidak ditemukan.' });

  db.packages[idx] = { ...db.packages[idx], ...req.body, packageId: id };
  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'UPDATE_PACKAGE', `Memperbarui paket soal: ${db.packages[idx].name}`);
  res.json({ success: true, package: db.packages[idx] });
});

app.delete('/api/packages/:id', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { id } = req.params;
  const db = readLocalDB();

  const idx = db.packages.findIndex(p => p.packageId === id);
  if (idx === -1) return res.status(404).json({ message: 'Paket tidak ditemukan.' });

  // Validasi dependensi sebelum menghapus (mencegah orphan jika digunakan oleh ujian aktif)
  if (db.exams && db.exams.some(e => e.packageId === id)) {
    return res.status(400).json({ message: 'Paket soal tidak bisa dihapus karena masih digunakan oleh ujian aktif.' });
  }

  const removed = db.packages.splice(idx, 1)[0];
  
  // Cascade Delete: Hapus seluruh relasi kaitan paket ini dari join table packageQuestions
  db.packageQuestions = (db.packageQuestions || []).filter(pq => pq.packageId !== id);

  // Hapus kaitan paket dari soal-soal (Legacy Fallback)
  db.questions = db.questions.map(q => {
    if (q.packageId === id) {
      return { ...q, packageId: undefined };
    }
    return q;
  });

  writeLocalDB(db);
  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'DELETE_PACKAGE', `Menghapus paket soal: ${removed.name}`);
  res.json({ success: true });
});

// Mendapatkan seluruh Soal (Bank Soal)
app.get('/api/questions', (req, res) => {
  const db = readLocalDB();
  const packageQuestions = db.packageQuestions || [];
  const enriched = db.questions.map(q => {
    const assignedPkgIds = packageQuestions
      .filter(pq => pq.questionId === q.questionId)
      .map(pq => pq.packageId);
    
    const allPkgIds = Array.from(new Set([
      ...(q.packageId ? [q.packageId] : []),
      ...assignedPkgIds
    ]));

    return {
      ...q,
      packageIds: allPkgIds,
      packageId: q.packageId || allPkgIds[0] || undefined
    };
  });
  res.json(enriched);
});

// Tambah/Simpan Soal secara manual (Satu per satu / Google-Form style)
app.post('/api/questions', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const questionData: Question = req.body;
  const db = readLocalDB();

  // Validasi ID Soal Unik atau buat baru otomatis
  if (!questionData.questionId) {
    questionData.questionId = 'Q_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
  }

  if (db.questions.some(q => q.questionId === questionData.questionId)) {
    return res.status(400).json({ message: 'ID Soal sudah terdaftar.' });
  }

  // Simpan relasi ke join table
  const packageIds = questionData.packageIds || (questionData.packageId ? [questionData.packageId] : []);
  db.packageQuestions = (db.packageQuestions || []).filter(pq => pq.questionId !== questionData.questionId);
  packageIds.forEach((pkgId) => {
    db.packageQuestions.push({
      packageId: pkgId,
      questionId: questionData.questionId,
      order: questionData.order
    });
  });

  db.questions.push(questionData);
  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'CREATE_QUESTION', `Membuat soal baru tipe ${questionData.type} untuk kategori ${questionData.category}`);
  res.json({ success: true, question: questionData });
});

// Bulk update / simpan draft soal-soal (Google Form Style Bulk Save)
app.post('/api/questions/bulk-save', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { questions }: { questions: Question[] } = req.body;
  if (!Array.isArray(questions)) return res.status(400).json({ message: 'Format data tidak valid.' });

  const db = readLocalDB();
  if (!db.packageQuestions) db.packageQuestions = [];

  questions.forEach((q) => {
    const existingIdx = db.questions.findIndex(eq => eq.questionId === q.questionId);
    if (existingIdx !== -1) {
      // Update
      db.questions[existingIdx] = q;
    } else {
      // Buat baru jika belum ada
      if (!q.questionId) {
        q.questionId = 'Q_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      }
      db.questions.push(q);
    }

    // Update join table
    const packageIds = q.packageIds || (q.packageId ? [q.packageId] : []);
    db.packageQuestions = db.packageQuestions.filter(pq => pq.questionId !== q.questionId);
    packageIds.forEach(pkgId => {
      db.packageQuestions.push({
        packageId: pkgId,
        questionId: q.questionId,
        order: q.order
      });
    });
  });

  writeLocalDB(db);
  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'BULK_SAVE_QUESTIONS', `Menyimpan ${questions.length} butir soal secara bulk/draft.`);
  res.json({ success: true });
});

// Update Soal
app.put('/api/questions/:id', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { id } = req.params;
  const questionData: Question = req.body;
  const db = readLocalDB();

  const idx = db.questions.findIndex(q => q.questionId === id);
  if (idx === -1) return res.status(404).json({ message: 'Soal tidak ditemukan.' });

  db.questions[idx] = { ...questionData, questionId: id };

  // Update join table
  const packageIds = questionData.packageIds || (questionData.packageId ? [questionData.packageId] : []);
  db.packageQuestions = (db.packageQuestions || []).filter(pq => pq.questionId !== id);
  packageIds.forEach(pkgId => {
    db.packageQuestions.push({
      packageId: pkgId,
      questionId: id,
      order: questionData.order
    });
  });

  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'UPDATE_QUESTION', `Mengupdate soal ID: ${id}`);
  res.json({ success: true, question: db.questions[idx] });
});

// Hapus Soal
app.delete('/api/questions/:id', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { id } = req.params;
  const db = readLocalDB();

  const idx = db.questions.findIndex(q => q.questionId === id);
  if (idx === -1) return res.status(404).json({ message: 'Soal tidak ditemukan.' });

  db.questions.splice(idx, 1);
  
  // Hapus dari join table
  db.packageQuestions = (db.packageQuestions || []).filter(pq => pq.questionId !== id);

  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'DELETE_QUESTION', `Menghapus soal ID: ${id}`);
  res.json({ success: true });
});


// ==========================================
// 5. EXAM BUILDER ROUTES
// ==========================================

app.get('/api/exams', (req, res) => {
  const db = readLocalDB();
  res.json(db.exams);
});

app.post('/api/exams', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const examData: Exam = req.body;
  const db = readLocalDB();

  if (!examData.examId) {
    examData.examId = 'EXM_' + Date.now();
  }

  if (db.exams.some(e => e.examId === examData.examId)) {
    return res.status(400).json({ message: 'ID Ujian sudah terdaftar.' });
  }

  db.exams.push(examData);
  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'CREATE_EXAM', `Membuat ujian baru: ${examData.title}`);
  res.json({ success: true, exam: examData });
});

app.put('/api/exams/:id', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { id } = req.params;
  const examData: Exam = req.body;
  const db = readLocalDB();

  const idx = db.exams.findIndex(e => e.examId === id);
  if (idx === -1) return res.status(404).json({ message: 'Ujian tidak ditemukan.' });

  db.exams[idx] = { ...examData, examId: id };
  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'UPDATE_EXAM', `Mengupdate pengaturan ujian: ${examData.title}`);
  res.json({ success: true, exam: db.exams[idx] });
});

app.delete('/api/exams/:id', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { id } = req.params;
  const db = readLocalDB();

  const idx = db.exams.findIndex(e => e.examId === id);
  if (idx === -1) return res.status(404).json({ message: 'Ujian tidak ditemukan.' });

  // Validasi dependensi sebelum menghapus (mencegah orphan jika ujian sudah dikerjakan)
  if (db.sessions && db.sessions.some(s => s.examId === id)) {
    return res.status(400).json({ message: 'Ujian tidak bisa dihapus karena memiliki riwayat sesi pengerjaan peserta.' });
  }

  const removed = db.exams.splice(idx, 1)[0];
  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'DELETE_EXAM', `Menghapus ujian: ${removed.title}`);
  res.json({ success: true });
});


// ==========================================
// 6. EXAM RUNTIME ENGINE (SCORING & SESSION MANAGEMENT)
// ==========================================

// Ambil semua sesi pengerjaan ujian (Untuk monitoring real-time admin)
app.get('/api/sessions', (req, res) => {
  const db = readLocalDB();
  res.json(db.sessions);
});

// Ambil satu sesi aktif milik user tertentu
app.get('/api/sessions/active', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || auth.role !== 'user') return res.status(403).json({ message: 'Akses khusus user.' });

  const db = readLocalDB();
  const session = db.sessions.find(s => s.userId === auth.userId && s.status === 'active');
  
  if (!session) {
    return res.json({ found: false });
  }

  // Tarik info ujian terkait
  const exam = db.exams.find(e => e.examId === session.examId);
  res.json({ found: true, session, exam });
});

// User memulai Ujian (Membuat atau me-recover sesi pengerjaan)
app.post('/api/sessions/start', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || auth.role !== 'user') return res.status(403).json({ message: 'Hanya peserta terdaftar yang bisa mengerjakan.' });

  const { examId } = req.body;
  const db = readLocalDB();

  // Ambil data ujian
  const exam = db.exams.find(e => e.examId === examId);
  if (!exam) return res.status(404).json({ message: 'Ujian tidak tersedia.' });

  // Cari apakah user sudah memiliki sesi aktif (Untuk fitur Recovery Sesi setelah disconnect)
  let activeSession = db.sessions.find(s => s.userId === auth.userId && s.examId === examId && s.status === 'active');

  if (activeSession) {
    // Fitur Recovery: Kirim sesi yang sedang berjalan kembali ke client
    logAction(auth.userId, auth.nickname, 'user', 'RECONNECT_EXAM', `User ${auth.name} menyambung kembali sesi ujian aktif.`);
    return res.json({ success: true, session: activeSession, exam, recovered: true });
  }

  // Cek jika user sudah pernah mengerjakan dan retake dinonaktifkan
  const completed = db.sessions.some(s => s.userId === auth.userId && s.examId === examId && s.status === 'submitted');
  if (completed && !exam.retake) {
    return res.status(400).json({ message: 'Anda sudah mengerjakan ujian ini dan tidak diperkenankan mengulang.' });
  }

  // Buat sesi pengerjaan baru secara aman server-side
  const newSession: ExamSession = {
    sessionId: 'SES_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    examId,
    userId: auth.userId,
    status: 'active',
    startTime: new Date().toISOString(),
    remainingTime: exam.timer * 60, // konversi ke detik
    violations: 0,
    answers: {},
    isCorrected: false
  };

  db.sessions.push(newSession);
  writeLocalDB(db);

  logAction(auth.userId, auth.nickname, 'user', 'EXAM_START', `User ${auth.name} memulai ujian: ${exam.title}`);
  res.json({ success: true, session: newSession, exam, recovered: false });
});

// User mengirim jawaban real-time secara berkala (Auto-save pengerjaan agar aman dari disconnect)
app.post('/api/sessions/save-progress', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || auth.role !== 'user') return res.status(403).json({ message: 'Akses ditolak.' });

  const { sessionId, answers, remainingTime } = req.body;
  const db = readLocalDB();

  const idx = db.sessions.findIndex(s => s.sessionId === sessionId && s.userId === auth.userId);
  if (idx === -1) return res.status(404).json({ message: 'Sesi ujian tidak ditemukan.' });

  if (db.sessions[idx].status !== 'active') {
    return res.status(400).json({ message: 'Sesi ujian ini sudah tidak aktif / sudah disubmit.' });
  }

  // Update jawaban dan sisa waktu pengerjaan secara berkala
  db.sessions[idx].answers = answers;
  db.sessions[idx].remainingTime = remainingTime;
  writeLocalDB(db);

  res.json({ success: true });
});

// Mencatat pelanggaran anti-cheat (tab switch, exit fullscreen, copy/paste) secara real-time ke server
app.post('/api/sessions/log-violation', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || auth.role !== 'user') return res.status(403).json({ message: 'Akses ditolak.' });

  const { sessionId, type } = req.body;
  const db = readLocalDB();

  const idx = db.sessions.findIndex(s => s.sessionId === sessionId && s.userId === auth.userId);
  if (idx === -1) return res.status(404).json({ message: 'Sesi tidak ditemukan.' });

  db.sessions[idx].violations += 1;
  
  // Ambil nama ujian
  const exam = db.exams.find(e => e.examId === db.sessions[idx].examId);
  const examTitle = exam ? exam.title : 'Ujian';

  // Catat ke detail antiCheat table
  const newViolationLog = {
    violationId: `VIOL_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    sessionId: sessionId,
    examId: db.sessions[idx].examId,
    userId: auth.userId,
    username: auth.nickname,
    rule: type,
    module: type,
    severity: 'medium',
    action: 'warning',
    count: db.sessions[idx].violations,
    timestamp: new Date().toISOString(),
    device: req.headers['user-agent'] || '',
    browser: '',
    platform: '',
    details: `User ${auth.name} melanggar anti-cheat di ujian "${examTitle}". Jenis: ${type}`,
    status: 'warning'
  };
  
  db.antiCheat = db.antiCheat || [];
  db.antiCheat.push(newViolationLog);

  // Catat ke log kecurangan
  logAction(
    auth.userId, 
    auth.nickname, 
    'user', 
    'ANTI_CHEAT_WARNING', 
    `User ${auth.name} mendapat peringatan ke-${db.sessions[idx].violations} di ujian "${examTitle}". Jenis: ${type}`
  );

  // Jika melanggar lebih dari 3 kali, otomatis dikeluarkan (KICKED)
  if (db.sessions[idx].violations >= 3) {
    db.sessions[idx].status = 'kicked';
    db.sessions[idx].endTime = new Date().toISOString();
    writeLocalDB(db);
    logAction(auth.userId, auth.nickname, 'user', 'FORCE_KICKED', `User ${auth.name} otomatis dikeluarkan karena melanggar anti-cheat 3x.`);
    return res.json({ success: true, kicked: true, violations: db.sessions[idx].violations });
  }

  writeLocalDB(db);
  res.json({ success: true, kicked: false, violations: db.sessions[idx].violations });
});

// Admin mengembalikan status ujian user setelah di-kick (Reopen session)
app.post('/api/sessions/reopen', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { sessionId } = req.body;
  const db = readLocalDB();

  const idx = db.sessions.findIndex(s => s.sessionId === sessionId);
  if (idx === -1) return res.status(404).json({ message: 'Sesi pengerjaan tidak ditemukan.' });

  db.sessions[idx].status = 'active';
  db.sessions[idx].violations = 0; // reset pelanggaran
  writeLocalDB(db);

  // Ambil nama user
  const user = db.users.find(u => u.userId === db.sessions[idx].userId);
  const userName = user ? user.name : db.sessions[idx].userId;

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'REOPEN_SESSION', `Sesi pengerjaan milik ${userName} dibuka kembali oleh instruktur.`);
  res.json({ success: true });
});

// Admin memberikan tambahan waktu pengerjaan kepada user tertentu
app.post('/api/sessions/add-time', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { sessionId, minutes } = req.body;
  const db = readLocalDB();

  const idx = db.sessions.findIndex(s => s.sessionId === sessionId);
  if (idx === -1) return res.status(404).json({ message: 'Sesi tidak ditemukan.' });

  db.sessions[idx].remainingTime += (minutes * 60);
  writeLocalDB(db);

  const user = db.users.find(u => u.userId === db.sessions[idx].userId);
  const userName = user ? user.name : db.sessions[idx].userId;

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'ADD_TIME', `Instruktur memberikan tambahan waktu ${minutes} menit kepada user ${userName}.`);
  res.json({ success: true });
});

// Admin memaksa submit ujian (Force submit) milik user tertentu
app.post('/api/sessions/force-submit', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { sessionId } = req.body;
  const db = readLocalDB();

  const idx = db.sessions.findIndex(s => s.sessionId === sessionId);
  if (idx === -1) return res.status(404).json({ message: 'Sesi tidak ditemukan.' });

  // Ubah status ke submitted dan hitung skor otomatis
  const session = db.sessions[idx];
  session.status = 'submitted';
  session.endTime = new Date().toISOString();

  // Hitung nilai otomatis di server (Scoring Engine aman)
  calculateSessionScore(session, db);

  writeLocalDB(db);

  const user = db.users.find(u => u.userId === session.userId);
  const userName = user ? user.name : session.userId;

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'FORCE_SUBMIT', `Instruktur memaksa submit lembar jawaban milik user ${userName}.`);
  res.json({ success: true });
});


// ==========================================
// 7. CORE SCORING ENGINE (Server-Side Secure)
// ==========================================

function calculateSessionScore(session: ExamSession, db: LocalDBSchema) {
  const exam = db.exams.find(e => e.examId === session.examId);
  if (!exam) return;

  // Dapatkan seluruh soal di paket ini (mendukung join table dan legacy fallback)
  const packageQuestions = db.packageQuestions || [];
  const questionIdsInPkg = packageQuestions
    .filter(pq => pq.packageId === exam.packageId)
    .map(pq => pq.questionId);

  const allQuestions = db.questions.filter(q => 
    questionIdsInPkg.includes(q.questionId)
  );
  if (allQuestions.length === 0) {
    session.score = 0;
    session.isCorrected = true;
    return;
  }

  let totalMaxScore = 0;
  let totalEarnedScore = 0;
  let hasEssay = false;

  allQuestions.forEach((q) => {
    const maxQuestionScore = q.score || 10; // default bobot 10 jika kosong
    totalMaxScore += maxQuestionScore;

    const userAnswers = session.answers[q.questionId] || [];

    // Jika soal tipe Esai, tidak bisa di-auto score penuh, melainkan pakai pencocokan kata kunci sebagai nilai awal
    if (q.type === 'ESSAY') {
      hasEssay = true;
      let essayPoints = 0;
      const combinedAnswerText = userAnswers.join(' ').toLowerCase();

      // correctAnswers menyimpan kata kunci terpisah dengan format "kata_kunci:bobot"
      if (q.correctAnswers && q.correctAnswers.length > 0) {
        q.correctAnswers.forEach((kw) => {
          const parts = kw.split(':');
          const word = parts[0].toLowerCase();
          const weight = parseFloat(parts[1] || '1');
          
          if (combinedAnswerText.includes(word)) {
            essayPoints += weight;
          }
        });
      }

      // Skor esai didasarkan dari bobot kata kunci, dibatasi maksimum bobot soal ini
      const finalEssayScore = Math.min(essayPoints, maxQuestionScore);
      totalEarnedScore += finalEssayScore;
    } else {
      // Auto Scoring untuk tipe soal Non-Esai
      let isCorrect = false;

      if (q.type === 'MCQ') {
        const userAns = userAnswers[0] || '';
        const correctAns = q.correctAnswers[0] || '';
        isCorrect = userAns === correctAns;
      } else if (q.type === 'TF') {
        const userAns = userAnswers[0] || '';
        const correctAns = q.correctAnswers[0] || '';
        isCorrect = userAns === correctAns;
      } else if (q.type === 'SA') {
        const userAns = (userAnswers[0] || '').trim().toLowerCase();
        isCorrect = q.correctAnswers.some(ans => ans.trim().toLowerCase() === userAns);
      } else if (q.type === 'MA') {
        // Harus memilih semua jawaban yang benar tanpa kurang / lebih
        const userSorted = [...userAnswers].sort();
        const correctSorted = [...q.correctAnswers].sort();
        isCorrect = userSorted.length === correctSorted.length && userSorted.every((val, i) => val === correctSorted[i]);
      } else if (q.type === 'PAIR') {
        // Menjodohkan: format "A == B". Harus cocok semuanya
        const userSorted = [...userAnswers].sort();
        const correctSorted = [...q.correctAnswers].sort();
        isCorrect = userSorted.length === correctSorted.length && userSorted.every((val, i) => val === correctSorted[i]);
      } else if (q.type === 'ORDER') {
        // Mengurutkan: Urutan jawaban user harus persis sama dengan kunci
        isCorrect = userAnswers.length === q.correctAnswers.length && userAnswers.every((val, i) => val === q.correctAnswers[i]);
      }

      if (isCorrect) {
        totalEarnedScore += maxQuestionScore;
      }
    }
  });

  // Normalisasi Nilai Akhir ke Skala 100
  const normalizedScore = totalMaxScore > 0 ? (totalEarnedScore / totalMaxScore) * 100 : 0;
  session.score = Math.round(normalizedScore * 100) / 100; // bulatkan 2 desimal

  // Jika tidak memiliki esai, maka otomatis ditandai "Sudah Dikoreksi"
  // Jika ada esai, harus melewati menu "Koreksi Ujian" untuk dikoreksi manual / disetujui instruktur
  session.isCorrected = !hasEssay;
}

// User mensubmit Lembar Jawabannya secara mandiri
app.post('/api/sessions/submit', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || auth.role !== 'user') return res.status(403).json({ message: 'Akses ditolak.' });

  const { sessionId, answers } = req.body;
  const db = readLocalDB();

  const idx = db.sessions.findIndex(s => s.sessionId === sessionId && s.userId === auth.userId);
  if (idx === -1) return res.status(404).json({ message: 'Sesi pengerjaan tidak ditemukan.' });

  if (db.sessions[idx].status !== 'active') {
    return res.status(400).json({ message: 'Sesi ujian ini sudah disubmit sebelumnya.' });
  }

  // Update jawaban final
  db.sessions[idx].answers = answers;
  db.sessions[idx].status = 'submitted';
  db.sessions[idx].endTime = new Date().toISOString();
  db.sessions[idx].remainingTime = 0;

  // Hitung nilai akhir yang aman di server side
  calculateSessionScore(db.sessions[idx], db);

  writeLocalDB(db);

  // Tembak data ke Apps Script Scores (jika apps script URL terkonfigurasi di env atau header)
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;
  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      const exam = db.exams.find(e => e.examId === db.sessions[idx].examId);
      const pkg = exam ? db.packages.find(p => p.packageId === exam.packageId) : null;
      proxyToAppsScript(appsScriptUrl, 'saveScore', 'POST', {
        scoreData: {
          userId: auth.userId,
          username: auth.nickname || auth.name,
          category: pkg ? pkg.category : '-',
          packageTitle: exam ? exam.title : '-',
          totalScore: db.sessions[idx].score
        }
      });
    } catch(err) {}
  }

  logAction(auth.userId, auth.nickname, 'user', 'EXAM_SUBMIT', `User ${auth.name} menyelesaikan ujian dan mensubmit lembar jawaban.`);
  res.json({ success: true, session: db.sessions[idx] });
});

// Alias POST route for /api/save-exam to handle submissions in standard local database fallback
app.post('/api/save-exam', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || auth.role !== 'user') return res.status(403).json({ message: 'Akses ditolak.' });

  const { sessionId, answers } = req.body;
  const db = readLocalDB();

  const idx = db.sessions.findIndex(s => s.sessionId === sessionId && s.userId === auth.userId);
  if (idx === -1) return res.status(404).json({ message: 'Sesi pengerjaan tidak ditemukan.' });

  if (db.sessions[idx].status !== 'active') {
    return res.status(400).json({ message: 'Sesi ujian ini sudah disubmit sebelumnya.' });
  }

  // Update jawaban final
  db.sessions[idx].answers = answers;
  db.sessions[idx].status = 'submitted';
  db.sessions[idx].endTime = new Date().toISOString();
  db.sessions[idx].remainingTime = 0;

  // Hitung nilai akhir yang aman di server side
  calculateSessionScore(db.sessions[idx], db);

  writeLocalDB(db);

  logAction(auth.userId, auth.nickname, 'user', 'EXAM_SUBMIT', `User ${auth.name} menyelesaikan ujian dan mensubmit lembar jawaban.`);
  res.json({ success: true, session: db.sessions[idx] });
});

// Instruktur melakukan koreksi manual / override nilai user (Koreksi Ujian)
app.post('/api/sessions/grade', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { sessionId, score, feedback } = req.body;
  const db = readLocalDB();

  const idx = db.sessions.findIndex(s => s.sessionId === sessionId);
  if (idx === -1) return res.status(404).json({ message: 'Sesi tidak ditemukan.' });

  // Override nilai akhir dan tandai sebagai sudah dikoreksi
  db.sessions[idx].score = parseFloat(score);
  db.sessions[idx].feedback = feedback || '';
  db.sessions[idx].isCorrected = true;
  db.sessions[idx].gradedBy = auth.name;

  writeLocalDB(db);

  const user = db.users.find(u => u.userId === db.sessions[idx].userId);
  const userName = user ? user.name : db.sessions[idx].userId;

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'MANUAL_GRADE', `Instruktur ${auth.name} mengoreksi dan mengoverride nilai ujian user ${userName} menjadi ${score}.`);
  res.json({ success: true });
});


// ==========================================
// 8. ANNOUNCEMENT & SYSTEM AUDIT LOGS
// ==========================================

app.get('/api/announcements', (req, res) => {
  const db = readLocalDB();
  res.json(db.announcements);
});

app.post('/api/announcements', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { title, content, active } = req.body;
  const db = readLocalDB();

  const newAnn: Announcement = {
    id: 'ANN_' + Date.now(),
    title,
    content,
    date: new Date().toISOString().split('T')[0],
    active: active !== undefined ? active : true
  };

  db.announcements.unshift(newAnn);
  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'CREATE_ANNOUNCEMENT', `Membuat pengumuman baru: ${title}`);
  res.json({ success: true, announcement: newAnn });
});

app.delete('/api/announcements/:id', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const { id } = req.params;
  const db = readLocalDB();

  const idx = db.announcements.findIndex(a => a.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Pengumuman tidak ditemukan.' });

  const removed = db.announcements.splice(idx, 1)[0];
  writeLocalDB(db);

  logAction(auth.adminId || auth.userId, auth.name, auth.role, 'DELETE_ANNOUNCEMENT', `Menghapus pengumuman: ${removed.title}`);
  res.json({ success: true });
});

// Ambil riwayat log audit untuk halaman admin
app.get('/api/logs', (req, res) => {
  const auth = getAuthenticatedUser(req);
  if (!auth || (auth.role !== 'admin' && auth.role !== 'instructor')) return res.status(403).json({ message: 'Akses ditolak.' });

  const db = readLocalDB();
  res.json(db.logs);
});

// ============================================================================
// API ENDPOINT: MEMBERSIHKAN SELURUH LOGS (KOSONGKAN)
// Fungsi ini berguna untuk menghapus seluruh jejak audit log di database/spreadsheet.
// Hanya diperbolehkan untuk pengguna dengan peran 'admin' (Administrator Utama).
// ============================================================================
app.post('/api/logs/clear', async (req, res) => {
  // 1. Verifikasi otentikasi sesi admin
  const auth = getAuthenticatedUser(req);
  if (!auth || auth.role !== 'admin') return res.status(403).json({ message: 'Hanya Admin Utama yang bisa menghapus log.' });

  // 2. Hubungkan ke Google Apps Script jika menggunakan mode sinkronisasi Spreadsheet
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;
  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      // Panggil fungsi pembersih log di Apps Script
      await proxyToAppsScript(appsScriptUrl, 'clearLogs', 'POST');
      
      // Catat tindakan pembersihan ini sebagai satu-satunya log baru yang tersisa
      await proxyToAppsScript(appsScriptUrl, 'logAction', 'POST', {
        userId: auth.adminId || auth.userId || 'admin',
        username: auth.name,
        role: 'admin',
        logAction: 'CLEAR_LOGS',
        details: 'Audit logs sistem dikosongkan oleh administrator.'
      }).catch(() => {});
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ message: err.message || 'Gagal menghapus log di spreadsheet.' });
    }
  }

  // 3. Fallback jika menggunakan database JSON lokal
  const db = readLocalDB();
  db.logs = [
    {
      logId: 'L_CLR_' + Date.now(),
      userId: auth.adminId || 'admin',
      username: auth.name,
      role: 'admin',
      action: 'CLEAR_LOGS',
      timestamp: new Date().toISOString(),
      details: 'Audit logs sistem dikosongkan oleh administrator.'
    }
  ];
  writeLocalDB(db);
  res.json({ success: true });
});

// ============================================================================
// API ENDPOINT: MENGHAPUS LOG TERTENTU SECARA MASSAL (BULK SELECTION)
// Menerima array `logIds` yang berisi ID log yang dipilih pengguna di antarmuka admin.
// ============================================================================
app.post('/api/logs/delete-bulk', async (req, res) => {
  // 1. Verifikasi hak akses admin
  const auth = getAuthenticatedUser(req);
  if (!auth || auth.role !== 'admin') return res.status(403).json({ message: 'Hanya Admin Utama yang bisa menghapus log.' });

  // 2. Validasi parameter input logIds
  const { logIds } = req.body;
  if (!Array.isArray(logIds)) {
    return res.status(400).json({ message: 'Format data logIds tidak valid.' });
  }

  // 3. Hapus data di Google Sheets melalui proxy Apps Script jika aktif
  const appsScriptUrl = req.headers['x-apps-script-url'] as string;
  if (appsScriptUrl && appsScriptUrl.trim() !== '') {
    try {
      // Panggil fungsi bulk-delete di Apps Script
      await proxyToAppsScript(appsScriptUrl, 'deleteRowsBulk', 'POST', {
        sheetName: 'logs',
        idKey: 'logId',
        idValues: logIds
      });
      
      // Catat log aktivitas penghapusan ini
      await proxyToAppsScript(appsScriptUrl, 'logAction', 'POST', {
        userId: auth.adminId || auth.userId || 'admin',
        username: auth.name,
        role: 'admin',
        logAction: 'DELETE_LOGS',
        details: `Menghapus ${logIds.length} jejak log aktivitas secara manual.`
      }).catch(() => {});
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ message: err.message || 'Gagal menghapus beberapa log di spreadsheet.' });
    }
  }

  // 4. Fallback penghapusan bulk untuk database JSON lokal
  const db = readLocalDB();
  db.logs = db.logs.filter(log => !logIds.includes(log.logId));
  writeLocalDB(db);

  // Catat jejak aksi penghapusan log
  logAction(
    auth.adminId || auth.userId || 'admin',
    auth.name,
    'admin',
    'DELETE_LOGS',
    `Menghapus ${logIds.length} jejak log aktivitas secara manual.`
  );

  res.json({ success: true });
});


// ==========================================
// 9. VITE STATIC & MIDDLEWARE MOUNTING
// ==========================================

async function startServer() {
  // Mount Vite middleware untuk proses live compilation di development mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Fallback single-page-application ke index.html
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server LPKB BINA KARYA CBT berjalan lancar di port ${PORT}`);
  });
}

startServer();
