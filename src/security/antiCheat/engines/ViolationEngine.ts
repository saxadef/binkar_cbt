import { AntiCheatConfig } from '../types';

export class ViolationEngine {
  private violationCount: number = 0;
  private config: AntiCheatConfig;
  private onViolationChanged: (count: number, reason: string) => void;
  private sessionId: string | null = null;

  constructor(config: AntiCheatConfig, onViolationChanged: (count: number, reason: string) => void) {
    this.config = config;
    this.onViolationChanged = onViolationChanged;
  }

  public setSessionId(sessionId: string): void {
    this.sessionId = sessionId;
  }

  public updateConfig(config: AntiCheatConfig): void {
    this.config = config;
  }

  public getViolation(): number {
    return this.violationCount;
  }

  public increaseViolation(reason: string): number {
    if (!this.config.general.enabled) return this.violationCount;

    this.violationCount += 1;
    this.saveViolation();
    this.onViolationChanged(this.violationCount, reason);
    return this.violationCount;
  }

  public decreaseViolation(): number {
    if (this.violationCount > 0) {
      this.violationCount -= 1;
      this.saveViolation();
      this.onViolationChanged(this.violationCount, 'Violation decreased by instructor');
    }
    return this.violationCount;
  }

  public resetViolation(): void {
    this.violationCount = 0;
    this.saveViolation();
    this.onViolationChanged(this.violationCount, 'Violation counter reset');
  }

  public saveViolation(): void {
    if (this.sessionId) {
      localStorage.setItem(`cbt_violation_count_${this.sessionId}`, String(this.violationCount));
    }
  }

  public syncViolation(): void {
    if (this.sessionId) {
      const savedCount = localStorage.getItem(`cbt_violation_count_${this.sessionId}`);
      if (savedCount !== null) {
        this.violationCount = parseInt(savedCount, 10) || 0;
      }
    }
  }
}
