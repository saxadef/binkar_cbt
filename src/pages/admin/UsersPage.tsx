/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { userService } from '../../services/api';
import { User } from '../../types';
import { Plus, Search, Trash2, Edit2, Upload, FileSpreadsheet, Check, AlertTriangle, UserMinus, ToggleLeft, ToggleRight, X } from 'lucide-react';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  
  // State Form User
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formUserId, setFormUserId] = useState('');
  const [formName, setFormName] = useState('');
  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formStatus, setFormStatus] = useState<'active' | 'inactive'>('active');
  const [errorMessage, setErrorMessage] = useState('');

  // State Bulk Import CSV
  const [showImportModal, setShowImportModal] = useState(false);
  const [importPasteData, setImportPasteData] = useState('');
  const [importReport, setImportReport] = useState<{ success: boolean; added: number; skipped: number } | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.getUsers();
      setUsers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setFormUserId('U' + Date.now().toString().slice(-6));
    setFormName('');
    setFormUsername('');
    setFormPassword('');
    setFormStatus('active');
    setErrorMessage('');
    setShowModal(true);
  };

  const openEditModal = (user: User) => {
    setIsEditMode(true);
    setFormUserId(user.userId);
    setFormName(user.name);
    setFormUsername(user.username || user.userId);
    setFormPassword(user.password || '');
    setFormStatus(user.status);
    setErrorMessage('');
    setShowModal(true);
  };

  // Menyimpan Form User (Tambah / Edit)
  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const uId = formUserId.trim();
    const usernameLower = formUsername.trim().toLowerCase();
    const displayName = formName.trim() || formUsername.trim();

    // Blokir nama reserved
    const reservedNames = ['admin', 'root', 'staff', 'instructor'];
    if (reservedNames.includes(usernameLower) || reservedNames.includes(uId.toLowerCase())) {
      setErrorMessage(`Username dilarang menggunakan kata cadangan (reserved names): ${reservedNames.join(', ')}.`);
      return;
    }

    try {
      if (isEditMode) {
        // Edit User
        await userService.updateUser(formUserId, {
          name: displayName,
          username: formUsername,
          password: formPassword,
          status: formStatus
        });
      } else {
        // Tambah User Baru
        const exists = users.some(u => u.username === formUsername || u.userId === uId);
        if (exists) {
          setErrorMessage('Username atau ID sudah digunakan. Gunakan kombinasi unik lainnya.');
          return;
        }

        await userService.createUser({
          userId: uId,
          name: displayName,
          username: formUsername,
          password: formPassword,
          status: formStatus
        });
      }

      setShowModal(false);
      loadUsers();
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal menyimpan data.');
    }
  };

  // Menghapus User
  const handleDeleteUser = async (user: User) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data user ${user.name} (${user.username || user.userId})?`)) {
      try {
        await userService.deleteUser(user.userId);
        loadUsers();
      } catch (e) {
        alert('Gagal menghapus user.');
      }
    }
  };

  // Toggle status keaktifan user (Active/Inactive)
  const handleToggleStatus = async (user: User) => {
    try {
      const nextStatus = user.status === 'active' ? 'inactive' : 'active';
      await userService.updateUser(user.userId, {
        name: user.name,
        username: user.username,
        password: user.password,
        status: nextStatus
      });
      loadUsers();
    } catch (e) {
      alert('Gagal mengubah status keaktifan.');
    }
  };

  // Memproses Bulk Import berbasis paste tab-separated/comma-separated (Excel/Spreadsheet paste)
  const handleBulkImport = async () => {
    setErrorMessage('');
    setImportReport(null);
    
    if (!importPasteData.trim()) {
      setErrorMessage('Tempelkan baris data terlebih dahulu.');
      return;
    }

    // Parse baris teks ter-copy dari Excel (Tab separated) atau CSV (comma separated)
    const lines = importPasteData.split('\n');
    const parsedList: any[] = [];

    lines.forEach((line) => {
      if (!line.trim()) return;
      const parts = line.includes('\t') ? line.split('\t') : line.split(',');
      
      const username = parts[0]?.trim();
      const name = parts[1]?.trim();
      const password = parts[2]?.trim() || ''; 

      if (username && name) {
        parsedList.push({ userId: username, username, name, password });
      }
    });

    if (parsedList.length === 0) {
      setErrorMessage('Gagal mem-parsing data. Pastikan format kolom: Username [TAB/Koma] Nama [TAB/Koma] Password.');
      return;
    }

    try {
      const res = await userService.importUsers(parsedList);
      setImportReport({
        success: true,
        added: res.added,
        skipped: res.skipped
      });
      setImportPasteData('');
      loadUsers();
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal memproses impor bulk.');
    }
  };

  // Filter user berdasarkan input pencarian dan status keaktifan
  const filteredUsers = users.filter((u) => {
    const userName = u.name || '';
    const userIdStr = String(u.userId || '');
    const userUsername = u.username || '';
    const matchesSearch = userName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          userIdStr.includes(searchTerm) || 
                          userUsername.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Management User</h1>
          <p className="text-sm text-gray-500">Kelola kredensial akun user, status keaktifan, dan impor data massal.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setImportReport(null);
              setErrorMessage('');
              setShowImportModal(true);
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 px-3.5 py-2 rounded-lg shadow-xs transition"
          >
            <FileSpreadsheet size={14} className="text-emerald-500" />
            Impor Massal (Excel)
          </button>
          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 text-xs font-semibold text-white bg-amber-500 hover:bg-amber-600 px-3.5 py-2 rounded-lg shadow-xs transition"
          >
            <Plus size={14} />
            Tambah User Baru
          </button>
        </div>
      </div>

      {/* FILTER & PENCARIAN */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Cari Username atau nama lengkap..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border border-gray-300 rounded-lg pl-9 pr-4 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <button
            onClick={() => setStatusFilter('all')}
            className={`flex-1 md:flex-none text-xs px-4 py-2 rounded-lg font-medium border transition ${statusFilter === 'all' ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
          >
            Semua ({users.length})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`flex-1 md:flex-none text-xs px-4 py-2 rounded-lg font-medium border transition ${statusFilter === 'active' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
          >
            Aktif ({users.filter(u => u.status === 'active').length})
          </button>
          <button
            onClick={() => setStatusFilter('inactive')}
            className={`flex-1 md:flex-none text-xs px-4 py-2 rounded-lg font-medium border transition ${statusFilter === 'inactive' ? 'bg-red-500 text-white border-red-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
          >
            Nonaktif ({users.filter(u => u.status === 'inactive').length})
          </button>
        </div>
      </div>

      {/* TABEL DATA USER */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                <th className="px-5 py-3">USERNAME</th>
                <th className="px-5 py-3">NAMA LENGKAP</th>
                <th className="px-5 py-3 text-center">STATUS LOGIN</th>
                <th className="px-5 py-3 text-center">AKSI AKUN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-gray-400">Sedang memproses daftar user...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-gray-400">Tidak ada user terdaftar yang cocok dengan kriteria.</td>
                </tr>
              ) : (
                filteredUsers.map((user, index) => (
                  <tr key={`${user.userId}-${index}`} className="hover:bg-gray-50 transition">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-amber-600">{user.username || user.userId}</td>
                    <td className="px-5 py-3.5 font-medium text-gray-800">{user.name || user.username || user.userId}</td>
                    <td className="px-5 py-3.5 text-center">
                      <button
                        onClick={() => handleToggleStatus(user)}
                        title="Klik untuk mengubah keaktifan akun"
                        className="inline-flex items-center gap-1.5 focus:outline-none"
                      >
                        {user.status === 'active' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                            <ToggleRight size={16} className="text-emerald-500" />
                            Dapat Ujian (Aktif)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 bg-red-50 border border-red-100 px-2 py-0.5 rounded-full">
                            <ToggleLeft size={16} className="text-red-400" />
                            Ditangguhkan
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="flex justify-center items-center gap-2">
                        <button
                          onClick={() => openEditModal(user)}
                          className="p-1.5 text-gray-500 hover:text-amber-500 bg-gray-50 hover:bg-amber-50 rounded-lg border border-gray-200 transition"
                          title="Edit Biodata User"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user)}
                          className="p-1.5 text-gray-500 hover:text-red-500 bg-gray-50 hover:bg-red-50 rounded-lg border border-gray-200 transition"
                          title="Hapus Akun User"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL ADD / EDIT USER */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-100 px-5 py-4 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-sm">
                {isEditMode ? 'Edit Informasi User' : 'Tambah User Baru'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveUser} className="p-5 space-y-4">
              {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-lg px-3 py-2 flex items-start gap-1.5">
                  <AlertTriangle size={14} className="text-red-500 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">// Nama Lengkap (Opsional)</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                  placeholder="Contoh: Budi Santoso (Bisa dikosongkan)"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">// Username</label>
                <input
                  type="text"
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                  placeholder="Contoh: budi123"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">// Password</label>
                <input
                  type="password"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                  placeholder={isEditMode ? "Kosongkan jika tidak ingin mengubah password" : "Password user"}
                  required={!isEditMode}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">// Status Akun</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition bg-white"
                >
                  <option value="active">Aktif (Dapat Mengikuti Ujian)</option>
                  <option value="inactive">Ditangguhkan (Blokir Login)</option>
                </select>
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
                  Simpan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BULK IMPORT */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-content p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-lg overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-100 px-5 py-4 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
                <FileSpreadsheet size={16} className="text-emerald-500" />
                Impor Akun User Secara Massal
              </h3>
              <button onClick={() => setShowImportModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="text-xs text-gray-500 space-y-1 bg-gray-50 border border-gray-100 p-3 rounded-lg">
                <p className="font-semibold text-gray-700">Panduan Pengisian:</p>
                <p>Salin baris-baris data dari program Microsoft Excel / Google Sheets lalu tempelkan di kotak teks di bawah. Format kolom harus urut:</p>
                <p className="font-semibold text-amber-600 font-mono">Username [TAB/Koma] Nama_Lengkap [TAB/Koma] Password</p>
                <p className="italic">Contoh baris paste:</p>
                <p className="font-mono bg-white px-2 py-1 rounded border text-[11px] text-gray-600">
                  budi123 Budi Utomo password123<br />
                  diana Rose Diana password123
                </p>
              </div>

              {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-lg px-3 py-2">
                  {errorMessage}
                </div>
              )}

              {importReport && (
                <div className="bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg px-3 py-2 space-y-1 shadow-xs">
                  <p className="font-semibold flex items-center gap-1 text-green-900">
                    <Check size={14} />
                    Proses Impor Massal Selesai!
                  </p>
                  <p>• Jumlah akun sukses diimpor: <strong className="text-green-900">{importReport.added}</strong></p>
                  <p>• Dilewati (karena username sudah digunakan / kolom kosong): <strong className="text-amber-800">{importReport.skipped}</strong></p>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">// Tempel Data Di Sini</label>
                <textarea
                  value={importPasteData}
                  onChange={(e) => setImportPasteData(e.target.value)}
                  className="w-full h-40 border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition"
                  placeholder="budi123[TAB]Budi Santoso[TAB]password123&#10;siti123[TAB]Siti Aminah[TAB]password123"
                />
              </div>

              <div className="border-t border-gray-100 pt-4 flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={handleBulkImport}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-lg transition"
                >
                  Impor {importPasteData.trim() ? `${importPasteData.split('\n').filter(Boolean).length} Baris` : ''}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
