/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { questionService, packageService } from '../../services/api';
import { Question, QuestionPackage } from '../../types';
import { FolderClosed, Plus, Trash2, Edit2, Search, Filter, HelpCircle, FileText, ChevronRight, BookOpen, AlertCircle, Copy, X, Link } from 'lucide-react';

interface BankSoalPageProps {
  onNavigateToInputSoal: (editQuestionId?: string) => void;
}

export default function BankSoalPage({ onNavigateToInputSoal }: BankSoalPageProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Tab master / package view
  const [activeTab, setActiveTab] = useState<'packages' | 'master'>('packages');
  
  // State untuk Kelola Paket per Soal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assigningQuestion, setAssigningQuestion] = useState<Question | null>(null);
  const [assignedPkgIds, setAssignedPkgIds] = useState<string[]>([]);

  // States untuk Filter & Cari
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPkgFilter, setSelectedPkgFilter] = useState('all');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('all');
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);

  // Master View filters
  const [masterSearchQuery, setMasterSearchQuery] = useState('');
  const [masterTypeFilter, setMasterTypeFilter] = useState('all');
  const [masterDifficultyFilter, setMasterDifficultyFilter] = useState('all');

  // State untuk Tambah Paket Soal Baru
  const [showPkgModal, setShowPkgModal] = useState(false);
  const [isEditPkg, setIsEditPkg] = useState(false);
  const [pkgId, setPkgId] = useState('');
  const [pkgName, setPkgName] = useState('');
  const [pkgCategory, setPkgCategory] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgWeightingConfig, setPkgWeightingConfig] = useState<QuestionPackage['weightingConfig']>({});
  const [pkgRandomizeQuestions, setPkgRandomizeQuestions] = useState(true);
  const [pkgRandomizeOptions, setPkgRandomizeOptions] = useState(true);
  const [pkgShowQuestionNumbers, setPkgShowQuestionNumbers] = useState(true);
  const [pkgShowOptionLabels, setPkgShowOptionLabels] = useState(true);
  const [pkgError, setPkgError] = useState('');

  // State untuk Bulk Copy (Daftarkan ke Paket Lain)
  const [showBulkCopyModal, setShowBulkCopyModal] = useState(false);
  const [bulkCopyTargetPkg, setBulkCopyTargetPkg] = useState('');

  const handleOpenAssignModal = (q: Question) => {
    setAssigningQuestion(q);
    setAssignedPkgIds(q.packageIds || (q.packageId ? [q.packageId] : []));
    setShowAssignModal(true);
  };

  const handleSaveAssignments = async () => {
    if (!assigningQuestion) return;
    try {
      const updatedQuestion = {
        ...assigningQuestion,
        packageIds: assignedPkgIds,
        packageId: assignedPkgIds[0] || undefined
      };
      await questionService.updateQuestion(assigningQuestion.questionId, updatedQuestion);
      setShowAssignModal(false);
      setAssigningQuestion(null);
      loadData();
    } catch (e) {
      alert('Gagal memperbarui relasi paket.');
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [qList, pList] = await Promise.all([
        questionService.getQuestions(),
        packageService.getPackages()
      ]);
      setQuestions(qList);
      setPackages(pList);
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
    setPkgError('');

    const id = pkgId.trim();
    if (!isEditPkg && packages.some(p => p.packageId === id)) {
      setPkgError('ID Paket sudah digunakan.');
      return;
    }

    try {
      const payload = {
        packageId: id,
        name: pkgName,
        description: pkgDesc,
        category: pkgCategory,
        weightingConfig: pkgWeightingConfig,
        randomizeQuestions: pkgRandomizeQuestions,
        randomizeOptions: pkgRandomizeOptions,
        showQuestionNumbers: pkgShowQuestionNumbers,
        showOptionLabels: pkgShowOptionLabels
      };

      if (isEditPkg) {
        await packageService.updatePackage(id, payload);
      } else {
        await packageService.createPackage(payload);
      }
      setShowPkgModal(false);
      loadData();
    } catch (err: any) {
      setPkgError(err.message || 'Gagal menyimpan paket.');
    }
  };

  const handleEditPackage = (pkg: QuestionPackage) => {
    setIsEditPkg(true);
    setPkgId(pkg.packageId);
    setPkgName(pkg.name);
    setPkgCategory(pkg.category);
    setPkgDesc(pkg.description);
    setPkgWeightingConfig(pkg.weightingConfig || {});
    setPkgRandomizeQuestions(pkg.randomizeQuestions ?? true);
    setPkgRandomizeOptions(pkg.randomizeOptions ?? true);
    setPkgShowQuestionNumbers(pkg.showQuestionNumbers ?? true);
    setPkgShowOptionLabels(pkg.showOptionLabels ?? true);
    setPkgError('');
    setShowPkgModal(true);
  };

  const toggleSelectAll = () => {
    if (selectedQuestions.length === filteredQuestions.length) setSelectedQuestions([]);
    else setSelectedQuestions(filteredQuestions.map(q => q.questionId));
  };

  const toggleSelectQuestion = (id: string) => {
    setSelectedQuestions(prev => 
      prev.includes(id) ? prev.filter(qId => qId !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (confirm(`Yakin hapus ${selectedQuestions.length} soal terpilih?`)) {
      try {
        await Promise.all(selectedQuestions.map(id => questionService.deleteQuestion(id)));
        setSelectedQuestions([]);
        loadData();
      } catch (e) { alert('Gagal menghapus soal.'); }
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (confirm('Yakin ingin menghapus butir soal ini?')) {
      try {
        await questionService.deleteQuestion(id);
        loadData();
      } catch (e) {
        alert('Gagal menghapus butir soal.');
      }
    }
  };

  const handleDeletePackage = async (id: string, name: string) => {
    if (confirm(`Yakin ingin menghapus paket soal "${name}"? Seluruh butir soal yang berada di dalamnya akan kehilangan relasi.`)) {
      try {
        await packageService.deletePackage(id);
        loadData();
      } catch (e) {
        alert('Gagal menghapus paket soal.');
      }
    }
  };

  const handleBulkCopy = async () => {
    if (!bulkCopyTargetPkg) {
      alert("Pilih paket tujuan terlebih dahulu!");
      return;
    }
    const questionsToCopy = questions.filter(q => selectedQuestions.includes(q.questionId));
    if (questionsToCopy.length === 0) return;

    const newQuestions = questionsToCopy.map((q, idx) => ({
      ...q,
      questionId: `Q_${Date.now()}_${idx}`, // Create new unique ID
      packageId: bulkCopyTargetPkg
    }));

    try {
      await questionService.bulkSave(newQuestions);
      setShowBulkCopyModal(false);
      setBulkCopyTargetPkg('');
      setSelectedQuestions([]);
      loadData();
      alert(`${newQuestions.length} soal berhasil didaftarkan / diduplikasi ke paket baru.`);
    } catch (e) {
      alert("Gagal menyalin soal ke paket.");
    }
  };

  // Memfilter soal berdasarkan pencarian kata, paket, dan jenis
  const filteredQuestions = questions.filter((q) => {
    const rawText = (q.text || '').toLowerCase();
    const matchesSearch = rawText.includes(searchQuery.toLowerCase()) || q.category.toLowerCase().includes(searchQuery.toLowerCase()) || q.questionId.includes(searchQuery);
    const matchesPkg = selectedPkgFilter === 'all' || q.packageId === selectedPkgFilter || (q.packageIds && q.packageIds.includes(selectedPkgFilter));
    const matchesType = selectedTypeFilter === 'all' || q.type === selectedTypeFilter;
    return matchesSearch && matchesPkg && matchesType;
  }).sort((a, b) => (a.order || 0) - (b.order || 0));

  // Memfilter soal master secara independen
  const filteredMasterQuestions = questions.filter((q) => {
    const rawText = (q.text || '').toLowerCase();
    const matchesSearch = rawText.includes(masterSearchQuery.toLowerCase()) || q.category.toLowerCase().includes(masterSearchQuery.toLowerCase()) || q.questionId.includes(masterSearchQuery);
    const matchesType = masterTypeFilter === 'all' || q.type === masterTypeFilter;
    const matchesDiff = masterDifficultyFilter === 'all' || q.difficulty === masterDifficultyFilter;
    return matchesSearch && matchesType && matchesDiff;
  });

  // Teks Deskripsi Singkat Tipe Soal
  const getQuestionTypeName = (type: string) => {
    switch (type) {
      case 'MCQ': return 'Pilihan Ganda';
      case 'MA': return 'Jawaban Ganda';
      case 'SA': return 'Isian Singkat';
      case 'ESSAY': return 'Esai / Essay';
      case 'PAIR': return 'Menjodohkan';
      case 'TF': return 'Benar / Salah';
      case 'ORDER': return 'Mengurutkan';
      default: return type;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER UTAMA */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Bank Soal (Central Question Repository)</h1>
          <p className="text-sm text-gray-500">Kumpulan butir soal terpusat yang dikelompokkan ke dalam paket materi ujian.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setIsEditPkg(false);
              setPkgId('PKG_' + Date.now().toString().slice(-4));
              setPkgName('');
              setPkgCategory('');
              setPkgDesc('');
              setPkgWeightingConfig({});
              setPkgRandomizeQuestions(true);
              setPkgRandomizeOptions(true);
              setPkgShowQuestionNumbers(true);
              setPkgShowOptionLabels(true);
              setPkgError('');
              setShowPkgModal(true);
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 px-3.5 py-2 rounded-lg shadow-xs transition"
          >
            <FolderClosed size={14} className="text-amber-500" />
            Buat Paket Soal Baru
          </button>
          <button
            onClick={() => onNavigateToInputSoal()}
            className="flex items-center gap-1.5 text-xs font-semibold text-white bg-amber-500 hover:bg-amber-600 px-3.5 py-2 rounded-lg shadow-xs transition animate-pulse-slow"
          >
            <Plus size={14} />
            Input Soal Manual
          </button>
        </div>
      </div>

      {/* TAB SELECTOR */}
      <div className="flex border-b border-gray-200 gap-1">
        <button
          onClick={() => setActiveTab('packages')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${activeTab === 'packages' ? 'border-amber-500 text-amber-600 font-black' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
        >
          <BookOpen size={13} />
          Paket & Butir Soal ({packages.length})
        </button>
        <button
          onClick={() => setActiveTab('master')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${activeTab === 'master' ? 'border-amber-500 text-amber-600 font-black' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
        >
          <FileText size={13} />
          Master View Soal ({questions.length})
        </button>
      </div>

      {activeTab === 'packages' ? (
        <>
          {/* BLOK 1: PENGELOLAAN PAKET SOAL */}
          <div className="space-y-3">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
          <BookOpen size={14} className="text-gray-400" />
          Daftar Kategori & Paket Soal Terdaftar ({packages.length})
        </h3>
        {loading ? (
          <div className="text-center py-6 text-xs text-gray-400">Sedang memuat daftar paket...</div>
        ) : packages.length === 0 ? (
          <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-6 text-center text-xs text-gray-500 flex flex-col items-center gap-2">
            <AlertCircle size={18} className="text-amber-500" />
            <span>Belum ada Paket Soal. Silakan buat paket terlebih dahulu untuk menampung butir soal.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {packages.map((pkg) => {
              // Hitung jumlah soal dalam paket ini
              const count = questions.filter(q => q.packageId === pkg.packageId).length;
              return (
                <div key={pkg.packageId} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col justify-between hover:border-amber-300 transition shadow-inner-white">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded uppercase">
                        {pkg.category || 'Materi'}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditPackage(pkg)}
                          className="p-1 text-gray-400 hover:text-blue-500 rounded transition"
                          title="Edit Paket"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeletePackage(pkg.packageId, pkg.name)}
                          className="p-1 text-gray-400 hover:text-red-500 rounded transition"
                          title="Hapus Paket"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 text-sm line-clamp-1">{pkg.name}</h4>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2">{pkg.description || 'Tidak ada deskripsi paket.'}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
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
                  <div className="border-t border-gray-100 mt-4 pt-3 flex justify-between items-center text-[11px] text-gray-500">
                    <span className="font-mono text-gray-400">ID: {pkg.packageId}</span>
                    <span className="font-semibold text-amber-600 bg-amber-50/50 px-2 py-0.5 rounded">
                      {count} Butir Soal
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <hr className="border-gray-100" />

      {/* BLOK 2: REPOSITORI SEMUA BUTIR SOAL */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
          <FileText size={14} className="text-gray-400" />
          Semua Butir Soal ({filteredQuestions.length} Terpilih)
        </h3>

        {selectedQuestions.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex flex-wrap items-center justify-between shadow-sm gap-3">
            <span className="text-xs font-semibold text-amber-800">{selectedQuestions.length} Soal Terpilih</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowBulkCopyModal(true)}
                className="flex items-center gap-1 px-3 py-1.5 bg-white border border-amber-300 text-amber-700 text-xs font-bold rounded-lg hover:bg-amber-100 transition"
              >
                <Copy size={14} />
                Daftarkan ke Paket Lain
              </button>
              <button 
                onClick={handleBulkDelete}
                className="flex items-center gap-1 px-3 py-1.5 bg-red-500 text-white text-xs font-bold rounded-lg hover:bg-red-600 transition"
              >
                <Trash2 size={14} />
                Hapus
              </button>
            </div>
          </div>
        )}

        {/* CONTROLS FILTER & PENCARIAN SOAL */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative md:col-span-1">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={15} />
            <input
              type="text"
              placeholder="Cari konten soal / kategori..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition"
            />
          </div>
          <div>
            <select
              value={selectedPkgFilter}
              onChange={(e) => setSelectedPkgFilter(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
            >
              <option value="all">Saring Berdasarkan Paket Soal (Semua)</option>
              {packages.map(p => (
                <option key={p.packageId} value={p.packageId}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={selectedTypeFilter}
              onChange={(e) => setSelectedTypeFilter(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
            >
              <option value="all">Saring Berdasarkan Tipe Soal (Semua)</option>
              <option value="MCQ">Pilihan Ganda (MCQ)</option>
              <option value="MA">Jawaban Ganda (MA)</option>
              <option value="SA">Isian Singkat (SA)</option>
              <option value="TF">Benar / Salah (TF)</option>
              <option value="PAIR">Menjodohkan (PAIR)</option>
              <option value="ORDER">Mengurutkan (ORDER)</option>
              <option value="ESSAY">Esai / Essay (ESSAY)</option>
            </select>
          </div>
        </div>

        {/* LIST DAFTAR SOAL-SOAL */}
        <div className="space-y-3">
          {!loading && filteredQuestions.length > 0 && (
            <div className="flex items-center gap-2 px-1 mb-2">
              <input 
                type="checkbox" 
                id="selectAll"
                checked={selectedQuestions.length === filteredQuestions.length && filteredQuestions.length > 0}
                onChange={toggleSelectAll}
                className="rounded border-gray-300 text-amber-500 focus:ring-amber-500 w-4 h-4 cursor-pointer"
              />
              <label htmlFor="selectAll" className="text-xs font-semibold text-gray-700 cursor-pointer">
                Pilih Semua Soal (Menampilkan {filteredQuestions.length} butir)
              </label>
            </div>
          )}

          {loading ? (
            <div className="text-center py-10 text-xs text-gray-400">Sedang memproses butir-butir soal...</div>
          ) : filteredQuestions.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl py-12 text-center text-xs text-gray-400">
              Tidak ada butir soal yang sesuai dengan kriteria filter Anda.
            </div>
          ) : (
            filteredQuestions.map((q, idx) => {
              const matchedPkg = packages.find(p => p.packageId === q.packageId);
              let difficultyColor = 'text-green-600 bg-green-50 border-green-100';
              if (q.difficulty === 'mid') difficultyColor = 'text-amber-600 bg-amber-50 border-amber-100';
              if (q.difficulty === 'hard') difficultyColor = 'text-red-600 bg-red-50 border-red-100';

              return (
                <div key={q.questionId} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-amber-200 transition space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <input 
                      type="checkbox" 
                      checked={selectedQuestions.includes(q.questionId)} 
                      onChange={() => toggleSelectQuestion(q.questionId)}
                      className="mt-1"
                    />
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="font-mono text-[10px] font-bold text-gray-400 bg-gray-50 border px-1.5 py-0.5 rounded">
                        #{idx + 1}
                      </span>
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full">
                        {getQuestionTypeName(q.type)}
                      </span>
                      <span className={`text-[10px] font-bold border px-2 py-0.5 rounded-full uppercase ${difficultyColor}`}>
                        {q.difficulty}
                      </span>
                      {matchedPkg && (
                        <span className="text-[10px] text-gray-500 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-full font-semibold">
                          Paket: {matchedPkg.name}
                        </span>
                      )}
                      {q.order !== undefined && (
                        <span className="text-[10px] font-bold text-blue-800 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
                          Urutan: {q.order}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onNavigateToInputSoal(q.questionId)}
                        className="p-1.5 text-gray-500 hover:text-amber-500 hover:bg-amber-50 border border-gray-100 rounded-lg transition"
                        title="Edit Butir Soal"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDeleteQuestion(q.questionId)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 border border-gray-100 rounded-lg transition"
                        title="Hapus Butir Soal"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* KONTEN SOAL */}
                  <div className="text-gray-800 text-sm prose max-w-none">
                    {q.stimulus && (
                      <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg mb-3 text-xs prose-sm prose-blue" dangerouslySetInnerHTML={{ __html: q.stimulus }} />
                    )}
                    <div dangerouslySetInnerHTML={{ __html: q.text }} />
                  </div>

                  {/* PILIHAN JAWABAN (JIKA ADA) */}
                  {q.options && q.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, oIdx) => {
                        const isCorrect = q.correctAnswers.some(ans => ans === opt || ans.startsWith(opt));
                        return (
                          <div
                            key={oIdx}
                            className={`px-3.5 py-2 rounded-lg border flex items-center gap-2 ${isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-gray-50 border-gray-100 text-gray-600'}`}
                          >
                            <span className="font-bold opacity-60">{String.fromCharCode(65 + oIdx)}.</span>
                            <span>{opt}</span>
                            {isCorrect && <CheckIcon />}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* INFO JAWABAN BENAR UNTUK ISIAN SINGKAT / ESAI */}
                  {(q.type === 'SA' || q.type === 'ESSAY') && (
                    <div className="text-xs border-t border-dashed border-gray-100 pt-3 pb-1 flex flex-wrap gap-4 text-gray-500">
                      <p>
                        🔑 <strong className="text-gray-700">Kunci Jawaban Benar:</strong>{' '}
                        {q.type === 'SA' ? (
                          <span className="font-semibold text-emerald-600 font-mono">{q.correctAnswers.join(' / ')}</span>
                        ) : (
                          <span className="font-semibold text-amber-600 font-mono">
                            Kata kunci matching: {q.correctAnswers.map(kw => `"${kw}"`).join(', ')}
                          </span>
                        )}
                      </p>
                    </div>
                  )}

                  {/* INFO SKOR DAN BOBOT (Tampil di semua tipe) */}
                  <div className="text-[11px] bg-gray-50 p-2 rounded-lg flex flex-wrap gap-4 text-gray-600 mt-2">
                    <p>Skor Default: <span className="font-semibold text-gray-800">{q.score !== undefined ? q.score : 'Kosong (Otomatis)'}</span></p>
                    <p>Bobot Paket: <span className="font-semibold text-amber-700">{matchedPkg?.weightingConfig?.[q.type] !== undefined ? matchedPkg.weightingConfig[q.type] : 'Otomatis (Rata)'}</span></p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
        </>
      ) : (
        <div className="space-y-6 animate-fade-in">
          {/* STATS SUMMARY GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs flex items-center gap-3">
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg text-amber-600">
                <FileText size={20} />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium font-sans uppercase tracking-wider">Total Soal Master</p>
                <p className="text-xl font-bold text-gray-800">{questions.length} Butir</p>
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs flex items-center gap-3">
              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-600">
                <BookOpen size={20} />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium font-sans uppercase tracking-wider">Kategori Terdaftar</p>
                <p className="text-xl font-bold text-gray-800">{Array.from(new Set(questions.map(q => q.category))).filter(Boolean).length} Bidang</p>
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs flex items-center gap-3">
              <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-red-600">
                <AlertCircle size={20} />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium font-sans uppercase tracking-wider font-semibold">Tanpa Paket (Unlinked)</p>
                <p className="text-xl font-bold text-red-600">{questions.filter(q => !q.packageIds || q.packageIds.length === 0).length} Butir Soal</p>
              </div>
            </div>
          </div>

          {/* CONTROLS MASTER FILTER */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 shadow-xs">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={15} />
              <input
                type="text"
                placeholder="Cari konten master / kategori..."
                value={masterSearchQuery}
                onChange={(e) => setMasterSearchQuery(e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition bg-white"
              />
            </div>
            <div>
              <select
                value={masterTypeFilter}
                onChange={(e) => setMasterTypeFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
              >
                <option value="all">Saring Berdasarkan Tipe Soal (Semua)</option>
                <option value="MCQ">Pilihan Ganda (MCQ)</option>
                <option value="MA">Jawaban Ganda (MA)</option>
                <option value="SA">Isian Singkat (SA)</option>
                <option value="TF">Benar / Salah (TF)</option>
                <option value="PAIR">Menjodohkan (PAIR)</option>
                <option value="ORDER">Mengurutkan (ORDER)</option>
                <option value="ESSAY">Esai / Essay (ESSAY)</option>
              </select>
            </div>
            <div>
              <select
                value={masterDifficultyFilter}
                onChange={(e) => setMasterDifficultyFilter(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
              >
                <option value="all">Saring Kesulitan Soal (Semua)</option>
                <option value="easy">Easy (Mudah)</option>
                <option value="mid">Mid (Sedang)</option>
                <option value="hard">Hard (Sulit)</option>
              </select>
            </div>
          </div>

          {/* MASTER QUESTIONS LIST */}
          <div className="space-y-3">
            {filteredMasterQuestions.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl py-12 text-center text-xs text-gray-400">
                Tidak ada butir soal master yang sesuai dengan saringan Anda.
              </div>
            ) : (
              filteredMasterQuestions.map((q, mIdx) => {
                let difficultyColor = 'text-green-600 bg-green-50 border-green-100';
                if (q.difficulty === 'mid') difficultyColor = 'text-amber-600 bg-amber-50 border-amber-100';
                if (q.difficulty === 'hard') difficultyColor = 'text-red-600 bg-red-50 border-red-100';

                return (
                  <div key={q.questionId} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-amber-200 transition space-y-4">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <span className="font-mono text-[10px] font-bold text-gray-400 bg-gray-50 border px-1.5 py-0.5 rounded">
                          #{mIdx + 1}
                        </span>
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full">
                          {getQuestionTypeName(q.type)}
                        </span>
                        <span className={`text-[10px] font-bold border px-2 py-0.5 rounded-full uppercase ${difficultyColor}`}>
                          {q.difficulty}
                        </span>
                        <span className="text-[10px] text-gray-500 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-full font-semibold">
                          Kat: {q.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenAssignModal(q)}
                          className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-100 hover:bg-blue-100 rounded-lg transition cursor-pointer"
                          title="Kelola Hubungan Paket"
                        >
                          <Link size={12} className="text-blue-500" />
                          Hubungkan Paket ({q.packageIds ? q.packageIds.length : (q.packageId ? 1 : 0)})
                        </button>
                        <button
                          onClick={() => onNavigateToInputSoal(q.questionId)}
                          className="p-1.5 text-gray-500 hover:text-amber-500 hover:bg-amber-50 border border-gray-100 rounded-lg transition"
                          title="Edit Butir Soal"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(q.questionId)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 border border-gray-100 rounded-lg transition"
                          title="Hapus Butir Soal"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* KONTEN SOAL */}
                    <div className="text-gray-800 text-sm prose max-w-none">
                      {q.stimulus && (
                        <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg mb-3 text-xs prose-sm prose-blue" dangerouslySetInnerHTML={{ __html: q.stimulus }} />
                      )}
                      <div dangerouslySetInnerHTML={{ __html: q.text }} />
                    </div>

                    {/* PILIHAN JAWABAN (JIKA ADA) */}
                    {q.options && q.options.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {q.options.map((opt, oIdx) => {
                          const isCorrect = q.correctAnswers.some(ans => ans === opt || ans.startsWith(opt));
                          return (
                            <div
                              key={oIdx}
                              className={`px-3.5 py-2 rounded-lg border flex items-center gap-2 ${isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-gray-50 border-gray-100 text-gray-600'}`}
                            >
                              <span className="font-bold opacity-60">{String.fromCharCode(65 + oIdx)}.</span>
                              <span>{opt}</span>
                              {isCorrect && <CheckIcon />}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* INFO JAWABAN BENAR UNTUK ISIAN SINGKAT / ESAI */}
                    {(q.type === 'SA' || q.type === 'ESSAY') && (
                      <div className="text-xs border-t border-dashed border-gray-100 pt-3 pb-1 flex flex-wrap gap-4 text-gray-500">
                        <p>
                          🔑 <strong className="text-gray-700">Kunci Jawaban Benar:</strong>{' '}
                          {q.type === 'SA' ? (
                            <span className="font-semibold text-emerald-600 font-mono">{q.correctAnswers.join(' / ')}</span>
                          ) : (
                            <span className="font-semibold text-amber-600 font-mono">
                              Kata kunci matching: {q.correctAnswers.map(kw => `"${kw}"`).join(', ')}
                            </span>
                          )}
                        </p>
                      </div>
                    )}

                    {/* PAKET TERKAIT */}
                    <div className="border-t border-gray-100 pt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-bold text-gray-400 font-sans uppercase tracking-wider mr-1">Telah Didaftarkan ke Paket:</span>
                      {q.packageIds && q.packageIds.length > 0 ? (
                        q.packageIds.map((pId) => {
                          const pkg = packages.find(p => p.packageId === pId);
                          return (
                            <span key={pId} className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded font-semibold">
                              {pkg ? pkg.name : pId}
                            </span>
                          );
                        })
                      ) : (
                        <span className="text-[10px] text-red-500 font-bold bg-red-50 px-2 py-0.5 border border-red-100 rounded">
                          Belum terhubung ke paket manapun
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* MODAL CREATED PAKET SOAL */}
      {showPkgModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="bg-gray-50 border-b border-gray-100 px-5 py-4 flex justify-between items-center sticky top-0 z-10">
              <h3 className="font-bold text-gray-800 text-sm">{isEditPkg ? 'Edit Paket Soal' : 'Buat Paket Soal Baru'}</h3>
              <button onClick={() => setShowPkgModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                <XCloseIcon />
              </button>
            </div>
            <form onSubmit={handleCreatePackage} className="p-5 space-y-4 text-xs">
              {pkgError && (
                <div className="bg-red-50 border border-red-200 text-red-800 p-2 rounded-lg">
                  {pkgError}
                </div>
              )}

              <div>
                <label className="block font-semibold text-gray-600 mb-1">// Kode / ID Unik Paket</label>
                <input
                  type="text"
                  value={pkgId}
                  onChange={(e) => setPkgId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                  placeholder="Contoh: PKG_MATEMATIKA_01"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">// Nama Paket Soal</label>
                <input
                  type="text"
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                  placeholder="Contoh: Aljabar Dasar Kelas X"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">// Kategori / Mata Pelajaran</label>
                <input
                  type="text"
                  value={pkgCategory}
                  onChange={(e) => setPkgCategory(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                  placeholder="Contoh: Matematika"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">// Deskripsi Paket (Opsional)</label>
                <textarea
                  value={pkgDesc}
                  onChange={(e) => setPkgDesc(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm h-20 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  placeholder="Isi deskripsi singkat mengenai cakupan materi paket soal ini..."
                />
              </div>

              {/* WEIGHTING CONFIG */}
              <div className="border border-gray-100 p-3 rounded-lg bg-gray-50 space-y-2">
                <label className="block font-semibold text-gray-600">Bobot Nilai per Tipe Soal (Opsional)</label>
                <p className="text-[10px] text-gray-500 mb-2">Biarkan kosong jika menggunakan bobot otomatis rata.</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['MCQ', 'MA', 'SA', 'ESSAY', 'PAIR', 'TF', 'ORDER'].map(type => (
                    <div key={type}>
                      <label className="text-[10px] font-semibold text-gray-500">{type}</label>
                      <input
                        type="number"
                        value={pkgWeightingConfig?.[type as any] || ''}
                        onChange={(e) => setPkgWeightingConfig(prev => ({ ...prev, [type]: parseInt(e.target.value) || undefined }))}
                        className="w-full border border-gray-300 rounded px-2 py-1.5 text-xs bg-white"
                        placeholder="Bobot"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* PENGATURAN TAMPILAN UJIAN */}
              <div className="border border-gray-100 p-3 rounded-lg bg-gray-50 space-y-3">
                <label className="block font-semibold text-gray-600">Pengaturan Tampilan Ujian</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={pkgRandomizeQuestions} onChange={(e) => setPkgRandomizeQuestions(e.target.checked)} className="rounded text-amber-500 focus:ring-amber-500" />
                    <span className="text-gray-700">Acak Urutan Soal</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={pkgRandomizeOptions} onChange={(e) => setPkgRandomizeOptions(e.target.checked)} className="rounded text-amber-500 focus:ring-amber-500" />
                    <span className="text-gray-700">Acak Urutan Pilihan Ganda</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={pkgShowQuestionNumbers} onChange={(e) => setPkgShowQuestionNumbers(e.target.checked)} className="rounded text-amber-500 focus:ring-amber-500" />
                    <span className="text-gray-700">Tampilkan Nomor Soal</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={pkgShowOptionLabels} onChange={(e) => setPkgShowOptionLabels(e.target.checked)} className="rounded text-amber-500 focus:ring-amber-500" />
                    <span className="text-gray-700">Tampilkan Abjad Pilihan (A, B, C...)</span>
                  </label>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPkgModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 text-white font-semibold rounded-lg hover:bg-amber-600 transition"
                >
                  Simpan Paket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BULK COPY KE PAKET LAIN */}
      {showBulkCopyModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md flex flex-col">
            <div className="bg-gray-50 border-b border-gray-100 px-5 py-4 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-sm">Daftarkan Soal ke Paket Lain</h3>
              <button onClick={() => setShowBulkCopyModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-xs text-gray-600">
                Pilih paket tujuan untuk mendaftarkan <strong>{selectedQuestions.length}</strong> soal yang dipilih. Soal akan diduplikasi dengan ID baru agar dapat disesuaikan tanpa mengubah soal aslinya.
              </p>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Paket Tujuan</label>
                <select
                  value={bulkCopyTargetPkg}
                  onChange={(e) => setBulkCopyTargetPkg(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-amber-500 bg-white"
                >
                  <option value="" disabled>Pilih Paket...</option>
                  {packages.map((pkg) => (
                    <option key={pkg.packageId} value={pkg.packageId}>
                      {pkg.name} ({pkg.packageId})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => setShowBulkCopyModal(false)}
                className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-100 transition text-xs font-semibold"
              >
                Batal
              </button>
              <button
                onClick={handleBulkCopy}
                disabled={!bulkCopyTargetPkg}
                className="px-4 py-2 bg-amber-500 text-white font-semibold rounded-lg hover:bg-amber-600 transition disabled:opacity-50 text-xs"
              >
                Daftarkan ({selectedQuestions.length} Soal)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KELOLA RELASI PAKET SOAL */}
      {showAssignModal && assigningQuestion && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md flex flex-col">
            <div className="bg-gray-50 border-b border-gray-100 px-5 py-4 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
                <Link size={16} className="text-blue-500" />
                Kelola Relasi Paket Soal
              </h3>
              <button onClick={() => { setShowAssignModal(false); setAssigningQuestion(null); }} className="text-gray-400 hover:text-gray-600 transition">
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">// Preview Konten Soal</p>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-700 max-h-24 overflow-y-auto line-clamp-3 font-medium" dangerouslySetInnerHTML={{ __html: assigningQuestion.text }} />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">// Pilih Paket Soal ({packages.length})</label>
                <p className="text-[10px] text-gray-400 mb-3">Centang paket-paket di bawah ini untuk mendaftarkan soal master ini ke paket tersebut secara simultan (tanpa duplikasi data).</p>
                <div className="space-y-2 max-h-52 overflow-y-auto border border-gray-100 rounded-lg p-3 bg-gray-50/50">
                  {packages.map((pkg) => {
                    const isChecked = assignedPkgIds.includes(pkg.packageId);
                    return (
                      <label key={pkg.packageId} className="flex items-start gap-2.5 p-2 rounded hover:bg-gray-100 cursor-pointer text-xs transition">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setAssignedPkgIds(assignedPkgIds.filter(id => id !== pkg.packageId));
                            } else {
                              setAssignedPkgIds([...assignedPkgIds, pkg.packageId]);
                            }
                          }}
                          className="mt-0.5 rounded text-amber-500 focus:ring-amber-500 cursor-pointer"
                        />
                        <div>
                          <p className="font-bold text-gray-800">{pkg.name}</p>
                          <p className="text-[10px] text-gray-400 font-mono mt-0.5">ID: {pkg.packageId} | Kategori: {pkg.category}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => { setShowAssignModal(false); setAssigningQuestion(null); }}
                className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-100 transition text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={handleSaveAssignments}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg transition text-xs font-bold"
              >
                Simpan Relasi ({assignedPkgIds.length} Paket)
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Komponen ikon mini internal
function CheckIcon() {
  return (
    <span className="ml-auto text-emerald-600 bg-emerald-100 rounded-full p-0.5">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
      </svg>
    </span>
  );
}

function XCloseIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
