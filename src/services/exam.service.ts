/**
 * EXAM.SERVICE.TS - CBT LPKB BINA KARYA
 * Layanan pembuatan jadwal ujian, pengelolaan konfigurasi, dan penanganan sesi ujian.
 */

import { examService, sessionService } from './api';

export const ExamService = {
  // Manajemen Ujian
  getExams: examService.getExams,
  createExam: examService.createExam,
  updateExam: examService.updateExam,
  deleteExam: examService.deleteExam,

  // Sesi Ujian & Pengerjaan
  getSessions: sessionService.getSessions,
  getActiveSession: sessionService.getActiveSession,
  startExam: sessionService.startExam,
  saveProgress: sessionService.saveProgress,
  logViolation: sessionService.logViolation,
  submitExam: sessionService.submitExam,
  reopenSession: sessionService.reopenSession,
  addTime: sessionService.addTime,
  forceSubmit: sessionService.forceSubmit,
  gradeSession: sessionService.gradeSession,
};
