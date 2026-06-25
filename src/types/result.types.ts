/**
 * RESULT.TYPES.TS - CBT LPKB BINA KARYA
 * Definisi tipe data hasil ujian dan papan peringkat (leaderboard).
 */

import { ExamSession } from './exam.types';

export interface ExamResultSummary extends ExamSession {
  examTitle: string;
  totalQuestions: number;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  examId: string;
  score: number;
  timeSpent: number; // Dalam detik
  timestamp: string;
}
