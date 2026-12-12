import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { CharacterSystem } from '../core/CharacterSystem';
import { CharacterSaveData } from '../core/types';

export interface RebirthPreview {
  eligible: boolean;
  reason?: string;
  currentRebirth: number;
  nextRebirth: number;
  currentExpMultiplier: number;
  nextExpMultiplier: number;
  newTitle: string;
}

export class RebirthSystem {
  static getPreview(char: CharacterSaveData): RebirthPreview {
    const currentRebirth = char.rebirthCount;
    const nextRebirth = currentRebirth + 1;
    const currentExpMultiplier = GameBalanceConfig.getRebirthExpMultiplier(currentRebirth);
    const nextExpMultiplier = GameBalanceConfig.getRebirthExpMultiplier(Math.min(nextRebirth, GameBalanceConfig.maxRebirthCount));

    if (char.level < GameBalanceConfig.maxLevel) {
      return {
        eligible: false,
        reason: `需達到 ${GameBalanceConfig.maxLevel} 級才可進行轉生`,
        currentRebirth,
        nextRebirth,
        currentExpMultiplier,
        nextExpMultiplier,
        newTitle: ''
      };
    }

    if (currentRebirth >= GameBalanceConfig.maxRebirthCount) {
      return {
        eligible: false,
        reason: `已達最高轉生次數（${GameBalanceConfig.maxRebirthCount} 次）`,
        currentRebirth,
        nextRebirth: currentRebirth,
        currentExpMultiplier,
        nextExpMultiplier: currentExpMultiplier,
        newTitle: ''
      };
    }

    return {
      eligible: true,
      currentRebirth,
      nextRebirth,
      currentExpMultiplier,
      nextExpMultiplier,
      newTitle: `${nextRebirth}轉・傳說繼承者`
    };
  }

  static executeRebirth(char: CharacterSaveData): { ok: boolean; message: string } {
    const preview = this.getPreview(char);
    if (!preview.eligible) {
      return { ok: false, message: preview.reason ?? '無法轉生' };
    }

    // Preserve: initial 6 stats, permanentGrowthStats, freeAllocatedStats, equipment, skills,
    // collections, morphs, dolls, gold, diamonds, quests, achievements.
    // Do NOT duplicate permanent stats or rebirth rewards.
    char.rebirthCount = preview.nextRebirth;
    char.level = 1;
    char.exp = 0;

    if (!char.titles.includes(preview.newTitle)) {
      char.titles.push(preview.newTitle);
      char.activeTitle = preview.newTitle;
    }

    // Recalculate HP, MP, Shield for Lv 1
    const computed = CharacterSystem.computeAttributes(char);
    char.hp = computed.maxHp;
    char.mp = computed.maxMp;
    char.shield = computed.maxShield;

    return {
      ok: true,
      message: `成功完成第 ${char.rebirthCount} 次轉生！獲得稱號「${preview.newTitle}」，經驗倍率調整為 ${preview.nextExpMultiplier.toFixed(1)}x。`
    };
  }
}
