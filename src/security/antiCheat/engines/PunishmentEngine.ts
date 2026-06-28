import { AntiCheatConfig } from '../types';

export interface PunishmentCallbacks {
  onWarning: (reason: string, count: number) => void;
  onKick: (reason: string) => void;
  onSubmit: (reason: string) => void;
  onLock: (locked: boolean) => void;
  onNotifyInstructor: (payload: { reason: string; count: number }) => void;
}

export class PunishmentEngine {
  private config: AntiCheatConfig;
  private callbacks: PunishmentCallbacks;

  constructor(config: AntiCheatConfig, callbacks: PunishmentCallbacks) {
    this.config = config;
    this.callbacks = callbacks;
  }

  public updateConfig(config: AntiCheatConfig): void {
    this.config = config;
  }

  public warning(reason: string, count: number): void {
    if (!this.config.general.enabled) return;
    this.callbacks.onWarning(reason, count);

    // Also trigger live monitoring notifications to instructor if configured
    if (this.config.instructor.allowLiveMonitoring) {
      this.notifyInstructor(reason, count);
    }

    // Determine if warning triggers auto-kick or lock
    if (count >= this.config.punishment.maxViolation) {
      if (this.config.punishment.autoSubmit) {
        this.submit(reason);
      } else if (this.config.punishment.autoKick) {
        this.kick(reason);
      } else if (this.config.punishment.lockUntilInstructor) {
        this.lock(true);
      }
    }
  }

  public kick(reason: string): void {
    this.callbacks.onKick(reason);
  }

  public submit(reason: string): void {
    this.callbacks.onSubmit(reason);
  }

  public lock(locked: boolean): void {
    this.callbacks.onLock(locked);
  }

  public notifyInstructor(reason: string, count: number): void {
    this.callbacks.onNotifyInstructor({ reason, count });
  }
}
