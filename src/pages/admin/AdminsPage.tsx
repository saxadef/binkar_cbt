/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import { Admin } from '../../types';
import { Plus, Trash2, Edit2, Shield, UserCheck, X, AlertTriangle } from 'lucide-react';

export default function AdminsPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Form States
  const [formAdminId, setFormAdminId] = useState('');
  const [formName, setFormName] = useState('');
  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState<'admin' | 'instructor'>('instructor');
  const [errorMessage, setErrorMessage] = useState('');

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const data = await adminService.getAdmins();
      setAdmins(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setFormAdminId('ADM_' + Date.now().toString().slice(-4));
    setFormName('');
    setFormUsername('');
    setFormPassword('');
    setFormRole('instructor');
    setErrorMessage('');
    setShowModal(true);
  };

  const openEditModal = (admin: Admin) => {
    setIsEditMode(true);
    setFormAdminId(admin.adminId);
    setFormName(admin.name);
    setFormUsername(admin.username);
    setFormPassword(admin.password || '');
    setFormRole(admin.role);
    setErrorMessage('');
    setShowModal(true);
  };

  const handleSaveAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const uId = formAdminId.trim();
    const uname = formUsername.trim().toLowerCase();
    
    // Fallback if full name is empty: use username
    const displayName = formName.trim() || uname;

    // Validasi reserved names (mengizinkan 'admin')
    if (['root', 'system'].includes(uname) && !isEditMode) {
      setErrorMessage('Username ini dilarang karena alasan keamanan sistem.');
      return;
    }

    try {
      if (isEditMode) {
        // Update Admin
        await adminService.updateAdmin(uId, {
          name: displayName,
          username: uname,
          role: formRole,
          password: formPassword
        });
      } else {
        // Create Admin
        await adminService.createAdmin({
          adminId: uId,
          name: displayName,
          username: uname,
          role: formRole,
          password: formPassword
        });
      }
      setShowModal(false);
      loadAdmins();
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal menyimpan kredensial admin.');
    }
  };

  const handleDeleteAdmin = async (admin: Admin) => {
    if (admins.length <= 1) {
      alert('Gagal: Sistem minimal memerlukan satu akun admin aktif.');
      return;
    }
    if (confirm(`Apakah Anda yakin ingin menghapus kredensial admin ${admin.name} (${admin.username})?`)) {
      try {
        await adminService.deleteAdmin(admin.adminId);
        loadAdmins();
      } catch (e: any) {
        alert(e.message || 'Gagal menghapus admin.');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Admin & Instructor Management</h1>
          <p className="text-sm text-gray-500">Kelola kredensial guru, pengawas, dan administrator sistem CBT LPKB Bina Karya.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 text-xs font-semibold text-white bg-amber-500 hover:bg-amber-600 px-3.5 py-2 rounded-lg shadow-xs transition"
        >
          <Plus size={14} />
          Tambah Admin / Instruktur
        </button>
      </div>

      {/* CARD LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-full text-center py-10 text-gray-400 text-sm">Sedang memuat data kredensial...</div>
        ) : admins.length === 0 ? (
          <div className="col-span-full text-center py-10 text-gray-400 text-sm">Belum ada admin terdaftar.</div>
        ) : (
          admins.map((adm, index) => (
            <div key={`${adm.adminId}-${index}`} className="bg-white border border-gray-200 rounded-xl p-5 flex justify-between items-start hover:shadow-xs transition">
              <div className="space-y-3">
                <div className="p-2 bg-amber-50 border border-amber-100 rounded-lg text-amber-500 w-fit">
                  <Shield size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-sm">{adm.name || adm.username}</h4>
                  <p className="text-xs text-gray-400 mt-0.5">Username: <span className="font-mono text-gray-600 font-semibold">{adm.username}</span></p>
                  <p className="text-[10px] text-gray-400">Admin ID: {adm.adminId}</p>
                </div>
                <div>
                  {adm.role === 'admin' ? (
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full uppercase">
                      Admin Utama
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-100 px-2.5 py-0.5 rounded-full uppercase">
                      Instruktur / Guru
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => openEditModal(adm)}
                  className="p-1.5 text-gray-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition border border-transparent hover:border-amber-100"
                  title="Edit Kredensial"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => handleDeleteAdmin(adm)}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition border border-transparent hover:border-red-100"
                  title="Hapus Kredensial"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* FORM MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-sm overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-100 px-5 py-4 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-sm">
                {isEditMode ? 'Edit Akun Admin / Instruktur' : 'Daftar Akun Baru'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveAdmin} className="p-5 space-y-4 text-xs">
              {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-800 p-2.5 rounded-lg flex items-start gap-1.5">
                  <AlertTriangle size={14} className="text-red-500 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div>
                <label className="block font-semibold text-gray-600 mb-1">// ID Admin / Instruktur</label>
                <input
                  type="text"
                  value={formAdminId}
                  onChange={(e) => setFormAdminId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition bg-gray-50 text-gray-500 cursor-not-allowed"
                  placeholder="Contoh: ADM001"
                  required
                  disabled={isEditMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">// Nama Lengkap Pengguna (Opsional)</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                  placeholder="Contoh: Dra. Herlina, M.Pd. (Bisa dikosongkan)"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">// Username Login</label>
                <input
                  type="text"
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                  placeholder="Contoh: herlina12"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">// Kata Sandi (Password)</label>
                <input
                  type="password"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                  placeholder={isEditMode ? "Kosongkan jika tidak ingin mengubah password" : "Masukkan kata sandi unik"}
                  required={!isEditMode}
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">// Peran Otoritas (Role)</label>
                <select
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value as any)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition bg-white"
                >
                  <option value="instructor">Instruktur / Guru Pembuat Soal</option>
                  <option value="admin">Administrator Utama</option>
                </select>
              </div>

              <div className="bg-amber-50 border border-amber-100 p-2.5 rounded-lg text-amber-800">
                💡 Kata sandi wajib diisi secara eksplisit demi keamanan sistem. Tidak ada kata sandi default otomatis.
              </div>

              <div className="border-t border-gray-100 pt-4 flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 font-semibold transition"
                >
                  {isEditMode ? 'Simpan Perubahan' : 'Buat Kredensial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
