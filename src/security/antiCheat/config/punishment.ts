import { AntiCheatPunishmentConfig } from '../types';

export const punishment: AntiCheatPunishmentConfig = {
  warningBeforeKick: true,
  maxViolation: 3,
  autoKick: true,
  autoSubmit: false,
  lockUntilInstructor: false,
  cooldownAfterWarning: 3000,
  showRemainingViolation: true,
};
