import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { GameDataRegistry } from '../data/GameDataRegistry';
import {
  CharacterSaveData,
  ClassId,
  ComputedAttributes,
  EquipSlot,
  InventoryItem,
  StatKey,
  StatsBlock
} from './types';
import { TimeSystem } from './TimeSystem';

const STAT_KEYS: StatKey[] = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];

export interface DiceRollResult {
  rawDice: StatsBlock;
  finalStats: StatsBlock;
  valid: boolean;
}

export interface TemporaryBuff {
  type: 'atk_buff' | 'def_buff' | 'counter';
  power: number;
  expiresAtMs: number;
}

export class CharacterSystem {
  static roll3D6(): number {
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const d3 = Math.floor(Math.random() * 6) + 1;
    return d1 + d2 + d3;
  }

  static rollInitialStats(): DiceRollResult {
    const rawDice: StatsBlock = {
      STR: this.roll3D6(),
      DEX: this.roll3D6(),
      CON: this.roll3D6(),
      INT: this.roll3D6(),
      WIS: this.roll3D6(),
      CHA: this.roll3D6()
    };

    const rawSum = STAT_KEYS.reduce((acc, k) => acc + rawDice[k], 0);
    const target = GameBalanceConfig.initialStatTotal; // 75
    const minVal = GameBalanceConfig.initialStatMin;   // 7
    const maxVal = GameBalanceConfig.initialStatMax;   // 20

    // Step 4 & 5: Proportional normalization + Largest Remainder Method
    const exacts = STAT_KEYS.map((k) => ({
      key: k,
      exact: (rawDice[k] / rawSum) * target
    }));

    const finalStats: StatsBlock = { STR: 7, DEX: 7, CON: 7, INT: 7, WIS: 7, CHA: 7 };
    const remainders: Array<{ key: StatKey; rem: number }> = [];
    let currentSum = 0;

    for (const item of exacts) {
      const floored = Math.floor(item.exact);
      finalStats[item.key] = floored;
      currentSum += floored;
      remainders.push({ key: item.key, rem: item.exact - floored });
    }

    remainders.sort((a, b) => b.rem - a.rem);
    let diff = target - currentSum;
    let idx = 0;
    while (diff > 0) {
      finalStats[remainders[idx % remainders.length].key] += 1;
      diff -= 1;
      idx += 1;
    }

    // Step 6: Clamp [7, 20] and redistribute excess/deficit
    let pool = 0;
    for (const k of STAT_KEYS) {
      if (finalStats[k] < minVal) {
        pool -= minVal - finalStats[k];
        finalStats[k] = minVal;
      } else if (finalStats[k] > maxVal) {
        pool += finalStats[k] - maxVal;
        finalStats[k] = maxVal;
      }
    }

    let guard = 0;
    while (pool !== 0 && guard < 200) {
      guard += 1;
      if (pool > 0) {
        // Distribute extra points to stats below maxVal, prioritizing highest raw dice
        const candidates = [...STAT_KEYS]
          .filter((k) => finalStats[k] < maxVal)
          .sort((a, b) => rawDice[b] - rawDice[a]);
        if (candidates.length === 0) break;
        for (const k of candidates) {
          if (pool <= 0) break;
          finalStats[k] += 1;
          pool -= 1;
        }
      } else {
        // Reclaim points from stats above minVal, prioritizing lowest raw dice
        const candidates = [...STAT_KEYS]
          .filter((k) => finalStats[k] > minVal)
          .sort((a, b) => rawDice[a] - rawDice[b]);
        if (candidates.length === 0) break;
        for (const k of candidates) {
          if (pool >= 0) break;
          finalStats[k] -= 1;
          pool += 1;
        }
      }
    }

    const valid = this.validateInitialStats(finalStats);
    return { rawDice, finalStats, valid };
  }

  static validateInitialStats(stats: StatsBlock): boolean {
    const sum = STAT_KEYS.reduce((acc, k) => acc + stats[k], 0);
    if (sum !== GameBalanceConfig.initialStatTotal) return false;
    return STAT_KEYS.every(
      (k) => stats[k] >= GameBalanceConfig.initialStatMin && stats[k] <= GameBalanceConfig.initialStatMax
    );
  }

  static createNewCharacter(name: string, classId: ClassId, diceRoll: DiceRollResult): CharacterSaveData {
    const today = TimeSystem.getTaipeiDateKey();
    const starterWeaponId =
      classId === 'knight'
        ? 'wpn_rusty_sword'
        : classId === 'elf'
          ? 'wpn_oak_bow'
          : classId === 'mage'
            ? 'wpn_apprentice_staff'
            : classId === 'dark_elf'
              ? 'wpn_iron_twin_blades'
              : 'wpn_paladin_mace';

    const classSkills = GameDataRegistry.getSkillsForClass(classId);
    const unlockedSkillIds = classSkills.filter((s) => s.unlockLevel <= 1).map((s) => s.id);
    const activeStarter = classSkills.find((s) => s.unlockLevel <= 1 && s.type === 'active')?.id ?? null;

    const starterWeapon: InventoryItem = {
      instanceId: `inst_${Date.now()}_wpn`,
      itemId: starterWeaponId,
      quantity: 1,
      enhanceLevel: 0,
      locked: false
    };

    const starterArmor: InventoryItem = {
      instanceId: `inst_${Date.now()}_arm`,
      itemId: 'eq_1_armor',
      quantity: 1,
      enhanceLevel: 0,
      locked: false
    };

    const char: CharacterSaveData = {
      name: name.trim() || '無名繼承者',
      classId,
      level: 1,
      exp: 0,
      hp: 200,
      mp: 100,
      shield: 0,
      rebirthCount: 0,
      titles: ['初出茅廬'],
      activeTitle: '初出茅廬',
      initialDiceRolls: { ...diceRoll.rawDice },
      initialStats: { ...diceRoll.finalStats },
      permanentGrowthStats: { STR: 0, DEX: 0, CON: 0, INT: 0, WIS: 0, CHA: 0 },
      freeAllocatedStats: { STR: 0, DEX: 0, CON: 0, INT: 0, WIS: 0, CHA: 0 },
      unspentStatPoints: 0,
      gold: 1500,
      diamonds: 600,
      currentMapId: 'map_01',
      position: { x: 12, y: 12 },
      equipment: {
        weapon: starterWeapon,
        armor: starterArmor
      },
      inventory: [
        { instanceId: `inst_${Date.now()}_hp`, itemId: 'pot_hp_small', quantity: 30, enhanceLevel: 0, locked: false },
        { instanceId: `inst_${Date.now()}_mp`, itemId: 'pot_mp_small', quantity: 15, enhanceLevel: 0, locked: false },
        { instanceId: `inst_${Date.now()}_scrw`, itemId: 'scr_weapon', quantity: 2, enhanceLevel: 0, locked: false },
        { instanceId: `inst_${Date.now()}_scra`, itemId: 'scr_armor', quantity: 2, enhanceLevel: 0, locked: false }
      ],
      unlockedSkillIds,
      skillHotbar: [activeStarter, null, null, null, null, null, null, null],
      ownedDolls: {},
      equippedDollId: null,
      ownedMorphs: {},
      equippedMorphId: null,
      unlockedCollections: [],
      questProgress: {},
      dailyResetDateTaipei: today,
      dailyFreeDollPullsRemaining: GameBalanceConfig.gacha.dailyFreePullsPerPool,
      dailyFreeMorphPullsRemaining: GameBalanceConfig.gacha.dailyFreePullsPerPool,
      dailyArenaRemaining: 5,
      dailyAllBonusClaimed: false,
      gachaHistory: [],
      arenaHistory: [],
      arenaPoints: 1000,
      bossKillCounts: {},
      totalMonsterKills: 0,
      autoPlay: {
        enabled: false,
        huntRangeTiles: 9,
        prioritizeBoss: false,
        useSkills: true,
        hpPotionThresholdPct: 60,
        mpPotionThresholdPct: 30,
        autoLoot: true,
        autoSellEnabled: false,
        autoSellMaxRarity: 'common',
        autoSellWhitelistIds: [],
        autoSellBlacklistIds: [],
        hpPotionItemId: 'pot_hp_small',
        mpPotionItemId: 'pot_mp_small'
      },
      frostLegacyCompleted: false,
      lastSavedAt: Date.now(),
      lastOfflineClaimedAt: Date.now()
    };

    const computed = this.computeAttributes(char);
    char.hp = computed.maxHp;
    char.mp = computed.maxMp;
    char.shield = computed.maxShield;
    return char;
  }

  static computePaladinBaseShield(initialWis: number, level: number): number {
    // Shield = ((Initial_WIS + Level) * Level) / 2
    return Math.floor(((initialWis + level) * level) / 2);
  }

  static computeAttributes(char: CharacterSaveData, activeBuffs: TemporaryBuff[] = []): ComputedAttributes {
    const classDef = GameDataRegistry.getClass(char.classId);

    // 1. Base + Permanent Growth + Free Allocated (never exceeding 35 per base stat)
    const baseStats: StatsBlock = { STR: 0, DEX: 0, CON: 0, INT: 0, WIS: 0, CHA: 0 };
    for (const k of STAT_KEYS) {
      const raw =
        char.initialStats[k] +
        Math.floor(char.permanentGrowthStats[k]) +
        char.freeAllocatedStats[k];
      baseStats[k] = Math.min(GameBalanceConfig.maxSingleStat, raw);
    }

    // 2. Equipment bonuses (with enhancement scaling)
    let eqAtk = 0;
    let eqMatk = 0;
    let eqDef = 0;
    let eqMdef = 0;
    let eqHp = 0;
    let eqMp = 0;
    let eqHit = 0;
    let eqEva = 0;
    let eqCritRate = 0;
    let eqCritDmg = 0;
    let eqAtkSpeed = 0;
    let eqMoveSpeed = 0;
    let eqLifesteal = 0;
    let eqUndeadBonus = 0;
    let shieldConvBonus = 0;
    let shieldMaxMult = 1;
    let winterKingCount = 0;

    const slots = Object.keys(char.equipment) as EquipSlot[];
    for (const slot of slots) {
      const invItem = char.equipment[slot];
      if (!invItem) continue;
      const def = GameDataRegistry.getItem(invItem.itemId);
      if (!def) continue;

      if (def.setId === GameBalanceConfig.paladin.winterKingSetId) {
        winterKingCount += 1;
      }

      const scale = 1 + invItem.enhanceLevel * GameBalanceConfig.enhancement.statScalePerLevel;
      const b = def.baseBonuses;
      if (b.atk) eqAtk += Math.round(b.atk * scale);
      if (b.matk) eqMatk += Math.round(b.matk * scale);
      if (b.def) eqDef += Math.round(b.def * scale);
      if (b.mdef) eqMdef += Math.round(b.mdef * scale);
      if (b.hp) eqHp += Math.round(b.hp * scale);
      if (b.mp) eqMp += Math.round(b.mp * scale);
      if (b.hit) eqHit += Math.round(b.hit * scale);
      if (b.eva) eqEva += Math.round(b.eva * scale);
      if (b.critRate) eqCritRate += b.critRate;
      if (b.critDmg) eqCritDmg += b.critDmg;
      if (b.atkSpeed) eqAtkSpeed += b.atkSpeed;
      if (b.moveSpeed) eqMoveSpeed += b.moveSpeed;
      if (b.lifesteal) eqLifesteal += b.lifesteal;
      if (b.undeadBonusPct) eqUndeadBonus += b.undeadBonusPct;
      if (b.shieldConversionBonusPct) shieldConvBonus += b.shieldConversionBonusPct;
      if (b.shieldMaxMultiplier && b.shieldMaxMultiplier > shieldMaxMult) {
        shieldMaxMult = b.shieldMaxMultiplier;
      }
      if (b.stats) {
        for (const k of STAT_KEYS) {
          if (b.stats[k]) baseStats[k] += b.stats[k]!;
        }
      }
    }

    if (winterKingCount >= 6) {
      shieldMaxMult = Math.max(shieldMaxMult, GameBalanceConfig.paladin.winterKingMaxShieldMultiplier);
    }

    // 3. Passive skills
    let passiveHpPct = 0;
    let passiveMpPct = 0;
    let passiveAtkPct = 0;
    let passiveMatkPct = 0;
    let passiveDefPct = 0;
    let passiveDefFlat = 0;
    let passiveMdefFlat = 0;
    let passiveHitFlat = 0;
    let passiveEvaFlat = 0;
    let passiveCritRate = 0;
    let passiveCritDmg = 0;
    let passiveAtkSpeed = 0;
    let passiveMoveSpeed = 0;
    let passiveLifesteal = 0;
    let passiveShieldPct = 0;

    for (const sid of char.unlockedSkillIds) {
      const skill = GameDataRegistry.getSkill(sid);
      if (!skill || skill.type !== 'passive') continue;
      if (sid === 'knt_iron_skin') { passiveDefPct += 15; passiveHpPct += 8; }
      if (sid === 'knt_vitality') { passiveHpPct += 15; }
      if (sid === 'knt_sword_mastery') { passiveAtkPct += 12; passiveHitFlat += 10; }
      if (sid === 'knt_unyielding') { passiveDefFlat += 20; passiveHpPct += 18; }
      if (sid === 'elf_eagle_eye') { passiveHitFlat += 15; passiveCritRate += 6; }
      if (sid === 'elf_elemental_resist') { passiveMdefFlat += 20; }
      if (sid === 'elf_bow_mastery') { passiveAtkPct += 15; passiveAtkSpeed += 12; }
      if (sid === 'elf_soul_of_forest') { baseStats.DEX += 4; passiveEvaFlat += 10; passiveCritDmg += 25; }
      if (sid === 'mag_meditation') { passiveMpPct += 18; }
      if (sid === 'mag_arcane_wisdom') { passiveMatkPct += 15; passiveMdefFlat += 18; }
      if (sid === 'mag_mana_drain') { passiveCritRate += 8; }
      if (sid === 'mag_elemental_master') { passiveMatkPct += 20; baseStats.INT += 4; }
      if (sid === 'de_uncanny_dodge') { passiveEvaFlat += 12; passiveMoveSpeed += 10; }
      if (sid === 'de_burning_spirit') { passiveAtkSpeed += 15; passiveCritRate += 10; }
      if (sid === 'de_dual_mastery') { passiveAtkPct += 14; passiveCritDmg += 30; }
      if (sid === 'de_assassin_instinct') { passiveHitFlat += 15; passiveLifesteal += 4; baseStats.DEX += 4; }
      if (sid === 'pal_holy_shield_mastery') { passiveShieldPct += 15; eqUndeadBonus += 25; }
      if (sid === 'pal_undead_purger') { eqUndeadBonus += 30; passiveMdefFlat += 15; }
      if (sid === 'pal_sacred_vitality') { passiveHpPct += 16; baseStats.WIS += 3; }
      if (sid === 'pal_immortal_faith') { passiveShieldPct += 25; passiveDefPct += 8; }
    }

    // 4. Magic Doll + Morph + Collection bonuses
    let dollAtk = 0;
    let dollDef = 0;
    let dollHp = 0;
    let dollMp = 0;
    let expBonusPct = 0;
    let dropBonusPct = 0;
    let dollMovePct = 0;

    if (char.equippedDollId) {
      const doll = GameDataRegistry.getDoll(char.equippedDollId);
      if (doll) {
        dollAtk = doll.atk;
        dollDef = doll.def;
        dollHp = doll.hp;
        dollMp = doll.mp;
        expBonusPct += doll.expBonusPct;
        dropBonusPct += doll.dropBonusPct;
        dollMovePct += doll.moveSpeedPct;
      }
    }

    let morphAtk = 0;
    let morphDef = 0;
    let morphHp = 0;
    let morphMp = 0;
    let morphHit = 0;
    let morphAtkSpeedPct = 0;
    let morphMoveSpeedPct = 0;

    if (char.equippedMorphId) {
      const morph = GameDataRegistry.getMorph(char.equippedMorphId);
      if (morph) {
        morphAtk = morph.atk;
        morphDef = morph.def;
        morphHp = morph.hp;
        morphMp = morph.mp;
        morphHit = morph.hit;
        morphAtkSpeedPct = morph.atkSpeedPct;
        morphMoveSpeedPct = morph.moveSpeedPct;
      }
    }

    // Collection bonuses: each unique owned doll/morph gives small account-wide bonus
    const ownedDollCount = Object.keys(char.ownedDolls).length;
    const ownedMorphCount = Object.keys(char.ownedMorphs).length;
    const colAtk = ownedDollCount * 2 + ownedMorphCount * 3;
    const colDef = ownedDollCount * 2 + ownedMorphCount * 2;
    const colHp = (ownedDollCount + ownedMorphCount) * 20;

    // 5. Temporary active buffs
    const now = Date.now();
    let buffAtkPct = 0;
    let buffDefPct = 0;
    for (const b of activeBuffs) {
      if (b.expiresAtMs > now) {
        if (b.type === 'atk_buff') buffAtkPct += b.power;
        if (b.type === 'def_buff') buffDefPct += b.power;
      }
    }

    // 6. Final unified formula calculation
    const w = GameBalanceConfig.statWeights;
    const rawHp =
      classDef.baseHp +
      (char.level - 1) * classDef.hpPerLevel +
      baseStats.CON * w.CON.hpPerPoint +
      eqHp +
      dollHp +
      morphHp +
      colHp;
    const maxHp = Math.floor(rawHp * (1 + passiveHpPct / 100));

    const rawMp =
      classDef.baseMp +
      (char.level - 1) * classDef.mpPerLevel +
      baseStats.WIS * w.WIS.mpPerPoint +
      eqMp +
      dollMp +
      morphMp;
    const maxMp = Math.floor(rawMp * (1 + passiveMpPct / 100));

    const rawAtk = 10 + baseStats.STR * w.STR.atkPerPoint + char.level * 1.6 + eqAtk + dollAtk + morphAtk + colAtk;
    const atk = Math.floor(rawAtk * (1 + (passiveAtkPct + buffAtkPct) / 100));

    const rawMatk = 8 + baseStats.INT * w.INT.matkPerPoint + char.level * 1.5 + eqMatk + dollAtk + morphAtk + colAtk;
    const matk = Math.floor(rawMatk * (1 + (passiveMatkPct + buffAtkPct) / 100));

    const rawDef = 4 + baseStats.CON * w.CON.defPerPoint + char.level * 0.9 + eqDef + dollDef + morphDef + colDef + passiveDefFlat;
    const def = Math.floor(rawDef * (1 + (passiveDefPct + buffDefPct) / 100));

    const mdef = Math.floor(4 + baseStats.WIS * w.WIS.mdefPerPoint + char.level * 0.8 + eqMdef + passiveMdefFlat);

    const hit = Math.floor(GameBalanceConfig.combat.baseHitChance + baseStats.DEX * w.DEX.hitPerPoint + eqHit + morphHit + passiveHitFlat);
    const eva = Math.floor(4 + baseStats.DEX * w.DEX.evaPerPoint + eqEva + passiveEvaFlat);
    const critRate = Math.min(
      GameBalanceConfig.combat.maxCritRate,
      GameBalanceConfig.combat.baseCritRate + baseStats.DEX * 0.35 + eqCritRate + passiveCritRate
    );
    const critDmg = GameBalanceConfig.combat.baseCritDmgPct + eqCritDmg + passiveCritDmg;

    const atkSpeed = Number(
      (
        classDef.baseAttackSpeed *
        (1 + (baseStats.DEX * w.DEX.atkSpeedPctPerPoint + eqAtkSpeed + passiveAtkSpeed + morphAtkSpeedPct) / 100)
      ).toFixed(2)
    );
    const moveSpeed = Math.floor(
      classDef.baseMoveSpeed * (1 + (eqMoveSpeed + passiveMoveSpeed + dollMovePct + morphMoveSpeedPct) / 100)
    );

    // Paladin Holy Shield
    let maxShield = 0;
    let shieldConversionPct = 0;
    if (char.classId === 'paladin') {
      const baseShield = this.computePaladinBaseShield(char.initialStats.WIS, char.level);
      maxShield = Math.floor(baseShield * shieldMaxMult * (1 + passiveShieldPct / 100));
      shieldConversionPct = Math.min(
        GameBalanceConfig.paladin.maxShieldConversionPct,
        GameBalanceConfig.paladin.baseShieldConversionPct + shieldConvBonus
      );
    }

    return {
      maxHp,
      maxMp,
      maxShield,
      shieldConversionPct,
      atk,
      matk,
      def,
      mdef,
      hit,
      eva,
      critRate,
      critDmg,
      atkSpeed,
      moveSpeed,
      lifesteal: eqLifesteal + passiveLifesteal,
      expBonusPct,
      dropBonusPct,
      undeadBonusPct: eqUndeadBonus,
      finalStats: baseStats
    };
  }

  static clampVitals(char: CharacterSaveData, computed: ComputedAttributes): void {
    if (char.hp > computed.maxHp) char.hp = computed.maxHp;
    if (char.mp > computed.maxMp) char.mp = computed.maxMp;
    if (char.shield > computed.maxShield) char.shield = computed.maxShield;
    if (char.hp < 0) char.hp = 0;
    if (char.mp < 0) char.mp = 0;
    if (char.shield < 0) char.shield = 0;
  }

  static addExp(char: CharacterSaveData, amount: number): { leveledUp: boolean; newLevel: number } {
    if (char.level >= GameBalanceConfig.maxLevel || amount <= 0) {
      return { leveledUp: false, newLevel: char.level };
    }

    const computedBefore = this.computeAttributes(char);
    const bonusMult = 1 + computedBefore.expBonusPct / 100;
    char.exp += Math.floor(amount * bonusMult);

    let leveledUp = false;
    const classDef = GameDataRegistry.getClass(char.classId);

    while (char.level < GameBalanceConfig.maxLevel) {
      const needed = GameBalanceConfig.getExpRequired(char.level, char.rebirthCount);
      if (needed <= 0 || char.exp < needed) break;

      char.exp -= needed;
      char.level += 1;
      leveledUp = true;

      // Levels 1..50: class growth formula; 51+: +1 free stat point
      if (char.level <= 50) {
        for (const k of STAT_KEYS) {
          const maxGrowth = Math.max(0, GameBalanceConfig.maxSingleStat - char.initialStats[k]);
          char.permanentGrowthStats[k] = Math.min(maxGrowth, char.permanentGrowthStats[k] + classDef.statGrowth[k]);
        }
      } else {
        char.unspentStatPoints += 1;
      }

      // Unlock skills at or below new level (excluding Frost Legacy which is quest-unlocked)
      const skills = GameDataRegistry.getSkillsForClass(char.classId);
      for (const s of skills) {
        if (!s.isFrostLegacy && s.unlockLevel <= char.level && !char.unlockedSkillIds.includes(s.id)) {
          char.unlockedSkillIds.push(s.id);
          if (s.type === 'active') {
            const emptyIdx = char.skillHotbar.findIndex((slot) => slot === null);
            if (emptyIdx !== -1) {
              char.skillHotbar[emptyIdx] = s.id;
            }
          }
        }
      }
    }

    if (char.level >= GameBalanceConfig.maxLevel) {
      char.exp = 0;
    }

    if (leveledUp) {
      const computedAfter = this.computeAttributes(char);
      char.hp = computedAfter.maxHp;
      char.mp = computedAfter.maxMp;
      char.shield = computedAfter.maxShield;
    }

    return { leveledUp, newLevel: char.level };
  }

  static allocateFreeStat(char: CharacterSaveData, key: StatKey): boolean {
    if (char.unspentStatPoints <= 0) return false;
    const baseCurrent =
      char.initialStats[key] +
      Math.floor(char.permanentGrowthStats[key]) +
      char.freeAllocatedStats[key];
    if (baseCurrent >= GameBalanceConfig.maxSingleStat) return false;

    char.freeAllocatedStats[key] += 1;
    char.unspentStatPoints -= 1;
    return true;
  }
}
