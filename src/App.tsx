/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { getCmsSettings } from './config/cms';

// AUTH PAGES
import UserLoginPage from './pages/auth/UserLoginPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';

// STUDENT WORKSPACE
import UserDashboard from './pages/user/UserDashboard';
import ExamPage from './pages/user/ExamPage';

// ADMIN PAGES
import DashboardPage from './pages/admin/DashboardPage';
import UsersPage from './pages/admin/UsersPage';
import AdminsPage from './pages/admin/AdminsPage';
import BankSoalPage from './pages/admin/BankSoalPage';
import InputSoalPage from './pages/admin/InputSoalPage';
import ExamBuilderPage from './pages/admin/ExamBuilderPage';
import KoreksiUjianPage from './pages/admin/KoreksiUjianPage';
import MonitoringPage from './pages/admin/MonitoringPage';
import AnnouncementPage from './pages/admin/AnnouncementPage';
import LogsPage from './pages/admin/LogsPage';
import SettingsPage from './pages/admin/SettingsPage';
import LoginSettingsPanel from './pages/admin/settings/LoginSettingsPanel';
import ImportSoalPage from './pages/admin/ImportSoalPage';
import ImportWordPage from './pages/admin/ImportWordPage';
import ImportExcelPage from './pages/admin/ImportExcelPage';
import SchedulingPage from './pages/admin/SchedulingPage';
import BulkSelectionPage from './pages/admin/BulkSelectionPage';
import MediaTestPage from './pages/admin/MediaTestPage';

// ICONS
import { 
  LayoutDashboard, Users, ShieldAlert, FolderClosed, Calendar, 
  CheckSquare, Activity, Megaphone, FileText, Settings, LogOut, KeyRound, Sparkles, PlayCircle
} from 'lucide-react';

type UserRole = 'user' | 'admin' | null;

// Komponen utama aplikasi yang bertindak sebagai router/pengontrol pusat.
// Mengatur autentikasi, navigasi tab, dan rendering halaman berdasarkan state.
export default function App() {
  const [role, setRole] = useState<UserRole>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [authView, setAuthView] = useState<'user-login' | 'admin-login'>('user-login');
  
  // State untuk melacak pengerjaan ujian aktif user
  const [activeExamId, setActiveExamId] = useState<string | null>(null);

  // State untuk transisi ke editor soal manual
  const [editQuestionId, setEditQuestionId] = useState<string | null>(null);

  // State CMS Dinamis
  const [cmsName, setCmsName] = useState('LPKB BINA KARYA');
  const [cmsTitle, setCmsTitle] = useState('CBT LPKB BINA KARYA');

  // Sinkronisasi Kredensial & CMS dari localStorage pada load awal
  // Memastikan aplikasi tetap terautentikasi dan konfigurasi CMS sesuai.
  useEffect(() => {
    const userToken = localStorage.getItem('cbt_user_token');
    const adminToken = localStorage.getItem('cbt_admin_token');

    if (adminToken) {
      setRole('admin');
      setActiveTab('dashboard');
    } else if (userToken) {
      setRole('user');
    }

    // Load CMS params
    const updateCmsInfo = () => {
      const settings = getCmsSettings();
      setCmsName(settings.websiteName);
      setCmsTitle(settings.tabTitle);
      document.title = settings.tabTitle;
    };

    updateCmsInfo();

    // Dengarkan event kustom jika setelan CMS berubah di SettingsPage
    window.addEventListener('cmsSettingsUpdated', updateCmsInfo);
    return () => window.removeEventListener('cmsSettingsUpdated', updateCmsInfo);
  }, []);

  const handleAdminLoginSuccess = (token: string) => {
    localStorage.setItem('cbt_admin_token', token);
    setRole('admin');
    setActiveTab('dashboard');
  };

  const handleUserLoginSuccess = (token: string) => {
    localStorage.setItem('cbt_user_token', token);
    setRole('user');
  };

  const handleLogout = () => {
    localStorage.removeItem('cbt_admin_token');
    localStorage.removeItem('cbt_user_token');
    setRole(null);
    setActiveExamId(null);
    setAuthView('user-login');
  };

  // RENDER CONTROLLER UTAMA
  // Menentukan tampilan apa yang harus dirender (Auth, User Dashboard, Exam, atau Admin Panel)
  if (!role) {
    if (authView === 'admin-login') {
      return (
        <AdminLoginPage 
          onLoginSuccess={handleAdminLoginSuccess} 
          onNavigateToUserLogin={() => setAuthView('user-login')} 
        />
      );
    }
    return (
      <UserLoginPage 
        onLoginSuccess={handleUserLoginSuccess} 
        onNavigateToAdminLogin={() => setAuthView('admin-login')} 
      />
    );
  }

  // JIKA USER SEDANG MENGERJAKAN UJIAN (Isolasi Workspace Steril)
  if (role === 'user' && activeExamId) {
    return (
      <ExamPage 
        examId={activeExamId} 
        onFinish={() => setActiveExamId(null)} 
      />
    );
  }

  // JIKA USER DI DASHBOARD UTAMA
  if (role === 'user') {
    return (
      <UserDashboard 
        onStartExam={(examId) => setActiveExamId(examId)} 
        onLogout={handleLogout} 
      />
    );
  }

  // JIKA ADMIN LOGGED IN (ADMINISTRATIVE CONTROL CENTER)
  // Extracting active tab title for display in the header
  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Admin Dashboard';
      case 'users': return 'Kelola User / Peserta Ujian';
      case 'admins': return 'Hak Akses & Kredensial Guru';
      case 'bank-soal': return 'Manajemen Bank Soal';
      case 'exam-builder': return 'Exam Schedule Builder';
      case 'koreksi': return 'Koreksi & Penilaian Esai';
      case 'monitoring': return 'Sesi Ujian Live Monitoring';
      case 'announcements': return 'Pusat Pengumuman & Broadcast';
      case 'logs': return 'Sistem Audit Trail Logs';
      case 'settings': return 'Setelan Portal CBT & CMS';
      case 'login-settings': return 'Setelan Menu Login (User & Admin)';
      case 'input-soal-new': return 'Buat Butir Soal Baru';
      case 'scheduling': return 'Sesi Penjadwalan Ujian';
      case 'import-soal': return 'Pusat Impor Soal';
      case 'bulk-selection': return 'Bulk Selection Soal';
      default: return 'CBT Administrator';
    }
  };

  return (
    <div className="h-screen w-full bg-[#F3F4F6] text-slate-800 flex flex-col md:flex-row text-xs font-sans overflow-hidden">
      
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
                onClick={() => { setActiveTab('dashboard'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <LayoutDashboard size={14} className={activeTab === 'dashboard' ? 'text-white' : 'text-gray-400'} />
                <span>Dashboard</span>
              </button>

              <button
                onClick={() => { setActiveTab('monitoring'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'monitoring' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <Activity size={14} className={activeTab === 'monitoring' ? 'text-white' : 'text-gray-400'} />
                <span>Monitoring Live</span>
              </button>

              <button
                onClick={() => { setActiveTab('koreksi'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'koreksi' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <CheckSquare size={14} className={activeTab === 'koreksi' ? 'text-white' : 'text-gray-400'} />
                <span>Koreksi Ujian</span>
              </button>
            </div>

            {/* CATEGORY 2: KONTEN & DATABASE */}
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">// Konten & user</p>

              <button
                onClick={() => { setActiveTab('bank-soal'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'bank-soal' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <FolderClosed size={14} className={activeTab === 'bank-soal' ? 'text-white' : 'text-gray-400'} />
                <span>Bank Soal & Paket</span>
              </button>

              <button
                onClick={() => { setActiveTab('exam-builder'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'exam-builder' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <Calendar size={14} className={activeTab === 'exam-builder' ? 'text-white' : 'text-gray-400'} />
                <span>Exam Builder</span>
              </button>

              <button
                onClick={() => { setActiveTab('scheduling'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'scheduling' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <Calendar size={14} className={activeTab === 'scheduling' ? 'text-white' : 'text-gray-400'} />
                <span>Sesi Penjadwalan</span>
              </button>
              
              <button
                onClick={() => { setActiveTab('import-soal'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'import-soal' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <FileText size={14} className={activeTab === 'import-soal' ? 'text-white' : 'text-gray-400'} />
                <span>Pusat Impor Soal</span>
              </button>

              <button
                onClick={() => { setActiveTab('bulk-selection'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'bulk-selection' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <CheckSquare size={14} className={activeTab === 'bulk-selection' ? 'text-white' : 'text-gray-400'} />
                <span>Bulk Selection</span>
              </button>

              <button
                onClick={() => { setActiveTab('users'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'users' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <Users size={14} className={activeTab === 'users' ? 'text-white' : 'text-gray-400'} />
                <span>Kelola User</span>
              </button>

              <button
                onClick={() => { setActiveTab('announcements'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'announcements' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <Megaphone size={14} className={activeTab === 'announcements' ? 'text-white' : 'text-gray-400'} />
                <span>Pengumuman</span>
              </button>
            </div>

            {/* CATEGORY 3: SYSTEM TOOLS */}
            <div className="space-y-1">
              <p className="px-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">// Utilitas & Sistem</p>

              <button
                onClick={() => { setActiveTab('settings'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'settings' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <Settings size={14} className={activeTab === 'settings' ? 'text-white' : 'text-gray-400'} />
                <span>Setelan CMS</span>
              </button>

              {/* Child Menu: Setelan Menu Login */}
              <button
                onClick={() => { setActiveTab('login-settings'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 pl-8 pr-3 py-1.5 rounded text-[11px] font-semibold transition ${activeTab === 'login-settings' ? 'bg-blue-600/30 text-blue-300 border-l-2 border-blue-500' : 'text-gray-500 hover:text-white hover:bg-gray-800/40'}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'login-settings' ? 'bg-blue-400' : 'bg-gray-500'}`}></span>
                <span>Setelan Menu Login</span>
              </button>

              <button
                onClick={() => { setActiveTab('logs'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'logs' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <FileText size={14} className={activeTab === 'logs' ? 'text-white' : 'text-gray-400'} />
                <span>Audit Logs</span>
              </button>

              <button
                onClick={() => { setActiveTab('admins'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'admins' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <KeyRound size={14} className={activeTab === 'admins' ? 'text-white' : 'text-gray-400'} />
                <span>Kelola Admin</span>
              </button>

              <button
                onClick={() => { setActiveTab('media-test'); setEditQuestionId(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold transition ${activeTab === 'media-test' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-gray-800/60'}`}
              >
                <PlayCircle size={14} className={activeTab === 'media-test' ? 'text-white' : 'text-gray-400'} />
                <span>Uji Coba Media</span>
              </button>
            </div>

          </nav>
        </div>

        {/* ADMIN USER DECK & LOGOUT PANEL */}
        <div className="p-4 border-t border-gray-800 shrink-0 bg-slate-950/40">
          <div className="flex items-center gap-3 mb-3.5 px-2">
            <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center font-bold text-blue-400">
              AD
            </div>
            <div className="leading-tight">
              <p className="text-xs font-bold text-slate-200">Super Admin / Instruktur</p>
              <p className="text-[10px] text-gray-500">admin@lpkb-bk.id</p>
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 bg-red-950/20 hover:bg-red-900/30 text-red-400 hover:text-red-300 rounded font-bold transition border border-red-950/25 cursor-pointer text-xs"
          >
            <LogOut size={14} />
            <span>Keluar Sesi Admin</span>
          </button>
        </div>
      </aside>

      {/* CORE ADMIN VIEW AREA WITH HEADER AND FOOTER */}
      <main className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
        
        {/* HEADER: Standard Professional System Status Bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 shadow-xs">
          <div className="flex items-center gap-3">
            <h2 className="text-sm md:text-base font-bold text-gray-800 tracking-tight">{getTabTitle()}</h2>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-green-50 text-green-700 text-[10px] font-bold rounded-full uppercase border border-green-200">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
              System Online
            </span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right hidden md:block">
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Pencadangan Otomatis</p>
              <p className="text-xs font-mono font-bold text-gray-600">Scheduled: 14:00</p>
            </div>
            
            <div className="h-8 w-[1px] bg-gray-200 hidden md:block"></div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => { setActiveTab('dashboard'); setEditQuestionId(null); }}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded transition"
              >
                Dashboard
              </button>
              <button 
                onClick={() => { setActiveTab('bank-soal'); setEditQuestionId(null); }}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition shadow-xs"
              >
                Kelola Bank Soal
              </button>
            </div>
          </div>
        </header>

        {/* INNER DYNAMIC PAGE CONTAINER */}
        <div className="flex-1 p-6 md:p-8 overflow-y-auto bg-[#F3F4F6] scrollbar-thin">
          
          {/* Render Form Pembuat Soal Khusus Jika Sedang Aktif */}
          {activeTab === 'bank-soal' && editQuestionId !== null ? (
            <InputSoalPage 
              editQuestionId={editQuestionId} 
              onNavigateBack={() => setEditQuestionId(null)} 
            />
          ) : activeTab === 'input-soal-new' ? (
            <InputSoalPage 
              editQuestionId={null} 
              onNavigateBack={() => setActiveTab('bank-soal')} 
            />
          ) : (
            <div className="animate-fade-in">
              {activeTab === 'dashboard' && <DashboardPage />}
              {activeTab === 'users' && <UsersPage />}
              {activeTab === 'admins' && <AdminsPage />}
              {activeTab === 'bank-soal' && (
                <BankSoalPage 
                  onNavigateToInputSoal={(qId) => {
                    if (qId) {
                      setEditQuestionId(qId);
                    } else {
                      setActiveTab('input-soal-new');
                    }
                  }} 
                />
              )}
              {activeTab === 'exam-builder' && <ExamBuilderPage />}
              {activeTab === 'import-soal' && <ImportSoalPage setActiveTab={setActiveTab} />}
              {activeTab === 'import-word' && <ImportWordPage />}
              {activeTab === 'import-excel' && <ImportExcelPage />}
              {activeTab === 'scheduling' && <SchedulingPage />}
              {activeTab === 'bulk-selection' && <BulkSelectionPage />}
              {activeTab === 'koreksi' && <KoreksiUjianPage />}
              {activeTab === 'monitoring' && <MonitoringPage />}
              {activeTab === 'announcements' && <AnnouncementPage />}
              {activeTab === 'logs' && <LogsPage />}
              {activeTab === 'settings' && <SettingsPage />}
              {activeTab === 'login-settings' && <LoginSettingsPanel />}
              {activeTab === 'media-test' && <MediaTestPage />}
            </div>
          )}

        </div>

        {/* FOOTER: Standard Professional Tech & Corporate Info */}
        <footer className="h-10 bg-slate-900 border-t border-slate-800 text-gray-400 px-8 flex items-center justify-between shrink-0 select-none">
          <div className="flex gap-6 text-[10px] uppercase font-bold tracking-widest text-gray-500">
            <span className="text-blue-500 font-extrabold">v1.0.0 Stable</span>
            <span className="hidden sm:inline">Storage: 4.2GB / 15GB</span>
            <span className="hidden sm:inline">Latency: 48ms</span>
          </div>
          <p className="text-[10px] text-gray-500 font-medium font-sans">
            &copy; 2026 {cmsName} - Professional Assessment Engine
          </p>
        </footer>

      </main>

    </div>
  );
}

