/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { sessionService, userService, examService, questionService } from '../../services/api';
import { ExamSession, User, Exam, Question } from '../../types';
import { Clock, Check, Edit3, ShieldCheck, RefreshCw, X, ChevronRight, MessageSquare, AlertCircle } from 'lucide-react';

export default function KoreksiUjianPage() {
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  // States Koreksi Detail Drawer/Modal
  const [selectedSession, setSelectedSession] = useState<ExamSession | null>(null);
  const [formScore, setFormScore] = useState('');
  const [formFeedback, setFormFeedback] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = async () => {
    setLoading(true);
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
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openGradingModal = (session: ExamSession) => {
    setSelectedSession(session);
    setFormScore(String(session.score || 0));
    setFormFeedback(session.feedback || '');
    setSuccessMsg('');
  };

  const handleGradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession) return;

    try {
      await sessionService.gradeSession(
        selectedSession.sessionId,
        parseFloat(formScore) || 0,
        formFeedback
      );
      setSuccessMsg('Penilaian dan override skor berhasil disimpan!');
      setTimeout(() => {
        setSelectedSession(null);
        loadData();
      }, 1500);
    } catch (err) {
      alert('Gagal menyimpan penilaian.');
    }
  };

  // Filter draf ujian yang sudah di-submit peserta
  const submittedSessions = sessions.filter(s => s.status === 'submitted' || s.status === 'kicked');

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Koreksi Ujian (Penilaian & Override Skor)</h1>
          <p className="text-sm text-gray-500">Tinjau lembar jawaban peserta ujian, periksa esai secara mandiri, atau override nilai akhir user.</p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 px-3.5 py-2 rounded-lg shadow-xs transition"
        >
          <RefreshCw size={14} />
          Segarkan Lembar Jawab
        </button>
      </div>

      {/* TABEL SESI SELESAI */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                <th className="px-5 py-3">// USERNAME</th>
                <th className="px-5 py-3">NAMA PELAKSANAAN UJIAN</th>
                <th className="px-5 py-3 text-center">SKOR AUTO</th>
                <th className="px-5 py-3 text-center">STATUS KOREKSI</th>
                <th className="px-5 py-3 text-center">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-gray-400">Sedang menyinkronkan data lembar jawab...</td>
                </tr>
              ) : submittedSessions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-gray-400">Belum ada peserta yang mengumpulkan lembar jawaban ujian.</td>
                </tr>
              ) : (
                submittedSessions.map((session) => {
                  const user = users.find(u => u.userId === session.userId);
                  const exam = exams.find(e => e.examId === session.examId);

                  return (
                    <tr key={session.sessionId} className="hover:bg-gray-50 transition">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-gray-800">{user ? user.name : session.userId}</p>
                        <p className="font-mono text-[10px] text-gray-400 mt-0.5">Username: {session.userId}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-gray-700">{exam ? exam.title : 'Judul Ujian'}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">Selesai: {new Date(session.endTime || '').toLocaleString('id-ID')}</p>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="font-bold text-amber-600 bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-lg">
                          {session.score !== undefined ? session.score : '-'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        {session.isCorrected ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full uppercase">
                            <ShieldCheck size={13} className="text-emerald-500" />
                            Selesai Dinilai
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-700 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-full uppercase animate-pulse-slow">
                            <Clock size={13} className="text-orange-500" />
                            Perlu Koreksi (Esai)
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          onClick={() => openGradingModal(session)}
                          className="flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-lg transition mx-auto"
                        >
                          <Edit3 size={12} />
                          Koreksi & Tinjau
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DRAWER / MODAL KOREKSI LEMBAR JAWABAN */}
      {selectedSession && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-end z-50 animate-fade-in">
          <div className="bg-white h-full w-full max-w-2xl shadow-xl flex flex-col justify-between overflow-hidden animate-slide-left">
            
            {/* Modal Header */}
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-gray-800 text-sm">
                  Koreksi Jawaban: {users.find(u => u.userId === selectedSession.userId)?.name || selectedSession.userId}
                </h3>
                <p className="text-[10px] text-gray-400 mt-0.5">Ujian: {exams.find(e => e.examId === selectedSession.examId)?.title}</p>
              </div>
              <button onClick={() => setSelectedSession(null)} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg">
                <X size={18} />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs text-gray-600">
              
              {successMsg && (
                <div className="bg-green-50 border border-green-200 text-green-800 text-sm p-3.5 rounded-xl flex items-center gap-2">
                  <Check size={18} className="text-green-600" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Rincian Jawaban per Soal */}
              <div className="space-y-4">
                <h4 className="font-bold text-gray-700 border-b pb-1.5 uppercase">// Tinjauan Butir Jawaban Peserta</h4>
                
                {questions
                  .filter(q => {
                    const targetPkgId = exams.find(e => e.examId === selectedSession.examId)?.packageId;
                    return q.packageId === targetPkgId || (q.packageIds && q.packageIds.includes(targetPkgId || ''));
                  })
                  .map((q, idx) => {
                    const userAns = selectedSession.answers[q.questionId] || [];
                    const isEssay = q.type === 'ESSAY';

                    return (
                      <div key={q.questionId} className="bg-gray-50 border border-gray-200 p-4 rounded-xl space-y-2.5">
                        <div className="flex justify-between items-start">
                          <span className="font-mono font-bold text-amber-600">SOAL #{idx + 1} ({q.type})</span>
                          <span className="font-semibold text-gray-500">Bobot Maks: {q.score || 10}</span>
                        </div>

                        {/* Teks Soal */}
                        <div className="text-gray-800 text-sm">
                          {q.stimulus && (
                            <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg mb-2 text-xs prose prose-sm prose-blue max-w-none" dangerouslySetInnerHTML={{ __html: q.stimulus }} />
                          )}
                          <div dangerouslySetInnerHTML={{ __html: q.text }} />
                        </div>

                        {/* Jawaban User */}
                        <div className="bg-white border rounded-lg p-2.5 space-y-1">
                          <p className="text-[10px] text-gray-400 font-bold uppercase">Jawaban Peserta:</p>
                          {userAns.length === 0 ? (
                            <p className="text-red-500 italic">User tidak mengisi jawaban (Dilewati).</p>
                          ) : (
                            <p className="font-semibold text-gray-800">{userAns.join(', ')}</p>
                          )}
                        </div>

                        {/* Kunci Koreksi */}
                        <div className="border-t border-dashed border-gray-200 pt-2 text-[11px]">
                          {isEssay ? (
                            <div className="space-y-1 bg-amber-50/50 p-2 rounded text-amber-800">
                              <p className="font-bold flex items-center gap-1">
                                <AlertCircle size={12} />
                                Aturan Keyword Koreksi Esai Otomatis:
                              </p>
                              <p className="font-mono text-[10px]">{q.correctAnswers.map(kw => `"${kw}"`).join(', ')}</p>
                            </div>
                          ) : (
                            <p>🔑 <strong className="text-gray-700">Kunci Jawaban Benar:</strong> <span className="font-semibold text-emerald-600 font-mono">{q.correctAnswers.join(', ')}</span></p>
                          )}
                        </div>
                      </div>
                    );
                  })
                }
              </div>

            </div>

            {/* Modal Fixed Footer Form Input Override */}
            <form onSubmit={handleGradeSubmit} className="bg-gray-50 border-t border-gray-200 p-6 space-y-4">
              <div className="grid grid-cols-3 gap-4 items-end">
                <div className="col-span-1">
                  <label className="block text-xs font-bold text-gray-700 mb-1">// Override Nilai Akhir</label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    max={100}
                    value={formScore}
                    onChange={(e) => setFormScore(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-bold text-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                    required
                  />
                  <p className="text-[9px] text-gray-400 mt-1">Skala normalisasi 0 - 100</p>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">// Catatan Guru / Feedback</label>
                  <input
                    type="text"
                    value={formFeedback}
                    onChange={(e) => setFormFeedback(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white"
                    placeholder="Contoh: Kerja bagus, pelajari lagi materi Hardware..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedSession(null)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-lg transition"
                >
                  Simpan Penilaian Lembar Jawab
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
