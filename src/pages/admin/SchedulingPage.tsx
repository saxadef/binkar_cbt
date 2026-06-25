
import React, { useState, useEffect } from 'react';
import { examService, packageService } from '../../services/api';
import { Exam, QuestionPackage } from '../../types';
import { Calendar, Plus, Trash2, Edit2, AlertTriangle, X } from 'lucide-react';

export default function SchedulingPage() {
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
  const [formTimer, setFormTimer] = useState(60);
  const [formRetake, setFormRetake] = useState(false);
  const [formScoreVisibility, setFormScoreVisibility] = useState(true);
  const [formHistoryVisibility, setFormHistoryVisibility] = useState(true);
  const [formLeaderboardVisibility, setFormLeaderboardVisibility] = useState(true);
  const [formAntiCheat, setFormAntiCheat] = useState(true);
  const [formNavigationVisibility, setFormNavigationVisibility] = useState(true);
  const [formRandomQuestions, setFormRandomQuestions] = useState(false);
  const [formRandomAnswers, setFormRandomAnswers] = useState(false);
  const [formKkm, setFormKkm] = useState(70);
  
  const [errorMessage, setErrorMessage] = useState('');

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
    setErrorMessage('');
    setShowModal(true);
  };

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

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
        difficultyDist: { easy: 30, mid: 40, hard: 30 },
        kkm: formKkm
      };

      if (isEditMode) {
        await examService.updateExam(formExamId, payload);
      } else {
        await examService.createExam(payload);
      }

      setShowModal(false);
      loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal menyimpan penjadwalan ujian.');
    }
  };

  const handleDeleteExam = async (exam: Exam) => {
    if (confirm(`Apakah Anda yakin ingin menghapus jadwal ujian: "${exam.title}"?`)) {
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Sesi Penjadwalan Ujian</h1>
          <p className="text-sm text-gray-500">Kelola dan jadwalkan sesi ujian untuk peserta secara khusus di sini.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3.5 py-2 rounded-lg shadow-xs transition"
          disabled={packages.length === 0}
        >
          <Calendar size={14} />
          Buat Jadwal Baru
        </button>
      </div>

      {packages.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-3 text-xs flex items-start gap-2 shadow-xs">
          <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
          <div>
            <p className="font-semibold">Perhatian: Belum Ada Paket Soal!</p>
            <p className="mt-0.5">Anda harus menyiapkan setidaknya satu paket soal terlebih dahulu.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {loading ? (
          <div className="col-span-full text-center py-10 text-gray-400 text-xs">Memuat data penjadwalan...</div>
        ) : exams.length === 0 ? (
          <div className="col-span-full text-center py-10 text-gray-400 text-xs">Belum ada sesi ujian terjadwal.</div>
        ) : (
          exams.map((ex) => {
            const pkg = packages.find(p => p.packageId === ex.packageId);
            return (
              <div key={ex.examId} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-300 transition flex flex-col justify-between shadow-sm">
                <div className="space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100">
                      SESI UJIAN
                    </span>
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEditModal(ex)} className="p-1 text-gray-400 hover:text-blue-600 rounded transition"><Edit2 size={13} /></button>
                      <button onClick={() => handleDeleteExam(ex)} className="p-1 text-gray-400 hover:text-red-500 rounded transition"><Trash2 size={13} /></button>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-sm line-clamp-1">{ex.title}</h3>
                    <p className="text-[11px] text-gray-400 mt-1">Menggunakan: <span className="font-semibold text-gray-600">{pkg ? pkg.name : ex.packageId}</span></p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 border-y border-gray-50 py-2.5 text-[10px] text-gray-500">
                    <div><p className="text-gray-400 font-medium">Durasi</p><p className="font-semibold text-gray-700 mt-0.5">{ex.timer} Menit</p></div>
                    <div><p className="text-gray-400 font-medium">KKM</p><p className="font-semibold text-gray-700 mt-0.5">{ex.kkm}</p></div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-lg my-8">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="font-bold">{isEditMode ? 'Edit Penjadwalan' : 'Buat Jadwal Baru'}</h3>
              <button onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSaveExam} className="p-4 space-y-4 text-xs">
              {errorMessage && <div className="text-red-600 bg-red-50 p-2 rounded">{errorMessage}</div>}
              <div>
                <label className="block font-semibold mb-1">Judul Sesi Ujian</label>
                <input type="text" value={formTitle} onChange={e => setFormTitle(e.target.value)} className="w-full border rounded p-2" required />
              </div>
              <div>
                <label className="block font-semibold mb-1">Pilih Paket Soal</label>
                <select value={formPackageId} onChange={e => setFormPackageId(e.target.value)} className="w-full border rounded p-2" required>
                  {packages.map(p => <option key={p.packageId} value={p.packageId}>{p.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1">Durasi (Menit)</label>
                  <input type="number" value={formTimer} onChange={e => setFormTimer(parseInt(e.target.value))} className="w-full border rounded p-2" required />
                </div>
                <div>
                  <label className="block font-semibold mb-1">KKM</label>
                  <input type="number" value={formKkm} onChange={e => setFormKkm(parseInt(e.target.value))} className="w-full border rounded p-2" required />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded">Batal</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Simpan Penjadwalan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
