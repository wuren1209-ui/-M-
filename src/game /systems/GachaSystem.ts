import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { CharacterSaveData, GachaRecord, Rarity } from '../core/types';
import { GameDataRegistry } from '../data/GameDataRegistry';
import { TimeSystem } from '../core/TimeSystem';

export class GachaSystem {
  static ensureDailyReset(char: CharacterSaveData): boolean {
    const today = TimeSystem.getTaipeiDateKey();
    if (char.dailyResetDateTaipei !== today) {
      char.dailyFreeDollPullsRemaining = GameBalanceConfig.gacha.dailyFreePullsPerPool;
      char.dailyFreeMorphPullsRemaining = GameBalanceConfig.gacha.dailyFreePullsPerPool;
      char.dailyArenaRemaining = 5;
      char.dailyAllBonusClaimed = false;
      for (const q of GameDataRegistry.quests) {
        if (q.type === 'daily') {
          char.questProgress[q.id] = {
            questId: q.id,
            currentCount: 0,
            completed: false,
            claimed: false
          };
        }
      }
      char.dailyResetDateTaipei = today;
      return true;
    }
    return false;
  }

  static rollRarity(isFree: boolean, rng: () => number = Math.random): Rarity {
    const table = isFree ? GameBalanceConfig.gacha.freeRates : GameBalanceConfig.gacha.paidRates;
    const roll = rng();
    let acc = 0;
    for (const r of GameBalanceConfig.rarityOrder) {
      acc += table[r];
      if (roll <= acc) return r;
    }
    return 'common';
  }

  static pull(
    char: CharacterSaveData,
    pool: 'doll' | 'morph',
    mode: 'free_single' | 'paid_single' | 'paid_10_plus_1',
    rng: () => number = Math.random
  ): { ok: boolean; reason?: string; record?: GachaRecord } {
    this.ensureDailyReset(char);

    let count = 1;
    let isFree = false;
    let diamondCost = 0;

    if (mode === 'free_single') {
      isFree = true;
      const remaining = pool === 'doll' ? char.dailyFreeDollPullsRemaining : char.dailyFreeMorphPullsRemaining;
      if (remaining <= 0) {
        return { ok: false, reason: '今日免費召喚次數已用完（台灣時間 00:00 重置）' };
      }
      if (pool === 'doll') char.dailyFreeDollPullsRemaining -= 1;
      else char.dailyFreeMorphPullsRemaining -= 1;
    } else if (mode === 'paid_single') {
      diamondCost = GameBalanceConfig.gacha.singlePullDiamonds;
      if (char.diamonds < diamondCost) return { ok: false, reason: '鑽石不足' };
      char.diamonds -= diamondCost;
    } else {
      count = GameBalanceConfig.gacha.tenPlusOneCount; // 11 pulls
      diamondCost = GameBalanceConfig.gacha.tenPlusOneDiamonds; // 2700 diamonds
      if (char.diamonds < diamondCost) return { ok: false, reason: '鑽石不足（需要 2700 鑽石）' };
      char.diamonds -= diamondCost;
    }

    const catalog = pool === 'doll' ? GameDataRegistry.dolls : GameDataRegistry.morphs;
    const ownedMap = pool === 'doll' ? char.ownedDolls : char.ownedMorphs;
    const results: GachaRecord['results'] = [];

    for (let i = 0; i < count; i++) {
      const rarity = this.rollRarity(isFree, rng);
      const candidates = catalog.filter((item) => item.rarity === rarity);
      const chosen = candidates.length > 0 ? candidates[Math.floor(rng() * candidates.length)] : catalog[0];
      const isDuplicate = (ownedMap[chosen.id] ?? 0) > 0;
      ownedMap[chosen.id] = (ownedMap[chosen.id] ?? 0) + 1;

      if (isDuplicate) {
        // Duplicate compensation: small gold bonus for synthesis/collection progress
        char.gold += 250;
      }

      results.push({
        id: chosen.id,
        name: chosen.name,
        rarity: chosen.rarity,
        isDuplicate
      });
    }

    const record: GachaRecord = {
      timestamp: Date.now(),
      pool,
      isFree,
      results
    };
    char.gachaHistory.unshift(record);
    if (char.gachaHistory.length > 40) char.gachaHistory.length = 40;

    return { ok: true, record };
  }
}
