/**
 * LOGINSETTINGSPANEL.TSX - CBT LPKB BINA KARYA
 * Komponen terpisah untuk mengatur seluruh aspek visual dan fungsionalitas menu login (User & Admin).
 * Dilengkapi dengan 2 Tab (User & Admin), Sistem CRUD Checklist Identitas, dan CRUD Token Ujian.
 */

import React, { useState, useEffect } from 'react';
import { GlobalSettings, LoginFieldOption, ExamToken } from '../../../types';
import { getCmsSettings, saveCmsSettings } from '../../../config/cms';
import { 
  Check, 
  Trash2, 
  Plus, 
  Edit2, 
  KeyRound, 
  User, 
  Shield, 
  Eye, 
  HelpCircle, 
  Layout, 
  Sliders, 
  RotateCcw,
  Sparkles,
  Info
} from 'lucide-react';

export default function LoginSettingsPanel() {
  // Pengaturan global CMS yang dimuat secara dinamis
  const [settings, setSettings] = useState<GlobalSettings>(getCmsSettings());
  const [activeTab, setActiveTab] = useState<'user' | 'admin'>('user');
  const [isSaved, setIsSaved] = useState(false);

  // Helper untuk memastikan label identitas utama yang dipilih adalah salah satu yang aktif
  const getValidIdentifierLabel = (fields: LoginFieldOption[], currentLabel: string): string => {
    const activeFields = (fields || []).filter(f => f.isActive);
    if (activeFields.some(f => f.label === currentLabel)) {
      return currentLabel;
    }
    if (activeFields.length > 0) {
      return activeFields[0].label;
    }
    return 'Username';
  };

  // Fungsi helper untuk menyimpan state lokal dan langsung autosave ke LocalStorage + memancarkan event kustom
  const updateSettingsAndSave = (newSettings: GlobalSettings) => {
    const validLabel = getValidIdentifierLabel(
      newSettings.loginFields || [],
      newSettings.studentIdentifierLabel || 'NIS'
    );
    const updated = {
      ...newSettings,
      studentIdentifierLabel: validLabel
    };
    setSettings(updated);
    saveCmsSettings(updated);
  };

  // --- STATE KHUSUS IDENTITAS LOGIN (FIELDS) ---
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldPlaceholder, setNewFieldPlaceholder] = useState('');
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [editingFieldLabel, setEditingFieldLabel] = useState('');
  const [editingFieldPlaceholder, setEditingFieldPlaceholder] = useState('');

  // --- STATE KHUSUS TOKEN UJIAN (TOKENS) ---
  const [newTokenCode, setNewTokenCode] = useState('');
  const [newTokenDesc, setNewTokenDesc] = useState('');
  const [newTokenExpiry, setNewTokenExpiry] = useState('30 Menit');

  // Load setelan saat pertama kali dimuat
  useEffect(() => {
    setSettings(getCmsSettings());
  }, []);

  // Fungsi menyimpan seluruh konfigurasi ke LocalStorage secara terintegrasi
  const handleSaveAll = () => {
    saveCmsSettings(settings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  // Reset ke pengaturan bawaan kustomisasi login
  const handleResetToDefault = () => {
    if (confirm('Apakah Anda yakin ingin menyetel ulang seluruh teks & warna halaman login ke setelan bawaan?')) {
      const defaultSettings = {
        ...settings,
        studentLoginTitle: 'Gateway Peserta Ujian',
        brandText: settings.websiteName || 'LPKB BINA KARYA',
        brandTextSize: 'text-sm md:text-base',
        brandTextColor: 'text-slate-800',
        studentLoginInstruction: 'Sistem masuk di-set menggunakan username, beserta Password pengaman.',
        adminGatewayButtonText: '⚙ Gateway Masuk Admin / Instruktur / Guru →',
        studentLoginFooterText: 'Gunakan perangkat stabil untuk memperlancar proses pengerjaan ujian.',
        studentLoginButtonText: 'Masuk Ruang Ujian',
        adminLoginTitle: 'Gateway Admin / Instruktur',
        adminLoginButtonText: 'Masuk Dashboard Admin',
        userGatewayButtonText: '← Masuk',
        adminLoginInstruction: 'Aplikasi Computer Based Test (CBT) LPKB Bina Karya.'
      };
      updateSettingsAndSave(defaultSettings);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  // --- HANDLER CRUD: KATEGORI IDENTITAS (FIELDS) ---
  const handleAddField = () => {
    if (!newFieldLabel.trim()) return;
    const currentFields = settings.loginFields || [];
    const newField: LoginFieldOption = {
      id: Date.now().toString(),
      label: newFieldLabel.trim(),
      placeholder: newFieldPlaceholder.trim() || `Contoh: ${newFieldLabel.trim()}123`,
      isActive: true
    };
    updateSettingsAndSave({
      ...settings,
      loginFields: [...currentFields, newField]
    });
    setNewFieldLabel('');
    setNewFieldPlaceholder('');
  };

  const startEditField = (field: LoginFieldOption) => {
    setEditingFieldId(field.id);
    setEditingFieldLabel(field.label);
    setEditingFieldPlaceholder(field.placeholder);
  };

  const handleSaveEditField = () => {
    if (!editingFieldLabel.trim() || !editingFieldId) return;
    const updatedFields = (settings.loginFields || []).map(f => {
      if (f.id === editingFieldId) {
        return {
          ...f,
          label: editingFieldLabel.trim(),
          placeholder: editingFieldPlaceholder.trim() || `Contoh: ${editingFieldLabel.trim()}123`
        };
      }
      return f;
    });

    let nextIdentifierLabel = settings.studentIdentifierLabel || 'NIS';
    const targetFieldBefore = (settings.loginFields || []).find(f => f.id === editingFieldId);
    if (targetFieldBefore && targetFieldBefore.label === nextIdentifierLabel) {
      nextIdentifierLabel = editingFieldLabel.trim();
    }

    updateSettingsAndSave({
      ...settings,
      loginFields: updatedFields,
      studentIdentifierLabel: nextIdentifierLabel
    });
    setEditingFieldId(null);
  };

  const handleDeleteField = (id: string) => {
    const targetField = (settings.loginFields || []).find(f => f.id === id);
    const updatedFields = (settings.loginFields || []).filter(f => f.id !== id);

    let nextIdentifierLabel = settings.studentIdentifierLabel || 'NIS';
    if (targetField && targetField.label === nextIdentifierLabel) {
      const activeFields = updatedFields.filter(f => f.isActive);
      if (activeFields.length > 0) {
        nextIdentifierLabel = activeFields[0].label;
      } else {
        nextIdentifierLabel = 'Username';
      }
    }

    updateSettingsAndSave({
      ...settings,
      loginFields: updatedFields,
      studentIdentifierLabel: nextIdentifierLabel
    });
  };

  const handleToggleFieldActive = (id: string) => {
    const updatedFields = (settings.loginFields || []).map(f => {
      if (f.id === id) {
        return { ...f, isActive: !f.isActive };
      }
      return f;
    });

    const targetField = (settings.loginFields || []).find(f => f.id === id);
    let nextIdentifierLabel = settings.studentIdentifierLabel || 'NIS';

    if (targetField && targetField.isActive) {
      // Jika tadinya aktif dan sekarang di-deaktifkan, dan ia adalah label yang terpilih
      if (targetField.label === nextIdentifierLabel) {
        const activeFields = updatedFields.filter(f => f.isActive);
        if (activeFields.length > 0) {
          nextIdentifierLabel = activeFields[0].label;
        } else {
          nextIdentifierLabel = 'Username';
        }
      }
    }

    updateSettingsAndSave({
      ...settings,
      loginFields: updatedFields,
      studentIdentifierLabel: nextIdentifierLabel
    });
  };

  // --- HANDLER CRUD: TOKEN UJIAN (TOKENS) ---
  const generateRandomToken = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = 'BK-';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewTokenCode(code);
  };

  const handleAddToken = () => {
    if (!newTokenCode.trim()) return;
    const currentTokens = settings.examTokens || [];
    const newToken: ExamToken = {
      id: Date.now().toString(),
      tokenCode: newTokenCode.trim().toUpperCase(),
      description: newTokenDesc.trim() || 'Token Pelaksanaan Ujian Umum',
      createdAt: new Date().toISOString(),
      expiredAt: newTokenExpiry,
      isActive: true
    };
    updateSettingsAndSave({
      ...settings,
      examTokens: [...currentTokens, newToken]
    });
    setNewTokenCode('');
    setNewTokenDesc('');
  };

  const handleDeleteToken = (id: string) => {
    const updatedTokens = (settings.examTokens || []).filter(t => t.id !== id);
    updateSettingsAndSave({ ...settings, examTokens: updatedTokens });
  };

  const handleToggleTokenActive = (id: string) => {
    const updatedTokens = (settings.examTokens || []).map(t => {
      if (t.id === id) {
        return { ...t, isActive: !t.isActive };
      }
      return t;
    });
    updateSettingsAndSave({ ...settings, examTokens: updatedTokens });
  };

  // Mendapatkan label identitas utama yang aktif untuk preview petunjuk user
  const currentIdLabel = settings.studentIdentifierLabel || 'NIS';

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* HEADER UTAMA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4 gap-4">
        <div>
          <h1 className="text-xl font-black text-gray-800 tracking-tight flex items-center gap-2">
            <Layout className="text-amber-500" size={20} />
            Setelan Kustomisasi Menu Login
          </h1>
          <p className="text-xs text-gray-500">
            Atur visual, branding LPKB, instruksi, password pengaman, jenis identitas (Checklist & CRUD), serta token ujian.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleResetToDefault}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
            title="Setel ulang ke default"
          >
            <RotateCcw size={13} />
            Reset Default
          </button>
          <button
            onClick={handleSaveAll}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-amber-500 hover:bg-amber-600 rounded-lg text-xs font-semibold text-white shadow-xs transition cursor-pointer"
          >
            <Check size={14} />
            Simpan Setelan Login
          </button>
        </div>
      </div>

      {/* NOTIFIKASI BERHASIL DISIMPAN */}
      {isSaved && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-3 text-xs flex items-center gap-2 shadow-xs transition animate-fade-in">
          <Check size={16} className="text-emerald-600" />
          <span>Kustomisasi login berhasil disimpan dan diintegrasikan ke halaman depan (Peserta & Admin)!</span>
        </div>
      )}

      {/* 2 TAB NAVIGATION */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('user')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
            activeTab === 'user'
              ? 'border-amber-500 text-amber-600'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <User size={14} />
          Tab User
        </button>
        <button
          onClick={() => setActiveTab('admin')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition cursor-pointer ${
            activeTab === 'admin'
              ? 'border-amber-500 text-amber-600'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Shield size={14} />
          Tab Admin (Guru / Instruktur)
        </button>
      </div>

      {/* PANEL UTAMA BERDASARKAN TAB */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* KOLOM KIRI: EDITING FORM (8 OF 12 COLS) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* TAB SISWA / USER */}
          {activeTab === 'user' && (
            <div className="space-y-6">
              
              {/* BRANDING & TEXT SETTINGS */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 shadow-xs">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-gray-100 pb-2 flex items-center gap-1.5">
                  <Sliders size={14} className="text-amber-500" />
                  // Kustomisasi Teks & Branding Halaman Login User
                </h3>

                <div className="grid grid-cols-1 gap-4">
                  
                  {/* Teks Branding Utama (LPKB BINA KARYA) */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Nama Brand Utama</label>
                    <input
                      type="text"
                      value={settings.brandText ?? 'LPKB BINA KARYA'}
                      onChange={(e) => updateSettingsAndSave({ ...settings, brandText: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 outline-none transition font-bold"
                      placeholder="LPKB BINA KARYA"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Ukuran Font Nama Brand */}
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Ukuran Font</label>
                      <select
                        value={settings.brandTextSize ?? 'text-sm md:text-base'}
                        onChange={(e) => updateSettingsAndSave({ ...settings, brandTextSize: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs bg-white focus:ring-1 focus:ring-amber-500 outline-none transition font-semibold"
                      >
                        <option value="text-xs">Sangat Kecil (text-xs)</option>
                        <option value="text-sm">Kecil (text-sm)</option>
                        <option value="text-sm md:text-base">Normal (text-base)</option>
                        <option value="text-base md:text-lg">Sedang (text-lg)</option>
                        <option value="text-lg md:text-xl">Besar (text-xl)</option>
                        <option value="text-xl md:text-2xl">Sangat Besar (text-2xl)</option>
                        <option value="text-2xl md:text-3xl">Ekstra Besar (text-3xl)</option>
                        <option value="text-3xl md:text-4xl">Raksasa (text-4xl)</option>
                      </select>
                    </div>

                    {/* Warna Font Nama Brand */}
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Warna Teks</label>
                      <select
                        value={settings.brandTextColor ?? 'text-slate-800'}
                        onChange={(e) => updateSettingsAndSave({ ...settings, brandTextColor: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs bg-white focus:ring-1 focus:ring-amber-500 outline-none transition font-semibold"
                      >
                        <option value="text-slate-800">Slate Gelap (Default)</option>
                        <option value="text-gray-800">Abu Gelap (Grey)</option>
                        <option value="text-blue-600">Biru Cerah (Blue)</option>
                        <option value="text-amber-500">Kuning Amber (Amber)</option>
                        <option value="text-emerald-600">Hijau Segar (Emerald)</option>
                        <option value="text-red-600">Merah Peringatan (Red)</option>
                        <option value="text-purple-600">Ungu Anggun (Purple)</option>
                        <option value="text-indigo-600">Indigo Premium (Indigo)</option>
                      </select>
                    </div>
                  </div>

                  {/* Subtitle / Judul Form (Gateway Peserta Ujian / User) */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Judul Form Login User</label>
                    <input
                      type="text"
                      value={settings.studentLoginTitle ?? 'Gateway Peserta Ujian'}
                      onChange={(e) => updateSettingsAndSave({ ...settings, studentLoginTitle: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 outline-none transition"
                      placeholder="Gateway Peserta Ujian"
                    />
                  </div>

                  {/* Kotak Petunjuk Kuning (studentLoginInstruction) */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Kotak Petunjuk Kuning</label>
                      <span className="text-[9px] text-amber-600 font-mono">Gunakan {'{label}'} untuk label otomatis</span>
                    </div>
                    <textarea
                      value={settings.studentLoginInstruction ?? 'Sistem masuk di-set menggunakan {label} Peserta, nama panggilan, beserta Password pengaman.'}
                      onChange={(e) => updateSettingsAndSave({ ...settings, studentLoginInstruction: e.target.value })}
                      rows={2}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 outline-none transition"
                      placeholder="Masukkan teks keterangan..."
                    />
                  </div>

                  {/* Tombol Pindah ke Login Admin */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Teks Tombol Gateway Admin</label>
                    <input
                      type="text"
                      value={settings.adminGatewayButtonText ?? '⚙ Gateway Masuk Admin / Instruktur / Guru →'}
                      onChange={(e) => updateSettingsAndSave({ ...settings, adminGatewayButtonText: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 outline-none transition"
                      placeholder="⚙ Gateway Masuk Admin / Instruktur / Guru →"
                    />
                  </div>

                  {/* Subtext kestabilan perangkat */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Teks Sub-Footer Kestabilan Perangkat</label>
                    <input
                      type="text"
                      value={settings.studentLoginFooterText ?? 'Gunakan perangkat stabil untuk memperlancar proses pengerjaan ujian.'}
                      onChange={(e) => updateSettingsAndSave({ ...settings, studentLoginFooterText: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 outline-none transition"
                      placeholder="Gunakan perangkat stabil untuk memperlancar proses pengerjaan ujian."
                    />
                  </div>

                  {/* Teks Tombol Login Utama User */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Teks Tombol Login User Utama</label>
                    <input
                      type="text"
                      value={settings.studentLoginButtonText ?? 'Masuk Ruang Ujian'}
                      onChange={(e) => updateSettingsAndSave({ ...settings, studentLoginButtonText: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 outline-none transition"
                      placeholder="Masuk Ruang Ujian"
                    />
                  </div>

                </div>
              </div>

              {/* INTEGRASI KELOLA IDENTITAS LOGIN (CHECKLIST & CRUD) */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <User size={14} className="text-amber-500" />
                    // Kelola Opsi Kolom Login (NIS / NISN / No Ujian)
                  </h3>
                  {/* Toggle Mode Kustom */}
                  <label className="relative inline-flex items-center cursor-pointer scale-90">
                    <input
                      type="checkbox"
                      checked={settings.useCustomLabel ?? true}
                      onChange={(e) => updateSettingsAndSave({ ...settings, useCustomLabel: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                    <span className="ml-2 text-[10px] font-bold text-gray-500 uppercase">Kustom Label</span>
                  </label>
                </div>

                {settings.useCustomLabel ?? true ? (
                  <div className="space-y-4">
                    {/* Daftar Opsi checklist */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(settings.loginFields || []).map((field) => (
                        <div
                          key={field.id}
                          className={`flex items-center justify-between p-2.5 rounded-lg border transition ${
                            field.isActive ? 'bg-amber-50/40 border-amber-200' : 'bg-white border-gray-200'
                          }`}
                        >
                          <label className="flex items-center gap-2 cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={field.isActive}
                              onChange={() => handleToggleFieldActive(field.id)}
                              className="w-3.5 h-3.5 text-amber-500 border-gray-300 rounded focus:ring-amber-500 cursor-pointer"
                            />
                            <div className="leading-tight">
                              <p className="text-xs font-bold text-gray-700">{field.label}</p>
                              <p className="text-[9px] text-gray-400 font-mono">{field.placeholder}</p>
                            </div>
                          </label>
                          <div className="flex gap-1 ml-1.5">
                            <button
                              type="button"
                              onClick={() => startEditField(field)}
                              className="p-1 hover:bg-gray-100 rounded text-gray-500 transition cursor-pointer"
                              title="Edit"
                            >
                              <Edit2 size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteField(field.id)}
                              className="p-1 hover:bg-red-50 rounded text-red-500 transition cursor-pointer"
                              title="Hapus"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Edit Form Sub */}
                    {editingFieldId ? (
                      <div className="bg-amber-50/20 border border-amber-200 p-3 rounded-lg space-y-2">
                        <p className="text-[10px] font-bold text-amber-800 flex items-center gap-1">
                          <Edit2 size={11} /> Edit Opsi Identitas
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={editingFieldLabel}
                            onChange={(e) => setEditingFieldLabel(e.target.value)}
                            placeholder="Label (Contoh: NISN)"
                            className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white focus:ring-1 focus:ring-amber-500 outline-none transition"
                          />
                          <input
                            type="text"
                            value={editingFieldPlaceholder}
                            onChange={(e) => setEditingFieldPlaceholder(e.target.value)}
                            placeholder="Placeholder (Contoh: 00812...)"
                            className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white focus:ring-1 focus:ring-amber-500 outline-none transition"
                          />
                        </div>
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingFieldId(null)}
                            className="px-2.5 py-1 text-[10px] font-semibold text-gray-500 hover:bg-gray-100 rounded transition cursor-pointer"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveEditField}
                            className="px-2.5 py-1 text-[10px] font-semibold text-white bg-amber-500 hover:bg-amber-600 rounded transition cursor-pointer"
                          >
                            Simpan
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-50 border border-gray-150 p-3 rounded-lg space-y-2">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                          <Plus size={11} /> Tambah Jenis Identitas Baru (CRUD)
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={newFieldLabel}
                            onChange={(e) => setNewFieldLabel(e.target.value)}
                            placeholder="Nama Label (Misal: No Registrasi)"
                            className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none bg-white transition"
                          />
                          <input
                            type="text"
                            value={newFieldPlaceholder}
                            onChange={(e) => setNewFieldPlaceholder(e.target.value)}
                            placeholder="Placeholder Petunjuk"
                            className="border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none bg-white transition"
                          />
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={handleAddField}
                            className="flex items-center gap-1 px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded text-[10px] font-semibold transition cursor-pointer"
                          >
                            <Plus size={11} /> Tambah ke Checklist
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Selector Identitas Utama */}
                    <div className="bg-gray-50 border border-gray-200 p-3 rounded-lg">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                        Pilih Identitas Utama yang Dipakai di Halaman Depan:
                      </label>
                      <select
                        value={settings.studentIdentifierLabel || 'NIS'}
                        onChange={(e) => updateSettingsAndSave({ ...settings, studentIdentifierLabel: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white font-bold text-slate-800 outline-none focus:ring-1 focus:ring-amber-500 transition"
                      >
                        {(settings.loginFields || [])
                          .filter((f) => f.isActive)
                          .map((f) => (
                            <option key={f.id} value={f.label}>
                              {f.label} ({f.placeholder})
                            </option>
                          ))}
                        {!(settings.loginFields || []).some((f) => f.isActive) && (
                          <option value="NIS">NIS (Default Bawaan)</option>
                        )}
                      </select>
                    </div>

                  </div>
                ) : (
                  <div className="bg-gray-50 border border-gray-150 p-4 rounded-lg text-center text-gray-400 text-xs">
                    💡 <strong>Mode Standar Aktif:</strong> Peserta hanya login menggunakan kolom isian nama <strong>Username</strong> standar.
                  </div>
                )}
              </div>

              {/* INTEGRASI KELOLA TOKEN UJIAN (CRUD SYSTEM) */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 shadow-xs">
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-100 pb-2">
                    <KeyRound size={14} className="text-amber-500" />
                    // Manajemen Token Ujian Peserta (CRUD)
                  </h3>
                  <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                    User wajib memasukkan token ini saat hendak memulai pengerjaan ujian jika terdapat token yang diset aktif oleh admin.
                  </p>
                </div>

                {/* Form Tambah Token */}
                <div className="bg-gray-50 border border-gray-200 p-3.5 rounded-lg space-y-3">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <Plus size={11} /> Buat Token Baru
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Kode Token</label>
                      <div className="flex gap-1">
                        <input
                          type="text"
                          value={newTokenCode}
                          onChange={(e) => setNewTokenCode(e.target.value.toUpperCase())}
                          placeholder="Contoh: BK-X9"
                          className="flex-1 border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none bg-white font-mono font-bold"
                        />
                        <button
                          type="button"
                          onClick={generateRandomToken}
                          className="px-2 py-1.5 text-xs font-semibold text-gray-600 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300 transition cursor-pointer"
                        >
                          Acak
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Deskripsi</label>
                      <input
                        type="text"
                        value={newTokenDesc}
                        onChange={(e) => setNewTokenDesc(e.target.value)}
                        placeholder="Ujian Matematika"
                        className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Masa Berlaku</label>
                      <select
                        value={newTokenExpiry}
                        onChange={(e) => setNewTokenExpiry(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs bg-white outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        <option value="15 Menit">15 Menit</option>
                        <option value="30 Menit">30 Menit</option>
                        <option value="1 Jam">1 Jam</option>
                        <option value="Hari Ini">Sampai Hari Ini Selesai</option>
                        <option value="Selamanya">Tanpa Batas waktu</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleAddToken}
                      className="flex items-center gap-1 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg text-xs transition cursor-pointer"
                    >
                      <Plus size={12} /> Tambah Token Ujian
                    </button>
                  </div>
                </div>

                {/* Tabel Token */}
                <div className="border border-gray-150 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse text-[10px]">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200 text-gray-400 font-bold uppercase">
                        <th className="p-2">Kode Token</th>
                        <th className="p-2">Deskripsi</th>
                        <th className="p-2">Durasi</th>
                        <th className="p-2 text-center">Status</th>
                        <th className="p-2 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(!settings.examTokens || settings.examTokens.length === 0) ? (
                        <tr>
                          <td colSpan={5} className="p-3 text-center text-gray-400 italic">
                            Belum ada token pengerjaan ujian.
                          </td>
                        </tr>
                      ) : (
                        settings.examTokens.map((token) => (
                          <tr key={token.id} className="border-b border-gray-100 hover:bg-gray-50/50">
                            <td className="p-2">
                              <span className="font-mono font-black text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded text-xs uppercase">
                                {token.tokenCode}
                              </span>
                            </td>
                            <td className="p-2 font-medium text-slate-700">{token.description}</td>
                            <td className="p-2 text-gray-400">{token.expiredAt}</td>
                            <td className="p-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleTokenActive(token.id)}
                                className={`px-1.5 py-0.5 rounded text-[8px] font-bold border ${
                                  token.isActive
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-red-50 text-red-600 border-red-200'
                                }`}
                              >
                                {token.isActive ? 'AKTIF' : 'MATI'}
                              </button>
                            </td>
                            <td className="p-2 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteToken(token.id)}
                                className="p-1 text-red-500 hover:bg-red-50 rounded transition cursor-pointer"
                              >
                                <Trash2 size={12} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* MODE TANPA PASSWORD TOGGLE */}
              <div className="flex items-start gap-3 bg-white border border-gray-200 p-4 rounded-xl shadow-xs">
                <input
                  type="checkbox"
                  id="passwordModeOffPanel"
                  checked={settings.passwordModeOff}
                  onChange={(e) => updateSettingsAndSave({ ...settings, passwordModeOff: e.target.checked })}
                  className="mt-1 w-4 h-4 border border-gray-300 rounded text-amber-500 focus:ring-amber-500 transition cursor-pointer"
                />
                <div>
                  <label htmlFor="passwordModeOffPanel" className="block text-xs font-semibold text-gray-700 cursor-pointer">
                    Mode Login Tanpa Sandi (Username)
                  </label>
                  <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">
                    User tidak membutuhkan sandi rahasia untuk masuk, cukup dengan id unik (Username).
                  </p>
                </div>
              </div>

              {/* MODE TANPA NAMA PANGGILAN TOGGLE */}
              <div className="flex items-start gap-3 bg-white border border-gray-200 p-4 rounded-xl shadow-xs">
                <input
                  type="checkbox"
                  id="nicknameModeOffPanel"
                  checked={settings.nicknameModeOff || false}
                  onChange={(e) => updateSettingsAndSave({ ...settings, nicknameModeOff: e.target.checked })}
                  className="mt-1 w-4 h-4 border border-gray-300 rounded text-amber-500 focus:ring-amber-500 transition cursor-pointer"
                />
                <div>
                  <label htmlFor="nicknameModeOffPanel" className="block text-xs font-semibold text-gray-700 cursor-pointer">
                    Sembunyikan/Nonaktifkan Kolom Nama Panggilan (Nickname)
                  </label>
                  <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">
                    User tidak perlu menginput nama panggilan saat login. User masuk murni hanya dengan ID unik (Username) dan Password (jika diaktifkan).
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* TAB ADMIN (GURU / GURU) */}
          {activeTab === 'admin' && (
            <div className="space-y-6">
              
              {/* ADMIN SETTINGS */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 shadow-xs">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-gray-100 pb-2 flex items-center gap-1.5">
                  <Shield size={14} className="text-amber-500" />
                  // Kustomisasi Teks Halaman Login Admin / Guru
                </h3>

                <div className="grid grid-cols-1 gap-4">
                  {/* Judul Halaman Login Admin (Gateway Admin / Instruktur) */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Judul Form Login Admin</label>
                    <input
                      type="text"
                      value={settings.adminLoginTitle ?? 'Gateway Admin / Instruktur'}
                      onChange={(e) => updateSettingsAndSave({ ...settings, adminLoginTitle: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 outline-none transition"
                      placeholder="Gateway Admin / Instruktur"
                    />
                  </div>

                  {/* Keterangan paling bawah (Aplikasi Computer Based Test (CBT) LPKB Bina Karya.) */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Teks Footer Login Admin</label>
                    <textarea
                      value={settings.adminLoginInstruction ?? 'Aplikasi Computer Based Test (CBT) LPKB Bina Karya.'}
                      onChange={(e) => updateSettingsAndSave({ ...settings, adminLoginInstruction: e.target.value })}
                      rows={2}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 outline-none transition"
                      placeholder="Tulis instruksi di paling bawah form admin..."
                    />
                  </div>

                  {/* Tombol Tautan Kembali ke Login User */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Teks Tautan Kembali ke Login User</label>
                    <input
                      type="text"
                      value={settings.userGatewayButtonText ?? '← Masuk sebagai Peserta Ujian'}
                      onChange={(e) => updateSettingsAndSave({ ...settings, userGatewayButtonText: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 outline-none transition"
                      placeholder="← Masuk sebagai Peserta Ujian"
                    />
                  </div>

                  {/* Teks Tombol Login Utama Admin */}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Teks Tombol Login Admin Utama</label>
                    <input
                      type="text"
                      value={settings.adminLoginButtonText ?? 'Masuk Dashboard Admin'}
                      onChange={(e) => updateSettingsAndSave({ ...settings, adminLoginButtonText: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-amber-500 outline-none transition"
                      placeholder="Masuk Dashboard Admin"
                    />
                  </div>

                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200/60 rounded-xl p-4 flex gap-3 text-amber-900 text-xs shadow-inner">
                <Info size={16} className="text-amber-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">💡 Petunjuk Login Guru & Admin</p>
                  <p className="leading-relaxed text-amber-800">
                    Sistem masuk admin di-set menggunakan Username dan Kata Sandi terdaftar secara aman. Logo instansi dan nama lembaga (LPKB BINA KARYA) akan tersinkronisasi otomatis dari setelan di tab Peserta untuk menjaga konsistensi visual instansi Anda.
                  </p>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* KOLOM KANAN: REAL-TIME PREVIEW WINDOW (5 OF 12 COLS) */}
        <div className="lg:col-span-5">
          <div className="sticky top-6 space-y-3">
            <div className="flex items-center gap-1 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider pl-1">
              <Eye size={12} className="text-amber-500" />
              Real-time Preview
            </div>

            {/* PREVIEW CONTAINER - BERUBAH MENGIKUTI INPUT */}
            <div className="bg-slate-100 border border-slate-200 p-4 rounded-xl shadow-inner select-none pointer-events-none scale-95 origin-top">
              
              {/* iFrame / Browser Frame Header */}
              <div className="flex items-center gap-1.5 px-3 py-2 bg-white rounded-t-lg border-b border-gray-200 text-[10px] text-gray-400 font-mono">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-400"></div>
                  <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                  <div className="w-2 h-2 rounded-full bg-green-400"></div>
                </div>
                <div className="bg-slate-100 px-4 py-0.5 rounded text-[8px] flex-1 truncate text-center">
                  http://cbt.lpkb-binakarya.sch.id/{activeTab === 'user' ? 'login' : 'admin'}
                </div>
              </div>

              {/* Login Window Preview */}
              <div className="bg-white border-x border-b border-gray-200 p-4 rounded-b-lg space-y-4">
                
                {/* top accent */}
                <div className="bg-blue-600 h-1 -mx-4 -mt-4"></div>

                {/* Logo & Title */}
                <div className="text-center space-y-1 pb-3 border-b border-gray-100">
                  <div className="flex justify-center">
                    <img
                      src={settings.websiteLogo || '/assets/logo/BKLogo.png'}
                      alt="Logo"
                      className="w-10 h-10 object-contain rounded-lg border p-0.5 bg-white shadow-xs"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    {/* Brand name */}
                    <h2 className={`${settings.brandTextSize ?? 'text-xs md:text-sm'} font-black tracking-tight uppercase ${settings.brandTextColor ?? 'text-slate-800'}`}>
                      {settings.brandText ?? 'LPKB BINA KARYA'}
                    </h2>
                    {/* Subtitle */}
                    <p className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">
                      {activeTab === 'user' 
                        ? (settings.studentLoginTitle ?? 'Gateway Peserta Ujian')
                        : (settings.adminLoginTitle ?? 'Gateway Admin / Instruktur')
                      }
                    </p>
                  </div>
                </div>

                {/* Form Elements */}
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[8px] font-bold text-gray-500 mb-0.5 uppercase tracking-wide">
                      {activeTab === 'user' ? currentIdLabel : 'Username Admin'}
                    </label>
                    <div className="w-full bg-gray-50 border border-gray-200 rounded px-2 py-1 text-[9px] text-gray-400 font-mono">
                      {activeTab === 'user' ? `Isikan ${currentIdLabel}...` : 'Isikan username...'}
                    </div>
                  </div>

                  {/* Field Nama Panggilan untuk User (Hanya jika diaktifkan) */}
                  {activeTab === 'user' && !settings.nicknameModeOff && (
                    <div className="animate-fade-in">
                      <label className="block text-[8px] font-bold text-gray-500 mb-0.5 uppercase tracking-wide">
                        Nama Panggilan
                      </label>
                      <div className="w-full bg-gray-50 border border-gray-200 rounded px-2 py-1 text-[9px] text-gray-400 font-mono">
                        Isikan nama panggilan...
                      </div>
                    </div>
                  )}

                  {/* Field Password untuk User (Hanya jika diaktifkan) */}
                  {activeTab === 'user' && !settings.passwordModeOff && (
                    <div className="animate-fade-in">
                      <label className="block text-[8px] font-bold text-gray-500 mb-0.5 uppercase tracking-wide">
                        Password
                      </label>
                      <div className="w-full bg-gray-50 border border-gray-200 rounded px-2 py-1 text-[9px] text-gray-400 font-mono">
                        Isikan password...
                      </div>
                    </div>
                  )}

                  {/* Field Password untuk Admin (Selalu ada) */}
                  {activeTab === 'admin' && (
                    <div>
                      <label className="block text-[8px] font-bold text-gray-500 mb-0.5 uppercase tracking-wide">
                        Password
                      </label>
                      <div className="w-full bg-gray-50 border border-gray-200 rounded px-2 py-1 text-[9px] text-gray-400 font-mono">
                        Isikan password...
                      </div>
                    </div>
                  )}

                  {/* Keterangan Kuning/Biru Preview */}
                  {activeTab === 'user' && (
                    <div className="bg-blue-50 border border-blue-100 p-2 rounded text-[9px] text-blue-900 leading-tight">
                      💡 {settings.studentLoginInstruction 
                        ? settings.studentLoginInstruction.replace(/{label}/g, currentIdLabel)
                        : (settings.nicknameModeOff
                            ? `Sistem masuk di-set menggunakan ${currentIdLabel} Peserta, beserta Password pengaman.`
                            : `Sistem masuk di-set menggunakan ${currentIdLabel} Peserta, nama panggilan, beserta Password pengaman.`
                          )
                      }
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="w-full bg-blue-600 rounded text-white py-1.5 text-center text-[9px] font-bold uppercase tracking-wider flex items-center justify-center gap-1">
                    {activeTab === 'user' 
                      ? (settings.studentLoginButtonText ?? 'Masuk Ruang Ujian') 
                      : (settings.adminLoginButtonText ?? 'Masuk Dashboard Admin')
                    }
                  </div>

                  {/* Footer links */}
                  <div className="pt-2 border-t border-gray-100 flex flex-col gap-1 text-center">
                    <span className="text-[8px] text-gray-400 font-black uppercase tracking-wider">
                      {activeTab === 'user'
                        ? (settings.adminGatewayButtonText ?? '⚙ Gateway Masuk Admin / Instruktur / Guru →')
                        : (settings.userGatewayButtonText ?? '← Masuk sebagai Peserta Ujian')
                      }
                    </span>
                    <p className="text-[7px] text-gray-400 leading-normal max-w-[200px] mx-auto">
                      {activeTab === 'user'
                        ? (settings.studentLoginFooterText ?? 'Gunakan perangkat stabil untuk memperlancar proses pengerjaan ujian.')
                        : (settings.adminLoginInstruction ?? 'Aplikasi Computer Based Test (CBT) LPKB Bina Karya.')
                      }
                    </p>
                  </div>
                </div>

              </div>

            </div>

            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex gap-2 text-[10px] text-slate-500 font-medium">
              <Sparkles size={14} className="text-amber-500 shrink-0 mt-0.5" />
              <span>
                Setelan akan langsung diperbarui di browser secara realtime tanpa perlu memuat ulang halaman login saat disimpan!
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
