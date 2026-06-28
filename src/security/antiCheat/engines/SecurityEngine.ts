import { AntiCheatConfig, AntiCheatRule, AntiCheatViolationLog } from '../types';
import { DEFAULT_ANTI_CHEAT_CONFIG } from '../config';
import { RuleEngine } from './RuleEngine';
import { ViolationEngine } from './ViolationEngine';
import { PunishmentEngine, PunishmentCallbacks } from './PunishmentEngine';
import { LoggingEngine } from './LoggingEngine';
import { MonitoringEngine } from './MonitoringEngine';

export interface SecurityEngineCallbacks extends PunishmentCallbacks {
  onSyncLogs: (logs: AntiCheatViolationLog[]) => Promise<boolean>;
}

export class SecurityEngine {
  private static instance: SecurityEngine | null = null;

  public config: AntiCheatConfig;
  public ruleEngine: RuleEngine;
  public violationEngine: ViolationEngine;
  public punishmentEngine: PunishmentEngine;
  public loggingEngine: LoggingEngine;
  public monitoringEngine: MonitoringEngine;

  private isStarted: boolean = false;

  private constructor(config: AntiCheatConfig, callbacks: SecurityEngineCallbacks) {
    this.config = config;

    // 1. Initialize Rule Engine
    this.ruleEngine = new RuleEngine(this.config);

    // 2. Initialize Violation Engine
    this.violationEngine = new ViolationEngine(this.config, (count, reason) => {
      this.punishmentEngine.warning(reason, count);
    });

    // 3. Initialize Punishment Engine
    this.punishmentEngine = new PunishmentEngine(this.config, {
      onWarning: callbacks.onWarning,
      onKick: callbacks.onKick,
      onSubmit: callbacks.onSubmit,
      onLock: callbacks.onLock,
      onNotifyInstructor: callbacks.onNotifyInstructor,
    });

    // 4. Initialize Logging Engine
    this.loggingEngine = new LoggingEngine(this.config, callbacks.onSyncLogs);

    // 5. Initialize Monitoring Engine
    this.monitoringEngine = new MonitoringEngine(this.config, (ruleId, module, reason, severity) => {
      this.handleViolationDetected(ruleId, module, reason, severity);
    });

    this.registerDefaultRules();
  }

  public static getInstance(config?: AntiCheatConfig, callbacks?: SecurityEngineCallbacks): SecurityEngine {
    if (!SecurityEngine.instance) {
      if (!config || !callbacks) {
        throw new Error('SecurityEngine must be initialized first with config and callbacks.');
      }
      SecurityEngine.instance = new SecurityEngine(config, callbacks);
    }
    return SecurityEngine.instance;
  }

  public static hasInstance(): boolean {
    return SecurityEngine.instance !== null;
  }

  public static destroyInstance(): void {
    if (SecurityEngine.instance) {
      SecurityEngine.instance.destroy();
      SecurityEngine.instance = null;
    }
  }

  public start(sessionId: string, examId: string, userId: string, username: string): void {
    if (this.isStarted) return;
    this.isStarted = true;

    // Set session contexts
    this.violationEngine.setSessionId(sessionId);
    this.violationEngine.syncViolation();
    this.loggingEngine.setSessionContext(sessionId, examId, userId, username);

    // Start Engines
    this.monitoringEngine.start();
    this.loggingEngine.startBatchTimer();
  }

  public stop(): void {
    if (!this.isStarted) return;
    this.isStarted = false;

    this.monitoringEngine.stop();
    this.loggingEngine.stopBatchTimer();
    this.loggingEngine.flush();
  }

  public pause(): void {
    this.monitoringEngine.pause();
  }

  public resume(): void {
    this.monitoringEngine.resume();
  }

  public destroy(): void {
    this.stop();
    this.monitoringEngine.destroy();
  }

  public updateConfig(newConfig: AntiCheatConfig): void {
    this.config = newConfig;
    this.ruleEngine.updateConfig(this.config);
    this.violationEngine.updateConfig(this.config);
    this.punishmentEngine.updateConfig(this.config);
    this.loggingEngine.updateConfig(this.config);
    this.monitoringEngine.updateConfig(this.config);
  }

  private handleViolationDetected(ruleId: string, module: string, reason: string, severity: 'low' | 'medium' | 'high'): void {
    if (!this.config.general.enabled) return;

    // Validate using Rule Engine first
    const isAllowed = !this.ruleEngine.validateRule(ruleId, { reason });
    if (isAllowed) return; // bypass if rule allows or is disabled

    // Increase Violation Counter
    const count = this.violationEngine.increaseViolation(reason);

    // Create log via Logging Engine
    this.loggingEngine.createLog(ruleId, module, reason, severity, 'warning', count);

    // Execute custom rule payload if any registered
    this.ruleEngine.executeRule(ruleId, reason);
  }

  private registerDefaultRules(): void {
    if (!this.config.general.enableRuleEngine) return;

    const defaultRules: AntiCheatRule[] = [
      {
        id: 'fullscreen_exit',
        name: 'Mencegah Keluar Fullscreen',
        category: 'fullscreen',
        enabled: true,
        severity: 'high',
        validator: () => !this.config.fullscreen.allowExit,
        action: () => {},
      },
      {
        id: 'visibility_hidden',
        name: 'Deteksi Alih Tab / Jendela',
        category: 'navigation',
        enabled: true,
        severity: 'high',
        validator: () => !this.config.navigation.allowVisibilityHidden,
        action: () => {},
      },
      {
        id: 'window_blur',
        name: 'Deteksi Blur Jendela',
        category: 'navigation',
        enabled: true,
        severity: 'medium',
        validator: () => !this.config.navigation.allowWindowBlur,
        action: () => {},
      },
      {
        id: 'copy_prevented',
        name: 'Pencegahan Copy',
        category: 'clipboard',
        enabled: true,
        severity: 'low',
        validator: () => !this.config.clipboard.allowCopy,
        action: () => {},
      },
      {
        id: 'paste_prevented',
        name: 'Pencegahan Paste',
        category: 'clipboard',
        enabled: true,
        severity: 'low',
        validator: () => !this.config.clipboard.allowPaste,
        action: () => {},
      },
      {
        id: 'context_menu',
        name: 'Pencegahan Klik Kanan',
        category: 'browser',
        enabled: true,
        severity: 'low',
        validator: () => !this.config.browser.allowContextMenu,
        action: () => {},
      },
    ];

    defaultRules.forEach(rule => this.ruleEngine.registerRule(rule));
  }
}
