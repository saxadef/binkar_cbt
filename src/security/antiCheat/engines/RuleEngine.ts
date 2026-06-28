import { AntiCheatRule, AntiCheatConfig } from '../types';

export class RuleEngine {
  private rules: Map<string, AntiCheatRule> = new Map();
  private config: AntiCheatConfig;

  constructor(config: AntiCheatConfig) {
    this.config = config;
  }

  public updateConfig(config: AntiCheatConfig): void {
    this.config = config;
  }

  public registerRule(rule: AntiCheatRule): void {
    this.rules.set(rule.id, rule);
  }

  public removeRule(ruleId: string): void {
    this.rules.delete(ruleId);
  }

  public enableRule(ruleId: string): void {
    const rule = this.rules.get(ruleId);
    if (rule) {
      rule.enabled = true;
    }
  }

  public disableRule(ruleId: string): void {
    const rule = this.rules.get(ruleId);
    if (rule) {
      rule.enabled = false;
    }
  }

  public getRule(ruleId: string): AntiCheatRule | undefined {
    return this.rules.get(ruleId);
  }

  public getRules(): AntiCheatRule[] {
    return Array.from(this.rules.values());
  }

  public validateRule(ruleId: string, event: any): boolean {
    const rule = this.rules.get(ruleId);
    if (!rule || !rule.enabled) return true; // Rule is ignored or bypassed if disabled
    return rule.validator(event, this.config);
  }

  public executeRule(ruleId: string, reason: string): void {
    const rule = this.rules.get(ruleId);
    if (rule && rule.enabled) {
      rule.action(reason);
    }
  }
}
