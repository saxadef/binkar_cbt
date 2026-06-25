
import React, { useState, useEffect } from 'react';
import { questionService, packageService } from '../../services/api';
import { Question, QuestionPackage } from '../../types';
import { CheckSquare, Filter, Save, AlertTriangle, Search } from 'lucide-react';

export default function BulkSelectionPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [packages, setPackages] = useState<QuestionPackage[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedQuestions, setSelectedQuestions] = useState<Set<string>>(new Set());
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [targetPackageId, setTargetPackageId] = useState('');
  
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [qList, pList] = await Promise.all([
        questionService.getQuestions(),
        packageService.getPackages()
      ]);
      setQuestions(qList);
      setPackages(pList);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const categories = Array.from(new Set(questions.map(q => q.category).filter(Boolean)));

  const filteredQuestions = questions.filter(q => {
    if (filterCategory && q.category !== filterCategory) return false;
    if (searchQuery && !q.text.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleSelectAll = () => {
    if (selectedQuestions.size === filteredQuestions.length && filteredQuestions.length > 0) {
      setSelectedQuestions(new Set());
    } else {
      setSelectedQuestions(new Set(filteredQuestions.map(q => q.questionId)));
    }
  };

  const handleSelectOne = (id: string) => {
    const newSet = new Set(selectedQuestions);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedQuestions(newSet);
  };

  const handleBulkAssign = async () => {
    if (selectedQuestions.size === 0) {
      setMessage('Pilih setidaknya satu soal untuk dimasukkan ke paket.');
      return;
    }
    if (!targetPackageId) {
      setMessage('Pilih Paket target terlebih dahulu.');
      return;
    }

    setIsSaving(true);
    setMessage('');
    try {
      const qsToUpdate = questions
        .filter(q => selectedQuestions.has(q.questionId))
        .map(q => ({ ...q, packageId: targetPackageId }));
        
      await questionService.bulkSave(qsToUpdate);
      
      setMessage('Berhasil memindahkan soal ke paket.');
      setSelectedQuestions(new Set());
      loadData();
    } catch (e: any) {
      setMessage(e.message || 'Gagal menyimpan bulk selection.');
    } finally {
      setIsSaving(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Bulk Selection Soal</h1>
          <p className="text-sm text-gray-500">Pilih soal secara massal dari bank soal untuk dimasukkan ke dalam Paket Soal tertentu.</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Cari soal..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Semua Kategori</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          
          <div className="flex items-center gap-2 border-l pl-4 border-gray-200">
            <select
              value={targetPackageId}
              onChange={e => setTargetPackageId(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">-- Pilih Paket Target --</option>
              {packages.map(p => <option key={p.packageId} value={p.packageId}>{p.name}</option>)}
            </select>
            <button
              onClick={handleBulkAssign}
              disabled={isSaving || selectedQuestions.size === 0 || !targetPackageId}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
            >
              <Save size={16} />
              {isSaving ? 'Menyimpan...' : 'Terapkan Ke Paket'}
            </button>
          </div>
        </div>

        {message && (
          <div className="p-3 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-sm">
            {message}
          </div>
        )}

        <div className="overflow-x-auto border border-gray-200 rounded-lg">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700 font-medium">
              <tr>
                <th className="p-3 w-10">
                  <input
                    type="checkbox"
                    checked={filteredQuestions.length > 0 && selectedQuestions.size === filteredQuestions.length}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </th>
                <th className="p-3">Soal</th>
                <th className="p-3 w-32">Kategori</th>
                <th className="p-3 w-40">Paket Saat Ini</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="p-6 text-center text-gray-400">Memuat soal...</td></tr>
              ) : filteredQuestions.length === 0 ? (
                <tr><td colSpan={4} className="p-6 text-center text-gray-400">Tidak ada soal ditemukan.</td></tr>
              ) : (
                filteredQuestions.map(q => {
                  const pkg = packages.find(p => p.packageId === q.packageId);
                  return (
                    <tr key={q.questionId} className="border-t border-gray-100 hover:bg-gray-50">
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedQuestions.has(q.questionId)}
                          onChange={() => handleSelectOne(q.questionId)}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                      <td className="p-3">
                        <div className="line-clamp-2 text-xs" dangerouslySetInnerHTML={{ __html: q.text }} />
                      </td>
                      <td className="p-3 text-xs font-medium text-gray-500">{q.category || '-'}</td>
                      <td className="p-3 text-xs">
                        {pkg ? <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded">{pkg.name}</span> : <span className="text-gray-400">-</span>}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        
        <div className="text-xs text-gray-500 text-right">
          Terpilih: {selectedQuestions.size} dari {filteredQuestions.length} soal
        </div>
      </div>
    </div>
  );
}
