import { AntiCheatGeneralConfig } from '../types';

export const general: AntiCheatGeneralConfig = {
  enabled: true,
  mode: 'strict',
  profile: 'CBT_OFFICIAL',
  allowCustomProfile: false,
  enableRuntimeValidation: true,
  enableRuleEngine: true,
  enableHeartbeat: true,
  enableRecovery: true,
  enableRealtimeSync: true,
  enableServerValidation: true,
  enableLocalValidation: true,
  enableOfflineDetection: true,
  enableIntegrityCheck: true,
};
