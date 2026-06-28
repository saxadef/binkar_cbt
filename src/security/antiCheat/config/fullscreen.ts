import { AntiCheatFullscreenConfig } from '../types';

export const fullscreen: AntiCheatFullscreenConfig = {
  enabled: true,
  required: true,
  autoRequest: true,
  allowExit: false,
  warningBeforeViolation: true,
  cooldown: 1000,
  maxViolation: 3,
};
