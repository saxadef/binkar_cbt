/**
 * USER.TYPES.TS - CBT LPKB BINA KARYA
 * Definisi tipe data untuk data pengguna/peserta ujian.
 */

export interface User {
  userId: string;     // Kode Unik / Username (digunakan untuk login)
  name: string;       // Nama Lengkap User
  nickname?: string;  // Nama Panggilan User
  username?: string;  // Username
  password?: string;  // Kata Sandi Akun User
  role: 'user';       // Peran pengguna, selalu 'user' untuk tipe ini
  status: 'active' | 'inactive'; // Status keaktifan user
}

export interface Admin {
  adminId: string;    // ID Unik Admin/Instruktur
  name: string;       // Nama Lengkap Admin
  username: string;   // Username untuk login
  password?: string;  // Kata Sandi Akun Admin
  role: 'admin' | 'instructor'; // Peran: admin memiliki akses penuh, instruktur setara untuk MVP
}
