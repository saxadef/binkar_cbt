/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertCircle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
}

export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel, confirmText = "Ya, Lanjutkan", cancelText = "Batal" }: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 border border-gray-100 shadow-2xl relative animate-in fade-in zoom-in duration-200">
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4 shrink-0">
            <AlertCircle size={22} />
          </div>
          
          <h3 className="text-sm font-black text-slate-800 tracking-tight uppercase mb-2">{title}</h3>
          <p className="text-xs text-slate-500 leading-relaxed font-medium mb-6">{message}</p>
          
          <div className="flex items-center gap-2.5 w-full">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2 border border-gray-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold cursor-pointer transition active:scale-95"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white border border-blue-700 rounded-xl text-xs font-bold cursor-pointer transition active:scale-95"
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
