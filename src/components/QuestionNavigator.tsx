/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Question } from '../types';

interface QuestionNavigatorProps {
  questions: Question[];
  currentIdx: number;
  selectedAnswers: Record<string, string[]>;
  reviewFlags: Record<string, boolean>;
  onNavigate: (idx: number) => void;
}

export default function QuestionNavigator({ questions, currentIdx, selectedAnswers, reviewFlags, onNavigate }: QuestionNavigatorProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
      <span className="block font-bold text-slate-600 uppercase tracking-wide text-[9px] font-mono mb-3 border-b border-gray-100 pb-2">
        // Peta Navigasi Soal
      </span>
      
      <div className="grid grid-cols-5 gap-2">
        {questions.map((q, idx) => {
          const qId = q.questionId;
          const isCurrent = idx === currentIdx;
          const isAnswered = selectedAnswers[qId] && selectedAnswers[qId].length > 0 && selectedAnswers[qId][0] !== '';
          const isReview = reviewFlags[qId] === true;

          // Hitung warna latar belakang nomor
          let btnClass = 'bg-slate-50 border-gray-200 text-slate-600 hover:bg-slate-100';
          if (isCurrent) {
            btnClass = 'bg-blue-600 border-blue-700 text-white font-black shadow-md shadow-blue-500/10 ring-2 ring-blue-100';
          } else if (isReview) {
            btnClass = 'bg-amber-400 border-amber-500 text-slate-900 font-bold';
          } else if (isAnswered) {
            btnClass = 'bg-emerald-500 border-emerald-600 text-white font-bold';
          }

          return (
            <button
              key={idx}
              onClick={() => onNavigate(idx)}
              className={`w-10 h-10 rounded-xl border flex items-center justify-center font-bold text-xs cursor-pointer transition active:scale-90 ${btnClass}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Legenda Indikator */}
      <div className="mt-5 pt-4 border-t border-gray-100 grid grid-cols-2 gap-2 text-[10px] text-gray-500 font-semibold uppercase tracking-wider">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-blue-600 border border-blue-700 rounded-md shrink-0"></span>
          <span>Aktif</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-emerald-500 border border-emerald-600 rounded-md shrink-0"></span>
          <span>Selesai</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-amber-400 border border-amber-500 rounded-md shrink-0"></span>
          <span>Ragu-ragu</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 bg-slate-50 border border-gray-200 rounded-md shrink-0"></span>
          <span>Belum isi</span>
        </div>
      </div>
    </div>
  );
}
