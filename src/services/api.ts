/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * API.TS - CLIENT-SIDE FIRST FOR GITHUB PAGES DEPLOYMENT
 * This file contains the complete, pure client-side service layer.
 * If an appsScriptUrl is configured, it communicates directly with Google Apps Script.
 * Otherwise, it uses a robust localStorage database engine as a zero-latency fallback.
 */

import { getCmsSettings } from '../config/cms';
import { API_CONFIG } from '../config/api.config';

// ==========================================
// SESSION MANAGEMENT HELPER FUNCTIONS
// ==========================================

export function getAuthToken(): string | null {
  return localStorage.getItem('cbt_auth_token');
}

export function getSavedUser(): any | null {
  const saved = localStorage.getItem('cbt_logged_user');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return null;
    }
  }
  return null;
}

export function clearAuthSession(): void {
  localStorage.removeItem('cbt_auth_token');
  localStorage.removeItem('cbt_logged_user');
}

// ==========================================
// LOCAL DATABASE (OFFLINE FALLBACK ENGINE)
// ==========================================

const LOCAL_DB_KEY = 'cbt_client_local_db';

const DEFAULT_SEED = {
  antiCheat: [],
  users: [
    { userId: '1001', name: 'Budi Santoso', nickname: 'Budi', username: 'budi', role: 'user', status: 'active', password: '' },
    { userId: '1002', name: 'Siti Aminah', nickname: 'Siti', username: 'siti', role: 'user', status: 'active', password: '' },
    { userId: '1003', name: 'Rian Hidayat', nickname: 'Rian', username: 'rian', role: 'user', status: 'active', password: '' }
  ],
  admins: [
    { adminId: 'ADM_1', name: 'Admin Utama', username: 'admin', password: 'admin', role: 'admin' }
  ],
  packages: [
    { packageId: 'PKG001', name: 'Paket Dasar Komputer', description: 'Kumpulan soal dasar-dasar pengoperasian komputer dan sistem operasi.', category: 'TIK' },
    { packageId: 'PKG002', name: 'Paket Bahasa Inggris Komunikasi', description: 'Kumpulan soal bahasa Inggris sehari-hari untuk komunikasi kerja.', category: 'Bahasa Inggris' }
  ],
  questions: [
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
      packageId: 'PKG001',
      packageIds: ['PKG001']
    },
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
      packageId: 'PKG001',
      packageIds: ['PKG001']
    },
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
      packageId: 'PKG001',
      packageIds: ['PKG001']
    },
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
      packageId: 'PKG001',
      packageIds: ['PKG001']
    },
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
      packageId: 'PKG001',
      packageIds: ['PKG001']
    },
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
      packageId: 'PKG001',
      packageIds: ['PKG001']
    },
    {
      questionId: 'Q007',
      type: 'ESSAY',
      text: '<p>Jelaskan apa fungsi utama dari sistem operasi pada komputer dan sebutkan 2 contohnya!</p>',
      options: [],
      correctAnswers: ['fungsi:3', 'mengelola:2', 'windows:2.5', 'linux:2.5'],
      difficulty: 'hard',
      score: 15,
      category: 'TIK',
      materi: 'Sistem Operasi',
      packageId: 'PKG001',
      packageIds: ['PKG001']
    }
  ],
  exams: [
    {
      examId: 'EXM001',
      title: 'Ujian Uji Coba Dasar Komputer (CBT)',
      packageId: 'PKG001',
      mode: 'ujian',
      timer: 30,
      retake: true,
      scoreVisibility: true,
      historyVisibility: true,
      leaderboardVisibility: true,
      antiCheat: true,
      navigationVisibility: true,
      randomQuestions: false,
      randomAnswers: false,
      difficultyDist: { easy: 40, mid: 40, hard: 20 },
      kkm: 70
    },
    {
      examId: 'EXM002',
      title: 'Latihan Mandiri Software Office',
      packageId: 'PKG001',
      mode: 'latihan',
      timer: 15,
      retake: true,
      scoreVisibility: true,
      historyVisibility: true,
      leaderboardVisibility: false,
      antiCheat: false,
      navigationVisibility: true,
      randomQuestions: true,
      randomAnswers: true,
      difficultyDist: { easy: 50, mid: 50, hard: 0 },
      kkm: 65
    }
  ],
  sessions: [] as any[],
  logs: [
    {
      logId: 'L001',
      userId: 'system',
      username: 'Sistem',
      role: 'system',
      action: 'INITIALIZE',
      timestamp: new Date().toISOString(),
      details: 'Database lokal klien diinisialisasi secara otomatis.'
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
  ],
  mediaList: [] as any[]
};

function getLocalDB(): any {
  const data = localStorage.getItem(LOCAL_DB_KEY);
  if (!data) {
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(DEFAULT_SEED));
    return DEFAULT_SEED;
  }
  try {
    const parsed = JSON.parse(data);
    if (!parsed.mediaList) parsed.mediaList = [];
    if (!parsed.packageQuestions) parsed.packageQuestions = [];
    if (!parsed.sessions) parsed.sessions = [];
    if (!parsed.logs) parsed.logs = [];
    return parsed;
  } catch (e) {
    return DEFAULT_SEED;
  }
}

function saveLocalDB(db: any): void {
  localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
}

function writeClientLog(userId: string, username: string, role: string, action: string, details: string): void {
  const db = getLocalDB();
  const newLog = {
    logId: 'LOG_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    userId,
    username,
    role,
    action,
    timestamp: new Date().toISOString(),
    details
  };
  db.logs.unshift(newLog);
  if (db.logs.length > 500) {
    db.logs = db.logs.slice(0, 500);
  }
  saveLocalDB(db);
}

// ==========================================
// VALUE TYPE NORMALIZATION UTILITIES (FOR GOOGLE SHEETS)
// ==========================================

function parseBoolean(val: any): boolean {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const s = val.trim().toUpperCase();
    return s === 'TRUE' || s === '1' || s === 'YES';
  }
  if (typeof val === 'number') return val === 1;
  return false;
}

function parseArray(val: any): any[] {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string' && val.trim()) {
    try {
      return JSON.parse(val);
    } catch (e) {
      return val.split(',').map(s => s.trim());
    }
  }
  return [];
}

// ==========================================
// DIRECT GOOGLE APPS SCRIPT CORE ENGINES
// ==========================================

async function directAppsScriptGet(appsScriptUrl: string, action: string): Promise<any> {
  const url = `${appsScriptUrl}?action=${action}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Koneksi Google Sheets terputus (${response.status})`);
  }
  const result = await response.json();
  if (result && result.success === false) {
    throw new Error(result.message || `Gagal mengambil data ${action}`);
  }
  return result.data !== undefined ? result.data : result;
}

async function directAppsScriptPost(appsScriptUrl: string, payload: any): Promise<any> {
  const response = await fetch(appsScriptUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8' // Standard header for Google Apps Script Web App bypass CORS preflight
    },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    throw new Error(`Gagal menyimpan ke Google Sheets (${response.status})`);
  }
  const result = await response.json();
  if (result && result.success === false) {
    throw new Error(result.message || `Gagal mengeksekusi tindakan ${payload.action}`);
  }
  return result;
}

// ==========================================
// SERVICE API IMPLEMENTATIONS
// ==========================================

// 1. MEDIA MANAGEMENT SERVICES
export const mediaService = {
  uploadMedia: async (data: { fileName: string; mimeType: string; base64Data: string }) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'uploadMediaNew',
        fileName: data.fileName,
        mimeType: data.mimeType,
        base64Data: data.base64Data
      });
    } else {
      const db = getLocalDB();
      const mockUrl = `data:${data.mimeType};base64,${data.base64Data}`;
      const newMedia = {
        id: 'media_' + Date.now(),
        name: data.fileName,
        url: mockUrl,
        mimeType: data.mimeType,
        size: Math.round(data.base64Data.length * 0.75)
      };
      db.mediaList.push(newMedia);
      saveLocalDB(db);
      return { success: true, url: mockUrl };
    }
  },

  getAllMedia: async () => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      const res = await directAppsScriptPost(appsScriptUrl, { action: 'getAllMediaNew' });
      return res.data || [];
    } else {
      const db = getLocalDB();
      return db.mediaList || [];
    }
  },

  deleteMedia: async (mediaId: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, { action: 'deleteMediaNew', mediaId });
    } else {
      const db = getLocalDB();
      db.mediaList = (db.mediaList || []).filter((m: any) => m.id !== mediaId);
      saveLocalDB(db);
      return { success: true };
    }
  },
};

// 2. AUTHENTICATION SERVICES
export const authService = {
  loginAdmin: async (username: string, password?: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      const res = await directAppsScriptPost(appsScriptUrl, {
        action: 'adminLogin',
        username,
        password: password || ''
      });
      if (res.success) {
        localStorage.setItem('cbt_auth_token', res.token);
        localStorage.setItem('cbt_logged_user', JSON.stringify({ ...res.user, type: 'admin' }));
      }
      return res;
    } else {
      const db = getLocalDB();
      const matched = db.admins.filter((a: any) => a.username.toLowerCase() === username.toLowerCase());
      if (matched.length === 0) {
        throw new Error('Username tidak terdaftar.');
      }
      const found = matched.find((a: any) => (a.password || '') === (password || ''));
      if (!found) {
        throw new Error('Kata sandi salah.');
      }
      const payload = { adminId: found.adminId, username: found.username, role: found.role, name: found.name };
      const token = btoa(JSON.stringify(payload));
      
      writeClientLog(found.adminId, found.name, found.role, 'LOGIN', `Admin/Instruktur ${found.name} login sukses (Lokal).`);
      
      localStorage.setItem('cbt_auth_token', token);
      localStorage.setItem('cbt_logged_user', JSON.stringify({ ...payload, type: 'admin' }));
      return { success: true, token, user: payload };
    }
  },

  loginUser: async (username: string, password?: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      // Fetch users first to fetch actual nickname and validate active status
      const usersRes = await directAppsScriptGet(appsScriptUrl, 'getUsers');
      const usersArray = Array.isArray(usersRes) ? usersRes : (usersRes?.data || []);
      let actualNickname = username;
      if (usersArray.length > 0) {
        const userInSheet = usersArray.find((u: any) => 
          String(u.userId).trim().toLowerCase() === username.trim().toLowerCase() || 
          String(u.username).trim().toLowerCase() === username.trim().toLowerCase()
        );
        if (userInSheet) {
          if (userInSheet.status && String(userInSheet.status).trim().toLowerCase() === 'inactive') {
            throw new Error('Akun Anda sedang dinonaktifkan.');
          }
          if (userInSheet.nickname) {
            actualNickname = userInSheet.nickname;
          }
        }
      }

      const res = await directAppsScriptPost(appsScriptUrl, {
        action: 'userLogin',
        userId: username,
        nickname: actualNickname,
        password: password || ''
      });
      if (res.success) {
        localStorage.setItem('cbt_auth_token', res.token);
        localStorage.setItem('cbt_logged_user', JSON.stringify({ ...res.user, type: 'user' }));
      }
      return res;
    } else {
      const db = getLocalDB();
      const found = db.users.find((u: any) => u.userId === username || (u.username && u.username === username));
      if (!found) {
        throw new Error('Username tidak ditemukan.');
      }
      if (found.status === 'inactive') {
        throw new Error('Akun Anda sedang dinonaktifkan.');
      }
      const expectedPassword = found.password || '';
      if ((password || '') !== expectedPassword) {
        throw new Error('Password salah.');
      }
      const payload = { userId: found.userId, name: found.name, nickname: found.nickname || found.name, role: 'user' };
      const token = btoa(JSON.stringify(payload));
      
      writeClientLog(found.userId, found.name, 'user', 'LOGIN', `Peserta ${found.name} login sukses (Lokal).`);
      
      localStorage.setItem('cbt_auth_token', token);
      localStorage.setItem('cbt_logged_user', JSON.stringify({ ...payload, type: 'user' }));
      return { success: true, token, user: payload };
    }
  }
};

// 3. USER MANAGEMENT SERVICES (SISWA)
export const userService = {
  getUsers: async () => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      const users = await directAppsScriptGet(appsScriptUrl, 'getUsers');
      return (Array.isArray(users) ? users : []).map((u: any) => ({
        ...u,
        userId: String(u.userId)
      }));
    } else {
      const db = getLocalDB();
      return db.users;
    }
  },

  createUser: async (user: any) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    const newUser = {
      ...user,
      userId: user.userId || 'USR_' + Date.now(),
      status: user.status || 'active'
    };
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'createRow',
        sheetName: 'users',
        rowObj: newUser
      });
    } else {
      const db = getLocalDB();
      db.users.push(newUser);
      saveLocalDB(db);
      return { success: true };
    }
  },

  updateUser: async (userId: string, data: any) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'updateRow',
        sheetName: 'users',
        idKey: 'userId',
        idValue: userId,
        rowObj: data
      });
    } else {
      const db = getLocalDB();
      const idx = db.users.findIndex((u: any) => String(u.userId) === String(userId));
      if (idx !== -1) {
        db.users[idx] = { ...db.users[idx], ...data };
        saveLocalDB(db);
      }
      return { success: true };
    }
  },

  deleteUser: async (userId: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'deleteRow',
        sheetName: 'users',
        idKey: 'userId',
        idValue: userId
      });
    } else {
      const db = getLocalDB();
      db.users = db.users.filter((u: any) => String(u.userId) !== String(userId));
      saveLocalDB(db);
      return { success: true };
    }
  },

  importUsers: async (list: any[]) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    const normalizedList = list.map(u => ({
      ...u,
      userId: String(u.userId || 'USR_' + Math.floor(Math.random() * 1000000)),
      status: u.status || 'active',
      password: u.password !== undefined ? String(u.password) : ''
    }));

    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'bulkUpsert',
        sheetName: 'users',
        idKey: 'userId',
        rows: normalizedList
      });
    } else {
      const db = getLocalDB();
      normalizedList.forEach((imported: any) => {
        const idx = db.users.findIndex((u: any) => String(u.userId) === String(imported.userId));
        if (idx !== -1) {
          db.users[idx] = { ...db.users[idx], ...imported };
        } else {
          db.users.push(imported);
        }
      });
      saveLocalDB(db);
      return { success: true };
    }
  }
};

// 4. ADMIN MANAGEMENT SERVICES
export const adminService = {
  getAdmins: async () => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptGet(appsScriptUrl, 'getAdmins');
    } else {
      const db = getLocalDB();
      return db.admins;
    }
  },

  createAdmin: async (admin: any) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    const newAdmin = {
      ...admin,
      adminId: admin.adminId || 'ADM_' + Date.now()
    };
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'createRow',
        sheetName: 'admins',
        rowObj: newAdmin
      });
    } else {
      const db = getLocalDB();
      db.admins.push(newAdmin);
      saveLocalDB(db);
      return { success: true };
    }
  },

  updateAdmin: async (adminId: string, data: any) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'updateRow',
        sheetName: 'admins',
        idKey: 'adminId',
        idValue: adminId,
        rowObj: data
      });
    } else {
      const db = getLocalDB();
      const idx = db.admins.findIndex((a: any) => String(a.adminId) === String(adminId));
      if (idx !== -1) {
        db.admins[idx] = { ...db.admins[idx], ...data };
        saveLocalDB(db);
      }
      return { success: true };
    }
  },

  deleteAdmin: async (adminId: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'deleteRow',
        sheetName: 'admins',
        idKey: 'adminId',
        idValue: adminId
      });
    } else {
      const db = getLocalDB();
      if (db.admins.length <= 1) {
        throw new Error('Sistem mendeteksi bahwa admin ini adalah sisa admin terakhir. Penghapusan dibatalkan demi keamanan.');
      }
      db.admins = db.admins.filter((a: any) => String(a.adminId) !== String(adminId));
      saveLocalDB(db);
      return { success: true };
    }
  }
};

// 5. PAKET SOAL SERVICES
export const packageService = {
  getPackages: async () => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptGet(appsScriptUrl, 'getPackages');
    } else {
      const db = getLocalDB();
      return db.packages;
    }
  },

  createPackage: async (pkg: any) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    const newPkg = {
      ...pkg,
      packageId: pkg.packageId || 'PKG_' + Date.now()
    };
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'createRow',
        sheetName: 'packages',
        rowObj: newPkg
      });
    } else {
      const db = getLocalDB();
      db.packages.push(newPkg);
      saveLocalDB(db);
      return { success: true };
    }
  },

  updatePackage: async (packageId: string, pkg: any) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'updateRow',
        sheetName: 'packages',
        idKey: 'packageId',
        idValue: packageId,
        rowObj: pkg
      });
    } else {
      const db = getLocalDB();
      const idx = db.packages.findIndex((p: any) => String(p.packageId) === String(packageId));
      if (idx !== -1) {
        db.packages[idx] = { ...db.packages[idx], ...pkg };
        saveLocalDB(db);
      }
      return { success: true };
    }
  },

  deletePackage: async (packageId: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'deleteRow',
        sheetName: 'packages',
        idKey: 'packageId',
        idValue: packageId
      });
    } else {
      const db = getLocalDB();
      db.packages = db.packages.filter((p: any) => String(p.packageId) !== String(packageId));
      saveLocalDB(db);
      return { success: true };
    }
  }
};

// 6. BANK SOAL SERVICES
export const questionService = {
  getQuestions: async () => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      const questions = await directAppsScriptGet(appsScriptUrl, 'getQuestions');
      const packageQuestions = await directAppsScriptGet(appsScriptUrl, 'getPackageQuestions').catch(() => []);
      
      const qArray = Array.isArray(questions) ? questions : [];
      const pqArray = Array.isArray(packageQuestions) ? packageQuestions : [];
      
      return qArray.map((q: any) => {
        let parsedPackageIds: string[] = [];
        try {
          if (typeof q.packageIds === 'string' && q.packageIds.trim()) {
            parsedPackageIds = JSON.parse(q.packageIds);
          } else if (Array.isArray(q.packageIds)) {
            parsedPackageIds = q.packageIds;
          }
        } catch (e) {
          parsedPackageIds = q.packageIds ? [q.packageIds] : [];
        }

        const assignedPkgIds = pqArray
          .filter((pq: any) => String(pq.questionId).trim().toLowerCase() === String(q.questionId).trim().toLowerCase())
          .map((pq: any) => String(pq.packageId).trim());

        const allPkgIds = Array.from(new Set([
          ...(q.packageId ? [String(q.packageId).trim()] : []),
          ...parsedPackageIds.map(id => String(id).trim()),
          ...assignedPkgIds
        ]));

        return {
          ...q,
          options: parseArray(q.options),
          correctAnswers: parseArray(q.correctAnswers),
          score: Number(q.score) || 10,
          packageIds: allPkgIds,
          packageId: q.packageId || allPkgIds[0] || undefined
        };
      });
    } else {
      const db = getLocalDB();
      const packageQuestions = db.packageQuestions || [];
      return db.questions.map((q: any) => {
        const assignedPkgIds = packageQuestions
          .filter((pq: any) => String(pq.questionId) === String(q.questionId))
          .map((pq: any) => pq.packageId);
        
        const allPkgIds = Array.from(new Set([
          ...(q.packageId ? [q.packageId] : []),
          ...(q.packageIds || []),
          ...assignedPkgIds
        ]));

        return {
          ...q,
          packageIds: allPkgIds,
          packageId: q.packageId || allPkgIds[0] || undefined
        };
      });
    }
  },

  createQuestion: async (q: any) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    const qId = q.questionId || 'Q_' + Date.now() + '_' + Math.floor(Math.random() * 100);
    const newQuestion = {
      ...q,
      questionId: qId,
      options: JSON.stringify(q.options || []),
      correctAnswers: JSON.stringify(q.correctAnswers || []),
      packageIds: JSON.stringify(q.packageIds || [])
    };

    if (appsScriptUrl) {
      await directAppsScriptPost(appsScriptUrl, {
        action: 'createRow',
        sheetName: 'questions',
        rowObj: newQuestion
      });
      
      // Save relationship rows
      for (const pId of (q.packageIds || [])) {
        await directAppsScriptPost(appsScriptUrl, {
          action: 'createRow',
          sheetName: 'packageQuestions',
          rowObj: { packageId: pId, questionId: qId, order: 1 }
        });
      }
      return { success: true };
    } else {
      const db = getLocalDB();
      const qToSave = {
        ...q,
        questionId: qId
      };
      db.questions.push(qToSave);
      
      // Save local relationship
      (q.packageIds || []).forEach((pId: string) => {
        db.packageQuestions.push({ packageId: pId, questionId: qId, order: 1 });
      });
      saveLocalDB(db);
      return { success: true };
    }
  },

  updateQuestion: async (questionId: string, q: any) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    const newQuestion = {
      ...q,
      options: JSON.stringify(q.options || []),
      correctAnswers: JSON.stringify(q.correctAnswers || []),
      packageIds: JSON.stringify(q.packageIds || [])
    };

    if (appsScriptUrl) {
      await directAppsScriptPost(appsScriptUrl, {
        action: 'updateRow',
        sheetName: 'questions',
        idKey: 'questionId',
        idValue: questionId,
        rowObj: newQuestion
      });

      // Reset old relationship in sheet and insert new ones
      await directAppsScriptPost(appsScriptUrl, {
        action: 'deleteRow',
        sheetName: 'packageQuestions',
        idKey: 'questionId',
        idValue: questionId
      });

      for (const pId of (q.packageIds || [])) {
        await directAppsScriptPost(appsScriptUrl, {
          action: 'createRow',
          sheetName: 'packageQuestions',
          rowObj: { packageId: pId, questionId, order: 1 }
        });
      }
      return { success: true };
    } else {
      const db = getLocalDB();
      const idx = db.questions.findIndex((x: any) => String(x.questionId) === String(questionId));
      if (idx !== -1) {
        db.questions[idx] = { ...db.questions[idx], ...q };
      }
      db.packageQuestions = db.packageQuestions.filter((pq: any) => String(pq.questionId) !== String(questionId));
      (q.packageIds || []).forEach((pId: string) => {
        db.packageQuestions.push({ packageId: pId, questionId, order: 1 });
      });
      saveLocalDB(db);
      return { success: true };
    }
  },

  deleteQuestion: async (questionId: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      await directAppsScriptPost(appsScriptUrl, {
        action: 'deleteRow',
        sheetName: 'questions',
        idKey: 'questionId',
        idValue: questionId
      });
      await directAppsScriptPost(appsScriptUrl, {
        action: 'deleteRow',
        sheetName: 'packageQuestions',
        idKey: 'questionId',
        idValue: questionId
      });
      return { success: true };
    } else {
      const db = getLocalDB();
      db.questions = db.questions.filter((x: any) => String(x.questionId) !== String(questionId));
      db.packageQuestions = db.packageQuestions.filter((pq: any) => String(pq.questionId) !== String(questionId));
      saveLocalDB(db);
      return { success: true };
    }
  },

  bulkSave: async (questions: any[]) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    const rowsToUpsert = questions.map(q => ({
      ...q,
      questionId: q.questionId || 'Q_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      options: JSON.stringify(q.options || []),
      correctAnswers: JSON.stringify(q.correctAnswers || []),
      packageIds: JSON.stringify(q.packageIds || [])
    }));

    if (appsScriptUrl) {
      await directAppsScriptPost(appsScriptUrl, {
        action: 'bulkUpsert',
        sheetName: 'questions',
        idKey: 'questionId',
        rows: rowsToUpsert
      });

      // Synchronize relationships
      for (const q of questions) {
        const qId = q.questionId;
        await directAppsScriptPost(appsScriptUrl, {
          action: 'deleteRow',
          sheetName: 'packageQuestions',
          idKey: 'questionId',
          idValue: qId
        });
        for (const pId of (q.packageIds || [])) {
          await directAppsScriptPost(appsScriptUrl, {
            action: 'createRow',
            sheetName: 'packageQuestions',
            rowObj: { packageId: pId, questionId: qId, order: 1 }
          });
        }
      }
      return { success: true };
    } else {
      const db = getLocalDB();
      rowsToUpsert.forEach((imported: any) => {
        const idx = db.questions.findIndex((x: any) => String(x.questionId) === String(imported.questionId));
        const finalObj = {
          ...imported,
          options: JSON.parse(imported.options),
          correctAnswers: JSON.parse(imported.correctAnswers),
          packageIds: JSON.parse(imported.packageIds)
        };
        if (idx !== -1) {
          db.questions[idx] = { ...db.questions[idx], ...finalObj };
        } else {
          db.questions.push(finalObj);
        }

        db.packageQuestions = db.packageQuestions.filter((pq: any) => String(pq.questionId) !== String(imported.questionId));
        finalObj.packageIds.forEach((pId: string) => {
          db.packageQuestions.push({ packageId: pId, questionId: imported.questionId, order: 1 });
        });
      });
      saveLocalDB(db);
      return { success: true };
    }
  }
};

// 7. EXAM BUILDER SERVICES
export const examService = {
  getExams: async () => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      const exams = await directAppsScriptGet(appsScriptUrl, 'getExams');
      return (Array.isArray(exams) ? exams : []).map((e: any) => ({
        ...e,
        timer: Number(e.timer) || 30,
        retake: parseBoolean(e.retake),
        scoreVisibility: parseBoolean(e.scoreVisibility),
        historyVisibility: parseBoolean(e.historyVisibility),
        leaderboardVisibility: parseBoolean(e.leaderboardVisibility),
        antiCheat: parseBoolean(e.antiCheat),
        navigationVisibility: parseBoolean(e.navigationVisibility),
        randomQuestions: parseBoolean(e.randomQuestions),
        randomAnswers: parseBoolean(e.randomAnswers),
        kkm: Number(e.kkm) || 70,
        difficultyDist: e.difficultyDist ? (typeof e.difficultyDist === 'string' ? JSON.parse(e.difficultyDist) : e.difficultyDist) : { easy: 40, mid: 40, hard: 20 }
      }));
    } else {
      const db = getLocalDB();
      return db.exams;
    }
  },

  createExam: async (exam: any) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    const newExam = {
      ...exam,
      examId: exam.examId || 'EXM_' + Date.now(),
      difficultyDist: JSON.stringify(exam.difficultyDist || { easy: 40, mid: 40, hard: 20 })
    };

    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'createRow',
        sheetName: 'exams',
        rowObj: newExam
      });
    } else {
      const db = getLocalDB();
      db.exams.push({
        ...exam,
        examId: newExam.examId
      });
      saveLocalDB(db);
      return { success: true };
    }
  },

  updateExam: async (examId: string, exam: any) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    const dataToSave = {
      ...exam,
      difficultyDist: JSON.stringify(exam.difficultyDist || { easy: 40, mid: 40, hard: 20 })
    };

    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'updateRow',
        sheetName: 'exams',
        idKey: 'examId',
        idValue: examId,
        rowObj: dataToSave
      });
    } else {
      const db = getLocalDB();
      const idx = db.exams.findIndex((e: any) => String(e.examId) === String(examId));
      if (idx !== -1) {
        db.exams[idx] = { ...db.exams[idx], ...exam };
        saveLocalDB(db);
      }
      return { success: true };
    }
  },

  deleteExam: async (examId: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'deleteRow',
        sheetName: 'exams',
        idKey: 'examId',
        idValue: examId
      });
    } else {
      const db = getLocalDB();
      db.exams = db.exams.filter((e: any) => String(e.examId) !== String(examId));
      saveLocalDB(db);
      return { success: true };
    }
  }
};

// 8. RUNTIME SESSION SERVICES
export const sessionService = {
  getSessions: async () => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      const sessions = await directAppsScriptGet(appsScriptUrl, 'getSessions');
      return (Array.isArray(sessions) ? sessions : []).map((s: any) => {
        let parsedAnswers = {};
        try {
          if (typeof s.answers === 'string' && s.answers.trim()) {
            parsedAnswers = JSON.parse(s.answers);
          } else if (s.answers) {
            parsedAnswers = s.answers;
          }
        } catch (e) {}

        return {
          ...s,
          score: Number(s.score) || 0,
          remainingTime: Number(s.remainingTime) || 0,
          violations: Number(s.violations) || 0,
          warnings: Number(s.warnings) || 0,
          answers: parsedAnswers
        };
      });
    } else {
      const db = getLocalDB();
      return db.sessions;
    }
  },

  getActiveSession: async () => {
    const user = getSavedUser();
    if (!user) return null;
    const all = await sessionService.getSessions();
    const active = all.find((s: any) => 
      String(s.userId).trim().toLowerCase() === String(user.userId || user.adminId).trim().toLowerCase() && 
      (s.status === 'active' || s.status === 'started')
    );
    return active || null;
  },

  startExam: async (examId: string) => {
    const user = getSavedUser();
    if (!user) throw new Error('Autentikasi diperlukan.');
    
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'startExam',
        examId,
        userId: user.userId || user.adminId,
        username: user.name || user.username
      });
    } else {
      const db = getLocalDB();
      // Check if active session already exists for recovery
      const active = db.sessions.find((s: any) => 
        String(s.userId) === String(user.userId || user.adminId) && 
        String(s.examId) === String(examId) && 
        (s.status === 'active' || s.status === 'started')
      );
      if (active) {
        return { success: true, message: "Sesi dipulihkan", session: active, recovered: true };
      }

      const exam = db.exams.find((e: any) => String(e.examId) === String(examId));
      const sId = 'SES_' + Date.now() + '_' + Math.floor(Math.random() * 100);
      const newSession = {
        sessionId: sId,
        examId,
        userId: user.userId || user.adminId,
        username: user.name || user.username,
        startTime: new Date().toISOString(),
        remainingTime: (exam?.timer || 30) * 60,
        status: 'active',
        score: 0,
        feedback: '',
        answers: {},
        violations: 0,
        warnings: 0
      };
      db.sessions.push(newSession);
      saveLocalDB(db);
      writeClientLog(user.userId || user.adminId, user.name, 'user', 'EXAM_START', `Mulai pengerjaan ujian ID: ${examId}`);
      return { success: true, session: newSession };
    }
  },

  saveProgress: async (sessionId: string, answers: any, remainingTime: number) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'saveProgress',
        sessionId,
        answers,
        remainingTime
      });
    } else {
      const db = getLocalDB();
      const idx = db.sessions.findIndex((s: any) => String(s.sessionId) === String(sessionId));
      if (idx !== -1) {
        db.sessions[idx].answers = answers;
        db.sessions[idx].remainingTime = remainingTime;
        saveLocalDB(db);
      }
      return { success: true };
    }
  },

  logViolation: async (sessionId: string, type: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'logViolation',
        sessionId,
        reason: type
      });
    } else {
      const db = getLocalDB();
      const idx = db.sessions.findIndex((s: any) => String(s.sessionId) === String(sessionId));
      if (idx !== -1) {
        db.sessions[idx].violations = (db.sessions[idx].violations || 0) + 1;
        db.sessions[idx].warnings = (db.sessions[idx].warnings || 0) + 1;
        
        const user = getSavedUser();
        writeClientLog(user?.userId || 'system', user?.name || 'Siswa', 'user', 'VIOLATION', `Pelanggaran anti-cheat: ${type} pada sesi ${sessionId}`);
        
        // Auto-terminate check if violations >= 3
        if (db.sessions[idx].violations >= 3) {
          db.sessions[idx].status = 'submitted'; // Auto submit
          db.sessions[idx].feedback = 'Ujian dihentikan otomatis karena melakukan pelanggaran tab/fullscreen lebih dari 3x.';
        }
        saveLocalDB(db);
      }
      return { success: true };
    }
  },

  reopenSession: async (sessionId: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'updateRow',
        sheetName: 'sessions',
        idKey: 'sessionId',
        idValue: sessionId,
        rowObj: { status: 'active', violations: 0, warnings: 0 }
      });
    } else {
      const db = getLocalDB();
      const idx = db.sessions.findIndex((s: any) => String(s.sessionId) === String(sessionId));
      if (idx !== -1) {
        db.sessions[idx].status = 'active';
        db.sessions[idx].violations = 0;
        db.sessions[idx].warnings = 0;
        saveLocalDB(db);
      }
      return { success: true };
    }
  },

  addTime: async (sessionId: string, minutes: number) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      // Fetch session first to get current remainingTime
      const all = await sessionService.getSessions();
      const found = all.find((s: any) => String(s.sessionId) === String(sessionId));
      const current = found ? found.remainingTime : 0;
      return directAppsScriptPost(appsScriptUrl, {
        action: 'updateRow',
        sheetName: 'sessions',
        idKey: 'sessionId',
        idValue: sessionId,
        rowObj: { remainingTime: current + (minutes * 60) }
      });
    } else {
      const db = getLocalDB();
      const idx = db.sessions.findIndex((s: any) => String(s.sessionId) === String(sessionId));
      if (idx !== -1) {
        db.sessions[idx].remainingTime = (db.sessions[idx].remainingTime || 0) + (minutes * 60);
        saveLocalDB(db);
      }
      return { success: true };
    }
  },

  forceSubmit: async (sessionId: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      const all = await sessionService.getSessions();
      const found = all.find((s: any) => String(s.sessionId) === String(sessionId));
      const answers = found ? found.answers : {};
      return directAppsScriptPost(appsScriptUrl, {
        action: 'finishExam',
        sessionId,
        answers
      });
    } else {
      const db = getLocalDB();
      const idx = db.sessions.findIndex((s: any) => String(s.sessionId) === String(sessionId));
      if (idx !== -1) {
        const session = db.sessions[idx];
        const exams = db.exams;
        const currentExam = exams.find((e: any) => e.examId === session.examId);
        
        // Compute local score
        const questions = db.questions.filter((q: any) => {
          const pq = db.packageQuestions || [];
          const assigned = pq.filter((p: any) => p.questionId === q.questionId).map((p: any) => p.packageId);
          return q.packageId === currentExam?.packageId || assigned.includes(currentExam?.packageId);
        });

        let userEarnedScore = 0;
        let autoGradedMaxScore = 0;
        let mcqTotal = 0;
        let mcqCorrect = 0;

        questions.forEach((q: any) => {
          const maxVal = Number(q.score) || 10;
          if (q.type !== 'ESSAY') {
            autoGradedMaxScore += maxVal;
          }
          if (q.type === 'MCQ') {
            mcqTotal++;
          }

          const ans = session.answers[q.questionId];
          if (ans !== undefined && ans !== null) {
            const corrects = Array.isArray(q.correctAnswers) ? q.correctAnswers : [q.correctAnswers];
            if (q.type === 'MCQ' || q.type === 'TF') {
              if (String(ans).trim().toLowerCase() === String(corrects[0]).trim().toLowerCase()) {
                userEarnedScore += maxVal;
                if (q.type === 'MCQ') mcqCorrect++;
              }
            } else if (q.type === 'MA') {
              if (Array.isArray(ans) && ans.length === corrects.length && ans.every(v => corrects.includes(v))) {
                userEarnedScore += maxVal;
              }
            } else if (q.type === 'SA') {
              if (String(ans).trim().toLowerCase() === String(corrects[0]).trim().toLowerCase()) {
                userEarnedScore += maxVal;
              }
            }
          }
        });

        let score = 0;
        if (autoGradedMaxScore > 0) {
          score = Math.round((userEarnedScore / autoGradedMaxScore) * 100);
        } else if (mcqTotal > 0) {
          score = Math.round((mcqCorrect / mcqTotal) * 100);
        }

        db.sessions[idx].status = 'submitted';
        db.sessions[idx].score = score;
        db.sessions[idx].feedback = 'Dikumpulkan paksa oleh Pengawas/Admin.';
        saveLocalDB(db);
        writeClientLog(session.userId, session.username, 'user', 'EXAM_SUBMIT', `Ujian dikumpulkan paksa. Nilai: ${score}`);
      }
      return { success: true };
    }
  },

  submitExam: async (sessionId: string, answers: any) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'finishExam',
        sessionId,
        answers
      });
    } else {
      const db = getLocalDB();
      const idx = db.sessions.findIndex((s: any) => String(s.sessionId) === String(sessionId));
      if (idx !== -1) {
        const session = db.sessions[idx];
        const exams = db.exams;
        const currentExam = exams.find((e: any) => e.examId === session.examId);
        
        // Compute local score
        const questions = db.questions.filter((q: any) => {
          const pq = db.packageQuestions || [];
          const assigned = pq.filter((p: any) => p.questionId === q.questionId).map((p: any) => p.packageId);
          return q.packageId === currentExam?.packageId || assigned.includes(currentExam?.packageId);
        });

        let userEarnedScore = 0;
        let autoGradedMaxScore = 0;
        let mcqTotal = 0;
        let mcqCorrect = 0;

        questions.forEach((q: any) => {
          const maxVal = Number(q.score) || 10;
          if (q.type !== 'ESSAY') {
            autoGradedMaxScore += maxVal;
          }
          if (q.type === 'MCQ') {
            mcqTotal++;
          }

          const ans = answers[q.questionId];
          if (ans !== undefined && ans !== null) {
            const corrects = Array.isArray(q.correctAnswers) ? q.correctAnswers : [q.correctAnswers];
            if (q.type === 'MCQ' || q.type === 'TF') {
              if (String(ans).trim().toLowerCase() === String(corrects[0]).trim().toLowerCase()) {
                userEarnedScore += maxVal;
                if (q.type === 'MCQ') mcqCorrect++;
              }
            } else if (q.type === 'MA') {
              if (Array.isArray(ans) && ans.length === corrects.length && ans.every(v => corrects.includes(v))) {
                userEarnedScore += maxVal;
              }
            } else if (q.type === 'SA') {
              if (String(ans).trim().toLowerCase() === String(corrects[0]).trim().toLowerCase()) {
                userEarnedScore += maxVal;
              }
            }
          }
        });

        let score = 0;
        if (autoGradedMaxScore > 0) {
          score = Math.round((userEarnedScore / autoGradedMaxScore) * 100);
        } else if (mcqTotal > 0) {
          score = Math.round((mcqCorrect / mcqTotal) * 100);
        }

        db.sessions[idx].status = 'submitted';
        db.sessions[idx].score = score;
        db.sessions[idx].answers = answers;
        db.sessions[idx].feedback = 'Ujian berhasil dikerjakan secara jujur.';
        saveLocalDB(db);
        writeClientLog(session.userId, session.username, 'user', 'EXAM_SUBMIT', `Ujian dikumpulkan mandiri. Nilai: ${score}`);
        return { success: true, score, message: "Ujian Anda berhasil dikumpulkan dan diproses." };
      }
      return { success: false, message: "Sesi tidak ditemukan" };
    }
  },

  gradeSession: async (sessionId: string, score: number, feedback: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'updateRow',
        sheetName: 'sessions',
        idKey: 'sessionId',
        idValue: sessionId,
        rowObj: { score, feedback }
      });
    } else {
      const db = getLocalDB();
      const idx = db.sessions.findIndex((s: any) => String(s.sessionId) === String(sessionId));
      if (idx !== -1) {
        db.sessions[idx].score = score;
        db.sessions[idx].feedback = feedback;
        saveLocalDB(db);
        writeClientLog('admin', 'Pengawas', 'admin', 'EXAM_GRADE', `Koreksi nilai esai / override nilai ujian sesi ${sessionId} menjadi ${score}`);
      }
      return { success: true };
    }
  }
};

// 9. ANNOUNCEMENT SERVICES
export const announcementService = {
  getAnnouncements: async () => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      const list = await directAppsScriptGet(appsScriptUrl, 'getAnnouncements');
      return (Array.isArray(list) ? list : []).map((a: any) => ({
        ...a,
        active: parseBoolean(a.active)
      }));
    } else {
      const db = getLocalDB();
      return db.announcements;
    }
  },

  createAnnouncement: async (ann: any) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    const newAnn = {
      ...ann,
      id: ann.id || 'ANN_' + Date.now(),
      date: ann.date || new Date().toISOString().split('T')[0]
    };

    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'createRow',
        sheetName: 'announcements',
        rowObj: newAnn
      });
    } else {
      const db = getLocalDB();
      db.announcements.push(newAnn);
      saveLocalDB(db);
      return { success: true };
    }
  },

  deleteAnnouncement: async (id: string) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'deleteRow',
        sheetName: 'announcements',
        idKey: 'id',
        idValue: id
      });
    } else {
      const db = getLocalDB();
      db.announcements = db.announcements.filter((a: any) => String(a.id) !== String(id));
      saveLocalDB(db);
      return { success: true };
    }
  }
};

// 10. SYSTEM AUDIT LOG SERVICES
export const logService = {
  addLog: async (log: { userId: string; username: string; role: string; action: string; details: string }) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'logAction',
        userId: log.userId,
        username: log.username,
        role: log.role,
        logAction: log.action,
        details: log.details
      });
    } else {
      const db = getLocalDB();
      const newLog = {
        logId: 'LOG_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        userId: log.userId,
        username: log.username,
        role: log.role,
        action: log.action,
        details: log.details,
        timestamp: new Date().toISOString()
      };
      if (!db.logs) db.logs = [];
      db.logs.unshift(newLog);
      saveLocalDB(db);
      return { success: true };
    }
  },

  getLogs: async () => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptGet(appsScriptUrl, 'getLogs');
    } else {
      const db = getLocalDB();
      return db.logs;
    }
  },

  clearLogs: async () => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, { action: 'clearLogs' });
    } else {
      const db = getLocalDB();
      db.logs = [];
      saveLocalDB(db);
      return { success: true };
    }
  },

  deleteLogsBulk: async (logIds: string[]) => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      return directAppsScriptPost(appsScriptUrl, {
        action: 'deleteRowsBulk',
        sheetName: 'logs',
        idKey: 'logId',
        idValues: logIds
      });
    } else {
      const db = getLocalDB();
      db.logs = db.logs.filter((l: any) => !logIds.includes(String(l.logId)));
      saveLocalDB(db);
      return { success: true };
    }
  }
};

// ==========================================
// 10. DATABASE/SYSTEM SETUP SERVICE
// ==========================================
export const dbService = {
  syncDatabase: async () => {
    const appsScriptUrl = API_CONFIG.getAppsScriptUrl();
    if (appsScriptUrl) {
      const result = await directAppsScriptGet(appsScriptUrl, 'setup');
      return { success: true, message: result.message || 'Sinkronisasi struktur database Google Spreadsheet berhasil dilakukan.' };
    } else {
      return { success: true, message: 'Database lokal (localStorage) sudah tersinkronisasi otomatis.' };
    }
  }
};
