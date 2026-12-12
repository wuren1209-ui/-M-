import { EventBus } from './EventBus';
import { GameState } from './GameState';

export interface WorldActions {
  changeMap: (mapId: string, spawnX?: number, spawnY?: number) => void;
  castSkillSlot: (slotIndex: number) => void;
  toggleAutoPlay: () => void;
  spawnTestMonster: (monsterId: string) => void;
  setPlayerPosition: (x: number, y: number) => void;
  getMiniMapSnapshot: () => {
    playerX: number;
    playerY: number;
    mapWidth: number;
    mapHeight: number;
    monsters: Array<{ x: number; y: number; tier: string }>;
    portals: Array<{ x: number; y: number; label: string }>;
  } | null;
}

class GameBridgeImpl {
  private worldActions: WorldActions | null = null;

  registerWorldActions(actions: WorldActions | null): void {
    this.worldActions = actions;
  }

  changeMap(mapId: string, spawnX?: number, spawnY?: number): void {
    this.worldActions?.changeMap(mapId, spawnX, spawnY);
  }

  castSkillSlot(slotIndex: number): void {
    this.worldActions?.castSkillSlot(slotIndex);
  }

  toggleAutoPlay(): void {
    const char = GameState.getCharacter();
    if (!char) return;
    char.autoPlay.enabled = !char.autoPlay.enabled;
    GameState.notifyUpdated();
    this.worldActions?.toggleAutoPlay();
  }

  spawnTestMonster(monsterId: string): void {
    this.worldActions?.spawnTestMonster(monsterId);
  }

  getMiniMapSnapshot() {
    return this.worldActions?.getMiniMapSnapshot() ?? null;
  }

  submitChatCommand(input: string): boolean {
    const trimmed = input.trim();
    if (trimmed === 'Whosyourdaddy') {
      EventBus.emit('admin:open', undefined);
      EventBus.emit('combat:log', { message: '[系統] 已開啟隱藏管理者測試面板。', kind: 'system' });
      return true;
    }
    if (trimmed.length > 0) {
      EventBus.emit('combat:log', { message: `[對話] ${trimmed}`, kind: 'normal' });
    }
    return false;
  }
}

export const GameBridge = new GameBridgeImpl();
