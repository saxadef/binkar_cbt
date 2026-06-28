import { AntiCheatLoggingConfig } from '../types';

export const logging: AntiCheatLoggingConfig = {
  enabled: true,
  logEveryViolation: true,
  recordViolationHistory: true,
  recordSessionHistory: true,
  recordRuntimeEvent: true,
  batchUpload: true,
  batchInterval: 10000,
  syncRealtime: false,
};
