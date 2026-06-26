/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { parseExcelQuestions } from '../../modules/parser/excelParser';
import { questionService, packageService } from '../../services/api';
import { QuestionPackage } from '../../types';
import { FileSpreadsheet, Upload, Check, AlertTriangle } from 'lucide-react';

export default function ImportExcelPage() {
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [selectedPkgId, setSelectedPkgId] = useState('');
  const [inputText, setInputText] = useState('');
  const [report, setReport] = useState<{ success: boolean; count: number } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    packageService.getPackages().then((data) => {
      setPackages(data);
      if (data.length > 0) setSelectedPkgId(data[0].packageId);
    });
  }, []);

  const handleImport = async () => {
    setError('');
    setReport(null);

    if (!selectedPkgId) {
      setError('Harap buat atau pilih paket soal tujuan terlebih dahulu.');
      return;
    }

    if (!inputText.trim()) {
      setError('Silakan tempel baris data Excel Anda di kotak bawah.');
      return;
    }

    try {
      const lines = inputText.split('\n');
      const rows = lines.map(line => {
        if (line.includes('\t')) {
          return line.split('\t');
        }
        return line.split(',');
      });

      // Sisipkan baris header kosong di awal agar sejajar dengan asumsi indeks parseExcelQuestions
      rows.unshift([]); 

      const parsed = parseExcelQuestions(rows);
      if (parsed.questions.length === 0) {
        setError('Gagal membaca data Excel. Periksa kembali struktur pemisah kolom (TAB atau Koma).');
        return;
      }

      // Simpan butir soal ke database
      for (const q of parsed.questions) {
        q.packageIds = [selectedPkgId];
        await questionService.createQuestion(q);
      }

      setReport({ success: true, count: parsed.questions.length });
      setInputText('');
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan hasil impor soal.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Impor Soal via Template Excel (.xlsx / .csv)</h1>
        <p className="text-sm text-gray-500">Impor bank soal secara massal dari lembar lajur Microsoft Excel atau Google Sheets secara terstruktur.</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4 shadow-xs">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl px-4 py-2.5 flex items-start gap-2 animate-pulse">
            <AlertTriangle size={15} className="text-red-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {report && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl px-4 py-2.5 space-y-1">
            <p className="font-bold flex items-center gap-1.5 text-emerald-950">
              <Check size={15} />
              Berhasil Mengimpor Data Excel!
            </p>
            <p>Sebanyak <strong className="text-emerald-950">{report.count} butir soal</strong> telah sukses diurai dan terdaftar ke dalam Bank Soal secara massal.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">// Paket Soal Tujuan</label>
            <select
              value={selectedPkgId}
              onChange={(e) => setSelectedPkgId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-blue-600 transition bg-white"
            >
              {packages.map(pkg => (
                <option key={pkg.packageId} value={pkg.packageId}>{pkg.name} ({pkg.category})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-slate-50 rounded-xl p-4 border border-gray-100 text-[11px] text-gray-500 leading-relaxed space-y-1">
          <p className="font-bold text-slate-700 uppercase tracking-wider">// Aturan Format Penulisan Kolom Excel:</p>
          <p>Susunlah kolom di program spreadsheet Anda berurutan sebagai berikut:</p>
          <p className="font-mono text-[10px] text-amber-600 font-bold bg-white p-2.5 rounded border border-gray-200 select-none">
            Jenis_Soal [TAB] Teks_Soal [TAB] Pilihan_A [TAB] Pilihan_B [TAB] Pilihan_C [TAB] Pilihan_D [TAB] Kunci_Jawaban
          </p>
          <p className="italic text-[10px]">• Jenis_Soal diisi: MCQ (Pilihan Ganda), TF (Benar/Salah), atau SA (Isian Singkat).</p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">// Tempel Baris Salinan Spreadsheet Anda</label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={10}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-xs font-mono focus:ring-1 focus:ring-blue-600 transition shadow-xs leading-relaxed"
            placeholder="MCQ[TAB]Berapakah 5+5?[TAB]8[TAB]9[TAB]10[TAB]11[TAB]10&#10;TF[TAB]Pancasila adalah dasar negara Indonesia.[TAB]Benar[TAB]Salah[TAB][TAB][TAB]Benar"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleImport}
            className="flex items-center gap-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-xl shadow-md cursor-pointer transition active:scale-95"
          >
            <Upload size={14} />
            Proses Draft Impor Excel
          </button>
        </div>
      </div>
    </div>
  );
}
