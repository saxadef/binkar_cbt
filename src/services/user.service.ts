/**
 * USER.SERVICE.TS - CBT LPKB BINA KARYA
 * Layanan manajemen data User dan data Admin di sistem CBT.
 */

import { userService, adminService } from './api';

export const UserService = {
  // Manajemen User
  getUsers: userService.getUsers,
  createUser: userService.createUser,
  updateUser: userService.updateUser,
  deleteUser: userService.deleteUser,
  importUsers: userService.importUsers,

  // Manajemen Admin
  getAdmins: adminService.getAdmins,
  createAdmin: adminService.createAdmin,
  deleteAdmin: adminService.deleteAdmin,
};
