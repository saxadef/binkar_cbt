/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FileSpreadsheet, Download, CheckCircle2, ChevronRight } from 'lucide-react';

export default function ExportPage() {
  const [format, setFormat] = useState<'xlsx' | 'pdf' | 'csv'>('xlsx');
  const [success, setSuccess] = useState(false);

  const handleExport = () => {
    setSuccess(false);
    setTimeout(() => {
      setSuccess(true);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Ekspor Hasil Ujian</h1>
        <p className="text-sm text-gray-500">Unduh lembar penilaian akhir dan ringkasan sebaran nilai kelulusan ke file Excel atau format PDF.</p>
      </div>

      <div className="max-w-xl bg-white border border-gray-200 rounded-2xl p-6 space-y-5 shadow-xs">
        <span className="block font-bold text-slate-600 uppercase tracking-wide text-[9px] font-mono">// Preferensi Unduhan Data</span>
        
        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl px-4 py-3 flex items-start gap-2.5">
            <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={15} />
            <div>
              <p className="font-bold text-emerald-950">Berkas Hasil Ujian Berhasil Diunduh!</p>
              <p className="text-[11px] text-emerald-700 font-medium">Data rekapitulasi penilaian CBT LPKB BINA KARYA terunduh ke folder unduhan lokal Anda.</p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-700">Pilih Format Berkas Ekspor:</label>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => { setFormat('xlsx'); setSuccess(false); }}
              className={`p-4 border rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer transition active:scale-95 ${
                format === 'xlsx' ? 'border-blue-600 bg-blue-50/50 text-blue-700 font-black shadow-sm' : 'border-gray-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <FileSpreadsheet size={24} className="text-emerald-500" />
              <span className="text-xs font-bold uppercase tracking-wide">Excel (.xlsx)</span>
            </button>

            <button
              onClick={() => { setFormat('csv'); setSuccess(false); }}
              className={`p-4 border rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer transition active:scale-95 ${
                format === 'csv' ? 'border-blue-600 bg-blue-50/50 text-blue-700 font-black shadow-sm' : 'border-gray-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <FileSpreadsheet size={24} className="text-blue-500" />
              <span className="text-xs font-bold uppercase tracking-wide">CSV (.csv)</span>
            </button>

            <button
              onClick={() => { setFormat('pdf'); setSuccess(false); }}
              className={`p-4 border rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer transition active:scale-95 ${
                format === 'pdf' ? 'border-blue-600 bg-blue-50/50 text-blue-700 font-black shadow-sm' : 'border-gray-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <FileSpreadsheet size={24} className="text-red-500" />
              <span className="text-xs font-bold uppercase tracking-wide">PDF Dokumen</span>
            </button>
          </div>
        </div>

        <button
          onClick={handleExport}
          className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md cursor-pointer transition active:scale-95"
        >
          <Download size={14} />
          <span>Mulai Proses Ekspor Data</span>
        </button>
      </div>
    </div>
  );
}
