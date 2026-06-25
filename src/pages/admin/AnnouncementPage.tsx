/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { announcementService } from '../../services/api';
import { Announcement } from '../../types';
import { Plus, Trash2, Megaphone, Calendar, CheckCircle, X, AlertTriangle } from 'lucide-react';

export default function AnnouncementPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  // States Form Modal
  const [showModal, setShowModal] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const data = await announcementService.getAnnouncements();
      setAnnouncements(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formTitle.trim() || !formContent.trim()) {
      setErrorMessage('Judul dan isi pengumuman tidak boleh kosong.');
      return;
    }

    try {
      await announcementService.createAnnouncement({
        title: formTitle,
        content: `<p>${formContent.replace(/\n/g, '<br />')}</p>`,
        active: true
      });
      setShowModal(false);
      loadAnnouncements();
    } catch (err) {
      setErrorMessage('Gagal memposting pengumuman.');
    }
  };

  const handleDeleteAnnouncement = async (id: string, title: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus pengumuman: "${title}"?`)) {
      try {
        await announcementService.deleteAnnouncement(id);
        loadAnnouncements();
      } catch (e) {
        alert('Gagal menghapus pengumuman.');
      }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Announcement Bulletins (Pengumuman Peserta)</h1>
          <p className="text-sm text-gray-500">Keluarkan maklumat, aturan ujian, atau informasi penting yang tampil di laman dashboard peserta.</p>
        </div>
        <button
          onClick={() => {
            setFormTitle('');
            setFormContent('');
            setErrorMessage('');
            setShowModal(true);
          }}
          className="flex items-center gap-1.5 text-xs font-semibold text-white bg-amber-500 hover:bg-amber-600 px-3.5 py-2 rounded-lg shadow-xs transition"
        >
          <Plus size={14} />
          Terbitkan Pengumuman Baru
        </button>
      </div>

      {/* LIST BOARD */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-10 text-gray-400 text-xs">Sedang memproses maklumat pengumuman...</div>
        ) : announcements.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl py-12 text-center text-xs text-gray-400">
            Belum ada pengumuman peserta yang diterbitkan saat ini.
          </div>
        ) : (
          announcements.map((ann) => (
            <div key={ann.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-amber-200 transition space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-amber-50 border border-amber-100 rounded-lg text-amber-500">
                      <Megaphone size={16} />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800 text-sm">{ann.title}</h3>
                      <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                        <Calendar size={11} />
                        Diterbitkan pada: {new Date(ann.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteAnnouncement(ann.id, ann.title)}
                    className="p-1 text-gray-400 hover:text-red-500 rounded transition"
                    title="Hapus Maklumat"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="text-gray-600 text-xs prose max-w-none border-l-2 border-amber-200 pl-3 py-1 bg-amber-50/20 rounded-r-lg">
                  <div dangerouslySetInnerHTML={{ __html: ann.content }} />
                </div>
              </div>

              <div className="flex justify-end text-[10px] text-gray-400 font-mono">
                ID Pengumuman: {ann.id}
              </div>
            </div>
          ))
        )}
      </div>

      {/* FORM MODAL PUBLISH */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-100 px-5 py-4 flex justify-between items-center">
              <h3 className="font-bold text-gray-800 text-sm">Terbitkan Pengumuman Baru</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 transition">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateAnnouncement} className="p-5 space-y-4 text-xs">
              {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-800 p-2.5 rounded-lg flex items-start gap-1.5">
                  <AlertTriangle size={14} className="text-red-500 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div>
                <label className="block font-semibold text-gray-600 mb-1">// Judul Pengumuman</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                  placeholder="Contoh: Tata Tertib Pelaksanaan Ujian Akhir"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-600 mb-1">// Isi Pengumuman / Pesan Maklumat</label>
                <textarea
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  className="w-full h-32 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                  placeholder="Ketik rincian pengumuman yang ingin disampaikan secara lengkap..."
                  required
                />
              </div>

              <div className="border-t border-gray-100 pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 text-white font-semibold rounded-lg hover:bg-amber-600 transition"
                >
                  Terbitkan Sekarang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
