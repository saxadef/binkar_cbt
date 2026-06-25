/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { logService } from '../../services/api';
import { SystemLog } from '../../types';
import { 
  FileText, 
  Search, 
  RefreshCw, 
  AlertTriangle, 
  User, 
  Calendar, 
  Trash2, 
  Check, 
  X, 
  AlertCircle,
  Clock,
  Filter
} from 'lucide-react';

export default function LogsPage() {
  // ==========================================
  // DEKLARASI STATE UTAMA
  // ==========================================
  
  // State untuk menampung seluruh daftar jejak aktivitas (log) dari backend
  const [logs, setLogs] = useState<SystemLog[]>([]);
  // State indikator loading saat memuat data dari API
  const [loading, setLoading] = useState(true);
  // State indikator proses penghapusan data log (bulk / clear) sedang berlangsung
  const [deleting, setDeleting] = useState(false);
  // State untuk menyimpan kata kunci pencarian teks pada baris tabel log
  const [searchQuery, setSearchQuery] = useState('');

  // ==========================================
  // STATE FILTER TANGGAL DAN WAKTU (KALENDER)
  // ==========================================
  
  // State tanggal mulai (YYYY-MM-DD) untuk batas awal filter kalender
  const [startDate, setStartDate] = useState('');
  // State tanggal selesai (YYYY-MM-DD) untuk batas akhir filter kalender
  const [endDate, setEndDate] = useState('');
  // State pemilih cepat rentang waktu (Segmented Control): semua, hari-ini, 7-hari, bulan-ini
  const [quickFilter, setQuickFilter] = useState<'hari-ini' | '7-hari' | 'bulan-ini' | 'semua'>('semua');

  // ==========================================
  // STATE BULK SELECTION (PILIH MASSAL) & MODAL
  // ==========================================
  
  // State array yang menyimpan sekumpulan `logId` yang sedang dicentang/dipilih oleh administrator
  const [selectedLogIds, setSelectedLogIds] = useState<string[]>([]);
  // State visibilitas modal konfirmasi custom untuk menghapus log terpilih (menggantikan window.confirm)
  const [showConfirmBulkModal, setShowConfirmBulkModal] = useState(false);
  // State visibilitas modal konfirmasi custom untuk mengosongkan seluruh log (menggantikan window.confirm)
  const [showConfirmClearModal, setShowConfirmClearModal] = useState(false);

  // ==========================================
  // STATE NOTIFIKASI TOAST BANNER
  // ==========================================
  
  // State untuk memunculkan banner notifikasi sukses atau error di pojok layar
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // ==========================================
  // FUNGSI AKSI & PENGAMBILAN DATA
  // ==========================================

  // Fungsi untuk mengambil/memuat data log aktivitas sistem terbaru dari backend
  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await logService.getLogs();
      setLogs(data || []);
    } catch (e) {
      console.error(e);
      showNotification('error', 'Gagal memuat jejak log sistem.');
    } finally {
      setLoading(false);
    }
  };

  // Memicu pengambilan data log pertama kali saat komponen LogsPage dimount
  useEffect(() => {
    loadLogs();
  }, []);

  // Memunculkan pesan notifikasi toast secara otomatis yang akan hilang setelah 4 detik
  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Menentukan warna label kategori log berdasarkan jenis aksi/tindakan agar secara visual mudah dikenali
  const getLogTagColor = (action: string) => {
    const actionLower = action.toLowerCase();
    if (actionLower.includes('cheat') || actionLower.includes('kick') || actionLower.includes('violation')) {
      return 'bg-red-50 text-red-700 border-red-100'; // Merah untuk indikasi kecurangan / pelanggaran
    }
    if (actionLower.includes('login') || actionLower.includes('auth')) {
      return 'bg-blue-50 text-blue-700 border-blue-100'; // Biru untuk masuk sistem / otentikasi
    }
    if (actionLower.includes('start') || actionLower.includes('reopen')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-100'; // Hijau untuk pengerjaan ujian / mulai
    }
    if (actionLower.includes('submit') || actionLower.includes('grade')) {
      return 'bg-purple-50 text-purple-700 border-purple-100'; // Ungu untuk pengumpulan / penilaian
    }
    if (actionLower.includes('delete') || actionLower.includes('clear')) {
      return 'bg-amber-50 text-amber-700 border-amber-100'; // Jingga untuk penghapusan data
    }
    return 'bg-gray-50 text-gray-600 border-gray-100'; // Abu-abu untuk log standar lainnya
  };

  // Mengatur filter rentang kalender secara dinamis lewat tombol cepat (Segmented Control)
  const handleQuickFilter = (filterType: 'hari-ini' | '7-hari' | 'bulan-ini' | 'semua') => {
    setQuickFilter(filterType);
    const now = new Date();
    
    if (filterType === 'hari-ini') {
      const todayStr = now.toISOString().split('T')[0];
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (filterType === '7-hari') {
      const past = new Date();
      past.setDate(now.getDate() - 7);
      setStartDate(past.toISOString().split('T')[0]);
      setEndDate(now.toISOString().split('T')[0]);
    } else if (filterType === 'bulan-ini') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      setStartDate(firstDay.toISOString().split('T')[0]);
      setEndDate(now.toISOString().split('T')[0]);
    } else {
      setStartDate('');
      setEndDate('');
    }
  };

  // Membersihkan / mereset seluruh filter pencarian dan rentang tanggal kembali ke semula
  const handleResetFilters = () => {
    setStartDate('');
    setEndDate('');
    setQuickFilter('semua');
    setSearchQuery('');
  };

  // Mengolah data log lokal dengan mencocokkan kata kunci pencarian & rentang tanggal kalender yang aktif
  const filteredLogs = logs.filter((l) => {
    const query = searchQuery.toLowerCase();
    const matchSearch = (
      (l.userId || '').toLowerCase().includes(query) ||
      (l.action || '').toLowerCase().includes(query) ||
      (l.details || '').toLowerCase().includes(query) ||
      (l.username || '').toLowerCase().includes(query)
    );

    if (!matchSearch) return false;

    // Logika pemfilteran rentang tanggal kalender (dimulai dari jam 00:00:00 s.d 23:59:59)
    if (startDate || endDate) {
      const logDate = new Date(l.timestamp);
      const logTime = logDate.getTime();

      if (startDate) {
        const startBoundary = new Date(startDate + 'T00:00:00').getTime();
        if (logTime < startBoundary) return false;
      }
      if (endDate) {
        const endBoundary = new Date(endDate + 'T23:59:59.999').getTime();
        if (logTime > endBoundary) return false;
      }
    }

    return true;
  });

  // Logika seleksi seluruh log yang tampil di dalam daftar tabel saat ini
  const isAllSelected = filteredLogs.length > 0 && selectedLogIds.length === filteredLogs.length;
  const isSomeSelected = selectedLogIds.length > 0 && selectedLogIds.length < filteredLogs.length;

  // Menandai seluruh atau membatalkan seluruh pilihan baris tabel sekaligus
  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelectedLogIds([]);
    } else {
      setSelectedLogIds(filteredLogs.map(l => l.logId));
    }
  };

  // Menandai satu baris log tertentu atau membatalkan tandanya secara individual
  const handleSelectOne = (logId: string) => {
    if (selectedLogIds.includes(logId)) {
      setSelectedLogIds(selectedLogIds.filter(id => id !== logId));
    } else {
      setSelectedLogIds([...selectedLogIds, logId]);
    }
  };

  // Memicu kemunculan modal konfirmasi kustom untuk penghapusan terpilih (Bulk Delete)
  const triggerDeleteSelected = () => {
    if (selectedLogIds.length === 0) return;
    setShowConfirmBulkModal(true);
  };

  // Menjalankan fungsi penghapusan item terpilih secara massal lewat API
  const handleExecuteDeleteSelected = async () => {
    setShowConfirmBulkModal(false);
    setDeleting(true);
    try {
      const res = await logService.deleteLogsBulk(selectedLogIds);
      if (res.success) {
        showNotification('success', `Berhasil menghapus ${selectedLogIds.length} log terpilih.`);
        setSelectedLogIds([]);
        await loadLogs();
      } else {
        showNotification('error', res.message || 'Gagal menghapus log terpilih.');
      }
    } catch (err: any) {
      showNotification('error', err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setDeleting(false);
    }
  };

  // Memicu kemunculan modal konfirmasi kustom untuk mengosongkan seluruh logs sistem
  const triggerClearAll = () => {
    if (logs.length === 0) return;
    setShowConfirmClearModal(true);
  };

  // Menjalankan fungsi pengosongan seluruh database log lewat API
  const handleExecuteClearAll = async () => {
    setShowConfirmClearModal(false);
    setDeleting(true);
    try {
      const res = await logService.clearLogs();
      if (res.success) {
        showNotification('success', 'Semua jejak log sistem berhasil dikosongkan.');
        setSelectedLogIds([]);
        await loadLogs();
      } else {
        showNotification('error', res.message || 'Gagal mengosongkan log.');
      }
    } catch (err: any) {
      showNotification('error', err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* NOTIFICATION TOAST */}
      {notification && (
        <div 
          className={`fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-lg shadow-lg border text-xs font-semibold animate-bounce ${
            notification.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {notification.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
            <FileText size={24} className="text-indigo-600" />
            System Audit Logs (Jejak Aktivitas)
          </h1>
          <p className="text-sm text-gray-500">Log sistem real-time mencatat aktivitas peserta, otentikasi login, serta riwayat kecurangan anti-cheat.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadLogs}
            disabled={loading || deleting}
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 px-3.5 py-2 rounded-lg shadow-xs transition disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Segarkan Log
          </button>
          
          <button
            onClick={triggerClearAll}
            disabled={loading || deleting || logs.length === 0}
            className="flex items-center gap-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 px-3.5 py-2 rounded-lg shadow-xs transition disabled:opacity-50"
          >
            <Trash2 size={14} />
            Kosongkan Semua
          </button>
        </div>
      </div>

      {/* FILTER & FILTER CALENDAR BAR */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          
          {/* Segmented Control / Quick Filter */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">Tombol Cepat Waktu</label>
            <div className="inline-flex bg-gray-100 p-1 rounded-lg border border-gray-200/60">
              <button
                onClick={() => handleQuickFilter('semua')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  quickFilter === 'semua' ? 'bg-white text-gray-800 shadow-xs' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                Semua
              </button>
              <button
                onClick={() => handleQuickFilter('hari-ini')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  quickFilter === 'hari-ini' ? 'bg-white text-gray-800 shadow-xs' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                Hari Ini
              </button>
              <button
                onClick={() => handleQuickFilter('7-hari')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  quickFilter === '7-hari' ? 'bg-white text-gray-800 shadow-xs' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                7 Hari Terakhir
              </button>
              <button
                onClick={() => handleQuickFilter('bulan-ini')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                  quickFilter === 'bulan-ini' ? 'bg-white text-gray-800 shadow-xs' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                Bulan Ini
              </button>
            </div>
          </div>

          {/* Calendar Range Filter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                <Calendar size={11} className="text-gray-400" /> Mulai Tanggal
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setQuickFilter('semua'); // set to custom/free
                }}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-gray-50/50"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                <Calendar size={11} className="text-gray-400" /> Sampai Tanggal
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setQuickFilter('semua'); // set to custom/free
                }}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-gray-50/50"
              />
            </div>
            
            {(startDate || endDate || searchQuery) && (
              <div className="self-end pb-0.5">
                <button
                  onClick={handleResetFilters}
                  className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 hover:underline h-8 px-2 transition"
                >
                  <X size={13} />
                  Bersihkan Filter
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Search Bar */}
        <div className="relative w-full border-t border-gray-100 pt-3 flex items-center">
          <div className="relative w-full max-w-lg">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={15} />
            <input
              type="text"
              placeholder="Cari nama pengguna, tindakan, rincian aktivitas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          
          <div className="ml-auto text-xs text-gray-400 font-medium">
            Menampilkan <span className="font-semibold text-gray-700">{filteredLogs.length}</span> dari {logs.length} jejak log
          </div>
        </div>
      </div>

      {/* BULK ACTION ACTION BAR */}
      {selectedLogIds.length > 0 && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-center justify-between animate-fade-in shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-900">
            <Clock size={16} className="text-indigo-600 animate-pulse" />
            <span>Terpilih {selectedLogIds.length} jejak aktivitas sistem</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedLogIds([])}
              className="px-3 py-1.5 rounded-lg border border-indigo-300 text-indigo-700 hover:bg-indigo-100/50 text-xs font-semibold transition"
            >
              Batal
            </button>
            <button
              onClick={triggerDeleteSelected}
              disabled={deleting}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition shadow-sm disabled:opacity-50"
            >
              <Trash2 size={13} />
              Hapus Terpilih ({selectedLogIds.length})
            </button>
          </div>
        </div>
      )}

      {/* TABLE */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider select-none">
                <th className="px-5 py-3 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = isSomeSelected;
                    }}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="px-5 py-3 w-48">// WAKTU KEJADIAN</th>
                <th className="px-5 py-3 w-48">PENGGUNA</th>
                <th className="px-5 py-3 w-48">KATEGORI TINDAKAN</th>
                <th className="px-5 py-3">DETAIL CATATAN AKTIVITAS</th>
                <th className="px-5 py-3 text-right w-36">IP ADDRESS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700 font-mono">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-gray-400 font-sans">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <RefreshCw size={24} className="animate-spin text-indigo-500" />
                      <span>Sedang memproses jejak log aktivitas...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-gray-400 font-sans">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Filter size={24} className="text-gray-300" />
                      <span className="font-semibold text-gray-600">Jejak log kosong</span>
                      <span className="text-xs text-gray-400">Tidak ada data log yang sesuai dengan filter pencarian Anda.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const isSelected = selectedLogIds.includes(log.logId);
                  return (
                    <tr 
                      key={log.logId} 
                      className={`hover:bg-gray-50/50 transition cursor-pointer ${
                        isSelected ? 'bg-indigo-50/20' : ''
                      }`}
                      onClick={() => handleSelectOne(log.logId)}
                    >
                      <td 
                        className="px-5 py-3.5 text-center"
                        onClick={(e) => e.stopPropagation()} // Prevent double trigger
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectOne(log.logId)}
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                        />
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString('id-ID')}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-gray-800 whitespace-nowrap">
                        <span className="flex items-center gap-1.5">
                          <User size={13} className="opacity-40 text-indigo-600" />
                          <span>{log.username || log.userId}</span>
                          <span className="text-[10px] text-gray-400 font-normal">({log.userId})</span>
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border whitespace-nowrap ${getLogTagColor(log.action)}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-sans text-gray-600 break-words max-w-md">
                        {log.details}
                      </td>
                      <td className="px-5 py-3.5 text-right text-gray-400 whitespace-nowrap">
                        {(log as any).ipAddress || '127.0.0.1'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ====================================================================
          MODAL KONFIRMASI CUSTOM: HAPUS LOG TERPILIH (BULK SELECTION)
          Digunakan untuk menggantikan dialog konfirmasi bawaan browser agar kompatibel 
          dengan lingkungan iFrame sandboxed AI Studio.
          ==================================================================== */}
      {showConfirmBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs transition-opacity animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl border border-gray-100 max-w-sm w-full mx-4 overflow-hidden animate-zoom-in">
            {/* Header Modal */}
            <div className="p-5 flex items-start gap-3 border-b border-gray-100">
              <div className="p-2 rounded-full bg-rose-50 text-rose-600 shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900 font-sans">Konfirmasi Penghapusan</h3>
                <p className="text-xs text-gray-500 mt-1 font-sans leading-relaxed">
                  Apakah Anda yakin ingin menghapus <span className="font-semibold text-gray-800">{selectedLogIds.length}</span> jejak log terpilih dari sistem?
                </p>
              </div>
            </div>
            
            {/* Rincian Tambahan / Peringatan */}
            <div className="bg-amber-50/50 p-4 border-b border-gray-100 text-[10px] text-amber-700 font-sans flex gap-2 leading-relaxed">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>Tindakan ini bersifat permanen dan tidak dapat dibatalkan. Riwayat audit terpilih akan dihapus selamanya dari database/spreadsheet.</span>
            </div>

            {/* Tombol Aksi */}
            <div className="px-5 py-3.5 bg-gray-50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConfirmBulkModal(false)}
                className="px-3.5 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 text-xs font-semibold font-sans transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleExecuteDeleteSelected}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold font-sans transition shadow-xs"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL KONFIRMASI CUSTOM: KOSONGKAN SELURUH LOG
          Menawarkan lapisan perlindungan ekstra sebelum administrator menghapus seluruh
          rekaman log aktivitas sistem.
          ==================================================================== */}
      {showConfirmClearModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs transition-opacity animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl border border-gray-100 max-w-sm w-full mx-4 overflow-hidden animate-zoom-in">
            {/* Header Modal */}
            <div className="p-5 flex items-start gap-3 border-b border-gray-100">
              <div className="p-2 rounded-full bg-red-100 text-red-600 shrink-0">
                <AlertTriangle size={20} className="animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900 font-sans">Kosongkan Semua Log?</h3>
                <p className="text-xs text-gray-500 mt-1 font-sans leading-relaxed">
                  Tindakan ini akan menghapus <span className="font-semibold text-gray-800">SELURUH ({logs.length})</span> jejak audit log yang tersimpan di sistem.
                </p>
              </div>
            </div>
            
            {/* Peringatan Bahaya */}
            <div className="bg-red-50 p-4 border-b border-gray-100 text-[10px] text-red-700 font-sans flex gap-2 leading-relaxed">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>SANGAT PENTING: Tindakan ini tidak dapat dibatalkan. Seluruh riwayat ujian, kecurangan, dan otentikasi login admin/peserta akan hilang selamanya.</span>
            </div>

            {/* Tombol Aksi */}
            <div className="px-5 py-3.5 bg-gray-50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConfirmClearModal(false)}
                className="px-3.5 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 text-xs font-semibold font-sans transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleExecuteClearAll}
                className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold font-sans transition shadow-xs"
              >
                Ya, Kosongkan Semua
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
