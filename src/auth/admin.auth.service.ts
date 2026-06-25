/**
 * ADMIN.AUTH.SERVICE.TS - CBT LPKB BINA KARYA
 * Layanan khusus penanganan autentikasi admin dan instruktur.
 */

import { authService } from '../services/api';

export const AdminAuthService = {
  /**
   * Mengirimkan data username dan password admin ke endpoint server
   */
  loginAdmin: authService.loginAdmin,
};
