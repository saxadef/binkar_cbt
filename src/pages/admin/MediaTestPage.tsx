import React, { useState } from 'react';

export default function MediaTestPage() {
  const [url, setUrl] = useState('');

  return (
    <div className="p-6 bg-white rounded-lg shadow-sm border border-gray-200">
      <h2 className="text-xl font-bold mb-4">Uji Coba Tautan Media</h2>
      <div className="mb-4">
        <label className="block text-sm font-semibold mb-1">Masukkan URL Hasil Upload</label>
        <input 
          type="text" 
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full border border-gray-300 p-2 rounded-lg"
          placeholder="https://drive.google.com/uc?export=..."
        />
      </div>

      <div className="grid grid-cols-2 gap-6 mt-6">
        <div className="border border-gray-300 p-4 rounded-lg bg-gray-50">
          <h3 className="font-bold text-sm mb-2 text-center text-gray-700">Test Sebagai Gambar (img)</h3>
          {url ? (
            <img 
              src={url} 
              alt="Test Media" 
              className="max-w-full h-auto mx-auto rounded border border-gray-200" 
              referrerPolicy="no-referrer"
            />
          ) : (
            <p className="text-xs text-gray-500 text-center">Menunggu URL...</p>
          )}
        </div>

        <div className="border border-gray-300 p-4 rounded-lg bg-gray-50">
          <h3 className="font-bold text-sm mb-2 text-center text-gray-700">Test Sebagai Audio (audio)</h3>
          {url ? (
            <audio 
              src={url} 
              controls 
              className="w-full"
            />
          ) : (
            <p className="text-xs text-gray-500 text-center">Menunggu URL...</p>
          )}
        </div>
      </div>
    </div>
  );
}
