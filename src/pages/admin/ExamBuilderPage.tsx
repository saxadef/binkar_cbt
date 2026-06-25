/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { examService, packageService } from '../../services/api';
import { Exam, QuestionPackage } from '../../types';
import { Calendar, Plus, Trash2, Edit2, Play, Power, Lock, AlertTriangle, Eye, Shield, HelpCircle, Check, X } from 'lucide-react';

export default function ExamBuilderPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [loading, setLoading] = useState(true);

  // States Form Modal
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formExamId, setFormExamId] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formPackageId, setFormPackageId] = useState('');
  const [formMode, setFormMode] = useState<'latihan' | 'ujian'>('ujian');
  const [formTimer, setFormTimer] = useState(60); // 60 menit
  const [formRetake, setFormRetake] = useState(false);
  const [formScoreVisibility, setFormScoreVisibility] = useState(true);
  const [formHistoryVisibility, setFormHistoryVisibility] = useState(true);
  const [formLeaderboardVisibility, setFormLeaderboardVisibility] = useState(true);
  const [formAntiCheat, setFormAntiCheat] = useState(true);
  const [formNavigationVisibility, setFormNavigationVisibility] = useState(true);
  const [formRandomQuestions, setFormRandomQuestions] = useState(false);
  const [formRandomAnswers, setFormRandomAnswers] = useState(false);
  const [formKkm, setFormKkm] = useState(70);
  
  // Waktu Pelaksanaan Terjadwal
  const [formScheduledStartTime, setFormScheduledStartTime] = useState('');
  const [formScheduledEndTime, setFormScheduledEndTime] = useState('');
  
  // Kesulitan Distribusi
  const [formEasyPct, setFormEasyPct] = useState(40);
  const [formMidPct, setFormMidPct] = useState(40);
  const [formHardPct, setFormHardPct] = useState(20);
  const [formWeightingConfig, setFormWeightingConfig] = useState<Exam['weightingConfig']>({});

  const [errorMessage, setErrorMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [eList, pList] = await Promise.all([
        examService.getExams(),
        packageService.getPackages()
      ]);
      setExams(eList);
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

  const openAddModal = () => {
    setIsEditMode(false);
    setFormExamId('EXM_' + Date.now());
    setFormTitle('');
    setFormPackageId(packages[0]?.packageId || '');
    setFormMode('ujian');
    setFormTimer(60);
    setFormRetake(false);
    setFormScoreVisibility(true);
    setFormHistoryVisibility(true);
    setFormLeaderboardVisibility(true);
    setFormAntiCheat(true);
    setFormNavigationVisibility(true);
    setFormRandomQuestions(false);
    setFormRandomAnswers(false);
    setFormKkm(70);
    setFormScheduledStartTime('');
    setFormScheduledEndTime('');
    setFormEasyPct(40);
    setFormMidPct(40);
    setFormHardPct(20);
    setErrorMessage('');
    setShowModal(true);
  };

  const openEditModal = (exam: Exam) => {
    setIsEditMode(true);
    setFormExamId(exam.examId);
    setFormTitle(exam.title);
    setFormPackageId(exam.packageId);
    setFormMode(exam.mode);
    setFormTimer(exam.timer);
    setFormRetake(exam.retake);
    setFormScoreVisibility(exam.scoreVisibility);
    setFormHistoryVisibility(exam.historyVisibility);
    setFormLeaderboardVisibility(exam.leaderboardVisibility);
    setFormAntiCheat(exam.antiCheat);
    setFormNavigationVisibility(exam.navigationVisibility);
    setFormRandomQuestions(exam.randomQuestions);
    setFormRandomAnswers(exam.randomAnswers);
    setFormKkm(exam.kkm);
    setFormScheduledStartTime(exam.scheduledStartTime || '');
    setFormScheduledEndTime(exam.scheduledEndTime || '');
    setFormEasyPct(exam.difficultyDist?.easy || 40);
    setFormMidPct(exam.difficultyDist?.mid || 40);
    setFormHardPct(exam.difficultyDist?.hard || 20);
    setErrorMessage('');
    setShowModal(true);
  };

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Validasi distribusi persentase kesulitan harus berjumlah 100%
    if (formRandomQuestions && (formEasyPct + formMidPct + formHardPct !== 100)) {
      setErrorMessage('Jumlah persentase distribusi kesulitan (Easy + Mid + Hard) harus tepat 100%.');
      return;
    }

    try {
      const payload: Exam = {
        examId: formExamId,
        title: formTitle,
        packageId: formPackageId,
        mode: formMode,
        timer: formTimer,
        retake: formRetake,
        scoreVisibility: formScoreVisibility,
        historyVisibility: formHistoryVisibility,
        leaderboardVisibility: formLeaderboardVisibility,
        antiCheat: formAntiCheat,
        navigationVisibility: formNavigationVisibility,
        randomQuestions: formRandomQuestions,
        randomAnswers: formRandomAnswers,
        weightingConfig: formWeightingConfig,
        difficultyDist: {
          easy: formEasyPct,
          mid: formMidPct,
          hard: formHardPct
        },
        kkm: formKkm,
        scheduledStartTime: formScheduledStartTime || undefined,
        scheduledEndTime: formScheduledEndTime || undefined
      };

      if (isEditMode) {
        await examService.updateExam(formExamId, payload);
      } else {
        await examService.createExam(payload);
      }

      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 2000);
      setShowModal(false);
      loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal menyimpan pengaturan jadwal ujian.');
    }
  };

  const handleDeleteExam = async (exam: Exam) => {
    if (confirm(`Apakah Anda yakin ingin menghapus jadwal ujian: "${exam.title}"? Sesi pengerjaan user yang terkait akan tetap tersimpan.`)) {
      try {
        await examService.deleteExam(exam.examId);
        loadData();
      } catch (e) {
        alert('Gagal menghapus jadwal ujian.');
      }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Exam Builder (Jadwal & Aturan Ujian)</h1>
          <p className="text-sm text-gray-500">Buat jadwal pelaksanaan ujian, konfigurasikan sistem anti-cheat, durasi, dan acak butir soal.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 text-xs font-semibold text-white bg-amber-500 hover:bg-amber-600 px-3.5 py-2 rounded-lg shadow-xs transition"
          disabled={packages.length === 0}
          title={packages.length === 0 ? 'Buat paket soal terlebih dahulu' : ''}
        >
          <Plus size={14} />
          Jadwalkan Ujian Baru
        </button>
      </div>

      {packages.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-3 text-xs flex items-start gap-2 shadow-xs">
          <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
          <div>
            <p className="font-semibold">Perhatian: Paket Soal Belum Tersedia!</p>
            <p className="mt-0.5">Anda harus membuat minimal satu Paket Soal dan mengisinya dengan butir soal di menu <strong>Bank Soal</strong> sebelum dapat membuat jadwal ujian baru.</p>
          </div>
        </div>
      )}

      {/* LIST KARTU SCHEDULE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {loading ? (
          <div className="col-span-full text-center py-10 text-gray-400 text-xs">Sedang menyinkronkan daftar ujian...</div>
        ) : exams.length === 0 ? (
          <div className="col-span-full text-center py-10 text-gray-400 text-xs">Belum ada ujian dijadwalkan.</div>
        ) : (
          exams.map((ex) => {
            const pkg = packages.find(p => p.packageId === ex.packageId);
            return (
              <div key={ex.examId} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-amber-300 transition flex flex-col justify-between shadow-inner-white">
                <div className="space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${ex.mode === 'ujian' ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-blue-50 text-blue-700 border border-blue-100'}`}>
                      {ex.mode}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(ex)}
                        className="p-1 text-gray-400 hover:text-amber-500 rounded transition"
                        title="Edit Aturan"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDeleteExam(ex)}
                        className="p-1 text-gray-400 hover:text-red-500 rounded transition"
                        title="Batalkan Ujian"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-800 text-sm line-clamp-1">{ex.title}</h3>
                    <p className="text-[11px] text-gray-400 mt-1">Paket Soal: <span className="font-semibold text-gray-600">{pkg ? pkg.name : ex.packageId}</span></p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-y border-gray-50 py-2.5 text-[10px] text-gray-500">
                    <div>
                      <p className="text-gray-400 font-medium">Jadwal Mulai</p>
                      <p className="font-semibold text-gray-700 mt-0.5">{ex.scheduledStartTime ? new Date(ex.scheduledStartTime).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : 'Tidak Terjadwal'}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-medium">Jadwal Selesai</p>
                      <p className="font-semibold text-gray-700 mt-0.5">{ex.scheduledEndTime ? new Date(ex.scheduledEndTime).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : 'Tidak Terjadwal'}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-medium">Anti-Cheat</p>
                      <p className={`font-semibold mt-0.5 ${ex.antiCheat ? 'text-red-600' : 'text-gray-400'}`}>{ex.antiCheat ? 'AKTIF' : 'Nonaktif'}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 text-[10px] text-gray-500">
                    <div className="flex gap-2">
                      <span className="font-semibold text-gray-700">Durasi: {ex.timer} Menit</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="font-semibold text-gray-700">KKM: {ex.kkm} Poin</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-gray-400 mt-4 pt-1 font-mono">
                  <span>ID: {ex.examId}</span>
                  <div className="flex gap-2">
                    {ex.randomQuestions && <span className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">Acak Soal</span>}
                    {ex.randomAnswers && <span className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">Acak Opsi</span>}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* FORM MODAL SCHEDULE */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 w-full max-w-xl max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
              <h3 className="font-bold text-gray-800 text-sm">
                {isEditMode ? 'Edit Aturan Pelaksanaan Ujian' : 'Jadwalkan Pelaksanaan Ujian Baru'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                <X size={16} />
              </button>
            </div>
            
            <form onSubmit={handleSaveExam} className="p-6 space-y-5 text-xs">
              {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-2.5">
                  {errorMessage}
                </div>
              )}

              {/* JUDUL & PAKET SOAL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">// Judul Pelaksanaan Ujian</label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                    placeholder="Contoh: Penilaian Harian Dasar Office"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">// Pilih Paket Soal Sumber</label>
                  <select
                    value={formPackageId}
                    onChange={(e) => setFormPackageId(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                    required
                  >
                    {packages.map(p => (
                      <option key={p.packageId} value={p.packageId}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              {/* WEIGHTING CONFIG */}
              <div className="border border-gray-100 p-4 rounded-xl space-y-2">
                <label className="block font-semibold text-gray-600">// Konfigurasi Bobot (Opsional)</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['MCQ', 'MA', 'SA', 'ESSAY', 'PAIR', 'TF', 'ORDER'].map(type => (
                    <div key={type}>
                      <label className="text-[10px] text-gray-500">{type}</label>
                      <input
                        type="number"
                        value={formWeightingConfig?.[type as any] || ''}
                        onChange={(e) => setFormWeightingConfig(prev => ({ ...prev, [type]: parseInt(e.target.value) }))}
                        className="w-full border border-gray-300 rounded px-2 py-1 text-xs"
                        placeholder="Bobot"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* MODE, DURASI, KKM */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Mode Pelaksanaan</label>
                  <select
                    value={formMode}
                    onChange={(e) => setFormMode(e.target.value as any)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white font-medium"
                  >
                    <option value="ujian">Ujian Resmi</option>
                    <option value="latihan">Latihan Mandiri</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Durasi (Menit)</label>
                  <input
                    type="number"
                    value={formTimer}
                    onChange={(e) => setFormTimer(parseInt(e.target.value) || 0)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    min={1}
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">KKM Kelulusan</label>
                  <input
                    type="number"
                    value={formKkm}
                    onChange={(e) => setFormKkm(parseInt(e.target.value) || 0)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    min={0}
                    max={100}
                    required
                  />
                </div>
              </div>

              {/* WAKTU TERJADWAL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Tanggal & Jam Mulai Ujian (Opsional)</label>
                  <input
                    type="datetime-local"
                    value={formScheduledStartTime}
                    onChange={(e) => setFormScheduledStartTime(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-600 mb-1">Tanggal & Jam Selesai Ujian (Opsional)</label>
                  <input
                    type="datetime-local"
                    value={formScheduledEndTime}
                    onChange={(e) => setFormScheduledEndTime(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <hr className="border-gray-100" />

              {/* TOGGLES ATURAN UJIAN */}
              <div className="space-y-3">
                <h4 className="font-bold text-gray-700 flex items-center gap-1">// Aturan Keamanan & Aksesibilitas</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-gray-50 border border-gray-100 p-4 rounded-xl">
                  {/* Anti cheat */}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formAntiCheat}
                      onChange={(e) => setFormAntiCheat(e.target.checked)}
                      className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500 cursor-pointer"
                    />
                    <div>
                      <p className="font-semibold text-gray-700">Anti-Cheat Mode Aktif</p>
                      <p className="text-[10px] text-gray-400">Keluarkan user otomatis jika melanggar 3x.</p>
                    </div>
                  </label>

                  {/* Boleh diulang */}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formRetake}
                      onChange={(e) => setFormRetake(e.target.checked)}
                      className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500 cursor-pointer"
                    />
                    <div>
                      <p className="font-semibold text-gray-700">Izinkan Retake (Mengulang)</p>
                      <p className="text-[10px] text-gray-400">User boleh mengulang pengerjaan kelak.</p>
                    </div>
                  </label>

                  {/* Acak Soal */}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formRandomQuestions}
                      onChange={(e) => setFormRandomQuestions(e.target.checked)}
                      className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500 cursor-pointer"
                    />
                    <div>
                      <p className="font-semibold text-gray-700">Acak Urutan Soal (Random)</p>
                      <p className="text-[10px] text-gray-400">User mendapat urutan butir acak.</p>
                    </div>
                  </label>

                  {/* Acak Jawaban */}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formRandomAnswers}
                      onChange={(e) => setFormRandomAnswers(e.target.checked)}
                      className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500 cursor-pointer"
                    />
                    <div>
                      <p className="font-semibold text-gray-700">Acak Opsi Jawaban (MCQ)</p>
                      <p className="text-[10px] text-gray-400">Urutan pilihan opsi A-B-C-D diacak.</p>
                    </div>
                  </label>

                  {/* Visbilitas Nilai */}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formScoreVisibility}
                      onChange={(e) => setFormScoreVisibility(e.target.checked)}
                      className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500 cursor-pointer"
                    />
                    <div>
                      <p className="font-semibold text-gray-700">Tampilkan Nilai Akhir</p>
                      <p className="text-[10px] text-gray-400">User langsung melihat nilai setelah submit.</p>
                    </div>
                  </label>

                  {/* Visbilitas Papan peringkat */}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formLeaderboardVisibility}
                      onChange={(e) => setFormLeaderboardVisibility(e.target.checked)}
                      className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500 cursor-pointer"
                    />
                    <div>
                      <p className="font-semibold text-gray-700">Aktifkan Leaderboard</p>
                      <p className="text-[10px] text-gray-400">Papan peringkat skor tertinggi tampil di user.</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* DISTRIBUSI KESULITAN ACAK OTOMATIS */}
              {formRandomQuestions && (
                <div className="space-y-2 border border-amber-100 bg-amber-50/50 p-4 rounded-xl animate-fade-in">
                  <h4 className="font-bold text-amber-900 flex items-center gap-1">
                    <Sparkles />
                    Distribusi Distribusi Kesulitan Soal Acak (Total harus 100%)
                  </h4>
                  <p className="text-[10px] text-amber-800">Tentukan persentase butir soal yang diacak dari masing-masing tingkat kesulitan:</p>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-gray-600 mb-0.5">Easy (%)</label>
                      <input
                        type="number"
                        value={formEasyPct}
                        onChange={(e) => setFormEasyPct(parseInt(e.target.value) || 0)}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-1 text-sm bg-white font-bold"
                        min={0}
                        max={100}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-600 mb-0.5">Mid (%)</label>
                      <input
                        type="number"
                        value={formMidPct}
                        onChange={(e) => setFormMidPct(parseInt(e.target.value) || 0)}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-1 text-sm bg-white font-bold"
                        min={0}
                        max={100}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-600 mb-0.5">Hard (%)</label>
                      <input
                        type="number"
                        value={formHardPct}
                        onChange={(e) => setFormHardPct(parseInt(e.target.value) || 0)}
                        className="w-full border border-gray-300 rounded-lg px-2.5 py-1 text-sm bg-white font-bold"
                        min={0}
                        max={100}
                      />
                    </div>
                  </div>
                  <div className="text-right text-[10px] font-bold text-amber-800 mt-1">
                    Jumlah Total: <span className={formEasyPct + formMidPct + formHardPct === 100 ? 'text-emerald-600' : 'text-red-600'}>{formEasyPct + formMidPct + formHardPct}%</span>
                  </div>
                </div>
              )}

              <div className="border-t border-gray-100 pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 text-white font-semibold rounded-lg hover:bg-amber-600 transition"
                >
                  Terapkan Jadwal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

function Sparkles() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}
