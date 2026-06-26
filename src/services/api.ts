/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// File ini berfungsi untuk menjembatani komunikasi data dari frontend ke Express backend API
import { getCmsSettings } from '../config/cms';
import { API_CONFIG } from '../config/api.config';

// Mendapatkan JWT Token palsu dari localStorage
export function getAuthToken(): string | null {
  return localStorage.getItem('cbt_auth_token');
}

// Mendapatkan info user login dari localStorage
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

// Menghapus data login saat user logout
export function clearAuthSession(): void {
  localStorage.removeItem('cbt_auth_token');
  localStorage.removeItem('cbt_logged_user');
}

/**
 * Custom Fetch wrapper untuk menangani Bearer Token otomatis dan routing ke server port 3000
 * // Berfungsi untuk mengirimkan payload terenkripsi ringan ke server demi keamanan transaksi data
 */
async function apiFetch(endpoint: string, options: RequestInit = {}): Promise<any> {
  const token = getAuthToken();
  const appsScriptUrl = API_CONFIG.getAppsScriptUrl();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  } as any;

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (appsScriptUrl) {
    headers['X-Apps-Script-Url'] = appsScriptUrl;
  }

  // Panggil endpoint relative, otomatis diarahkan ke Cloud Run / Local port 3000 via reverse proxy
  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Gagal mengambil data dari server (${response.status})`);
  }

  return response.json();
}

// ==========================================
// SERVICE API MODULES
// ==========================================


export const mediaService = {
  uploadMedia: async (data: { fileName: string; mimeType: string; base64Data: string }) => apiFetch('/api/media-lib/upload', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getAllMedia: async () => apiFetch('/api/media-lib/all', { method: 'GET' }),
  deleteMedia: async (mediaId: string) => apiFetch(`/api/media-lib/delete/${mediaId}`, { method: 'POST' }),
};

// // 1. AUTHENTICATION SERVICES
export const authService = {
  // Login khusus Admin / Instruktur
  loginAdmin: async (username: string, password?: string) => {
    const res = await apiFetch('/api/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    if (res.success) {
      localStorage.setItem('cbt_auth_token', res.token);
      localStorage.setItem('cbt_logged_user', JSON.stringify({ ...res.user, type: 'admin' }));
    }
    return res;
  },

  // Login khusus User / Peserta
  loginUser: async (username: string, password?: string) => {
    const res = await apiFetch('/api/auth/user-login', {
      method: 'POST',
      body: JSON.stringify({ 
        username,
        password
      })
    });
    if (res.success) {
      localStorage.setItem('cbt_auth_token', res.token);
      localStorage.setItem('cbt_logged_user', JSON.stringify({ ...res.user, type: 'user' }));
    }
    return res;
  }
};

// // 2. USER MANAGEMENT SERVICES (SISWA)
export const userService = {
  getUsers: async () => apiFetch('/api/users'),
  createUser: async (user: any) => apiFetch('/api/users', {
    method: 'POST',
    body: JSON.stringify(user)
  }),
  updateUser: async (userId: string, data: any) => apiFetch(`/api/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteUser: async (userId: string) => apiFetch(`/api/users/${userId}`, {
    method: 'DELETE'
  }),
  importUsers: async (list: any[]) => apiFetch('/api/users/import', {
    method: 'POST',
    body: JSON.stringify({ list })
  })
};

// // 3. ADMIN MANAGEMENT SERVICES
export const adminService = {
  getAdmins: async () => apiFetch('/api/admins'),
  createAdmin: async (admin: any) => apiFetch('/api/admins', {
    method: 'POST',
    body: JSON.stringify(admin)
  }),
  updateAdmin: async (adminId: string, data: any) => apiFetch(`/api/admins/${adminId}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteAdmin: async (adminId: string) => apiFetch(`/api/admins/${adminId}`, {
    method: 'DELETE'
  })
};

// // 4. PAKET SOAL SERVICES
export const packageService = {
  getPackages: async () => apiFetch('/api/packages'),
  createPackage: async (pkg: any) => apiFetch('/api/packages', {
    method: 'POST',
    body: JSON.stringify(pkg)
  }),
  updatePackage: async (packageId: string, pkg: any) => apiFetch(`/api/packages/${packageId}`, {
    method: 'PUT',
    body: JSON.stringify(pkg)
  }),
  deletePackage: async (packageId: string) => apiFetch(`/api/packages/${packageId}`, {
    method: 'DELETE'
  })
};

// // 5. BANK SOAL SERVICES
export const questionService = {
  getQuestions: async () => apiFetch('/api/questions'),
  createQuestion: async (q: any) => apiFetch('/api/questions', {
    method: 'POST',
    body: JSON.stringify(q)
  }),
  updateQuestion: async (questionId: string, q: any) => apiFetch(`/api/questions/${questionId}`, {
    method: 'PUT',
    body: JSON.stringify(q)
  }),
  deleteQuestion: async (questionId: string) => apiFetch(`/api/questions/${questionId}`, {
    method: 'DELETE'
  }),
  bulkSave: async (questions: any[]) => apiFetch('/api/questions/bulk-save', {
    method: 'POST',
    body: JSON.stringify({ questions })
  })
};

// // 6. EXAM BUILDER SERVICES
export const examService = {
  getExams: async () => apiFetch('/api/exams'),
  createExam: async (exam: any) => apiFetch('/api/exams', {
    method: 'POST',
    body: JSON.stringify(exam)
  }),
  updateExam: async (examId: string, exam: any) => apiFetch(`/api/exams/${examId}`, {
    method: 'PUT',
    body: JSON.stringify(exam)
  }),
  deleteExam: async (examId: string) => apiFetch(`/api/exams/${examId}`, {
    method: 'DELETE'
  })
};

// // 7. RUNTIME SESSION SERVICES
export const sessionService = {
  getSessions: async () => apiFetch('/api/sessions'),
  getActiveSession: async () => apiFetch('/api/sessions/active'),
  
  // User memulai / menyambung ujian
  startExam: async (examId: string) => apiFetch('/api/sessions/start', {
    method: 'POST',
    body: JSON.stringify({ examId })
  }),

  // User menyimpan progress pengerjaan real-time
  saveProgress: async (sessionId: string, answers: any, remainingTime: number) => apiFetch('/api/sessions/save-progress', {
    method: 'POST',
    body: JSON.stringify({ sessionId, answers, remainingTime })
  }),

  // Mencatat pelanggaran anti-cheat (tab-switch, escape fullscreen)
  logViolation: async (sessionId: string, type: string) => apiFetch('/api/sessions/log-violation', {
    method: 'POST',
    body: JSON.stringify({ sessionId, type })
  }),

  // Admin melakukan pembukaan kembali sesi ujian user yang ditendang
  reopenSession: async (sessionId: string) => apiFetch('/api/sessions/reopen', {
    method: 'POST',
    body: JSON.stringify({ sessionId })
  }),

  // Admin menambahkan sisa waktu pengerjaan
  addTime: async (sessionId: string, minutes: number) => apiFetch('/api/sessions/add-time', {
    method: 'POST',
    body: JSON.stringify({ sessionId, minutes })
  }),

  // Admin memaksa submit ujian user
  forceSubmit: async (sessionId: string) => apiFetch('/api/sessions/force-submit', {
    method: 'POST',
    body: JSON.stringify({ sessionId })
  }),

  // User melakukan submit mandiri secara final
  submitExam: async (sessionId: string, answers: any) => apiFetch('/api/save-exam', {
    method: 'POST',
    body: JSON.stringify({ sessionId, answers })
  }),

  // Instruktur mengoreksi manual esai / override nilai akhir user
  gradeSession: async (sessionId: string, score: number, feedback: string) => apiFetch('/api/sessions/grade', {
    method: 'POST',
    body: JSON.stringify({ sessionId, score, feedback })
  })
};

// // 8. ANNOUNCEMENT SERVICES
export const announcementService = {
  getAnnouncements: async () => apiFetch('/api/announcements'),
  createAnnouncement: async (ann: any) => apiFetch('/api/announcements', {
    method: 'POST',
    body: JSON.stringify(ann)
  }),
  deleteAnnouncement: async (id: string) => apiFetch(`/api/announcements/${id}`, {
    method: 'DELETE'
  })
};

// // 9. SYSTEM AUDIT LOG SERVICES
export const logService = {
  getLogs: async () => apiFetch('/api/logs'),
  clearLogs: async () => apiFetch('/api/logs/clear', {
    method: 'POST'
  }),
  deleteLogsBulk: async (logIds: string[]) => apiFetch('/api/logs/delete-bulk', {
    method: 'POST',
    body: JSON.stringify({ logIds })
  })
};
