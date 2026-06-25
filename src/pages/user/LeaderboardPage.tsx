/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trophy, Award, Medal } from 'lucide-react';

interface LeaderboardItem {
  rank: number;
  name: string;
  score: number;
  pkgName: string;
}

export default function LeaderboardPage() {
  const ranks: LeaderboardItem[] = [
    { rank: 1, name: 'Siti Aminah', score: 98, pkgName: 'Paket Dasar TIK' },
    { rank: 2, name: 'Budi Santoso', score: 92, pkgName: 'Paket Dasar TIK' },
    { rank: 3, name: 'Diana Rose', score: 88, pkgName: 'Paket Dasar TIK' }
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Papan Peringkat (Leaderboard)</h1>
        <p className="text-sm text-gray-500">Peringkat prestasi kumulatif teratas peserta ujian LPKB BINA KARYA.</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs max-w-xl">
        <div className="p-4 bg-slate-50 border-b border-gray-100 flex items-center gap-2">
          <Trophy className="text-amber-500 animate-pulse" size={16} />
          <span className="font-bold text-slate-700 text-xs">Peringkat 3 Teratas</span>
        </div>

        <div className="divide-y divide-gray-100">
          {ranks.map((item) => (
            <div key={item.rank} className="p-4 flex items-center justify-between hover:bg-slate-50/30 transition">
              <div className="flex items-center gap-3.5">
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs ${
                  item.rank === 1 ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                  item.rank === 2 ? 'bg-slate-100 text-slate-700 border border-slate-200' :
                  'bg-orange-100 text-orange-700 border border-orange-200'
                }`}>
                  {item.rank}
                </span>
                <div className="leading-tight">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight mb-0.5">{item.name}</h4>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">{item.pkgName}</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Medal size={14} className="text-amber-500" />
                <span className="font-mono font-black text-slate-800 text-xs">{item.score} Poin</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
