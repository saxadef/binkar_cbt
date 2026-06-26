/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { examService, sessionService, questionService, packageService } from '../../services/api';
import { Exam, ExamSession, Question, QuestionPackage } from '../../types';
import { Clock, ShieldAlert, ChevronLeft, ChevronRight, CheckSquare, Flag, ArrowRight, AlertTriangle, Eye, ShieldCheck, Maximize } from 'lucide-react';

interface ExamPageProps {
  examId: string;
  onFinish: () => void;
}

const getSafeDriveUrl = (url: string, type: 'image' | 'audio') => {
  if (!url) return '';
  
  // If it's already a direct Google Drive link, return it as is.
  if (url.includes('drive.google.com/uc')) return url;

  const idMatch = url.match(/[-\w]{25,}/);
  const fileId = idMatch ? idMatch[0] : null;
  if (!fileId) return url;
  
  if (type === 'image') return `https://drive.google.com/uc?export=view&id=${fileId}`;
  if (type === 'audio') return `https://drive.google.com/uc?export=download&id=${fileId}`;
  return url;
};

export default function ExamPage({ examId, onFinish }: ExamPageProps) {
  const [exam, setExam] = useState<Exam | null>(null);
  const [examPackage, setExamPackage] = useState<QuestionPackage | null>(null);
  const [session, setSession] = useState<ExamSession | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // States Navigasi Soal
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qId: string]: string[] }>({});
  const selectedAnswersRef = useRef<{ [qId: string]: string[] }>({});
  useEffect(() => {
    selectedAnswersRef.current = selectedAnswers;
  }, [selectedAnswers]);

  const [reviewFlags, setReviewFlags] = useState<{ [qId: string]: boolean }>({});

  // Timer & Anti-Cheat States
  const [secondsLeft, setSecondsLeft] = useState(0);
  const secondsLeftRef = useRef(0);
  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);

  const [violations, setViolations] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showKickOverlay, setShowKickOverlay] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Audio Tracking
  const getAudioPlayCounts = () => {
    const stored = sessionStorage.getItem(`audio_plays_${examId}`);
    return stored ? JSON.parse(stored) : {};
  };
  const [audioPlayCounts, setAudioPlayCounts] = useState<Record<string, number>>(getAudioPlayCounts());

  const handleAudioPlay = (questionId: string, maxPlays: number, event: React.SyntheticEvent<HTMLAudioElement>) => {
    const currentPlays = audioPlayCounts[questionId] || 0;
    if (currentPlays >= maxPlays) {
      event.currentTarget.pause();
      event.currentTarget.currentTime = 0;
      showToast(`Batas pemutaran audio (${maxPlays}x) telah habis.`);
      return;
    }

    // Pause any other playing audios
    const audios = document.getElementsByTagName('audio');
    for (let i = 0; i < audios.length; i++) {
      if (audios[i] !== event.currentTarget) {
        audios[i].pause();
      }
    }
  };

  const handleAudioEnded = (questionId: string) => {
    const newCounts = { ...audioPlayCounts, [questionId]: (audioPlayCounts[questionId] || 0) + 1 };
    setAudioPlayCounts(newCounts);
    sessionStorage.setItem(`audio_plays_${examId}`, JSON.stringify(newCounts));
  };

  // Inactivity tracking (5 menit tanpa aktivitas)
  const lastActivityRef = useRef<number>(Date.now());

  // Ref untuk mengawasi status violations real-time di event listener
  const violationsRef = useRef(0);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  };

  useEffect(() => {
    violationsRef.current = violations;
  }, [violations]);

  // Muat Sesi Ujian Baru / Lanjutan dari database
  const initExamSession = async () => {
    setLoading(true);
    try {
      const exams = await examService.getExams();
      const activeExam = exams.find((e: any) => e.examId === examId);
      if (!activeExam) throw new Error('Ujian tidak ditemukan');
      setExam(activeExam);

      const responsePayload = await sessionService.startExam(examId);
      const sess = responsePayload.session || responsePayload;
      
      setSession(sess);
      setSecondsLeft(sess.remainingTime || 0);
      setViolations(sess.violations || 0);
      setSelectedAnswers(sess.answers || {});

      const allPackages = await packageService.getPackages();
      const currentPkg = allPackages.find((p: any) => p.packageId === activeExam.packageId);
      if (currentPkg) setExamPackage(currentPkg);

      const allQuestions = await questionService.getQuestions();
      let qList = allQuestions.filter((q: any) => {
        const examPkgId = String(activeExam.packageId || '').trim().toLowerCase();
        const qPkgId = String(q.packageId || '').trim().toLowerCase();
        
        let pIds: string[] = [];
        if (Array.isArray(q.packageIds)) {
          pIds = q.packageIds.map((id: any) => String(id).trim().toLowerCase());
        } else if (typeof q.packageIds === 'string') {
          try {
            pIds = JSON.parse(q.packageIds).map((id: any) => String(id).trim().toLowerCase());
          } catch(e) {
            pIds = [];
          }
        }
        
        return qPkgId === examPkgId || pIds.includes(examPkgId);
      });
      
      const shouldRandomize = activeExam?.randomQuestions || currentPkg?.randomizeQuestions;
      
      if (shouldRandomize) {
        // Simple shuffle using Math.random
        // Note: For real CBT, random seed per user session is better, but Math.random works for now
        // To ensure consistency across reloads during the same session, we can seed using session ID or just store order.
        // For simplicity, we just sort by ID + Session ID hash roughly, or just rely on the stored order if needed.
        // Actually since we shuffle, if they refresh the page it will reshuffle unless we store the order.
        // Let's store the randomized order in local storage per session.
        const cachedOrder = localStorage.getItem(`cbt_q_order_${sess.sessionId}`);
        if (cachedOrder) {
           const orderArray = JSON.parse(cachedOrder);
           qList.sort((a, b) => orderArray.indexOf(a.questionId) - orderArray.indexOf(b.questionId));
        } else {
           qList = qList.sort(() => Math.random() - 0.5);
           localStorage.setItem(`cbt_q_order_${sess.sessionId}`, JSON.stringify(qList.map(q => q.questionId)));
        }
      } else {
        qList.sort((a, b) => (a.order || 0) - (b.order || 0));
      }

      setQuestions(qList);

      // Restore review flags dari local state jika ada
      const savedFlags = localStorage.getItem(`cbt_flags_${sess.sessionId}`);
      if (savedFlags) {
        setReviewFlags(JSON.parse(savedFlags));
      }

      // Cek apakah user sudah di-kick sebelumnya
      if (sess.status === 'kicked' || sess.violations >= 3) {
        setShowKickOverlay(true);
      }
    } catch (e) {
      console.error(e);
      showToast('Gagal menginisialisasi sesi ujian. Silakan kembali ke Dashboard.');
      onFinish();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initExamSession();
  }, [examId]);

  // COUNTDOWN TIMER & INACTIVITY TRACKER (1 Detik Interval)
  useEffect(() => {
    if (loading || !session || showKickOverlay) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        const nextTime = prev - 1;
        
        // Simpan sisa waktu ke server secara berkala (setiap 15 detik) untuk recovery session
        if (nextTime % 15 === 0 && nextTime > 0) {
          sessionService.saveProgress(session.sessionId, selectedAnswersRef.current, nextTime);
        }

        // Peringatan sisa waktu 10, 5, atau 1 menit
        if (nextTime === 600) showToast('⏰ Sisa waktu pengerjaan ujian Anda: 10 Menit lagi!');
        if (nextTime === 300) showToast('⏰ Peringatan: Sisa waktu ujian Anda tinggal 5 Menit!');
        if (nextTime === 60) showToast('⏰ AWAS! Sisa waktu Anda tinggal 1 Menit! Segera selesaikan pengerjaan.');

        if (nextTime <= 0) {
          clearInterval(interval);
          handleForceAutoSubmit();
          return 0;
        }
        return nextTime;
      });

      // Deteksi inaktivitas (5 Menit)
      if (Date.now() - lastActivityRef.current > 300000) {
        showToast('⚠️ Peringatan Inaktivitas: Anda tidak melakukan aktivitas selama 5 menit. Sesi ujian Anda tetap berjalan.');
        lastActivityRef.current = Date.now(); // reset
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [loading, session, showKickOverlay]);

  // ANTI-CHEAT: FULLSCREEN, VISIBILITY/TAB SWITCH & COPY PASTE PREVENTION
  useEffect(() => {
    if (loading || !session || !exam || !exam.antiCheat || showKickOverlay) return;

    // 1. Deteksi Ganti Tab / Blur Jendela Browser
    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerViolation('Berpindah tab atau meninggalkan jendela lembar ujian.');
      }
    };

    // 2. Deteksi Keluar Fullscreen
    const handleFullscreenChange = () => {
      const isCurrentlyFull = !!(document.fullscreenElement || (document as any).webkitFullscreenElement || (document as any).mozFullScreenElement);
      setIsFullscreen(isCurrentlyFull);
      if (!isCurrentlyFull) {
        triggerViolation('Keluar dari tampilan layar penuh (Fullscreen mode).');
      }
    };

    // 3. Blokir Klik Kanan (Context Menu)
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      triggerViolation('Mencoba melakukan klik kanan.');
    };

    // 4. Blokir Copy Paste (Salin Tempel)
    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      triggerViolation('Mencoba menyalin (copy) konten soal.');
    };
    const handlePaste = (e: ClipboardEvent) => {
      e.preventDefault();
      triggerViolation('Mencoba menempel (paste) tulisan.');
    };

    // Daftarkan event listener
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
    };
  }, [loading, session, exam, showKickOverlay]);

  // Fungsi mencatat pelanggaran (Violation Handler)
  const triggerViolation = async (reason: string) => {
    if (!session) return;
    
    // Tingkatkan counter pelanggaran
    const nextViolations = violationsRef.current + 1;
    setViolations(nextViolations);
    
    // Log pelanggaran ke server
    await sessionService.logViolation(session.sessionId, reason);

    showToast(`⚠️ PERINGATAN ANTI-CHEAT (${nextViolations}/3):\nPelanggaran terdeteksi: ${reason}\n\nPerhatian: Jika Anda melanggar sebanyak 3 kali, Anda akan langsung DIDISKUALIFIKASI otomatis dari ujian ini.`);

    if (nextViolations >= 3) {
      // Ditendang dari ujian otomatis
      setShowKickOverlay(true);
    }
  };

  // Memaksa Mode Layar Penuh (Request Fullscreen)
  const enterFullscreen = () => {
    const docEl = document.documentElement;
    const req = docEl.requestFullscreen || (docEl as any).webkitRequestFullscreen || (docEl as any).mozRequestFullScreen || (docEl as any).msRequestFullscreen;
    if (req) {
      req.call(docEl).then(() => {
        setIsFullscreen(true);
      }).catch((e) => {
        console.error('Gagal memaksa fullscreen:', e);
      });
    }
  };

  // Aktivitas terdeteksi
  const registerUserActivity = () => {
    lastActivityRef.current = Date.now();
  };

  // Memilih/Mengubah Jawaban (Satu / Multi Pilihan)
  const handleSelectOption = (option: string) => {
    registerUserActivity();
    if (!session || !exam || showKickOverlay) return;

    const q = questions[currentIdx];
    const currentAns = selectedAnswers[q.questionId] || [];
    let nextAns: string[] = [];

    if (q.type === 'MCQ' || q.type === 'TF') {
      nextAns = [option];
    } else {
      // Multi Pilihan (MA)
      if (currentAns.includes(option)) {
        nextAns = currentAns.filter(a => a !== option);
      } else {
        nextAns = [...currentAns, option];
      }
    }

    const nextSelected = { ...selectedAnswers, [q.questionId]: nextAns };
    setSelectedAnswers(nextSelected);

    // Kirim progress draf jawaban ke backend (auto-save realtime)
    sessionService.saveProgress(session.sessionId, nextSelected, secondsLeftRef.current);
  };

  // Auto-save debounce ref
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Mengisi Esai atau Isian Bebas
  const handleEssayChange = (val: string) => {
    registerUserActivity();
    if (!session || showKickOverlay) return;

    const q = questions[currentIdx];
    const nextSelected = { ...selectedAnswers, [q.questionId]: [val] };
    setSelectedAnswers(nextSelected);

    // Auto-save draf debounced (2 detik)
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }
    autoSaveTimeoutRef.current = setTimeout(() => {
      sessionService.saveProgress(session.sessionId, nextSelected, secondsLeftRef.current);
    }, 2000);
  };

  // Menandai ragu-ragu (Toggle flag review)
  const handleToggleReview = () => {
    if (!session) return;
    const q = questions[currentIdx];
    const nextFlags = { ...reviewFlags, [q.questionId]: !reviewFlags[q.questionId] };
    setReviewFlags(nextFlags);
    localStorage.setItem(`cbt_flags_${session.sessionId}`, JSON.stringify(nextFlags));
  };

  // Force Auto-Submit saat waktu pengerjaan habis
  const handleForceAutoSubmit = async () => {
    if (!session || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await sessionService.submitExam(session.sessionId, selectedAnswersRef.current);
      showToast('⌛ Sesi Waktu Anda telah habis! Lembar jawaban Anda berhasil dikumpulkan otomatis.');
      setTimeout(() => onFinish(), 2000);
    } catch (e) {
      onFinish();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Manual oleh User (2-Step Confirmation)
  const handleManualSubmit = async () => {
    if (!session || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await sessionService.submitExam(session.sessionId, selectedAnswers);
      setShowSubmitModal(false);
      showToast('✓ Selamat! Jawaban ujian Anda berhasil dikumpulkan dengan sukses.');
      setTimeout(() => onFinish(), 2000);
    } catch (e) {
      showToast('Gagal mengumpulkan lembar jawab.');
      setIsSubmitting(false);
    }
  };

  // Helper formatting sisa durasi (HH:MM:SS)
  const formatTimeFull = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-500 text-xs gap-3">
        <span className="p-3 bg-amber-100 rounded-full text-amber-600 animate-bounce">
          <Clock size={20} />
        </span>
        <span>Sedang menyiapkan ruang ujian steril, mohon tunggu...</span>
      </div>
    );
  }

  // TAMPILAN JIKA TERBLOCK / KICKED (Kecurangan 3x)
  if (showKickOverlay) {
    return (
      <div className="min-h-screen bg-rose-950 flex flex-col items-center justify-content p-6 text-white text-xs select-none">
        <div className="max-w-md w-full bg-red-900/40 border border-red-500 rounded-2xl p-6 text-center space-y-4">
          <div className="p-3 bg-red-500/20 rounded-full w-fit mx-auto text-red-400">
            <AlertTriangle size={32} />
          </div>
          <h2 className="text-lg font-black tracking-tight uppercase">Sesi Ujian Anda Ditangguhkan!</h2>
          <p className="text-gray-300">
            Sistem mendeteksi Anda telah melanggar aturan tata tertib ujian sebanyak 3 kali (berpindah tab, keluar layar penuh, atau lainnya).
          </p>
          <div className="bg-black/20 p-3.5 rounded-lg text-left font-mono text-[10px] space-y-1">
            <p className="text-red-300 font-bold">STATUS: TERMINATED / BLOCKED</p>
            <p>• Sesi ID: {session?.sessionId}</p>
            <p>• Username: {session?.userId}</p>
            <p>• Ujian: {exam?.title}</p>
          </div>
          <p className="text-[11px] text-gray-400">
            Hubungi pengawas ujian atau guru kelas Anda untuk meminta pembukaan blokir sesi (Reopen Session).
          </p>
          <button
            onClick={onFinish}
            className="w-full bg-red-500 hover:bg-red-600 px-4 py-2.5 rounded-xl font-bold transition uppercase tracking-wider"
          >
            Kembali ke Dashboard
          </button>
        </div>
      </div>
    );
  }

  // TAMPILAN INTRO PENGINGAT UNTUK MASUK FULLSCREEN
  if (exam?.antiCheat && !isFullscreen) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-content p-6 text-white text-xs">
        <div className="max-w-md w-full bg-slate-800/80 border border-slate-700 rounded-2xl p-6 text-center space-y-4">
          <div className="p-3 bg-amber-500/20 rounded-full w-fit mx-auto text-amber-500">
            <ShieldAlert size={32} />
          </div>
          <h2 className="text-base font-bold tracking-tight">Aktifkan Mode Ujian Aman (Layar Penuh)</h2>
          <p className="text-slate-400">
            Ujian ini dilengkapi dengan sistem keamanan anti-cheat. Anda diwajibkan memasuki mode layar penuh (Fullscreen) untuk mulai mengerjakan soal.
          </p>
          <ul className="text-left text-slate-400 list-disc pl-5 space-y-1 text-[11px]">
            <li>Jangan keluar dari mode layar penuh sebelum selesai mengumpulkan.</li>
            <li>Dilarang keras menekan ALT+TAB atau keluar browser.</li>
          </ul>
          <button
            onClick={enterFullscreen}
            className="w-full flex items-center justify-content gap-2 bg-amber-500 hover:bg-amber-600 px-4 py-3 rounded-xl font-bold text-slate-950 transition"
          >
            <Maximize size={16} />
            Masuk Layar Penuh & Kerjakan
          </button>
        </div>
      </div>
    );
  }

  const q = questions[currentIdx];
  const qAns = selectedAnswers[q?.questionId] || [];
  const totalQuestions = questions.length;
  const unansweredCount = questions.filter(q => !selectedAnswers[q.questionId] || selectedAnswers[q.questionId].length === 0).length;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-between text-xs" onMouseMove={registerUserActivity} onKeyPress={registerUserActivity}>
      
      {/* HEADER STATUS BAR */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-5 py-3.5 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-amber-500 rounded font-black text-slate-950">CBT</span>
            <div>
              <h2 className="font-bold text-[13px] tracking-tight line-clamp-1">{exam?.title}</h2>
              <p className="text-[10px] text-gray-400 mt-0.5 font-mono">Username: {session?.userId}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* TIMER COUNTDOWN DISPLAY */}
            <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg text-amber-500 font-mono font-bold text-sm">
              <Clock size={15} />
              <span>{formatTimeFull(secondsLeft)}</span>
            </div>

            {/* STATUS PELANGGARAN */}
            {exam?.antiCheat && (
              <div className="hidden sm:flex items-center gap-1.5 bg-slate-800/50 border border-slate-800 px-2.5 py-1.5 rounded-lg text-red-400">
                <ShieldAlert size={14} />
                <span>Pelanggaran: <strong className="font-mono">{violations}/3</strong></span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* CORE EXAM WORKSPACE GRID */}
      <main className="max-w-7xl w-full mx-auto p-4 flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4">
        
        {/* KOLOM KIRI: BUTIR SOAL UTAMA (3/4 Lebar) */}
        <div className="lg:col-span-3 bg-white border border-gray-200 rounded-2xl p-6 flex flex-col justify-between space-y-6 shadow-xs">
          
          <div className="space-y-5">
            {questions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <AlertTriangle size={48} className="text-amber-500 opacity-50" />
                <div>
                  <h3 className="text-lg font-bold text-gray-700">Tidak ada soal dalam paket ini</h3>
                  <p className="text-gray-500 mt-1">Ujian ini belum memiliki daftar pertanyaan yang ditautkan.</p>
                </div>
              </div>
            ) : (
              <>
                {/* Panel Judul Nomor & Penanda Ragu-Ragu */}
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <span className="font-bold text-gray-400 uppercase tracking-wider">
                    {examPackage?.showQuestionNumbers === false ? (
                      <span>Pertanyaan</span>
                    ) : (
                      <span>
                        Pertanyaan ke <span className="text-amber-500 font-black">{currentIdx + 1}</span> dari <span className="font-bold text-gray-600">{totalQuestions}</span>
                      </span>
                    )}
                  </span>
                  <button
                    onClick={handleToggleReview}
                    className={`flex items-center gap-1 text-[10px] font-bold px-3 py-1.5 rounded-lg border transition cursor-pointer ${reviewFlags[q?.questionId] ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-gray-50 text-gray-400 border-gray-200 hover:text-gray-700'}`}
                  >
                    <Flag size={12} className={reviewFlags[q?.questionId] ? 'fill-amber-600' : ''} />
                    Ragu-Ragu / Review
                  </button>
                </div>

                {/* Narasi/Konten Teks Soal */}
                {q && (
                  <div className="text-gray-800 text-sm sm:text-base leading-relaxed space-y-4">
                    {q.stimulus && (
                      <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl mb-4 text-sm prose prose-sm max-w-none prose-blue" dangerouslySetInnerHTML={{ __html: q.stimulus }} />
                    )}
                    
                    {/* MEDIA GAMBAR LOKAL (BISA MULTIPLE IMAGE) */}
                    {q.mediaUrl && q.mediaType === 'image' && (
                      <div className="mb-4 flex flex-col gap-4">
                        {q.mediaUrl.split(',').map((url, idx) => (
                          <img 
                            key={idx}
                            src={getSafeDriveUrl(url.trim(), 'image')} 
                            referrerPolicy="no-referrer"
                            alt={`Media Soal ${idx + 1}`} 
                            className="max-w-[600px] max-h-[400px] w-auto h-auto object-contain mx-auto rounded-lg shadow-sm border border-gray-200 bg-gray-50"
                          />
                        ))}
                      </div>
                    )}
                    
                    {/* MEDIA AUDIO */}
                    {q.mediaUrl && q.mediaType === 'audio' && (
                      <div className="mb-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div className="flex justify-between items-center mb-2">
                           <span className="font-bold text-sm text-slate-700">Audio Listening</span>
                           <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-700 rounded-md">
                             Sisa putar: {Math.max(0, (q.maxAudioPlays || 1) - (audioPlayCounts[q.questionId] || 0))}x
                           </span>
                        </div>
                        <div className="flex flex-col gap-4">
                          {q.mediaUrl.split(',').map((url, idx) => (
                            <audio 
                              key={idx}
                              controls 
                              controlsList="nodownload noplaybackrate"
                              src={getSafeDriveUrl(url.trim(), 'audio')} 
                              className="w-full h-10"
                              onPlay={(e) => {
                                console.log("Audio playback initiated");
                                handleAudioPlay(q.questionId, q.maxAudioPlays || 1, e);
                              }}
                              onError={(e) => {
                                const audioUrl = getSafeDriveUrl(url.trim(), 'audio');
                                console.error("Audio playback error for:", audioUrl, e);
                              }}
                              onEnded={(e) => handleAudioEnded(q.questionId)}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: q.text }} />
                  </div>
                )}

                {/* Opsi / Field Pilihan Ganda / Input Esai */}
                {q && (
                  <div className="pt-4">
                    {(q.type === 'MCQ' || q.type === 'TF' || q.type === 'MA') ? (
                      <div className="grid grid-cols-1 gap-2.5">
                        {(() => {
                           let renderOptions = q.options || [];
                           const shouldRandomizeOpts = exam?.randomAnswers || examPackage?.randomizeOptions;

                           if (shouldRandomizeOpts) {
                              const cacheKey = `cbt_opt_${session?.sessionId}_${q.questionId}`;
                              const cached = localStorage.getItem(cacheKey);
                              if (cached) {
                                renderOptions = JSON.parse(cached);
                              } else {
                                renderOptions = [...renderOptions].sort(() => Math.random() - 0.5);
                                localStorage.setItem(cacheKey, JSON.stringify(renderOptions));
                              }
                           }
                           return renderOptions.map((opt, oIdx) => {
                             const isChecked = qAns.includes(opt);
                             return (
                               <button
                                 key={oIdx}
                                 onClick={() => handleSelectOption(opt)}
                                 className={`w-full text-left p-3.5 rounded-xl border-2 transition flex items-center gap-3.5 cursor-pointer ${isChecked ? 'bg-amber-50/50 border-amber-500 text-amber-900 font-bold shadow-xs' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                               >
                                 {examPackage?.showOptionLabels !== false && (
                                   <span className={`min-w-[24px] w-6 h-6 flex items-center justify-center rounded-full font-bold text-xs ${isChecked ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                                     {String.fromCharCode(65 + oIdx)}
                                   </span>
                                 )}
                                 <span>{opt}</span>
                               </button>
                             );
                           });
                        })()}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <label className="block font-bold text-gray-600 mb-1">// Ketik Lembar Jawaban Anda Di Sini</label>
                        <textarea
                          value={qAns[0] || ''}
                          onChange={(e) => handleEssayChange(e.target.value)}
                          className="w-full h-40 border border-gray-300 rounded-xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                          placeholder="Gunakan pemikiran Anda secara jernih untuk merumuskan jawaban..."
                        />
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Panel Tombol Navigasi Bawah */}
          <div className="border-t border-gray-100 pt-5 flex justify-between gap-4">
            <button
              onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
              disabled={currentIdx === 0}
              className="flex items-center gap-1 px-4 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 font-bold rounded-xl transition disabled:opacity-30"
            >
              <ChevronLeft size={15} />
              Sebelumnya
            </button>

            {currentIdx < totalQuestions - 1 ? (
              <button
                onClick={() => setCurrentIdx(prev => prev + 1)}
                className="flex items-center gap-1 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition"
              >
                Selanjutnya
                <ChevronRight size={15} />
              </button>
            ) : (
              <button
                onClick={() => setShowSubmitModal(true)}
                disabled={isSubmitting}
                className="flex items-center gap-1 px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold rounded-xl transition shadow-xs"
              >
                {isSubmitting ? 'Memproses...' : 'Submit Ujian'}
                <CheckSquare size={15} />
              </button>
            )}
          </div>

        </div>

        {/* KOLOM KANAN: NAVIGATION MINIMAP GRID (1/4 Lebar) */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4 shadow-xs flex flex-col">
          <h3 className="font-bold text-gray-800 text-xs border-b border-gray-100 pb-2 uppercase tracking-wider">// Peta Navigasi Soal</h3>
          
          <div className="grid grid-cols-5 gap-2 overflow-y-auto max-h-72 p-0.5">
            {questions.map((item, idx) => {
              const itemAns = selectedAnswers[item.questionId] || [];
              const isAnswered = itemAns.length > 0;
              const isReviewed = reviewFlags[item.questionId];

              let boxColor = 'bg-gray-50 border-gray-200 text-gray-400 hover:bg-gray-100';
              if (idx === currentIdx) {
                boxColor = 'bg-amber-500 border-amber-600 text-white font-black shadow-xsScale scale-105';
              } else if (isReviewed) {
                boxColor = 'bg-amber-100 border-amber-300 text-amber-800 font-semibold animate-pulse-slow';
              } else if (isAnswered) {
                boxColor = 'bg-emerald-50 border-emerald-200 text-emerald-800 font-semibold';
              }

              return (
                <button
                  key={idx}
                  onClick={() => setCurrentIdx(idx)}
                  className={`aspect-square w-full rounded-xl border flex items-center justify-center font-mono font-bold text-[13px] cursor-pointer transition ${boxColor}`}
                >
                  {examPackage?.showQuestionNumbers === false ? '•' : (idx + 1)}
                </button>
              );
            })}
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-2 text-[10px] text-gray-500">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 bg-emerald-50 border border-emerald-200 rounded"></span>
              <span>Sudah Terjawab</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 bg-amber-100 border border-amber-300 rounded"></span>
              <span>Ragu-Ragu / Review</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 bg-gray-50 border border-gray-200 rounded"></span>
              <span>Belum Terjawab</span>
            </div>
          </div>
        </div>

      </main>

      {/* MODAL 2-STEP SUBMIT CONFIRMATION */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-content p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 w-full max-w-sm overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-100 px-5 py-4 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-sm">Konfirmasi Akhiri Sesi Ujian</h3>
              <button onClick={() => setShowSubmitModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                <XCloseIcon />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs text-gray-600">
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg flex items-start gap-1.5 text-amber-800">
                <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Apakah Anda benar-benar yakin ingin mengumpulkan?</p>
                  <p className="mt-0.5">Setelah dikirimkan, lembar jawaban Anda tidak dapat diubah lagi.</p>
                </div>
              </div>

              {unansweredCount > 0 && (
                <div className="bg-red-50 border border-red-200 p-3 rounded-lg text-red-800">
                  ⚠️ <strong className="font-bold">AWAS! Masih ada {unansweredCount} butir soal yang belum Anda jawab.</strong> Anda tetap diperbolehkan melakukan submit, namun pertanyaan kosong tersebut mendapat skor 0.
                </div>
              )}

              <div className="border-t border-gray-100 pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleManualSubmit}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold rounded-lg transition"
                >
                  {isSubmitting ? 'Menyimpan...' : 'Ya, Submit Sekarang'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATIONS */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
          <div className="bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-700 max-w-sm">
            <AlertTriangle className="text-amber-500 shrink-0" size={18} />
            <p className="text-sm font-medium leading-snug">{toastMessage}</p>
          </div>
        </div>
      )}

    </div>
  );
}

function XCloseIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
