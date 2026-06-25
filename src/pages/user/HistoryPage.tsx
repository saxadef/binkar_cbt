/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, Award, CheckCircle } from 'lucide-react';

interface HistoryItem {
  id: string;
  examName: string;
  date: string;
  score: number;
  status: string;
}

export default function HistoryPage() {
  const history: HistoryItem[] = [
    { id: 'H1', examName: 'Ujian Harian TIK Paket A', date: '24 Juni 2026', score: 85, status: 'LULUS' },
    { id: 'H2', examName: 'Try Out Ujian Mandiri TIK', date: '20 Juni 2026', score: 78, status: 'LULUS' }
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Riwayat Ujian Anda</h1>
        <p className="text-sm text-gray-500">Daftar rekam jejak pelaksanaan ujian beserta rincian akumulasi nilai KKM Anda.</p>
      </div>

      <div className="space-y-4">
        {history.map((item) => (
          <div key={item.id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                <Calendar size={18} />
              </div>
              <div className="leading-tight">
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-tight mb-1">{item.examName}</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{item.date}</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-right leading-tight">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Skor Akhir</p>
                <p className="text-sm font-black text-slate-800 font-mono">{item.score}</p>
              </div>
              <span className="text-[9px] font-black uppercase px-2.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 flex items-center gap-1">
                <CheckCircle size={10} />
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
