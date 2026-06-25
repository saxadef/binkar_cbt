/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Trash, RefreshCcw, AlertTriangle } from 'lucide-react';

interface TrashItem {
  id: string;
  name: string;
  type: string;
  deletedAt: string;
}

export default function TrashPage() {
  const [items, setItems] = useState<TrashItem[]>([
    { id: 'Q_11', name: 'Soal: Sebutkan dasar negara Indonesia...', type: 'Butir Soal', deletedAt: '1 jam yang lalu' },
    { id: 'U_92', name: 'Peserta: John Doe (NIS102)', type: 'Akun Peserta', deletedAt: 'Kemarin' }
  ]);

  const handleRestore = (id: string) => {
    setItems(items.filter(item => item.id !== id));
    alert('Item berhasil dikembalikan ke daftar aktif!');
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-4">
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Tempat Sampah (Recycle Bin)</h1>
        <p className="text-sm text-gray-500">Pulihkan data butir soal atau informasi akun peserta yang tidak sengaja terhapus dalam waktu 30 hari.</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[9px] border-b border-gray-100">
            <tr>
              <th className="px-5 py-3">// Nama Item Terhapus</th>
              <th className="px-5 py-3">Tipe Data</th>
              <th className="px-5 py-3">Tanggal Penghapusan</th>
              <th className="px-5 py-3 text-center">Pulihkan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-slate-700">
            {items.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-gray-400 font-medium font-mono uppercase text-[10px]">
                  // Tempat sampah kosong.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-5 py-3.5 font-medium text-slate-800">{item.name}</td>
                  <td className="px-5 py-3.5 text-gray-500 font-bold font-mono text-[9px] uppercase">{item.type}</td>
                  <td className="px-5 py-3.5 text-gray-400">{item.deletedAt}</td>
                  <td className="px-5 py-3.5 text-center">
                    <button
                      onClick={() => handleRestore(item.id)}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 border border-blue-100 text-blue-600 rounded-lg hover:bg-blue-100 transition cursor-pointer text-[10px] font-bold uppercase tracking-wider"
                    >
                      <RefreshCcw size={11} />
                      Pulihkan
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
