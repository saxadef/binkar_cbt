/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { sessionService, userService, examService, questionService } from '../../services/api';
import { ExamSession, User, Exam, Question } from '../../types';
import { Activity, ShieldAlert, Clock, RefreshCw, Play, Pause, AlertOctagon, PlusCircle, CheckSquare, Trash2, ArrowRight, X } from 'lucide-react';

export default function MonitoringPage() {
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  // States untuk Penambahan Waktu
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [timeTargetSession, setTimeTargetSession] = useState<ExamSession | null>(null);
  const [addMinutes, setAddMinutes] = useState(10);

  const loadData = async () => {
    try {
      const [sList, uList, eList, qList] = await Promise.all([
        sessionService.getSessions(),
        userService.getUsers(),
        examService.getExams(),
        questionService.getQuestions()
      ]);
      setSessions(sList);
      setUsers(uList);
      setExams(eList);
      setQuestions(qList);
    } catch (e) {
      console.error('Error fetching monitoring data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Auto polling setiap 10 detik agar terpantau live (real-time monitoring)
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  // Membuka kembali sesi user yang ditendang/kick karena anti-cheat melanggar 3x
  const handleReopen = async (sessionId: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin memaafkan dan MEMBUKA KEMBALI sesi ujian user ${name}? Pelanggaran anti-cheat akan di-reset menjadi 0.`)) {
      try {
        await sessionService.reopenSession(sessionId);
        loadData();
      } catch (e) {
        alert('Gagal membuka kembali sesi.');
      }
    }
  };

  // Tambahkan waktu ujian
  const handleAddTimeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!timeTargetSession) return;

    try {
      await sessionService.addTime(timeTargetSession.sessionId, addMinutes);
      setShowTimeModal(false);
      setTimeTargetSession(null);
      loadData();
    } catch (err) {
      alert('Gagal menambahkan waktu.');
    }
  };

  // Force Submit (Paksa kumpulkan lembar jawaban)
  const handleForceSubmit = async (sessionId: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin memaksa SUBMIT (menyelesaikan ujian) lembar jawab user ${name} saat ini juga?`)) {
      try {
        await sessionService.forceSubmit(sessionId);
        loadData();
      } catch (e) {
        alert('Gagal melakukan force submit.');
      }
    }
  };

  // Memfilter sesi ujian yang sedang berjalan (Status: Active)
  const activeSessions = sessions.filter(s => s.status === 'active' || s.status === 'paused' || s.status === 'kicked');

  // Mengubah sisa detik ke format MM:SS
  const formatTime = (seconds: number) => {
    if (seconds <= 0) return 'Habis';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Live Monitoring Panel</h1>
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
          </div>
          <p className="text-sm text-gray-500">Monitor kemajuan user, peringatan pelanggaran anti-cheat, dan intervensi real-time (auto-refresh 10s).</p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 px-3.5 py-2 rounded-lg shadow-xs transition"
        >
          <RefreshCw size={14} className="text-amber-500 animate-spin-slow" />
          Segarkan Monitor
        </button>
      </div>

      {/* METRIK AKTIVITAS MONITOR */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs text-gray-400 font-medium">User Sedang Ujian</p>
            <p className="text-xl font-bold text-gray-800 mt-0.5">{activeSessions.filter(s => s.status === 'active').length} Peserta</p>
          </div>
          <div className="p-2 bg-blue-50 border border-blue-100 text-blue-500 rounded-lg">
            <Activity size={20} />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs text-gray-400 font-medium">Otomatis Ditendang (Kicked)</p>
            <p className="text-xl font-bold text-red-600 mt-0.5">{activeSessions.filter(s => s.status === 'kicked').length} User</p>
          </div>
          <div className="p-2 bg-red-50 border border-red-100 text-red-500 rounded-lg">
            <AlertOctagon size={20} />
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs text-gray-400 font-medium">Total Pelanggaran</p>
            <p className="text-xl font-bold text-amber-600 mt-0.5">
              {activeSessions.reduce((acc, s) => acc + s.violations, 0)} Kali
            </p>
          </div>
          <div className="p-2 bg-amber-50 border border-amber-100 text-amber-500 rounded-lg">
            <ShieldAlert size={20} />
          </div>
        </div>
      </div>

      {/* TABEL LIVE PROGRESS */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                <th className="px-5 py-3">// USERNAME</th>
                <th className="px-5 py-3">UJIAN YANG DIIKUTI</th>
                <th className="px-5 py-3 text-center">SISA WAKTU</th>
                <th className="px-5 py-3 text-center">VIOLATIONS (ANTI-CHEAT)</th>
                <th className="px-5 py-3 text-center">STATUS</th>
                <th className="px-5 py-3 text-center">INTERVENSI ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400 text-sm">Sedang mensinkronisasi data monitor pengerjaan...</td>
                </tr>
              ) : activeSessions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400 text-sm">Saat ini tidak ada user yang sedang aktif mengikuti ujian.</td>
                </tr>
              ) : (
                activeSessions.map((session) => {
                  const user = users.find(u => u.userId === session.userId);
                  const exam = exams.find(e => e.examId === session.examId);
                  const userName = user ? user.name : session.userId;

                  // Hitung persentase soal yang sudah dikerjakan
                  const totalQuestions = questions.filter(q => q.packageId === exam?.packageId || (exam && q.packageIds && q.packageIds.includes(exam.packageId))).length;
                  const answeredCount = Object.keys(session.answers || {}).length;
                  const progressPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

                  return (
                    <tr key={session.sessionId} className="hover:bg-gray-50 transition">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-gray-800">{userName}</p>
                        <p className="font-mono text-[10px] text-gray-400 mt-0.5">Username: {session.userId}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-gray-700">{exam ? exam.title : 'Ujian'}</p>
                        <div className="w-24 bg-gray-200 h-1.5 rounded-full mt-1.5 overflow-hidden flex">
                          <div className="bg-amber-500 h-full" style={{ width: `${progressPct}%` }}></div>
                        </div>
                        <p className="text-[9px] text-gray-400 mt-1 font-mono">{answeredCount} dari {totalQuestions} Soal ({progressPct}%)</p>
                      </td>
                      <td className="px-5 py-3.5 text-center font-mono font-bold text-gray-700 text-sm">
                        {formatTime(session.remainingTime)}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className={`inline-flex items-center gap-1 font-bold font-mono text-sm px-2.5 py-0.5 rounded-lg border ${session.violations >= 3 ? 'bg-red-100 text-red-800 border-red-200' : session.violations > 0 ? 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse-slow' : 'bg-gray-50 text-gray-400 border-gray-100'}`}>
                          {session.violations} / 3
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        {session.status === 'active' ? (
                          <span className="bg-blue-50 text-blue-700 border border-blue-100 font-bold px-2 py-0.5 rounded uppercase text-[10px]">Pengerjaan</span>
                        ) : session.status === 'kicked' ? (
                          <span className="bg-red-50 text-red-700 border border-red-100 font-bold px-2 py-0.5 rounded uppercase text-[10px] animate-pulse-slow">Kicked (Auto)</span>
                        ) : (
                          <span className="bg-gray-100 text-gray-500 border border-gray-200 font-bold px-2 py-0.5 rounded uppercase text-[10px]">Ditangguhkan</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-center items-center gap-1.5">
                          {/* Reopen Session (Jika Kicked) */}
                          {session.status === 'kicked' && (
                            <button
                              onClick={() => handleReopen(session.sessionId, userName)}
                              className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 rounded-lg transition"
                              title="Memaafkan dan Buka Kembali Sesi"
                            >
                              Buka Blokir (Reopen)
                            </button>
                          )}

                          {/* Tambah Waktu */}
                          {session.status === 'active' && (
                            <button
                              onClick={() => {
                                setTimeTargetSession(session);
                                setAddMinutes(10);
                                setShowTimeModal(true);
                              }}
                              className="p-1.5 text-gray-500 hover:text-amber-500 bg-gray-50 hover:bg-amber-50 rounded-lg border border-gray-100 transition"
                              title="Beri Tambahan Waktu Sisa"
                            >
                              <PlusCircle size={14} />
                            </button>
                          )}

                          {/* Force Submit */}
                          {(session.status === 'active' || session.status === 'kicked') && (
                            <button
                              onClick={() => handleForceSubmit(session.sessionId, userName)}
                              className="p-1.5 text-gray-500 hover:text-red-500 bg-gray-50 hover:bg-red-50 rounded-lg border border-gray-100 transition"
                              title="Paksa Kumpulkan (Force Submit)"
                            >
                              <CheckSquare size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL TAMBAH WAKTU */}
      {showTimeModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-sm overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-100 px-5 py-4 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-sm">Beri Tambahan Sisa Waktu</h3>
              <button onClick={() => setShowTimeModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddTimeSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <p className="text-gray-500">Berikan tambahan waktu pengerjaan untuk user:</p>
                <p className="font-bold text-gray-800 mt-1 text-sm">
                  {users.find(u => u.userId === timeTargetSession?.userId)?.name || timeTargetSession?.userId}
                </p>
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">Durasi Tambahan (Menit)</label>
                <input
                  type="number"
                  value={addMinutes}
                  onChange={(e) => setAddMinutes(parseInt(e.target.value) || 0)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-bold text-amber-600 focus:outline-none"
                  min={1}
                  required
                />
              </div>

              <div className="border-t border-gray-100 pt-4 flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowTimeModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 font-semibold transition"
                >
                  Tambahkan Waktu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
