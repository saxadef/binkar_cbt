/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { examService, sessionService, announcementService, userService } from '../../services/api';
import { Exam, ExamSession, Announcement, User } from '../../types';
import { Award, BookOpen, Megaphone, HelpCircle, History, Clock, FileText, CheckCircle2, AlertCircle, PlayCircle, LogOut, Lock, Key, X } from 'lucide-react';
import { getCmsSettings } from '../../config/cms';

interface UserDashboardProps {
  onStartExam: (examId: string) => void;
  onLogout: () => void;
}

export default function UserDashboard({ onStartExam, onLogout }: UserDashboardProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [exams, setExams] = useState<Exam[]>([]);
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [leaderboard, setLeaderboard] = useState<{ name: string; score: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [targetExamIdForConfirm, setTargetExamIdForConfirm] = useState<string | null>(null);

  // --- STATE UNTUK PENGAMAN TOKEN UJIAN ---
  // Menyimpan ID ujian yang dituju sebelum token terverifikasi
  const [targetExamId, setTargetExamId] = useState<string | null>(null);
  // Status pembukaan jendela modal verifikasi token
  const [tokenModalOpen, setTokenModalOpen] = useState(false);
  // Input kode token yang diketikkan user
  const [enteredToken, setEnteredToken] = useState('');
  // Pesan error jika token tidak sesuai/salah
  const [tokenError, setTokenError] = useState('');

  // Fungsi penengah untuk memulai ujian dengan proteksi token kustom secara real-time
  const handleInitiateExam = (examId: string, bypassConfirm: boolean = false) => {
    const settings = getCmsSettings();
    const activeTokens = (settings.examTokens || []).filter(t => t.isActive);
    
    if (activeTokens.length > 0) {
      // Jika terdapat token ujian aktif di sistem, minta user mengisi token terlebih dahulu
      setTargetExamId(examId);
      setEnteredToken('');
      setTokenError('');
      setTokenModalOpen(true);
    } else {
      // Jika tidak ada token yang diset aktif oleh admin, langsung izinkan pengerjaan
      if (bypassConfirm) {
        onStartExam(examId);
      } else {
        setTargetExamIdForConfirm(examId);
        setConfirmModalOpen(true);
      }
    }
  };

  const executeStartExam = () => {
    if (targetExamIdForConfirm) {
      onStartExam(targetExamIdForConfirm);
      setConfirmModalOpen(false);
      setTargetExamIdForConfirm(null);
    }
  };

  // Fungsi verifikasi token ujian yang diketikkan oleh user secara presisi
  const handleVerifyToken = () => {
    setTokenError('');
    const settings = getCmsSettings();
    const activeTokens = (settings.examTokens || []).filter(t => t.isActive);
    
    const matchedToken = activeTokens.find(
      t => t.tokenCode.trim().toUpperCase() === enteredToken.trim().toUpperCase()
    );

    if (matchedToken) {
      // Jika token cocok dan aktif, tutup modal dan mulai ujian secara instan
      setTokenModalOpen(false);
      if (targetExamId) {
        onStartExam(targetExamId);
      }
    } else {
      setTokenError('Kode Token Ujian tidak cocok atau telah dinonaktifkan oleh guru!');
    }
  };

  // Load data peserta dari cookie atau state global token
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Decode user info dari base64 token localStorage
      const token = localStorage.getItem('cbt_user_token');
      if (token) {
        try {
          const payload = JSON.parse(atob(token));
          setCurrentUser({
            userId: payload.userId,
            name: payload.name,
            nickname: payload.nickname,
            role: 'user',
            status: 'active'
          });
        } catch (err) {
          console.error(err);
        }
      }

      const [eList, sList, aList, uList] = await Promise.all([
        examService.getExams(),
        sessionService.getSessions(),
        announcementService.getAnnouncements(),
        userService.getUsers()
      ]);

      setExams(eList);
      setSessions(sList);
      setAnnouncements(aList);

      // Membuat leaderboard global sederhana berdasarkan skor tertinggi yang diraih
      const studentMap: { [name: string]: number } = {};
      sList.forEach((s) => {
        if (s.status === 'submitted' && s.score !== undefined) {
          const u = uList.find(usr => usr.userId === s.userId);
          const name = u ? u.name : s.userId;
          if (!studentMap[name] || studentMap[name] < s.score) {
            studentMap[name] = s.score;
          }
        }
      });
      const lb = Object.entries(studentMap)
        .map(([name, score]) => ({ name, score }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

      setLeaderboard(lb);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between text-xs">
      
      {/* HEADER BAR */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-xs">
        <div className="max-w-6xl mx-auto px-5 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <img 
              src="/assets/logo/BKLogo.png" 
              alt="LPKB BINA KARYA Logo" 
              className="w-10 h-10 object-contain rounded-lg border border-gray-150 shadow-xs bg-white p-0.5"
              referrerPolicy="no-referrer"
            />
            <div>
              <h2 className="font-bold text-gray-800 text-sm tracking-tight">LPKB BINA KARYA</h2>
              <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">CBT User Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="font-bold text-gray-800 text-sm">{currentUser?.name || 'User'}</p>
              <p className="text-[10px] text-gray-400 mt-0.5 font-mono">Username: {currentUser?.username || currentUser?.userId}</p>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 text-gray-600 hover:text-red-500 hover:bg-red-50 rounded-lg transition font-semibold"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* DASHBOARD BODY */}
      <main className="max-w-6xl w-full mx-auto p-5 space-y-6 flex-1">
        
        {/* SECTION 1: PENGUMUMAN BULLETINS */}
        {announcements.length > 0 && (
          <div className="space-y-3.5">
            <h3 className="font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Megaphone size={14} className="text-amber-500" />
              Papan Pengumuman Penting
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {announcements.map((ann) => (
                <div key={ann.id} className="bg-amber-50/55 border border-amber-200 rounded-xl p-4.5 flex gap-3 shadow-inner-white">
                  <Megaphone className="text-amber-500 shrink-0 mt-0.5" size={16} />
                  <div className="space-y-1.5">
                    <h4 className="font-bold text-amber-900 text-sm">{ann.title}</h4>
                    <div className="text-amber-800 text-xs prose max-w-none" dangerouslySetInnerHTML={{ __html: ann.content }} />
                    <p className="text-[9px] text-amber-600 mt-2 font-mono">Diterbitkan: {new Date(ann.date).toLocaleDateString('id-ID')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 2: UTAMA & SIDEBAR GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* UTAMA: DAFTAR UJIAN TERSEDIA */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen size={14} className="text-amber-500" />
              Daftar Pelaksanaan Ujian Tersedia
            </h3>

            {loading ? (
              <div className="text-center py-12 bg-white border border-gray-200 rounded-xl text-gray-400">
                Menyinkronkan lembar ujian untuk Anda...
              </div>
            ) : exams.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl p-8 text-center text-gray-400">
                Belum ada jadwal pelaksanaan ujian resmi yang dirilis saat ini.
              </div>
            ) : (
              <div className="space-y-4">
                {exams.map((exam) => {
                  // Cek apakah user memiliki sesi pengerjaan ujian ini
                  const userSession = sessions.find(s => s.examId === exam.examId && s.userId === currentUser?.userId);
                  const isSubmitted = userSession?.status === 'submitted' || userSession?.status === 'kicked';
                  const isActive = userSession?.status === 'active' || userSession?.status === 'paused';
                  
                  // Evaluasi Jadwal Server
                  const now = new Date().getTime();
                  const startScheduled = exam.scheduledStartTime ? new Date(exam.scheduledStartTime).getTime() : null;
                  const endScheduled = exam.scheduledEndTime ? new Date(exam.scheduledEndTime).getTime() : null;
                  
                  const isBeforeStart = startScheduled && now < startScheduled;
                  const isAfterEnd = endScheduled && now > endScheduled;
                  const isScheduleClosed = isBeforeStart || isAfterEnd;

                  return (
                    <div key={exam.examId} className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-amber-300 transition flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5 shadow-inner-white">
                      <div className="space-y-2.5 flex-1">
                        <div className="flex flex-wrap gap-1.5 items-center">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${exam.mode === 'ujian' ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-blue-50 text-blue-700 border border-blue-100'}`}>
                            {exam.mode === 'ujian' ? 'Ujian Resmi' : 'Latihan Mandiri'}
                          </span>
                          <span className="text-[9px] font-mono text-gray-400 bg-gray-50 border px-1.5 py-0.5 rounded">
                            KKM: {exam.kkm}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-800 text-sm sm:text-base line-clamp-1">{exam.title}</h4>
                          <div className="flex flex-wrap gap-3 text-gray-400 text-[11px] mt-1">
                            <span className="flex items-center gap-1 font-semibold text-gray-500">
                              <Clock size={12} />
                              Durasi: {exam.timer} Menit
                            </span>
                            {exam.antiCheat && (
                              <span className="text-red-500 font-bold bg-red-50 border border-red-100 px-1.5 py-0.2 rounded">
                                Anti-Cheat Aktif
                              </span>
                            )}
                            {(startScheduled || endScheduled) && (
                              <span className={`font-semibold px-1.5 py-0.2 rounded ${isBeforeStart ? 'bg-amber-50 text-amber-600 border border-amber-100' : isAfterEnd ? 'bg-gray-100 text-gray-500 border border-gray-200' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                                {isBeforeStart ? `Dimulai: ${new Date(startScheduled).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}` : isAfterEnd ? `Ditutup: ${new Date(endScheduled).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}` : 'Ujian Sedang Berlangsung'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* TOMBOL AKSI */}
                      <div>
                        {isSubmitted ? (
                          <div className="text-right space-y-1">
                            {exam.scoreVisibility && userSession?.score !== undefined ? (
                              <div className="space-y-1">
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Skor Anda:</p>
                                <span className={`inline-block font-mono font-black text-base px-3.5 py-1 rounded-xl border ${userSession.score >= exam.kkm ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                  {userSession.score}
                                </span>
                                <p className={`text-[10px] font-semibold mt-1 ${userSession.score >= exam.kkm ? 'text-emerald-600' : 'text-red-500'}`}>
                                  {userSession.score >= exam.kkm ? '✓ Lulus KKM' : '✗ Di bawah KKM'}
                                </p>
                              </div>
                            ) : (
                              <span className="inline-block bg-gray-50 text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg font-bold">
                                Selesai Dikerjakan
                              </span>
                            )}
                            
                            {/* Izinkan Retake jika dikonfigurasi */}
                            {exam.retake && !isScheduleClosed && (
                              <button
                                onClick={() => handleInitiateExam(exam.examId)}
                                className="block text-[10px] font-bold text-amber-600 hover:underline mt-2 mx-auto cursor-pointer"
                              >
                                Kerjakan Ulang (Retake)
                              </button>
                            )}
                          </div>
                        ) : isActive ? (
                          <button
                            onClick={() => handleInitiateExam(exam.examId, true)}
                            className="flex items-center gap-1.5 text-xs font-semibold text-white bg-amber-500 hover:bg-amber-600 px-4 py-2.5 rounded-xl shadow-xs transition animate-pulse-slow cursor-pointer"
                          >
                            <PlayCircle size={15} />
                            Lanjutkan Ujian (Sesi Aktif)
                          </button>
                        ) : isBeforeStart ? (
                          <button
                            disabled
                            className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 bg-gray-100 px-4 py-2.5 rounded-xl shadow-xs cursor-not-allowed"
                          >
                            <Clock size={15} />
                            Belum Dimulai
                          </button>
                        ) : isAfterEnd ? (
                          <button
                            disabled
                            className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 bg-gray-100 px-4 py-2.5 rounded-xl shadow-xs cursor-not-allowed"
                          >
                            <Clock size={15} />
                            Sesi Ditutup
                          </button>
                        ) : (
                          <button
                            onClick={() => handleInitiateExam(exam.examId)}
                            className="flex items-center gap-1.5 text-xs font-semibold text-white bg-amber-500 hover:bg-amber-600 px-4 py-2.5 rounded-xl shadow-xs transition cursor-pointer"
                          >
                            <PlayCircle size={15} />
                            Mulai Kerjakan
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SIDEBAR: LEADERBOARD & STATISTIK */}
          <div className="space-y-6">
            
            {/* 1. LEADERBOARD WIDGET */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4 shadow-inner-white">
              <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5 border-b border-gray-100 pb-2">
                <Award className="text-amber-500" size={16} />
                Papan Peringkat Tertinggi (Top 5)
              </h3>

              {leaderboard.length === 0 ? (
                <p className="text-center py-4 text-gray-400">Belum ada skor yang tercatat di papan peringkat.</p>
              ) : (
                <div className="space-y-2.5">
                  {leaderboard.map((item, index) => (
                    <div key={index} className="flex justify-between items-center bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                      <div className="flex items-center gap-2">
                        <span className={`w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold font-mono ${index === 0 ? 'bg-amber-500 text-white' : index === 1 ? 'bg-slate-300 text-slate-800' : index === 2 ? 'bg-amber-700 text-white' : 'bg-gray-200 text-gray-600'}`}>
                          {index + 1}
                        </span>
                        <span className="font-semibold text-gray-800">{item.name}</span>
                      </div>
                      <span className="font-mono font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 text-xs">{item.score}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 2. PETUNJUK KODE ETIK UJIAN */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3 shadow-inner-white">
              <h4 className="font-bold text-gray-800 text-sm flex items-center gap-1.5 border-b border-gray-100 pb-2">
                ⚠️ Tata Tertib Mengikuti CBT
              </h4>
              <ul className="space-y-2 text-[11px] text-gray-500 pl-4 list-disc">
                <li>Gunakan jaringan koneksi internet yang stabil selama ujian berlangsung.</li>
                <li>Dilarang keluar dari mode fullscreen, berpindah tab, atau membuka jendela lain.</li>
                <li>Toleransi pelanggaran anti-cheat adalah maksimal 3 kali, setelah itu Anda otomatis didiskualifikasi (kicked).</li>
                <li>Jika terjadi gangguan server atau listrik padam, sesi progres pengerjaan Anda otomatis di-save, silakan hubungi pengawas instruktur untuk membuka kembali ujian.</li>
              </ul>
            </div>

          </div>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-gray-200 py-4 mt-12">
        <div className="max-w-6xl mx-auto px-5 text-center text-gray-400 text-[10px] font-medium tracking-wide">
          © {new Date().getFullYear()} LPKB BINA KARYA CBT SYSTEM. SELURUH HAK CIPTA DILINDUNGI.
        </div>
      </footer>

      {/* MODAL VERIFIKASI TOKEN UJIAN DENGAN ANTARMUKA POLISHED */}
      {tokenModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-gray-200 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-scale-up">
            
            {/* Header Modal */}
            <div className="bg-amber-500 px-5 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <Lock size={18} className="animate-pulse" />
                <h3 className="font-bold text-sm tracking-tight">Verifikasi Token Pelaksanaan Ujian</h3>
              </div>
              <button
                onClick={() => setTokenModalOpen(false)}
                className="p-1 hover:bg-amber-600 rounded-lg transition cursor-pointer"
                title="Tutup"
              >
                <X size={16} />
              </button>
            </div>

            {/* Isi Modal */}
            <div className="p-6 space-y-4">
              <p className="text-xs text-gray-500 leading-relaxed">
                Ujian ini dilindungi oleh pengaman <strong>Token Ujian Aktif</strong>. Silakan tanyakan kode token kepada pengawas atau instruktur LPKB Bina Karya Anda, lalu masukkan di bawah ini:
              </p>

              {tokenError && (
                <div className="bg-red-50 border border-red-250 text-red-800 p-3 rounded-xl text-[11px] flex items-start gap-2">
                  <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
                  <span>{tokenError}</span>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">// Kode Token Ujian</label>
                <input
                  type="text"
                  value={enteredToken}
                  onChange={(e) => setEnteredToken(e.target.value)}
                  placeholder="Contoh: BK-ABC1"
                  className="w-full border-2 border-gray-250 rounded-xl px-4 py-3 text-sm font-mono font-black tracking-widest text-center text-amber-700 uppercase focus:border-amber-500 outline-none transition"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleVerifyToken();
                  }}
                  autoFocus
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setTokenModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 font-bold transition text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleVerifyToken}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold transition text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-amber-100 cursor-pointer"
                >
                  <Key size={14} />
                  Verifikasi Token
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI MEMULAI UJIAN */}
      {confirmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-gray-200 rounded-2xl max-w-sm w-full overflow-hidden shadow-2xl animate-scale-up">
            <div className="p-6 text-center space-y-4">
              <div className="w-16 h-16 bg-amber-100 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <PlayCircle size={32} />
              </div>
              <h3 className="font-bold text-gray-800 text-lg">Mulai Ujian?</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Apakah Anda siap memulai ujian? Timer perhitungan mundur akan langsung berjalan setelah Anda menekan tombol mulai.
              </p>
              <div className="flex gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmModalOpen(false);
                    setTargetExamIdForConfirm(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 font-bold transition text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={executeStartExam}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold transition text-xs shadow-sm shadow-amber-100 cursor-pointer"
                >
                  Mulai Ujian
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
