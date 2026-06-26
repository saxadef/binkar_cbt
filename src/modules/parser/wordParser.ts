/**
 * WORDPARSER.TS - CBT LPKB BINA KARYA
 * Parser untuk mengonversi dokumen Word (.docx) berisi butir soal menjadi objek data JSON.
 */

import { Question } from '../../types';

/**
 * Parsing teks/raw string dari file DOCX menjadi kumpulan Soal CBT
 */
export function parseWordQuestions(rawText: string, packageId: string): { questions: Question[], relations: { questionId: string, packageId: string }[] } {
  const questions: Question[] = [];
  const relations: { questionId: string, packageId: string }[] = [];
  
  // Simulasi pemecahan butir soal berdasarkan separator tertentu (misal: "SOAL:")
  const blocks = rawText.split(/(?=SOAL:)/gi);
  
  blocks.forEach((block, index) => {
    if (!block.trim() || !block.toLowerCase().includes('soal:')) return;
    
    // Pemrosesan pola teks sederhana
    const lines = block.split('\n').map(l => l.trim()).filter(l => l !== '');
    let text = '';
    const options: string[] = [];
    let correctAnswers: string[] = [];
    
    lines.forEach(line => {
      if (line.toLowerCase().startsWith('soal:')) {
        text = `<p>${line.substring(5).trim()}</p>`;
      } else if (line.toUpperCase().startsWith('A.') || line.toUpperCase().startsWith('B.') || line.toUpperCase().startsWith('C.') || line.toUpperCase().startsWith('D.')) {
        options.push(line.substring(2).trim());
      } else if (line.toLowerCase().startsWith('kunci:')) {
        correctAnswers = [line.substring(6).trim()];
      }
    });

    if (text) {
      const questionId = `Q_WORD_${new Date().getTime()}_${index}`;
      questions.push({
        questionId,
        type: options.length > 0 ? 'MCQ' : 'SA',
        text,
        options,
        correctAnswers,
        difficulty: 'mid',
        score: 10,
        category: 'Impor Word',
        materi: 'Materi Impor',
        order: index + 1
      });
      if (packageId) {
        relations.push({ questionId, packageId });
      }
    }
  });

  return { questions, relations };
}
