/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Question } from '../types';

interface QuestionCardProps {
  question: Question;
  number: number;
  userAnswer?: string[];
  onChangeAnswer: (ans: string[]) => void;
}

export default function QuestionCard({ question, number, userAnswer = [], onChangeAnswer }: QuestionCardProps) {
  const { type, text, options, mediaUrl } = question;

  // Render opsi jawaban untuk Pilihan Ganda (Single Choice) atau Benar/Salah (True/False)
  const renderSingleChoice = () => {
    return (
      <div className="space-y-2 mt-4">
        {options.map((option, idx) => {
          const char = String.fromCharCode(65 + idx); // A, B, C, D...
          const isSelected = userAnswer[0] === option;
          
          return (
            <button
              key={idx}
              onClick={() => onChangeAnswer([option])}
              className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-medium flex items-center gap-3 cursor-pointer transition active:scale-[0.99] ${
                isSelected 
                  ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm' 
                  : 'bg-white border-gray-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold border shrink-0 text-[11px] ${
                isSelected 
                  ? 'bg-blue-600 border-blue-700 text-white' 
                  : 'bg-slate-50 border-gray-200 text-slate-500'
              }`}>
                {char}
              </span>
              <span>{option}</span>
            </button>
          );
        })}
      </div>
    );
  };

  // Render opsi jawaban untuk Pilihan Ganda Kompleks (Multi Answer)
  const renderMultiChoice = () => {
    return (
      <div className="space-y-2 mt-4">
        {options.map((option, idx) => {
          const char = String.fromCharCode(65 + idx);
          const isSelected = userAnswer.includes(option);
          
          const handleToggle = () => {
            if (isSelected) {
              onChangeAnswer(userAnswer.filter(item => item !== option));
            } else {
              onChangeAnswer([...userAnswer, option]);
            }
          };

          return (
            <button
              key={idx}
              onClick={handleToggle}
              className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-medium flex items-center gap-3 cursor-pointer transition active:scale-[0.99] ${
                isSelected 
                  ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-sm' 
                  : 'bg-white border-gray-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className={`w-6 h-6 rounded-md flex items-center justify-center font-bold border shrink-0 text-[11px] ${
                isSelected 
                  ? 'bg-blue-600 border-blue-700 text-white' 
                  : 'bg-slate-50 border-gray-200 text-slate-500'
              }`}>
                {char}
              </span>
              <span className="flex-1">{option}</span>
              <input 
                type="checkbox" 
                checked={isSelected} 
                onChange={() => {}} // di-handle oleh tombol induk
                className="w-3.5 h-3.5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
              />
            </button>
          );
        })}
      </div>
    );
  };

  // Render input jawaban untuk Isian Singkat atau Esai
  const renderTextInput = (isEssay: boolean) => {
    return (
      <div className="mt-4">
        <label className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2 font-mono">// Lembar Jawaban User:</label>
        {isEssay ? (
          <textarea
            value={userAnswer[0] || ''}
            onChange={(e) => onChangeAnswer([e.target.value])}
            rows={6}
            placeholder="Ketikkan lembar jawaban esai Anda secara lengkap dan objektif di sini..."
            className="w-full p-4 border border-gray-200 rounded-xl text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition leading-relaxed shadow-xs"
          />
        ) : (
          <input
            type="text"
            value={userAnswer[0] || ''}
            onChange={(e) => onChangeAnswer([e.target.value])}
            placeholder="Masukkan jawaban singkat Anda di sini..."
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition shadow-xs"
          />
        )}
      </div>
    );
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm relative">
      {/* Soal Meta */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
        <span className="text-xs font-black text-slate-800 uppercase tracking-tight">Soal Nomor {number}</span>
        <span className="text-[10px] font-bold px-2.5 py-0.5 bg-slate-100 text-slate-600 rounded-full font-mono uppercase tracking-wider">{type}</span>
      </div>

      {/* Media Ilustrasi */}
      {mediaUrl && (
        <div className="mb-4 rounded-xl overflow-hidden bg-slate-50 border border-gray-200 p-2 max-w-md mx-auto">
          <img src={mediaUrl} alt="Ilustrasi Soal" className="max-h-56 mx-auto object-contain" />
        </div>
      )}

      {/* Konten Soal */}
      <div 
        className="text-[13px] text-slate-800 leading-relaxed font-medium"
        dangerouslySetInnerHTML={{ __html: text }}
      />

      {/* Input Jawaban Berdasarkan Jenis */}
      {type === 'MCQ' || type === 'TF' ? renderSingleChoice() : null}
      {type === 'MA' ? renderMultiChoice() : null}
      {type === 'SA' || type === 'ESSAY' ? renderTextInput(type === 'ESSAY') : null}
    </div>
  );
}
