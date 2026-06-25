/**
 * AUTH.TYPES.TS - CBT LPKB BINA KARYA
 * Definisi tipe data untuk autentikasi dan otorisasi pengguna.
 */

export interface UserPayload {
  userId: string;
  name: string;
  nickname: string;
  role: 'user';
}

export interface AdminPayload {
  adminId: string;
  username: string;
  role: 'admin' | 'instructor';
  name: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  user: UserPayload | AdminPayload;
}
