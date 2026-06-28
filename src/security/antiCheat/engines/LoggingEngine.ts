import { AntiCheatConfig, AntiCheatViolationLog } from '../types';

export class LoggingEngine {
  private config: AntiCheatConfig;
  private logQueue: AntiCheatViolationLog[] = [];
  private batchTimer: NodeJS.Timeout | null = null;
  private sessionId: string | null = null;
  private examId: string | null = null;
  private userId: string | null = null;
  private username: string | null = null;
  private syncCallback: (logs: AntiCheatViolationLog[]) => Promise<boolean>;

  constructor(config: AntiCheatConfig, syncCallback: (logs: AntiCheatViolationLog[]) => Promise<boolean>) {
    this.config = config;
    this.syncCallback = syncCallback;
  }

  public setSessionContext(sessionId: string, examId: string, userId: string, username: string): void {
    this.sessionId = sessionId;
    this.examId = examId;
    this.userId = userId;
    this.username = username;
    this.syncLog(); // load any unsent local logs
  }

  public updateConfig(config: AntiCheatConfig): void {
    this.config = config;
    if (this.config.logging.batchUpload) {
      this.startBatchTimer();
    } else {
      this.stopBatchTimer();
    }
  }

  public createLog(rule: string, module: string, details: string, severity: 'low' | 'medium' | 'high' = 'medium', action: string = 'warning', count: number = 0): void {
    if (!this.config.logging.enabled) return;

    const logEntry: AntiCheatViolationLog = {
      violationId: `VIOL_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      sessionId: this.sessionId || 'UNKNOWN_SESSION',
      examId: this.examId || 'UNKNOWN_EXAM',
      userId: this.userId || 'UNKNOWN_USER',
      username: this.username || 'UNKNOWN_USERNAME',
      rule,
      module,
      severity,
      action,
      count,
      timestamp: new Date().toISOString(),
      device: navigator.userAgent,
      browser: this.detectBrowser(),
      platform: navigator.platform,
      details,
      status: action as any,
    };

    this.logQueue.push(logEntry);
    this.saveLog();

    if (this.config.logging.syncRealtime) {
      this.flush();
    }
  }

  public saveLog(): void {
    if (this.sessionId) {
      localStorage.setItem(`cbt_unsent_logs_${this.sessionId}`, JSON.stringify(this.logQueue));
    }
  }

  public syncLog(): void {
    if (this.sessionId) {
      const stored = localStorage.getItem(`cbt_unsent_logs_${this.sessionId}`);
      if (stored) {
        try {
          this.logQueue = JSON.parse(stored);
        } catch (e) {
          this.logQueue = [];
        }
      }
    }
  }

  public async flush(): Promise<void> {
    if (this.logQueue.length === 0) return;

    const logsToUpload = [...this.logQueue];
    const success = await this.syncCallback(logsToUpload);

    if (success) {
      this.logQueue = this.logQueue.filter(log => !logsToUpload.some(uploaded => uploaded.violationId === log.violationId));
      this.saveLog();
    }
  }

  public startBatchTimer(): void {
    this.stopBatchTimer();
    if (this.config.logging.batchUpload) {
      this.batchTimer = setInterval(() => {
        this.flush();
      }, this.config.logging.batchInterval);
    }
  }

  public stopBatchTimer(): void {
    if (this.batchTimer) {
      clearInterval(this.batchTimer);
      this.batchTimer = null;
    }
  }

  private detectBrowser(): string {
    const ua = navigator.userAgent;
    if (ua.indexOf('Chrome') > -1) return 'Chrome';
    if (ua.indexOf('Safari') > -1) return 'Safari';
    if (ua.indexOf('Firefox') > -1) return 'Firefox';
    if (ua.indexOf('Edge') > -1) return 'Edge';
    return 'Unknown';
  }
}
