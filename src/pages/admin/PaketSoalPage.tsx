/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { questionService, packageService } from '../../services/api';
import { QuestionPackage, Question } from '../../types';
import { FolderClosed, Plus, Trash2, HelpCircle, Edit2 } from 'lucide-react';

export default function PaketSoalPage() {
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [pkgId, setPkgId] = useState('');
  const [pkgName, setPkgName] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgCat, setPkgCat] = useState('TIK');
  const [isEdit, setIsEdit] = useState(false);
  const [weightConfig, setWeightConfig] = useState<QuestionPackage['weightingConfig']>({});
  const [randomizeQuestions, setRandomizeQuestions] = useState(true);
  const [randomizeOptions, setRandomizeOptions] = useState(true);
  const [showQuestionNumbers, setShowQuestionNumbers] = useState(true);
  const [showOptionLabels, setShowOptionLabels] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const p = await packageService.getPackages();
      const q = await questionService.getQuestions();
      setPackages(p);
      setQuestions(q);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreatePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgName.trim()) return;

    try {
      const payload: QuestionPackage = {
        packageId: isEdit ? pkgId : `PKG_${new Date().getTime()}`,
        name: pkgName,
        description: pkgDesc,
        category: pkgCat,
        weightingConfig: weightConfig,
        randomizeQuestions,
        randomizeOptions,
        showQuestionNumbers,
        showOptionLabels
      };

      if (isEdit) {
        await packageService.updatePackage(pkgId, payload);
      } else {
        await packageService.createPackage(payload);
      }
      setPkgName('');
      setPkgDesc('');
      setShowAddModal(false);
      loadData();
    } catch (err) {
      alert('Gagal menyimpan paket soal.');
    }
  };

  const handleEditPackage = (pkg: QuestionPackage) => {
    setPkgId(pkg.packageId);
    setPkgName(pkg.name);
    setPkgDesc(pkg.description);
    setPkgCat(pkg.category);
    setWeightConfig(pkg.weightingConfig || {});
    setRandomizeQuestions(pkg.randomizeQuestions ?? true);
    setRandomizeOptions(pkg.randomizeOptions ?? true);
    setShowQuestionNumbers(pkg.showQuestionNumbers ?? true);
    setShowOptionLabels(pkg.showOptionLabels ?? true);
    setIsEdit(true);
    setShowAddModal(true);
  };

  const handleOpenAddModal = () => {
    setPkgId('');
    setPkgName('');
    setPkgDesc('');
    setPkgCat('TIK');
    setWeightConfig({});
    setRandomizeQuestions(true);
    setRandomizeOptions(true);
    setShowQuestionNumbers(true);
    setShowOptionLabels(true);
    setIsEdit(false);
    setShowAddModal(true);
  };

  const handleDeletePackage = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus paket soal ini? Seluruh kaitan soal di dalamnya mungkin perlu diatur ulang.')) {
      try {
        await packageService.deletePackage(id);
        loadData();
      } catch (err) {
        alert('Gagal menghapus paket soal.');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Daftar Paket Soal</h1>
          <p className="text-sm text-gray-500">Kumpulan paket ujian yang merangkum butir-butir soal CBT secara terstruktur.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg shadow-xs transition"
        >
          <Plus size={14} />
          Buat Paket Baru
        </button>
      </div>

      {loading ? (
        <p className="text-center py-10 text-gray-400 font-mono">// Sedang memuat paket soal...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {packages.map((pkg) => {
            const count = questions.filter(q => q.packageId === pkg.packageId || (q.packageIds && q.packageIds.includes(pkg.packageId))).length;
            return (
              <div key={pkg.packageId} className="bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-md transition flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 bg-blue-50 text-blue-700 rounded-full font-mono uppercase tracking-wider">{pkg.category}</span>
                    <FolderClosed size={16} className="text-blue-500" />
                  </div>
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight mb-1">{pkg.name}</h3>
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-4">{pkg.description || 'Tidak ada deskripsi.'}</p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {pkg.randomizeQuestions !== false ? (
                      <span className="text-[9px] font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-100">Acak Soal</span>
                    ) : (
                      <span className="text-[9px] font-bold bg-gray-50 text-gray-500 px-1.5 py-0.5 rounded border border-gray-200">Soal Urut</span>
                    )}
                    
                    {pkg.randomizeOptions !== false ? (
                      <span className="text-[9px] font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-100">Acak Opsi</span>
                    ) : (
                      <span className="text-[9px] font-bold bg-gray-50 text-gray-500 px-1.5 py-0.5 rounded border border-gray-200">Opsi Urut</span>
                    )}

                    {pkg.showQuestionNumbers !== false ? (
                      <span className="text-[9px] font-bold bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-100">No. Tampil</span>
                    ) : (
                      <span className="text-[9px] font-bold bg-red-50 text-red-700 px-1.5 py-0.5 rounded border border-red-100">No. Sembunyi</span>
                    )}

                    {pkg.showOptionLabels !== false ? (
                      <span className="text-[9px] font-bold bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-100">Abjad Tampil</span>
                    ) : (
                      <span className="text-[9px] font-bold bg-red-50 text-red-700 px-1.5 py-0.5 rounded border border-red-100">Abjad Sembunyi</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-2">
                  <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                    <HelpCircle size={13} className="text-gray-400" />
                    {count} Butir Soal
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditPackage(pkg)}
                      className="p-1.5 rounded-lg border border-blue-100 text-blue-500 hover:bg-blue-50 transition cursor-pointer"
                      title="Edit Paket"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => handleDeletePackage(pkg.packageId)}
                      className="p-1.5 rounded-lg border border-red-100 text-red-500 hover:bg-red-50 transition cursor-pointer"
                      title="Hapus Paket"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL ADD */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto flex flex-col border border-gray-200">
            <div className="px-5 py-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center sticky top-0 z-10">
              <h3 className="font-bold text-slate-800 text-sm">{isEdit ? 'Edit Paket Soal' : 'Buat Paket Soal Baru'}</h3>
            </div>
            <form onSubmit={handleCreatePackage} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">// Nama Paket</label>
                <input
                  type="text"
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none transition"
                  placeholder="Contoh: Paket Dasar Bahasa Inggris"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">// Kategori / Pelajaran</label>
                <select
                  value={pkgCat}
                  onChange={(e) => setPkgCat(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none transition bg-white"
                >
                  <option value="TIK">Teknologi Informasi (TIK)</option>
                  <option value="Bahasa Inggris">Bahasa Inggris</option>
                  <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                  <option value="Matematika">Matematika</option>
                  <option value="Umum">Umum</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">// Deskripsi Singkat</label>
                <textarea
                  value={pkgDesc}
                  onChange={(e) => setPkgDesc(e.target.value)}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none transition"
                  placeholder="Keterangan cakupan materi di dalam paket..."
                />
              </div>
              
              <div className="bg-gray-50 border border-gray-100 p-3 rounded-lg text-xs space-y-2">
                <label className="block font-semibold text-gray-700">Bobot Nilai per Tipe Soal (Opsional)</label>
                <p className="text-[10px] text-gray-500 mb-2">Biarkan kosong jika menggunakan bobot otomatis rata.</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['MCQ', 'MA', 'SA', 'ESSAY', 'PAIR', 'TF', 'ORDER'].map(type => (
                    <div key={type}>
                      <label className="text-[10px] font-semibold text-gray-500">{type}</label>
                      <input
                        type="number"
                        value={weightConfig?.[type as any] || ''}
                        onChange={(e) => setWeightConfig(prev => ({ ...prev, [type]: parseInt(e.target.value) || undefined }))}
                        className="w-full border border-gray-300 rounded px-2 py-1.5 text-xs bg-white"
                        placeholder="Bobot"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 border border-gray-100 p-3 rounded-lg text-xs space-y-3">
                <label className="block font-semibold text-gray-700">Pengaturan Tampilan Ujian</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={randomizeQuestions} onChange={(e) => setRandomizeQuestions(e.target.checked)} className="rounded text-blue-600 focus:ring-blue-500" />
                    <span className="text-gray-700">Acak Urutan Soal</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={randomizeOptions} onChange={(e) => setRandomizeOptions(e.target.checked)} className="rounded text-blue-600 focus:ring-blue-500" />
                    <span className="text-gray-700">Acak Urutan Pilihan Ganda</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={showQuestionNumbers} onChange={(e) => setShowQuestionNumbers(e.target.checked)} className="rounded text-blue-600 focus:ring-blue-500" />
                    <span className="text-gray-700">Tampilkan Nomor Soal</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={showOptionLabels} onChange={(e) => setShowOptionLabels(e.target.checked)} className="rounded text-blue-600 focus:ring-blue-500" />
                    <span className="text-gray-700">Tampilkan Abjad Pilihan (A, B, C...)</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition"
                >
                  Simpan Paket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
