/**
 * API.CONFIG.TS - CBT LPKB BINA KARYA
 * Konfigurasi URL Base API Endpoint untuk integrasi backend lokal maupun Google Apps Script.
 */
import { DEFAULT_SETTINGS } from './cms';

export const API_CONFIG = {
  // Base URL server local
  localApiBaseUrl: '/api',
  
  // URL endpoint Google Apps Script Web App (diambil dinamis dari CMS Settings)
  getAppsScriptUrl: (): string => {
    try {
      const saved = localStorage.getItem('cbt_cms_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.appsScriptUrl !== undefined ? parsed.appsScriptUrl : DEFAULT_SETTINGS.appsScriptUrl;
      }
    } catch (e) {
      console.error('Gagal mengambil Apps Script URL:', e);
    }
    return DEFAULT_SETTINGS.appsScriptUrl;
  },
  
  // Deteksi mode database: 'local' (JSON) atau 'apps_script' (Google Spreadsheet)
  getDatabaseMode: (): 'local' | 'apps_script' => {
    const url = API_CONFIG.getAppsScriptUrl();
    return url && url !== '' ? 'apps_script' : 'local';
  }
};
