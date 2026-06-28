import { AntiCheatConfig } from '../types';

export class MonitoringEngine {
  private config: AntiCheatConfig;
  private isListening: boolean = false;
  private onViolationDetected: (ruleId: string, module: string, reason: string, severity: 'low' | 'medium' | 'high') => void;
  
  // Keep track of bound listeners for reliable cleanup
  private listeners: { target: EventTarget; type: string; listener: EventListenerOrEventListenerObject }[] = [];
  
  // Heartbeat & audit timers
  private heartbeatIntervalTimer: NodeJS.Timeout | null = null;
  private lastViolationTimes: Map<string, number> = new Map();

  constructor(
    config: AntiCheatConfig,
    onViolationDetected: (ruleId: string, module: string, reason: string, severity: 'low' | 'medium' | 'high') => void
  ) {
    this.config = config;
    this.onViolationDetected = onViolationDetected;
  }

  public updateConfig(config: AntiCheatConfig): void {
    const wasListening = this.isListening;
    if (wasListening) {
      this.stop();
    }
    this.config = config;
    if (wasListening) {
      this.start();
    }
  }

  public start(): void {
    if (this.isListening) {
      if (this.config.monitoring.enableDuplicateListenerCheck) {
        console.warn('Anti-Cheat Monitoring is already running. Preventing duplicate setup.');
      }
      return;
    }

    if (!this.config.general.enabled) return;

    this.isListening = true;
    this.registerEventListeners();
    this.startHeartbeat();
  }

  public stop(): void {
    if (!this.isListening) return;

    this.isListening = false;
    this.unregisterEventListeners();
    this.stopHeartbeat();
  }

  public pause(): void {
    this.isListening = false;
  }

  public resume(): void {
    if (this.config.general.enabled) {
      this.isListening = true;
    }
  }

  public destroy(): void {
    this.stop();
    this.lastViolationTimes.clear();
  }

  private registerEventListeners(): void {
    // 1. Fullscreen rules
    if (this.config.fullscreen.enabled && !this.config.fullscreen.allowExit) {
      this.addEventListenerSafe(document, 'fullscreenchange', this.handleFullscreenChange);
      this.addEventListenerSafe(document, 'webkitfullscreenchange', this.handleFullscreenChange);
      this.addEventListenerSafe(document, 'mozfullscreenchange', this.handleFullscreenChange);
      this.addEventListenerSafe(document, 'MSFullscreenChange', this.handleFullscreenChange);
    }

    // 2. Navigation & Window blur rules
    if (!this.config.navigation.allowTabSwitch || !this.config.navigation.allowVisibilityHidden) {
      this.addEventListenerSafe(document, 'visibilitychange', this.handleVisibilityChange);
    }
    if (!this.config.navigation.allowWindowBlur) {
      this.addEventListenerSafe(window, 'blur', this.handleWindowBlur);
      this.addEventListenerSafe(window, 'focus', this.handleWindowFocus);
    }
    if (!this.config.navigation.allowBeforeUnload) {
      this.addEventListenerSafe(window, 'beforeunload', this.handleBeforeUnload);
    }

    // 3. Browser & Interaction rules
    if (!this.config.browser.allowContextMenu || !this.config.interaction.allowRightClick) {
      this.addEventListenerSafe(document, 'contextmenu', this.handleContextMenu);
    }
    if (!this.config.clipboard.allowCopy) {
      this.addEventListenerSafe(document, 'copy', this.handleCopy);
    }
    if (!this.config.clipboard.allowPaste) {
      this.addEventListenerSafe(document, 'paste', this.handlePaste);
    }
    if (!this.config.clipboard.allowCut) {
      this.addEventListenerSafe(document, 'cut', this.handleCut);
    }
    if (!this.config.clipboard.allowDragDrop || !this.config.interaction.allowDrag) {
      this.addEventListenerSafe(document, 'dragstart', this.handleDragStart);
    }
    if (!this.config.clipboard.allowDragDrop || !this.config.interaction.allowDrop) {
      this.addEventListenerSafe(document, 'drop', this.handleDrop);
      this.addEventListenerSafe(document, 'dragover', this.handleDragOver);
    }
    if (!this.config.clipboard.allowTextSelection || !this.config.interaction.allowSelection) {
      this.addEventListenerSafe(document, 'selectstart', this.handleSelectStart);
    }

    // 4. Keyboard Shortcuts
    this.addEventListenerSafe(window, 'keydown', this.handleKeyDown);

    // 5. Display & Screen rules
    if (!this.config.display.allowResize || !this.config.browser.allowResize) {
      this.addEventListenerSafe(window, 'resize', this.handleResize);
    }
    this.addEventListenerSafe(window, 'orientationchange', this.handleOrientationChange);
  }

  private addEventListenerSafe(target: EventTarget, type: string, listener: EventListenerOrEventListenerObject): void {
    // Check if duplicate is registered
    const exists = this.listeners.some(l => l.target === target && l.type === type);
    if (exists && this.config.monitoring.enableDuplicateListenerCheck) {
      return; // prevent duplicate listener leak
    }

    const boundListener = (listener as Function).bind(this);
    target.addEventListener(type, boundListener);
    this.listeners.push({ target, type, listener: boundListener });
  }

  private unregisterEventListeners(): void {
    this.listeners.forEach(({ target, type, listener }) => {
      target.removeEventListener(type, listener);
    });
    this.listeners = [];
  }

  // --- VIOLATION TRIGGER WRAPPERS WITH COOLDOWN / THROTTLE ---
  private triggerViolationThrottled(ruleId: string, module: string, reason: string, severity: 'low' | 'medium' | 'high' = 'medium'): void {
    if (!this.isListening) return;

    const now = Date.now();
    const lastTime = this.lastViolationTimes.get(ruleId) || 0;
    const cooldown = this.config.monitoring.throttle;

    if (now - lastTime < cooldown) {
      return; // Under cooldown to avoid double firing
    }

    this.lastViolationTimes.set(ruleId, now);
    this.onViolationDetected(ruleId, module, reason, severity);
  }

  // --- HANDLERS ---
  private handleFullscreenChange(e: Event): void {
    const isCurrentlyFull = !!(
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement
    );

    if (!isCurrentlyFull && !this.config.fullscreen.allowExit) {
      this.triggerViolationThrottled(
        'fullscreen_exit',
        'fullscreen',
        'Keluar dari tampilan layar penuh (Fullscreen mode).',
        'high'
      );
    }
  }

  private handleVisibilityChange(): void {
    if (document.hidden) {
      this.triggerViolationThrottled(
        'visibility_hidden',
        'navigation',
        'Mengalihkan tab browser atau meminimalkan jendela ujian.',
        'high'
      );
    }
  }

  private handleWindowBlur(): void {
    this.triggerViolationThrottled(
      'window_blur',
      'navigation',
      'Meninggalkan jendela lembar ujian (Window blurred).',
      'medium'
    );
  }

  private handleWindowFocus(): void {
    // Log performance metrics, validate integrity when user returns
    if (this.config.monitoring.enableStateValidation) {
      // run quick security validation
    }
  }

  private handleBeforeUnload(e: BeforeUnloadEvent): void {
    if (!this.config.navigation.allowBeforeUnload) {
      e.preventDefault();
      e.returnValue = 'Apakah Anda yakin ingin membatalkan/meninggalkan ujian? Semua progres pengerjaan akan dikunci.';
      this.triggerViolationThrottled(
        'attempt_exit',
        'navigation',
        'Mencoba menyegarkan halaman atau menutup tab browser.',
        'medium'
      );
    }
  }

  private handleContextMenu(e: Event): void {
    if (!this.config.browser.allowContextMenu || !this.config.interaction.allowRightClick) {
      e.preventDefault();
      this.triggerViolationThrottled(
        'context_menu',
        'interaction',
        'Mencoba mengakses klik kanan (Context Menu).',
        'low'
      );
    }
  }

  private handleCopy(e: Event): void {
    if (!this.config.clipboard.allowCopy) {
      e.preventDefault();
      this.triggerViolationThrottled(
        'copy_prevented',
        'clipboard',
        'Mencoba menyalin (copy) konten dari halaman ujian.',
        'low'
      );
    }
  }

  private handlePaste(e: Event): void {
    if (!this.config.clipboard.allowPaste) {
      e.preventDefault();
      this.triggerViolationThrottled(
        'paste_prevented',
        'clipboard',
        'Mencoba menempelkan (paste) teks ke dalam lembar jawaban.',
        'low'
      );
    }
  }

  private handleCut(e: Event): void {
    if (!this.config.clipboard.allowCut) {
      e.preventDefault();
      this.triggerViolationThrottled(
        'cut_prevented',
        'clipboard',
        'Mencoba melakukan cut konten.',
        'low'
      );
    }
  }

  private handleDragStart(e: Event): void {
    if (!this.config.clipboard.allowDragDrop || !this.config.interaction.allowDrag) {
      e.preventDefault();
      this.triggerViolationThrottled(
        'drag_prevented',
        'interaction',
        'Mencoba menarik (drag) konten halaman.',
        'low'
      );
    }
  }

  private handleDrop(e: Event): void {
    if (!this.config.clipboard.allowDragDrop || !this.config.interaction.allowDrop) {
      e.preventDefault();
      this.triggerViolationThrottled(
        'drop_prevented',
        'interaction',
        'Mencoba menaruh/menjatuhkan (drop) objek atau berkas luar.',
        'low'
      );
    }
  }

  private handleDragOver(e: Event): void {
    if (!this.config.clipboard.allowDragDrop || !this.config.interaction.allowDrop) {
      e.preventDefault();
    }
  }

  private handleSelectStart(e: Event): void {
    if (!this.config.clipboard.allowTextSelection || !this.config.interaction.allowSelection) {
      e.preventDefault();
    }
  }

  private handleResize(): void {
    if (!this.config.display.allowResize || !this.config.browser.allowResize) {
      this.triggerViolationThrottled(
        'window_resize',
        'display',
        'Mencoba mengubah ukuran (resize) jendela browser.',
        'low'
      );
    }
  }

  private handleOrientationChange(): void {
    if (!this.config.display.allowOrientationChange) {
      this.triggerViolationThrottled(
        'orientation_change',
        'display',
        'Mengubah orientasi layar perangkat.',
        'medium'
      );
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    // 1. Blokir F12 (Inspect Element)
    if (e.key === 'F12' && !this.config.keyboard.allowF12) {
      e.preventDefault();
      this.triggerViolationThrottled('f12_blocked', 'keyboard', 'Mencoba menekan tombol F12 (Developer Tools).', 'high');
      return;
    }

    // 2. Blokir Ctrl+Shift+I / J / C (Inspect Element shortcuts)
    if (e.ctrlKey && e.shiftKey) {
      const keyUpper = e.key.toUpperCase();
      if (keyUpper === 'I' && !this.config.keyboard.allowCtrlShiftI) {
        e.preventDefault();
        this.triggerViolationThrottled('inspect_i_blocked', 'keyboard', 'Mencoba menekan Ctrl+Shift+I (Inspect).', 'high');
        return;
      }
      if (keyUpper === 'J' && !this.config.keyboard.allowCtrlShiftJ) {
        e.preventDefault();
        this.triggerViolationThrottled('inspect_j_blocked', 'keyboard', 'Mencoba menekan Ctrl+Shift+J (Console).', 'high');
        return;
      }
      if (keyUpper === 'C' && !this.config.keyboard.allowCtrlShiftC) {
        e.preventDefault();
        this.triggerViolationThrottled('inspect_c_blocked', 'keyboard', 'Mencoba menekan Ctrl+Shift+C (Inspect Element).', 'high');
        return;
      }
    }

    // 3. Blokir Ctrl+U (Source View)
    if (e.ctrlKey && e.key.toLowerCase() === 'u' && !this.config.keyboard.allowCtrlU) {
      e.preventDefault();
      this.triggerViolationThrottled('ctrl_u_blocked', 'keyboard', 'Mencoba menekan Ctrl+U (View Source Code).', 'high');
      return;
    }

    // 4. Blokir Ctrl+S (Save Page)
    if (e.ctrlKey && e.key.toLowerCase() === 's' && !this.config.keyboard.allowCtrlS) {
      e.preventDefault();
      this.triggerViolationThrottled('ctrl_s_blocked', 'keyboard', 'Mencoba menekan Ctrl+S (Simpan Halaman).', 'medium');
      return;
    }

    // 5. Blokir Ctrl+P (Print Page)
    if (e.ctrlKey && e.key.toLowerCase() === 'p' && !this.config.keyboard.allowCtrlP) {
      e.preventDefault();
      this.triggerViolationThrottled('ctrl_p_blocked', 'keyboard', 'Mencoba menekan Ctrl+P (Cetak Halaman).', 'medium');
      return;
    }

    // 6. Blokir Function Keys (F1 - F11) jika dikonfigurasi non-aktif
    if (e.key.match(/^F[1-9]$|^F10$|^F11$/) && !this.config.keyboard.allowFunctionKeys) {
      e.preventDefault();
      this.triggerViolationThrottled('function_key_blocked', 'keyboard', `Mencoba menekan tombol fungsi ${e.key}.`, 'low');
    }
  }

  // --- HEARTBEAT ENGINE ---
  private startHeartbeat(): void {
    this.stopHeartbeat();
    if (this.config.general.enableHeartbeat) {
      this.heartbeatIntervalTimer = setInterval(() => {
        // Heartbeat verification to check fullscreen state or custom audits
        if (this.config.fullscreen.enabled && this.config.fullscreen.required) {
          const isCurrentlyFull = !!(
            document.fullscreenElement ||
            (document as any).webkitFullscreenElement ||
            (document as any).mozFullScreenElement ||
            (document as any).msFullscreenElement
          );
          if (!isCurrentlyFull && !this.config.fullscreen.allowExit) {
            // Heartbeat enforces fullscreen check
            this.triggerViolationThrottled(
              'fullscreen_exit',
              'fullscreen',
              'Sistem mendeteksi layar tidak berada dalam mode penuh (Fullscreen enforced).',
              'high'
            );
          }
        }
      }, this.config.monitoring.heartbeatInterval);
    }
  }

  private stopHeartbeat(): void {
    if (this.heartbeatIntervalTimer) {
      clearInterval(this.heartbeatIntervalTimer);
      this.heartbeatIntervalTimer = null;
    }
  }
}
