/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Music, Upload, X, Volume2 } from 'lucide-react';

interface AudioUploaderProps {
  onUploadSuccess: (url: string) => void;
  onClear: () => void;
  currentUrl?: string;
}

export default function AudioUploader({ onUploadSuccess, onClear, currentUrl }: AudioUploaderProps) {
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    // Simulasikan unggahan media
    setTimeout(() => {
      // Buat object URL lokal untuk simulasi pemutaran audio
      const objectUrl = URL.createObjectURL(file);
      onUploadSuccess(objectUrl);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="border border-dashed border-gray-200 rounded-xl p-4 bg-white shadow-xs">
      <span className="block font-bold text-slate-600 uppercase tracking-wide text-[9px] font-mono mb-2">
        // Lampiran Berkas Audio (Listening Section)
      </span>
      
      {currentUrl ? (
        <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-100 rounded-lg">
          <div className="flex items-center gap-3">
            <Volume2 className="text-blue-600" size={16} />
            <div className="leading-none">
              <p className="text-xs font-bold text-slate-700">Listening_Audio.mp3</p>
              <p className="text-[9px] text-gray-400 font-semibold uppercase tracking-wider">Tersemat dalam soal</p>
            </div>
          </div>
          <button
            onClick={onClear}
            className="p-1 rounded bg-white border border-red-100 text-red-500 hover:bg-red-50 transition cursor-pointer"
          >
            <X size={12} />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center py-6 cursor-pointer hover:bg-slate-50 border border-dashed border-gray-300 rounded-lg transition">
          <Music size={24} className="text-gray-400 mb-1.5" />
          <p className="text-xs font-semibold text-slate-700">Pilih Berkas Audio</p>
          <p className="text-[9px] text-gray-400 tracking-wider uppercase mt-0.5">Format: MP3 / WAV (Max 5MB)</p>
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}
