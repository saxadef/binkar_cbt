/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GlobalSettings } from '../../types';
import { getCmsSettings, saveCmsSettings, DEFAULT_SVG_LOGO } from '../../config/cms';
import { Save, Upload, Link, Check, RefreshCw, Trash2, HelpCircle, Plus, Edit2, KeyRound, Key, Sliders } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState<GlobalSettings>(getCmsSettings());
  const [isSaved, setIsSaved] = useState(false);
  const [logoPreview, setLogoPreview] = useState(settings.websiteLogo);

  // Load settings awal
  useEffect(() => {
    setSettings(getCmsSettings());
    setLogoPreview(getCmsSettings().websiteLogo);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveCmsSettings(settings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  // Mengubah logo via Base64 upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setLogoPreview(base64String);
        setSettings({ ...settings, websiteLogo: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  // Mereset logo kembali ke bawaan BK Bina Karya
  const handleResetLogo = () => {
    setLogoPreview(DEFAULT_SVG_LOGO);
    setSettings({ ...settings, websiteLogo: DEFAULT_SVG_LOGO });
  };

    const handleSyncDB = async () => {
    if (!confirm('Apakah Anda yakin ingin menyinkronkan struktur database dengan Spreadsheet? Ini tidak akan menghapus data yang ada, tetapi akan memperbarui kolom yang kurang.')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/setup', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        alert('Sinkronisasi berhasil: ' + data.message);
      } else {
        alert('Gagal: ' + data.message);
      }
    } catch (e: any) {
      alert('Error: ' + e.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center border-b border-gray-100 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Global Settings (Pengaturan CMS)</h1>
          <p className="text-sm text-gray-500">Sesuaikan identitas lembaga, logo, dan integrasi spreadsheet tanpa hardcoded.</p>
        </div>
        <button
          onClick={handleSyncDB}
          className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg transition shadow-xs"
        >
          <RefreshCw size={16} />
          Sinkronisasi Database
        </button>
      </div>

      {isSaved && (
        <div className="bg-green-50 border border-green-200 text-green-800 rounded-xl px-4 py-3 text-sm flex items-center gap-2 shadow-sm">
          <Check size={18} className="text-green-600" />
          <span>Pengaturan CMS berhasil disimpan dan diterapkan secara real-time ke seluruh sistem!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-gray-200 rounded-xl shadow-xs overflow-hidden">
        <div className="p-6 space-y-6">
          
          {/* IDENTITAS WEBSITE */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">// Nama Website Lembaga</label>
              <input
                type="text"
                value={settings.websiteName}
                onChange={(e) => setSettings({ ...settings, websiteName: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                placeholder="Masukkan nama website lembaga..."
                required
              />
              <p className="text-xs text-gray-400 mt-1">Mengubah seluruh penyebutan nama instansi di header, footer, dan laman masuk.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">// Judul Tab Browser (Document Title)</label>
              <input
                type="text"
                value={settings.tabTitle}
                onChange={(e) => setSettings({ ...settings, tabTitle: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                placeholder="Masukkan judul tab browser..."
                required
              />
              <p className="text-xs text-gray-400 mt-1">Mengubah teks yang tampil di tab browser secara dinamis.</p>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* LOGO UPLOAD & PREVIEW */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">// Logo LPKB BINA KARYA</label>
            <div className="flex flex-col sm:flex-row items-center gap-6 bg-gray-50 border border-gray-100 p-4 rounded-xl">
              <div className="w-24 h-24 bg-white border border-gray-200 rounded-xl flex items-center justify-center p-2 shadow-inner overflow-hidden">
                <img src={logoPreview} alt="Logo Preview" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
              </div>
              <div className="flex-1 space-y-2">
                <p className="text-xs text-gray-500">Unggah berkas gambar logo resmi LPKB Bina Karya (format PNG, JPG, atau SVG). Logo ini akan tampil di dashboard guru dan peserta.</p>
                <div className="flex flex-wrap gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-white bg-amber-500 hover:bg-amber-600 px-3 py-2 rounded-lg cursor-pointer transition">
                    <Upload size={14} />
                    Unggah Logo Baru
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleResetLogo}
                    className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 px-3 py-2 rounded-lg transition"
                  >
                    <RefreshCw size={14} />
                    Reset ke Bawaan
                  </button>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* INTEGRASI DATABASE & SPREADSHEET */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">// Google Apps Script Web App URL</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Link size={16} className="text-gray-400" />
                </div>
                <input
                  type="url"
                  value={settings.appsScriptUrl}
                  onChange={(e) => setSettings({ ...settings, appsScriptUrl: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                  placeholder="https://script.google.com/macros/s/.../exec"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Kosongkan jika ingin menggunakan database lokal virtual untuk demonstrasi di AI Studio.</p>
            </div>

            {/* JEMBATAN KE SETELAN MENU LOGIN */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-4 shadow-xs">
              <div className="bg-amber-500 text-white p-2.5 rounded-lg shrink-0">
                <Sliders size={20} />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-amber-900">// Pengaturan Lanjutan Menu Login Telah Dipindahkan</h4>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Seluruh kontrol kustomisasi visual halaman login (Peserta & Admin), jenis identitas login (Checklist & CRUD), password pengaman, serta pembuatan token ujian telah dipisahkan ke modul khusus agar sistem lebih modular dan rapi.
                </p>
                <div className="pt-2">
                  <span className="text-[10px] font-black uppercase text-amber-600 bg-white border border-amber-200 px-2.5 py-1 rounded-md">
                    Silakan gunakan menu "Setelan Menu Login" di bilah samping (Sidebar) kiri.
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>

        <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-1.5 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 px-4 py-2 rounded-lg transition shadow-xs"
          >
            <Save size={16} />
            Simpan Konfigurasi
          </button>
        </div>
      </form>
    </div>
  );
}
