/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Image as ImageIcon, Upload, X } from 'lucide-react';

interface ImageUploaderProps {
  onUploadSuccess: (url: string) => void;
  onClear: () => void;
  currentUrl?: string;
}

export default function ImageUploader({ onUploadSuccess, onClear, currentUrl }: ImageUploaderProps) {
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    // Simulasikan unggahan media
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onUploadSuccess(event.target.result as string);
      }
      setLoading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="border border-dashed border-gray-200 rounded-xl p-4 bg-white shadow-xs">
      <span className="block font-bold text-slate-600 uppercase tracking-wide text-[9px] font-mono mb-2">
        // Lampiran Ilustrasi Gambar
      </span>
      
      {currentUrl ? (
        <div className="relative border border-gray-200 rounded-lg overflow-hidden bg-slate-50 p-2 group">
          <img src={currentUrl} alt="Ilustrasi Soal" className="max-h-40 mx-auto object-contain rounded" />
          <button
            onClick={onClear}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-red-600 border border-red-700 text-white hover:bg-red-700 transition cursor-pointer shadow-md"
          >
            <X size={12} />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center py-6 cursor-pointer hover:bg-slate-50 border border-dashed border-gray-300 rounded-lg transition">
          <ImageIcon size={24} className="text-gray-400 mb-1.5" />
          <p className="text-xs font-semibold text-slate-700">Pilih Gambar Ilustrasi</p>
          <p className="text-[9px] text-gray-400 tracking-wider uppercase mt-0.5">Format: JPG / PNG (Max 2MB)</p>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}
