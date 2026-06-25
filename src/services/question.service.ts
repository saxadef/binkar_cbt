/**
 * QUESTION.SERVICE.TS - CBT LPKB BINA KARYA
 * Layanan Bank Soal dan Paket Soal.
 */

import { questionService, packageService } from './api';

export const QuestionService = {
  // Manajemen Soal
  getQuestions: questionService.getQuestions,
  createQuestion: questionService.createQuestion,
  updateQuestion: questionService.updateQuestion,
  deleteQuestion: questionService.deleteQuestion,
  bulkSave: questionService.bulkSave,

  // Manajemen Paket Soal
  getPackages: packageService.getPackages,
  createPackage: packageService.createPackage,
  deletePackage: packageService.deletePackage,
};
