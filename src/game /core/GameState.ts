import { CharacterSystem, TemporaryBuff } from './CharacterSystem';
import { EventBus } from './EventBus';
import { CharacterSaveData, ComputedAttributes } from './types';

class GameStateImpl {
  private character: CharacterSaveData | null = null;
  private computed: ComputedAttributes | null = null;
  private activeBuffs: TemporaryBuff[] = [];
  private isTestIsolated = false;

  setCharacter(char: CharacterSaveData | null): void {
    this.character = char;
    this.activeBuffs = [];
    this.recompute();
    EventBus.emit('state:updated', undefined);
  }

  getCharacter(): CharacterSaveData | null {
    return this.character;
  }

  getComputed(): ComputedAttributes | null {
    return this.computed;
  }

  setTestIsolated(isolated: boolean): void {
    this.isTestIsolated = isolated;
  }

  getIsTestIsolated(): boolean {
    return this.isTestIsolated;
  }

  addBuff(buff: TemporaryBuff): void {
    this.activeBuffs = this.activeBuffs.filter((b) => b.type !== buff.type && b.expiresAtMs > Date.now());
    this.activeBuffs.push(buff);
    this.recompute();
    EventBus.emit('state:updated', undefined);
  }

  getActiveBuffs(): TemporaryBuff[] {
    const now = Date.now();
    this.activeBuffs = this.activeBuffs.filter((b) => b.expiresAtMs > now);
    return this.activeBuffs;
  }

  recompute(): void {
    if (!this.character) {
      this.computed = null;
      return;
    }
    this.computed = CharacterSystem.computeAttributes(this.character, this.getActiveBuffs());
    CharacterSystem.clampVitals(this.character, this.computed);
  }

  notifyUpdated(): void {
    this.recompute();
    EventBus.emit('state:updated', undefined);
  }
}

export const GameState = new GameStateImpl();
