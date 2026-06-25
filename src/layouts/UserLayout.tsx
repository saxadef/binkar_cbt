/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LogOut, GraduationCap, Clock } from 'lucide-react';

interface UserLayoutProps {
  children: React.ReactNode;
  cmsName: string;
  userName: string;
  onLogout: () => void;
}

export default function UserLayout({ children, cmsName, userName, onLogout }: UserLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F3F4F6] text-slate-800 flex flex-col text-xs font-sans overflow-hidden">
      
      {/* HEADER PANEL */}
      <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-3">
          <img 
            src="/assets/logo/BKLogo.png" 
            alt="LPKB BINA KARYA Logo" 
            className="w-10 h-10 object-contain rounded-lg border border-gray-100 shadow-xs bg-white p-0.5"
            referrerPolicy="no-referrer"
          />
          <div>
            <h1 className="text-sm font-black text-slate-800 tracking-tight uppercase">{cmsName}</h1>
            <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Computer Based Test (CBT) Portal</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right leading-tight hidden sm:block">
            <p className="text-[11px] font-bold text-slate-700">{userName}</p>
            <p className="text-[9px] text-gray-400 font-semibold uppercase tracking-wider">Peserta Ujian</p>
          </div>
          
          <button 
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 rounded text-xs font-bold cursor-pointer transition active:scale-95"
          >
            <LogOut size={13} />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </header>

      {/* DYNAMIC SCROLL CONTAINER */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>

    </div>
  );
}
