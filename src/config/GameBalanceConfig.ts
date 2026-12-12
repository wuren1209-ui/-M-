import { ClassId, Rarity, StatKey } from '../game/core/types';

export const GameBalanceConfig = {
  saveSchemaVersion: 1,
  timezone: 'Asia/Taipei',
  maxLevel: 99,
  maxRebirthCount: 10,
  maxSingleStat: 35,
  initialStatTotal: 75,
  initialStatMin: 7,
  initialStatMax: 20,
  freeStatPointStartLevel: 51,
  rebirthExpMultiplierMax: 3,
  rebirthExpStepPerCount: 0.2,
  offlineMaxHours: 12,
  offlineMaxSeconds: 12 * 3600,

  // Fixed timestep simulation (60Hz logic tick or 20Hz AI/combat tick)
  fixedTimeStepMs: 50,

  // Paladin Holy Shield
  paladin: {
    baseShieldConversionPct: 30,
    frostSwordConversionBonusPct: 70,
    maxShieldConversionPct: 100,
    winterKingSetId: 'winter_king_set',
    frostSwordItemId: 'wpn_frost_holy_sword',
    winterKingMaxShieldMultiplier: 3,
    frostLegacyUnlockLevel: 52
  },

  // Experience curve: smooth early, steady mid, long-term high level
  getBaseExpForLevel(level: number): number {
    if (level <= 1) return 100;
    if (level >= 99) return 0;
    const base = 100 * Math.pow(level, 2.35);
    const highTierMultiplier = level >= 50 ? 1 + (level - 49) * 0.12 : 1;
    const endGameMultiplier = level >= 80 ? 1 + (level - 79) * 0.2 : 1;
    return Math.floor(base * highTierMultiplier * endGameMultiplier);
  },

  getRebirthExpMultiplier(rebirthCount: number): number {
    const clamped = Math.max(0, Math.min(rebirthCount, 10));
    return Math.min(1 + 0.2 * clamped, 3);
  },

  getExpRequired(level: number, rebirthCount: number): number {
    return Math.floor(this.getBaseExpForLevel(level) * this.getRebirthExpMultiplier(rebirthCount));
  },

  // Combat & Stat Formulas
  statWeights: {
    STR: { atkPerPoint: 2.2 },
    DEX: { hitPerPoint: 1.8, evaPerPoint: 1.2, atkSpeedPctPerPoint: 1.1 },
    CON: { hpPerPoint: 18, defPerPoint: 1.4 },
    INT: { matkPerPoint: 2.5 },
    WIS: { mpPerPoint: 14, mdefPerPoint: 1.6 },
    CHA: { summonBonusPctPerPoint: 1.5 }
  },

  combat: {
    baseHitChance: 82,
    minHitChance: 35,
    maxHitChance: 99,
    baseCritRate: 5,
    maxCritRate: 75,
    baseCritDmgPct: 150,
    defMitigationFactor: 100,
    elementalAdvantageMultiplier: 1.25,
    elementalDisadvantageMultiplier: 0.85,
    undeadDefaultBonusPct: 25
  },

  // Equipment Enhancement
  enhancement: {
    getSuccessRate(currentLevel: number, safeZone: number, isBlessed: boolean): number {
      if (currentLevel < safeZone) return 1.0;
      const over = currentLevel - safeZone;
      const baseRate = Math.max(0.08, 0.72 - over * 0.11);
      return isBlessed ? Math.min(0.95, baseRate + 0.15) : baseRate;
    },
    statScalePerLevel: 0.14
  },

  // Gacha & Daily Economy
  gacha: {
    dailyFreePullsPerPool: 10,
    singlePullDiamonds: 300,
    tenPlusOneDiamonds: 2700,
    tenPlusOneCount: 11,
    freeRates: {
      common: 0.62,
      uncommon: 0.26,
      rare: 0.095,
      heroic: 0.02,
      legendary: 0.0045,
      mythic: 0.0005
    } as Record<Rarity, number>,
    paidRates: {
      common: 0.45,
      uncommon: 0.30,
      rare: 0.17,
      heroic: 0.06,
      legendary: 0.017,
      mythic: 0.003
    } as Record<Rarity, number>
  },

  dailyQuests: {
    count: 10,
    diamondsPerQuest: 20,
    allCompleteBonusDiamonds: 100,
    maxDailyDiamonds: 300
  },

  rarityOrder: ['common', 'uncommon', 'rare', 'heroic', 'legendary', 'mythic'] as Rarity[],
  rarityLabels: {
    common: '普通',
    uncommon: '精良',
    rare: '稀有',
    heroic: '英雄',
    legendary: '傳說',
    mythic: '神話'
  } as Record<Rarity, string>,

  rarityColors: {
    common: '#b8c0cc',
    uncommon: '#4ade80',
    rare: '#38bdf8',
    heroic: '#c084fc',
    legendary: '#f59e0b',
    mythic: '#f43f5e'
  } as Record<Rarity, string>,

  statLabels: {
    STR: '力量 (STR)',
    DEX: '敏捷 (DEX)',
    CON: '體質 (CON)',
    INT: '智力 (INT)',
    WIS: '精神 (WIS)',
    CHA: '魅力 (CHA)'
  } as Record<StatKey, string>,

  classOrder: ['knight', 'elf', 'mage', 'dark_elf', 'paladin'] as ClassId[]
};
