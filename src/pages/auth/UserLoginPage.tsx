/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { authService } from '../../services/api';
import { getCmsSettings } from '../../config/cms';
import { LogIn, AlertTriangle } from 'lucide-react';

interface UserLoginPageProps {
  onLoginSuccess: (token: string) => void;
  onNavigateToAdminLogin: () => void;
}

export default function UserLoginPage({ onLoginSuccess, onNavigateToAdminLogin }: UserLoginPageProps) {
  const [settings, setSettings] = useState<any>(() => getCmsSettings());
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const loadSettings = () => {
      setSettings(getCmsSettings());
    };
    loadSettings();
    window.addEventListener('cms_settings_updated', loadSettings);
    return () => {
      window.removeEventListener('cms_settings_updated', loadSettings);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const uName = username.trim().toLowerCase();

    // Blokir reserved names
    if (['admin', 'root', 'staff', 'instructor', 'system'].includes(uName)) {
      setErrorMessage('Akses Ditolak: Username ini dilarang oleh aturan keamanan sistem.');
      setLoading(false);
      return;
    }

    try {
      const { token } = await authService.loginUser(uName, password);
      onLoginSuccess(token);
    } catch (err: any) {
      setErrorMessage(err.message || `Login gagal. Periksa kembali Username dan Password Anda.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-4 text-xs font-sans">
      <div className="max-w-md w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden transition-all duration-200">
        
        {/* TOP ACCENT */}
        <div className="bg-blue-600 h-1.5 w-full"></div>

        {/* LOGO & TITLE */}
        <div className="p-6 text-center space-y-2 border-b border-gray-100 bg-gray-50/50">
          <div className="flex justify-center">
            <img 
              src={settings?.websiteLogo || "/assets/logo/BKLogo.png"} 
              alt={`${settings?.brandText || 'LPKB BINA KARYA'} Logo`} 
              className="w-16 h-16 object-contain rounded-2xl border border-gray-150 p-1 bg-white shadow-md shadow-blue-50/50"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h2 className={`${settings?.brandTextSize || 'text-sm md:text-base'} font-black tracking-tight uppercase ${settings?.brandTextColor || 'text-slate-800'}`}>
              {settings?.brandText || 'LPKB BINA KARYA'}
            </h2>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              {settings?.studentLoginTitle || 'Gateway Peserta Ujian'}
            </p>
          </div>
        </div>

        {/* FORM LOGIN */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-lg flex items-start gap-2 leading-relaxed">
              <AlertTriangle size={14} className="text-red-500 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide text-[9px]">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 font-mono font-bold text-slate-800 transition"
              placeholder="Masukkan username..."
              required
            />
          </div>

          <div className="animate-fade-in">
            <label className="block font-bold text-slate-600 mb-1.5 uppercase tracking-wide text-[9px]">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-slate-800 transition"
              placeholder="Masukkan password..."
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2.5 rounded-lg shadow-sm transition active:scale-98 disabled:opacity-50 cursor-pointer"
          >
            <LogIn size={14} />
            {loading ? 'Mengautentikasi...' : (settings?.studentLoginButtonText || 'Masuk Ruang Ujian')}
          </button>

          <div className="border-t border-gray-100 pt-4 flex flex-col gap-2 text-center">
            <button
              type="button"
              onClick={onNavigateToAdminLogin}
              className="text-[10px] text-gray-400 font-extrabold hover:text-blue-600 hover:underline cursor-pointer uppercase tracking-wider transition"
            >
              {settings?.adminGatewayButtonText || '⚙ Gateway Masuk Admin / Instruktur →'}
            </button>
            <p className="text-[10px] text-gray-400 font-medium leading-relaxed">
              {settings?.studentLoginFooterText || 'Gunakan perangkat stabil untuk memperlancar proses pengerjaan ujian.'}
            </p>
          </div>

        </form>

      </div>
    </div>
  );
}
