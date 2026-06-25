/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bell, Send, CheckCircle2, ShieldAlert } from 'lucide-react';

interface NotificationAlert {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'broadcast';
  timestamp: string;
}

export default function NotificationPage() {
  const [alerts, setAlerts] = useState<NotificationAlert[]>([
    {
      id: 'N1',
      title: 'Pelaksanaan Ujian Tengah Semester',
      message: 'Ujian TIK paket Dasar akan dilaksanakan serentak jam 08.00 WIB.',
      type: 'broadcast',
      timestamp: new Date().toLocaleTimeString()
    },
    {
      id: 'N2',
      title: 'Pemeliharaan Server Berkala',
      message: 'Koneksi database Google Sheets akan dioptimalkan malam ini.',
      type: 'info',
      timestamp: 'Kemarin'
    }
  ]);

  const [title, setTitle] = useState('');
  const [msg, setMsg] = useState('');
  const [type, setType] = useState<'info' | 'warning' | 'broadcast'>('broadcast');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !msg.trim()) return;

    const newAlert: NotificationAlert = {
      id: `N_${new Date().getTime()}`,
      title,
      message: msg,
      type,
      timestamp: new Date().toLocaleTimeString()
    };

    setAlerts([newAlert, ...alerts]);
    setTitle('');
    setMsg('');
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Kirim Notifikasi & Broadcast</h1>
        <p className="text-sm text-gray-500">Kirimkan pengumuman langsung (real-time popups) atau peringatan sistem ke layar pengerjaan ujian peserta.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white border border-gray-200 rounded-2xl p-5 shadow-xs">
          <span className="block font-bold text-slate-600 uppercase tracking-wide text-[9px] font-mono mb-4">// Form Pembuatan Broadcast</span>
          
          <form onSubmit={handleSend} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-gray-500 uppercase tracking-wider text-[8px] mb-1">Judul Pesan</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Perhatian Waktu Ujian"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 outline-none transition bg-white"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-gray-500 uppercase tracking-wider text-[8px] mb-1">Jenis Notifikasi</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 outline-none transition bg-white"
              >
                <option value="broadcast">Pemberitahuan Umum (Broadcast)</option>
                <option value="info">Informasi Teknis (Info)</option>
                <option value="warning">Peringatan Keras (Warning)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-500 uppercase tracking-wider text-[8px] mb-1">Isi Pesan Siaran</label>
              <textarea
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                rows={4}
                placeholder="Tuliskan petunjuk atau detail pesan Anda..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 outline-none transition bg-white"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition active:scale-95 cursor-pointer"
            >
              <Send size={13} />
              Kirim Siaran Sekarang
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <span className="block font-bold text-slate-600 uppercase tracking-wide text-[9px] font-mono">// Riwayat Pemberitahuan Aktif</span>
          
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div key={alert.id} className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs flex items-start gap-3.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  alert.type === 'warning' ? 'bg-red-50 text-red-600' : alert.type === 'info' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  <Bell size={16} />
                </div>
                <div className="flex-1 leading-tight">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">{alert.title}</h4>
                    <span className="text-[9px] text-gray-400 font-mono">{alert.timestamp}</span>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed font-medium">{alert.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
