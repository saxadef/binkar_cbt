import { AntiCheatConfig } from '../types';
import { general } from './general';
import { fullscreen } from './fullscreen';
import { browser } from './browser';
import { clipboard } from './clipboard';
import { keyboard } from './keyboard';
import { navigation } from './navigation';
import { display } from './display';
import { interaction } from './interaction';
import { monitoring } from './monitoring';
import { punishment } from './punishment';
import { logging } from './logging';
import { instructor } from './instructor';

export const DEFAULT_ANTI_CHEAT_CONFIG: AntiCheatConfig = {
  general,
  fullscreen,
  browser,
  clipboard,
  keyboard,
  navigation,
  display,
  interaction,
  monitoring,
  punishment,
  logging,
  instructor,
};

export * from './general';
export * from './fullscreen';
export * from './browser';
export * from './clipboard';
export * from './keyboard';
export * from './navigation';
export * from './display';
export * from './interaction';
export * from './monitoring';
export * from './punishment';
export * from './logging';
export * from './instructor';
export type { AntiCheatConfig };
export default DEFAULT_ANTI_CHEAT_CONFIG;
