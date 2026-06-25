/**
 * SETTINGS.SERVICE.TS - CBT LPKB BINA KARYA
 * Layanan pengaturan konfigurasi global, CMS, branding, dan sinkronisasi Apps Script.
 */

import { announcementService } from './api';
import { getCmsSettings, saveCmsSettings } from '../config/cms';

export const SettingsService = {
  // Pengumuman
  getAnnouncements: announcementService.getAnnouncements,
  createAnnouncement: announcementService.createAnnouncement,
  deleteAnnouncement: announcementService.deleteAnnouncement,

  // CMS Settings & Branding
  getCmsSettings,
  saveCmsSettings,
};
