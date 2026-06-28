export interface AntiCheatGeneralConfig {
  enabled: boolean;
  mode: 'strict' | 'casual';
  profile: string;
  allowCustomProfile: boolean;
  enableRuntimeValidation: boolean;
  enableRuleEngine: boolean;
  enableHeartbeat: boolean;
  enableRecovery: boolean;
  enableRealtimeSync: boolean;
  enableServerValidation: boolean;
  enableLocalValidation: boolean;
  enableOfflineDetection: boolean;
  enableIntegrityCheck: boolean;
}

export interface AntiCheatFullscreenConfig {
  enabled: boolean;
  required: boolean;
  autoRequest: boolean;
  allowExit: boolean;
  warningBeforeViolation: boolean;
  cooldown: number;
  maxViolation: number;
}

export interface AntiCheatBrowserConfig {
  allowRefresh: boolean;
  allowBackButton: boolean;
  allowForwardButton: boolean;
  allowBrowserClose: boolean;
  allowMultipleTab: boolean;
  allowMultipleWindow: boolean;
  allowResize: boolean;
  allowZoom: boolean;
  allowPrint: boolean;
  allowPrintScreen: boolean;
  allowContextMenu: boolean;
  allowDevTools: boolean;
  allowSourceView: boolean;
  allowInspectShortcut: boolean;
  allowAddressBarPaste: boolean;
}

export interface AntiCheatClipboardConfig {
  allowCopy: boolean;
  allowPaste: boolean;
  allowCut: boolean;
  allowDragDrop: boolean;
  allowTextSelection: boolean;
  allowClipboardAPI: boolean;
  allowFileUpload: boolean;
}

export interface AntiCheatKeyboardConfig {
  allowF12: boolean;
  allowCtrlShiftI: boolean;
  allowCtrlShiftJ: boolean;
  allowCtrlShiftC: boolean;
  allowCtrlU: boolean;
  allowCtrlS: boolean;
  allowCtrlP: boolean;
  allowAltTab: boolean;
  allowAltF4: boolean;
  allowEscape: boolean;
  allowFunctionKeys: boolean;
}

export interface AntiCheatNavigationConfig {
  allowTabSwitch: boolean;
  allowWindowBlur: boolean;
  allowVisibilityHidden: boolean;
  allowHistoryBack: boolean;
  allowHistoryForward: boolean;
  allowUnload: boolean;
  allowBeforeUnload: boolean;
}

export interface AntiCheatDisplayConfig {
  allowMultipleMonitor: boolean;
  allowResize: boolean;
  allowOrientationChange: boolean;
  allowScreenCapture: boolean;
}

export interface AntiCheatInteractionConfig {
  allowRightClick: boolean;
  allowSelection: boolean;
  allowDrag: boolean;
  allowDrop: boolean;
  allowTouchZoom: boolean;
}

export interface AntiCheatMonitoringConfig {
  enabled: boolean;
  heartbeatInterval: number;
  debounce: number;
  throttle: number;
  enableRuntimeAudit: boolean;
  enablePerformanceMonitor: boolean;
  enableStateValidation: boolean;
  enableDuplicateListenerCheck: boolean;
  enableMemoryLeakCheck: boolean;
}

export interface AntiCheatPunishmentConfig {
  warningBeforeKick: boolean;
  maxViolation: number;
  autoKick: boolean;
  autoSubmit: boolean;
  lockUntilInstructor: boolean;
  cooldownAfterWarning: number;
  showRemainingViolation: boolean;
}

export interface AntiCheatLoggingConfig {
  enabled: boolean;
  logEveryViolation: boolean;
  recordViolationHistory: boolean;
  recordSessionHistory: boolean;
  recordRuntimeEvent: boolean;
  batchUpload: boolean;
  batchInterval: number;
  syncRealtime: boolean;
}

export interface AntiCheatInstructorConfig {
  allowResetViolation: boolean;
  allowUnlockExam: boolean;
  allowAddTime: boolean;
  allowDisableRule: boolean;
  allowLiveMonitoring: boolean;
}

export interface AntiCheatConfig {
  general: AntiCheatGeneralConfig;
  fullscreen: AntiCheatFullscreenConfig;
  browser: AntiCheatBrowserConfig;
  clipboard: AntiCheatClipboardConfig;
  keyboard: AntiCheatKeyboardConfig;
  navigation: AntiCheatNavigationConfig;
  display: AntiCheatDisplayConfig;
  interaction: AntiCheatInteractionConfig;
  monitoring: AntiCheatMonitoringConfig;
  punishment: AntiCheatPunishmentConfig;
  logging: AntiCheatLoggingConfig;
  instructor: AntiCheatInstructorConfig;
}

export interface AntiCheatRule {
  id: string;
  name: string;
  category: keyof AntiCheatConfig;
  enabled: boolean;
  severity: 'low' | 'medium' | 'high';
  validator: (event: any, config: AntiCheatConfig) => boolean;
  action: (reason: string) => void;
}

export interface AntiCheatViolationLog {
  violationId: string;
  sessionId: string;
  examId: string;
  userId: string;
  username: string;
  rule: string;
  module: string;
  severity: 'low' | 'medium' | 'high';
  action: string;
  count: number;
  timestamp: string;
  device: string;
  browser: string;
  platform: string;
  details: string;
  status: 'warning' | 'kicked' | 'submitted' | 'locked';
}
