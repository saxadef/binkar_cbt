/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle, AlertCircle, ArrowLeft, Trophy } from 'lucide-react';

interface ResultPageProps {
  score: number;
  totalQuestions: number;
  correctCount: number;
  onBack: () => void;
}

export default function ResultPage({ score, totalQuestions, correctCount, onBack }: ResultPageProps) {
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const isPassed = score >= 70; // Standar KKM

  return (
    <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-2xl p-6 text-center space-y-6 shadow-md animate-in fade-in duration-200">
      <div className="flex flex-col items-center">
        <div className={`w-14 h-14 rounded-full flex items-center justify-center border-2 mb-4 shrink-0 ${
          isPassed ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-red-50 border-red-100 text-red-600'
        }`}>
          {isPassed ? <CheckCircle size={28} /> : <AlertCircle size={28} />}
        </div>
        
        <h2 className="text-sm font-black tracking-tight text-slate-800 uppercase">Ujian Selesai Dikirimkan</h2>
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Hasil Penilaian Sementara</p>
      </div>

      <div className="bg-slate-50 border border-gray-100 rounded-2xl p-5 space-y-3">
        <div className="flex justify-between items-center text-xs">
          <span className="text-gray-500 font-medium">Skor Akhir Anda</span>
          <span className="font-mono font-black text-slate-800 text-lg">{score}</span>
        </div>
        <div className="flex justify-between items-center text-xs">
          <span className="text-gray-500 font-medium">Persentase Akurasi</span>
          <span className="font-mono font-bold text-slate-700">{percentage}%</span>
        </div>
        <div className="flex justify-between items-center text-xs">
          <span className="text-gray-500 font-medium">Kriteria Kelulusan (KKM)</span>
          <span className="font-mono font-bold text-slate-700">70</span>
        </div>
        <div className="border-t border-gray-200 pt-3 flex justify-between items-center text-xs">
          <span className="text-gray-500 font-medium">Status</span>
          <span className={`font-black uppercase text-[10px] px-2 py-0.5 rounded ${
            isPassed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
          }`}>
            {isPassed ? 'LULUS' : 'REMEDIAL'}
          </span>
        </div>
      </div>

      <button
        onClick={onBack}
        className="w-full flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition cursor-pointer active:scale-95 text-xs shadow-md"
      >
        <ArrowLeft size={13} />
        Kembali ke Beranda
      </button>
    </div>
  );
}
