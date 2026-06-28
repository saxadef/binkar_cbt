import { AntiCheatMonitoringConfig } from '../types';

export const monitoring: AntiCheatMonitoringConfig = {
  enabled: true,
  heartbeatInterval: 5000,
  debounce: 300,
  throttle: 1000,
  enableRuntimeAudit: true,
  enablePerformanceMonitor: true,
  enableStateValidation: true,
  enableDuplicateListenerCheck: true,
  enableMemoryLeakCheck: true,
};
