/**
 * AUTH.SERVICE.TS - CBT LPKB BINA KARYA
 * Layanan pemrosesan autentikasi login peserta ujian dan instruktur.
 */

import { authService } from './api';

export const AuthService = {
  /**
   * Login untuk Akun Admin / Instruktur
   */
  loginAdmin: authService.loginAdmin,

  /**
   * Login untuk Akun User / Peserta Ujian
   */
  loginUser: authService.loginUser,
};
