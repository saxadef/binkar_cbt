
import React from 'react';

interface ImportSoalPageProps {
  setActiveTab: (tab: string) => void;
}

export default function ImportSoalPage({ setActiveTab }: ImportSoalPageProps) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800">Pusat Impor Soal</h1>
      <p className="text-gray-600">Pilih metode impor soal:</p>
      <div className="mt-4 flex gap-4">
        <button 
          onClick={() => setActiveTab('import-word')}
          className="px-4 py-2 bg-blue-500 text-white rounded cursor-pointer"
        >
          Impor Word
        </button>
        <button 
          onClick={() => setActiveTab('import-excel')}
          className="px-4 py-2 bg-green-500 text-white rounded cursor-pointer"
        >
          Impor Excel
        </button>
      </div>
    </div>
  );
}
