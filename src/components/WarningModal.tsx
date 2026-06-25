/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldAlert, AlertOctagon } from 'lucide-react';

interface WarningModalProps {
  isOpen: boolean;
  violationsCount: number;
  reason: string;
  onClose: () => void;
}

export default function WarningModal({ isOpen, violationsCount, reason, onClose }: WarningModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-red-950/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 border-2 border-red-200 shadow-2xl relative animate-in fade-in zoom-in duration-200">
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-full bg-red-50 border-2 border-red-100 flex items-center justify-center text-red-600 mb-4 shrink-0 animate-bounce">
            <AlertOctagon size={26} />
          </div>
          
          <h3 className="text-sm font-black text-red-600 tracking-tight uppercase mb-1">⚠️ Peringatan Anti-Cheat</h3>
          <p className="text-[10px] font-bold px-2 py-0.5 bg-red-50 border border-red-100 rounded text-red-700 font-mono uppercase tracking-wider mb-3">
            Skor Pelanggaran: {violationsCount} / 3
          </p>
          
          <p className="text-xs text-slate-600 leading-relaxed font-bold mb-1">Tindakan tidak wajar terdeteksi:</p>
          <p className="text-xs font-mono bg-slate-50 border border-gray-100 rounded-lg p-2.5 text-slate-500 w-full mb-5 select-none leading-normal">
            "{reason}"
          </p>
          
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider leading-relaxed mb-6">
            Perhatian: Jika Anda melanggar sebanyak 3 kali, Anda akan langsung DIDISKUALIFIKASI otomatis dari sesi ujian ini.
          </p>
          
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white border border-red-700 rounded-xl text-xs font-bold cursor-pointer transition active:scale-95"
          >
            Saya Mengerti & Kembali Ujian
          </button>
        </div>
      </div>
    </div>
  );
}
