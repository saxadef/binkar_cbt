/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, Users, ShieldAlert, FolderClosed, Calendar, 
  CheckSquare, Activity, Megaphone, FileText, Settings, LogOut, KeyRound
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
  cmsName: string;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export default function AdminLayout({ children, cmsName, activeTab, setActiveTab, onLogout }: AdminLayoutProps) {
  // Ambil judul halaman aktif berdasarkan tab
  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Overview Dashboard';
      case 'users': return 'Management User';
      case 'admins': return 'Hak Akses & Kredensial Guru';
      case 'bank-soal': return 'Manajemen Bank Soal';
      case 'exam-builder': return 'Exam Schedule Builder';
      case 'koreksi': return 'Koreksi & Penilaian Esai';
      case 'monitoring': return 'Sesi Ujian Live Monitoring';
      case 'announcements': return 'Pusat Pengumuman & Broadcast';
      case 'logs': return 'Sistem Audit Trail Logs';
      case 'settings': return 'Setelan Portal CBT & CMS';
      case 'input-soal-new': return 'Buat Butir Soal Baru';
      case 'import-soal': return 'Pusat Impor Soal';
      case 'scheduling': return 'Sesi Penjadwalan Ujian';
      case 'bulk-selection': return 'Bulk Selection Soal';
      default: return 'CBT Administrator';
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-slate-800 flex flex-col md:flex-row text-xs font-sans overflow-hidden">
      
      {/* SIDEBAR NAVIGATION: Professional Deep Slate Palette */}
      <aside className="w-full md:w-64 bg-[#111827] text-white flex flex-col justify-between shrink-0 border-r border-gray-800 select-none">
        <div className="flex flex-col flex-1 min-h-0">
          
          {/* BRAND PANEL */}
          <div className="p-6 flex items-center gap-3 border-b border-gray-800 shrink-0">
            <img 
              src="/assets/logo/BKLogo.png" 
              alt="LPKB BINA KARYA Logo" 
              className="w-10 h-10 object-contain rounded-lg shadow-md bg-white p-0.5 border border-gray-700"
              referrerPolicy="no-referrer"
            />
            <div className="leading-tight">
              <h1 className="text-sm font-black tracking-tight text-white uppercase">{cmsName}</h1>
              <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase">CBT Control Panel</p>
            </div>
          </div>

          {/* CLASSIFIED NAVIGATION MENU */}
          <nav className="flex-1 py-4 overflow-y-auto px-4 space-y-5 scrollbar-thin">
            
            {/* CATEGORY 1: MAIN MENU */}
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">// Utama & Real-Time</p>
              
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <LayoutDashboard size={14} className={activeTab === 'dashboard' ? 'text-white' : 'text-gray-400'} />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => setActiveTab('monitoring')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'monitoring' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <Activity size={14} className={activeTab === 'monitoring' ? 'text-white' : 'text-gray-400'} />
                <span>Monitoring Live</span>
              </button>

              <button
                onClick={() => setActiveTab('koreksi')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'koreksi' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <CheckSquare size={14} className={activeTab === 'koreksi' ? 'text-white' : 'text-gray-400'} />
                <span>Koreksi Esai</span>
              </button>
            </div>

            {/* CATEGORY 2: DATABASE SOAL */}
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">// Inventaris & Soal</p>
              
              <button
                onClick={() => setActiveTab('bank-soal')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'bank-soal' || activeTab === 'input-soal-new' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <FolderClosed size={14} className={activeTab === 'bank-soal' || activeTab === 'input-soal-new' ? 'text-white' : 'text-gray-400'} />
                <span>Bank & Paket Soal</span>
              </button>

              <button
                onClick={() => setActiveTab('exam-builder')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'exam-builder' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <Calendar size={14} className={activeTab === 'exam-builder' ? 'text-white' : 'text-gray-400'} />
                <span>Jadwal Ujian</span>
              </button>
              
              <button
                onClick={() => setActiveTab('import-soal')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'import-soal' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <FileText size={14} className={activeTab === 'import-soal' ? 'text-white' : 'text-gray-400'} />
                <span>Pusat Impor Soal</span>
              </button>

              <button
                onClick={() => setActiveTab('scheduling')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'scheduling' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <Calendar size={14} className={activeTab === 'scheduling' ? 'text-white' : 'text-gray-400'} />
                <span>Sesi Penjadwalan</span>
              </button>

              <button
                onClick={() => setActiveTab('bulk-selection')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'bulk-selection' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <CheckSquare size={14} className={activeTab === 'bulk-selection' ? 'text-white' : 'text-gray-400'} />
                <span>Bulk Selection</span>
              </button>
            </div>

            {/* CATEGORY 3: USERS & PERMISSIONS */}
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">// Pengguna & Hak Akses</p>
              
              <button
                onClick={() => setActiveTab('users')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'users' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <Users size={14} className={activeTab === 'users' ? 'text-white' : 'text-gray-400'} />
                <span>Management User</span>
              </button>

              <button
                onClick={() => setActiveTab('admins')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'admins' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <KeyRound size={14} className={activeTab === 'admins' ? 'text-white' : 'text-gray-400'} />
                <span>Admin & Guru</span>
              </button>
            </div>

            {/* CATEGORY 4: PREFERENCES */}
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">// Sistem & Konfigurasi</p>
              
              <button
                onClick={() => setActiveTab('announcements')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'announcements' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <Megaphone size={14} className={activeTab === 'announcements' ? 'text-white' : 'text-gray-400'} />
                <span>Pengumuman</span>
              </button>

              <button
                onClick={() => setActiveTab('logs')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'logs' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <FileText size={14} className={activeTab === 'logs' ? 'text-white' : 'text-gray-400'} />
                <span>Audit Logs</span>
              </button>

              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition cursor-pointer ${activeTab === 'settings' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <Settings size={14} className={activeTab === 'settings' ? 'text-white' : 'text-gray-400'} />
                <span>Pengaturan CMS</span>
              </button>
            </div>

          </nav>

          {/* USER CONTROL PANEL */}
          <div className="p-4 border-t border-gray-800 bg-gray-950/30 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded bg-gray-800 flex items-center justify-center border border-gray-700">
                <ShieldAlert size={14} className="text-blue-500" />
              </div>
              <div className="leading-tight min-w-0">
                <p className="text-[11px] font-bold text-white truncate">Administrator</p>
                <p className="text-[9px] text-gray-500 font-semibold uppercase tracking-wider">Super User</p>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="p-1.5 rounded text-gray-500 hover:text-red-500 hover:bg-red-50/10 cursor-pointer transition active:scale-95"
              title="Keluar Sesi"
            >
              <LogOut size={14} />
            </button>
          </div>

        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        
        {/* HEADER PANEL */}
        <header className="h-14 bg-white border-b border-gray-200 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-black text-slate-800 tracking-tight uppercase">{getTabTitle()}</h2>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-[9px] bg-emerald-50 border border-emerald-100 text-emerald-700 font-bold uppercase tracking-wider px-2.5 py-0.5 rounded flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
              Server Online
            </span>
          </div>
        </header>

        {/* PAGE CONTENT CONTAINER */}
        <main className="flex-1 overflow-y-auto p-6 scrollbar-thin">
          {children}
        </main>
      </div>

    </div>
  );
}
