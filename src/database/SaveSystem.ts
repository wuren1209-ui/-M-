import { GameBalanceConfig } from '../config/GameBalanceConfig';
import { CharacterSystem } from '../game/core/CharacterSystem';
import { EventBus } from '../game/core/EventBus';
import { GameState } from '../game/core/GameState';
import { CharacterSaveData, SaveFilePayload } from '../game/core/types';

const DB_NAME = 'LineageLegacyDB';
const DB_VERSION = 1;
const STORE_NAME = 'saves';
const PRIMARY_KEY = 'primary_save';
const BACKUP_KEY = 'backup_save';

export class SaveSystem {
  private static openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB 不可用'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('無法開啟 IndexedDB'));
    });
  }

  static async save(char: CharacterSaveData, isBackup = false): Promise<boolean> {
    if (GameState.getIsTestIsolated() && !isBackup) {
      // Isolated test mode does not overwrite formal player save
      return false;
    }

    try {
      const now = Date.now();
      char.lastSavedAt = now;
      const payload: SaveFilePayload = {
        schemaVersion: GameBalanceConfig.saveSchemaVersion,
        savedAt: now,
        character: JSON.parse(JSON.stringify(char))
      };

      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put(payload, isBackup ? BACKUP_KEY : PRIMARY_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('存檔交易失敗'));
      });
      db.close();

      if (!isBackup) {
        EventBus.emit('save:completed', { timestamp: now });
      }
      return true;
    } catch {
      return false;
    }
  }

  static async createBackup(char: CharacterSaveData): Promise<boolean> {
    return this.save(char, true);
  }

  static async load(): Promise<CharacterSaveData | null> {
    try {
      const db = await this.openDB();
      const payload = await new Promise<SaveFilePayload | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(PRIMARY_KEY);
        req.onsuccess = () => resolve(req.result as SaveFilePayload | undefined);
        req.onerror = () => reject(req.error ?? new Error('讀取存檔失敗'));
      });
      db.close();

      if (!payload) return null;
      const migrated = this.migratePayload(payload);
      const validation = this.validatePayload(migrated);
      if (!validation.valid) return null;
      return migrated.character;
    } catch {
      return null;
    }
  }

  static async clearAll(): Promise<void> {
    try {
      const db = await this.openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.delete(PRIMARY_KEY);
        store.delete(BACKUP_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch {
      // ignore
    }
  }

  static migratePayload(payload: SaveFilePayload): SaveFilePayload {
    const cloned: SaveFilePayload = JSON.parse(JSON.stringify(payload));
    if (!cloned.schemaVersion) {
      cloned.schemaVersion = 1;
    }
    if (cloned.character && cloned.character.lastOfflineClaimedAt === undefined) {
      cloned.character.lastOfflineClaimedAt = cloned.character.lastSavedAt || Date.now();
    }
    return cloned;
  }

  static validatePayload(raw: unknown): { valid: boolean; reason?: string } {
    if (!raw || typeof raw !== 'object') {
      return { valid: false, reason: 'JSON 結構無效' };
    }
    const obj = raw as Partial<SaveFilePayload>;
    if (typeof obj.schemaVersion !== 'number' || obj.schemaVersion > GameBalanceConfig.saveSchemaVersion) {
      return { valid: false, reason: '存檔版本不相容或過新' };
    }
    if (!obj.character || typeof obj.character !== 'object') {
      return { valid: false, reason: '缺少角色資料欄位' };
    }

    const c = obj.character as Partial<CharacterSaveData>;
    if (!c.name || typeof c.name !== 'string') return { valid: false, reason: '缺少角色名稱' };
    if (!c.classId || !GameBalanceConfig.classOrder.includes(c.classId)) {
      return { valid: false, reason: '無效的職業代碼' };
    }
    if (typeof c.level !== 'number' || c.level < 1 || c.level > GameBalanceConfig.maxLevel) {
      return { valid: false, reason: '等級數值超出合法範圍 (1~99)' };
    }
    if (typeof c.rebirthCount !== 'number' || c.rebirthCount < 0 || c.rebirthCount > GameBalanceConfig.maxRebirthCount) {
      return { valid: false, reason: '轉生次數超出合法範圍 (0~10)' };
    }
    if (!c.initialStats || !CharacterSystem.validateInitialStats(c.initialStats)) {
      return { valid: false, reason: '初始六項能力總和或上下限不合法' };
    }
    if (typeof c.gold !== 'number' || c.gold < 0 || typeof c.diamonds !== 'number' || c.diamonds < 0) {
      return { valid: false, reason: '貨幣數值異常' };
    }
    if (!Array.isArray(c.inventory) || typeof c.equipment !== 'object') {
      return { valid: false, reason: '背包或裝備資料損毀' };
    }

    return { valid: true };
  }

  static exportToJson(char: CharacterSaveData): string {
    const payload: SaveFilePayload = {
      schemaVersion: GameBalanceConfig.saveSchemaVersion,
      savedAt: Date.now(),
      character: char
    };
    return JSON.stringify(payload, null, 2);
  }

  static importFromJson(jsonStr: string): { ok: boolean; character?: CharacterSaveData; reason?: string } {
    try {
      const parsed = JSON.parse(jsonStr);
      const migrated = this.migratePayload(parsed);
      const validation = this.validatePayload(migrated);
      if (!validation.valid) {
        return { ok: false, reason: validation.reason ?? '存檔驗證失敗' };
      }
      return { ok: true, character: migrated.character };
    } catch {
      return { ok: false, reason: 'JSON 格式解析失敗，未覆蓋現有存檔' };
    }
  }
}
