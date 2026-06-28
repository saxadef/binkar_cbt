import { useEffect, useState, useCallback, useRef } from 'react';
import { SecurityEngine, SecurityEngineCallbacks } from '../engines/SecurityEngine';
import { AntiCheatConfig, AntiCheatViolationLog } from '../types';
import { DEFAULT_ANTI_CHEAT_CONFIG } from '../config';

interface UseAntiCheatProps {
  sessionId: string | null;
  examId: string | null;
  userId: string | null;
  username: string | null;
  customConfig?: Partial<AntiCheatConfig>;
  onWarning?: (reason: string, count: number) => void;
  onKick?: (reason: string) => void;
  onSubmit?: (reason: string) => void;
  onLock?: (locked: boolean) => void;
  onSyncViolationOnline?: (sessionId: string, reason: string) => Promise<any>;
}

export function useAntiCheat({
  sessionId,
  examId,
  userId,
  username,
  customConfig,
  onWarning,
  onKick,
  onSubmit,
  onLock,
  onSyncViolationOnline,
}: UseAntiCheatProps) {
  const [violations, setViolations] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  // References to keep callbacks current without resetting the hook effect
  const onWarningRef = useRef(onWarning);
  const onKickRef = useRef(onKick);
  const onSubmitRef = useRef(onSubmit);
  const onLockRef = useRef(onLock);
  const onSyncRef = useRef(onSyncViolationOnline);

  useEffect(() => {
    onWarningRef.current = onWarning;
    onKickRef.current = onKick;
    onSubmitRef.current = onSubmit;
    onLockRef.current = onLock;
    onSyncRef.current = onSyncViolationOnline;
  }, [onWarning, onKick, onSubmit, onLock, onSyncViolationOnline]);

  const handleSyncLogs = useCallback(async (logs: AntiCheatViolationLog[]): Promise<boolean> => {
    if (!sessionId) return false;
    try {
      // Sync each log sequentially or grouped to the online API handler
      if (onSyncRef.current) {
        for (const log of logs) {
          await onSyncRef.current(sessionId, log.details);
        }
      }
      return true;
    } catch (e) {
      console.error('Error syncing logs online:', e);
      return false;
    }
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId || !examId || !userId || !username) return;

    // Merge custom config if provided
    const config: AntiCheatConfig = {
      ...DEFAULT_ANTI_CHEAT_CONFIG,
      ...customConfig,
      general: {
        ...DEFAULT_ANTI_CHEAT_CONFIG.general,
        ...(customConfig?.general || {}),
      },
    };

    const callbacks: SecurityEngineCallbacks = {
      onWarning: (reason, count) => {
        setViolations(count);
        if (onWarningRef.current) onWarningRef.current(reason, count);
      },
      onKick: (reason) => {
        if (onKickRef.current) onKickRef.current(reason);
      },
      onSubmit: (reason) => {
        if (onSubmitRef.current) onSubmitRef.current(reason);
      },
      onLock: (locked) => {
        setIsLocked(locked);
        if (onLockRef.current) onLockRef.current(locked);
      },
      onNotifyInstructor: ({ reason, count }) => {
        console.log(`Instructor notified of violation: ${reason} (count: ${count})`);
      },
      onSyncLogs: handleSyncLogs,
    };

    // Instantiate SecurityEngine singleton
    const engine = SecurityEngine.getInstance(config, callbacks);
    engine.updateConfig(config);
    engine.start(sessionId, examId, userId, username);

    // Initial fullscreen check
    const checkFullscreen = () => {
      const isFull = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement
      );
      setIsFullscreen(isFull);
    };
    checkFullscreen();

    const handleFSChange = () => {
      checkFullscreen();
    };

    document.addEventListener('fullscreenchange', handleFSChange);
    document.addEventListener('webkitfullscreenchange', handleFSChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFSChange);
      document.removeEventListener('webkitfullscreenchange', handleFSChange);
      engine.stop();
      SecurityEngine.destroyInstance();
    };
  }, [sessionId, examId, userId, username, customConfig, handleSyncLogs]);

  // Request entering fullscreen
  const requestFullscreen = useCallback(() => {
    const docEl = document.documentElement;
    const req =
      docEl.requestFullscreen ||
      (docEl as any).webkitRequestFullscreen ||
      (docEl as any).mozRequestFullScreen ||
      (docEl as any).msRequestFullscreen;

    if (req) {
      req
        .call(docEl)
        .then(() => setIsFullscreen(true))
        .catch(err => console.error('Failed to enter Fullscreen:', err));
    }
  }, []);

  return {
    violations,
    isFullscreen,
    isLocked,
    requestFullscreen,
  };
}
