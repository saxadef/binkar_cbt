/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { userService, adminService, questionService, packageService, examService, sessionService, logService } from '../../services/api';
import { User, Admin, Question, QuestionPackage, Exam, ExamSession, SystemLog } from '../../types';
import { Users, Shield, FileText, FolderClosed, Play, Activity, Clock, AlertTriangle, RefreshCw } from 'lucide-react';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAdmins: 0,
    totalQuestions: 0,
    totalPackages: 0,
    activeExams: 0,
    activeSessions: 0,
    pendingCorrection: 0,
    warningCount: 0
  });
  const [recentLogs, setRecentLogs] = useState<SystemLog[]>([]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [users, admins, questions, packages, exams, sessions, logs] = await Promise.all([
        userService.getUsers().catch(() => []),
        adminService.getAdmins().catch(() => []),
        questionService.getQuestions().catch(() => []),
        packageService.getPackages().catch(() => []),
        examService.getExams().catch(() => []),
        sessionService.getSessions().catch(() => []),
        logService.getLogs().catch(() => [])
      ]);

      const activeSes = sessions.filter((s: ExamSession) => s.status === 'active');
      const pendingCorr = sessions.filter((s: ExamSession) => s.status === 'submitted' && !s.isCorrected);
      const totalWarnings = sessions.reduce((acc: number, s: ExamSession) => acc + s.violations, 0);

      setStats({
        totalUsers: users.length,
        totalAdmins: admins.length,
        totalQuestions: questions.length,
        totalPackages: packages.length,
        activeExams: exams.length,
        activeSessions: activeSes.length,
        pendingCorrection: pendingCorr.length,
        warningCount: totalWarnings
      });

      setRecentLogs(logs.slice(0, 10)); // Ambil 10 log aktivitas terbaru
    } catch (e) {
      console.error('Error loading dashboard stats:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <RefreshCw className="animate-spin text-amber-500" size={32} />
        <p className="text-gray-500 text-sm">Memuat ringkasan statistik CBT LPKB Bina Karya...</p>
      </div>
    );
  }

  // Widget pendukung visual bento-grid
  const cards = [
    { id: 'u', label: 'Total User', count: stats.totalUsers, icon: Users, color: 'text-blue-600 bg-blue-50 border-blue-100', desc: 'User aktif terdaftar' },
    { id: 'a', label: 'Total Guru/Admin', count: stats.totalAdmins, icon: Shield, color: 'text-purple-600 bg-purple-50 border-purple-100', desc: 'Kredensial instruktur' },
    { id: 'q', label: 'Bank Soal (Butir)', count: stats.totalQuestions, icon: FileText, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', desc: 'Total semua soal' },
    { id: 'p', label: 'Paket Soal', count: stats.totalPackages, icon: FolderClosed, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', desc: 'Pengelompokan materi' },
    { id: 'e', label: 'Jadwal Ujian', count: stats.activeExams, icon: Play, color: 'text-amber-600 bg-amber-50 border-amber-100', desc: 'Ujian/Latihan aktif' },
    { id: 's', label: 'User Sedang Ujian', count: stats.activeSessions, icon: Activity, color: 'text-rose-600 bg-rose-50 border-rose-100', desc: 'Sesi real-time berjalan' },
    { id: 'c', label: 'Perlu Dikoreksi (Esai)', count: stats.pendingCorrection, icon: Clock, color: 'text-orange-600 bg-orange-50 border-orange-100', desc: 'Menunggu penilaian guru' },
    { id: 'w', label: 'Peringatan Kecurangan', count: stats.warningCount, icon: AlertTriangle, color: 'text-red-600 bg-red-50 border-red-100', desc: 'Pelanggaran anti-cheat' }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 pb-4 gap-4 shrink-0">
        <div>
          <h1 className="text-lg font-bold text-slate-900 tracking-tight">Overview Dashboard</h1>
          <p className="text-[11px] text-gray-500">Real-time telemetry, session health indicators, and global database summaries.</p>
        </div>
        
        <button
          onClick={loadDashboardData}
          className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-white border border-gray-200 hover:bg-slate-50 px-4 py-2 rounded shadow-xs transition active:scale-98 cursor-pointer"
        >
          <RefreshCw size={12} className="animate-pulse-slow" />
          <span>Synchronize Telemetry</span>
        </button>
      </div>

      {/* Top Stats Row: Bento Grid Style with Precise Accent Elements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          
          // Apply custom left-border highlights to specific key metric cards to match the design style
          let borderClasses = "border border-gray-100 shadow-sm";
          if (card.id === 'w') {
            borderClasses = "border border-red-200 border-l-4 border-l-red-500 shadow-sm bg-red-50/10";
          } else if (card.id === 's') {
            borderClasses = "border border-blue-100 border-l-4 border-l-blue-500 shadow-sm bg-blue-50/10";
          } else if (card.id === 'c') {
            borderClasses = "border border-orange-100 border-l-4 border-l-orange-500 shadow-sm bg-orange-50/10";
          }

          // Dynamic Text Coloring for key numbers
          let textNumberColor = "text-slate-800";
          if (card.id === 'w' && card.count > 0) textNumberColor = "text-red-600";
          else if (card.id === 's' && card.count > 0) textNumberColor = "text-blue-600";
          else if (card.id === 'c' && card.count > 0) textNumberColor = "text-orange-500";
          else if (card.id === 'u') textNumberColor = "text-slate-900";

          return (
            <div key={card.id} className={`bg-white rounded-xl p-5 transition duration-150 ${borderClasses}`}>
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{card.label}</p>
                  <div className="flex items-baseline gap-2">
                    <p className={`text-3xl font-black tracking-tight ${textNumberColor}`}>{card.count}</p>
                    {card.id === 's' && card.count > 0 && (
                      <span className="text-[9px] text-green-600 font-bold uppercase tracking-wide">● Live</span>
                    )}
                  </div>
                </div>
                <div className={`p-2.5 rounded-lg border ${card.color}`}>
                  <Icon size={18} />
                </div>
              </div>
              <p className="text-[10px] text-gray-400 font-medium mt-3 uppercase tracking-wide">// {card.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Monitoring & Audit Logs Grid: 3-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Activity Logs Widget (Span 3 to fit full elegant dashboard layout with gorgeous table layout or structured items) */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col overflow-hidden">
          
          <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-pulse-slow"></span>
                System Logs & Live Activity Streams
              </h3>
              <p className="text-[10px] text-gray-400 font-medium uppercase mt-0.5">Real-time system actions logged by anti-cheat mechanics and user actions</p>
            </div>
            <span className="text-[9px] bg-blue-50 border border-blue-100 text-blue-700 font-bold uppercase tracking-wider px-2.5 py-0.5 rounded">
              Secure Audit Enabled
            </span>
          </div>

          <div className="p-4 space-y-3 max-h-[460px] overflow-y-auto divide-y divide-gray-50">
            {recentLogs.length === 0 ? (
              <div className="text-center py-12 text-gray-400 font-medium text-xs">// Belum ada aktivitas tercatat pada log sistem.</div>
            ) : (
              recentLogs.map((log, index) => {
                // Pick left-accent line color based on log category
                let barColor = 'bg-slate-300';
                if (log.action === 'LOGIN') barColor = 'bg-blue-500';
                if (log.action === 'EXAM_START' || log.action === 'EXAM_SUBMIT') barColor = 'bg-emerald-500';
                if (log.action === 'ANTI_CHEAT_WARNING') barColor = 'bg-amber-500 animate-pulse';
                if (log.action === 'FORCE_KICKED') barColor = 'bg-red-500';

                return (
                  <div key={log.logId || index} className="pt-3.5 first:pt-0 flex gap-4 hover:bg-slate-50/60 p-2.5 rounded transition">
                    <div className={`w-1 shrink-0 ${barColor} rounded-full`}></div>
                    <div className="flex-1 min-w-0 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-slate-800 leading-tight">{log.details}</p>
                        <p className="text-[10px] text-gray-400 font-semibold mt-1">
                          Oleh: <span className="font-extrabold text-slate-600 uppercase tracking-wide">{log.username} ({log.role})</span> • Pelaksana ID: <span className="font-mono">{log.userId}</span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[9px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded font-bold uppercase tracking-wider block md:inline-block">
                          {log.action}
                        </span>
                        <p className="text-[9px] text-gray-400 font-mono font-medium uppercase mt-1">
                          {new Date(log.timestamp).toLocaleString('id-ID')}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
