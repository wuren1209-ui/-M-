import { GameBalanceConfig } from '../../config/GameBalanceConfig';

export class TimeSystem {
  private static gameElapsedMs = 0;

  static advanceGameTime(deltaMs: number): void {
    this.gameElapsedMs += Math.max(0, deltaMs);
  }

  static getGameElapsedMs(): number {
    return this.gameElapsedMs;
  }

  static getSystemNowMs(): number {
    return Date.now();
  }

  static getTaipeiDateKey(timestampMs: number = Date.now()): string {
    try {
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: GameBalanceConfig.timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      return formatter.format(new Date(timestampMs));
    } catch {
      // Fallback UTC+8 calculation
      const utc8 = new Date(timestampMs + 8 * 3600 * 1000);
      return utc8.toISOString().slice(0, 10);
    }
  }

  static getTaipeiTimeString(timestampMs: number = Date.now()): string {
    try {
      return new Intl.DateTimeFormat('zh-TW', {
        timeZone: GameBalanceConfig.timezone,
        hour12: false,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).format(new Date(timestampMs));
    } catch {
      const utc8 = new Date(timestampMs + 8 * 3600 * 1000);
      return utc8.toISOString().replace('T', ' ').slice(0, 19);
    }
  }

  static getDayNightPhase(timestampMs: number = Date.now()): {
    phase: 'dawn' | 'day' | 'dusk' | 'night';
    overlayColor: number;
    overlayAlpha: number;
  } {
    const utc8 = new Date(timestampMs + 8 * 3600 * 1000);
    const hour = utc8.getUTCHours();
    if (hour >= 5 && hour < 8) {
      return { phase: 'dawn', overlayColor: 0xffb36b, overlayAlpha: 0.08 };
    }
    if (hour >= 8 && hour < 17) {
      return { phase: 'day', overlayColor: 0xffffff, overlayAlpha: 0 };
    }
    if (hour >= 17 && hour < 20) {
      return { phase: 'dusk', overlayColor: 0xff6b4a, overlayAlpha: 0.14 };
    }
    return { phase: 'night', overlayColor: 0x0b1633, overlayAlpha: 0.28 };
  }

  static computeOfflineDeltaSeconds(lastSavedAtMs: number, nowMs: number = Date.now()): {
    rawDeltaSeconds: number;
    cappedSeconds: number;
    isClockAnomaly: boolean;
  } {
    if (!lastSavedAtMs || nowMs < lastSavedAtMs) {
      return { rawDeltaSeconds: 0, cappedSeconds: 0, isClockAnomaly: nowMs < lastSavedAtMs };
    }
    const rawDeltaSeconds = Math.floor((nowMs - lastSavedAtMs) / 1000);
    const cappedSeconds = Math.min(rawDeltaSeconds, GameBalanceConfig.offlineMaxSeconds);
    return { rawDeltaSeconds, cappedSeconds, isClockAnomaly: false };
  }
}
