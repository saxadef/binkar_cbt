/**
 * USER.AUTH.SERVICE.TS - CBT LPKB BINA KARYA
 * Layanan khusus penanganan autentikasi login user.
 */

import { authService } from '../services/api';

export const UserAuthService = {
  /**
   * Mengirimkan kredensial user (NIS, nama panggilan, password) ke server
   */
  loginUser: authService.loginUser,
};
