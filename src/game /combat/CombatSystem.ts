import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { CharacterSaveData, ComputedAttributes, ElementType, SkillDefinition } from '../core/types';

export interface CombatDamageResult {
  hit: boolean;
  isCrit: boolean;
  rawDamage: number;
  effectiveDamage: number;
  shieldRestored: number;
  shieldAbsorbed: number;
  hpDamage: number;
  lifestealHealed: number;
  elementMultiplier: number;
}

export interface CombatTargetStats {
  def: number;
  mdef: number;
  eva: number;
  level: number;
  element: ElementType;
  isUndead?: boolean;
}

export class CombatSystem {
  static getElementMultiplier(attackerEl: ElementType, defenderEl: ElementType): number {
    if (attackerEl === 'none' || defenderEl === 'none') return 1;
    if (attackerEl === 'holy' && defenderEl === 'dark') return GameBalanceConfig.combat.elementalAdvantageMultiplier;
    if (attackerEl === 'dark' && defenderEl === 'holy') return GameBalanceConfig.combat.elementalAdvantageMultiplier;
    if (attackerEl === 'fire' && defenderEl === 'wind') return GameBalanceConfig.combat.elementalAdvantageMultiplier;
    if (attackerEl === 'wind' && defenderEl === 'earth') return GameBalanceConfig.combat.elementalAdvantageMultiplier;
    if (attackerEl === 'earth' && defenderEl === 'water') return GameBalanceConfig.combat.elementalAdvantageMultiplier;
    if (attackerEl === 'water' && defenderEl === 'fire') return GameBalanceConfig.combat.elementalAdvantageMultiplier;
    if (attackerEl === defenderEl) return GameBalanceConfig.combat.elementalDisadvantageMultiplier;
    return 1;
  }

  static resolvePlayerAttack(
    playerChar: CharacterSaveData,
    playerComputed: ComputedAttributes,
    target: CombatTargetStats,
    skill?: SkillDefinition,
    rng: () => number = Math.random
  ): CombatDamageResult {
    // 1. Hit check
    const levelDiff = playerChar.level - target.level;
    const hitChance = Math.max(
      GameBalanceConfig.combat.minHitChance,
      Math.min(GameBalanceConfig.combat.maxHitChance, playerComputed.hit - target.eva + levelDiff * 1.2)
    );
    const hitRoll = rng() * 100;
    if (hitRoll > hitChance) {
      return {
        hit: false,
        isCrit: false,
        rawDamage: 0,
        effectiveDamage: 0,
        shieldRestored: 0,
        shieldAbsorbed: 0,
        hpDamage: 0,
        lifestealHealed: 0,
        elementMultiplier: 1
      };
    }

    // 2. Base raw attack power
    const isMagic = playerChar.classId === 'mage' || (skill && skill.element !== 'none' && playerComputed.matk > playerComputed.atk);
    const offense = isMagic ? playerComputed.matk : playerComputed.atk;
    const defense = isMagic ? target.mdef : target.def;
    const skillMult = skill ? skill.damageMultiplier : 1.0;

    // 3. Variance & Critical Hit
    const variance = 0.92 + rng() * 0.16;
    const isCrit = rng() * 100 < playerComputed.critRate;
    const critMult = isCrit ? playerComputed.critDmg / 100 : 1.0;

    // 4. Elemental & Undead bonus
    const el: ElementType = skill ? skill.element : playerChar.classId === 'paladin' ? 'holy' : 'none';
    const elementMultiplier = this.getElementMultiplier(el, target.element);
    const undeadMult = target.isUndead ? 1 + playerComputed.undeadBonusPct / 100 : 1.0;

    const rawDamage = Math.max(1, Math.floor(offense * skillMult * variance * critMult * elementMultiplier * undeadMult));

    // 5. Defense mitigation
    const mitigation = GameBalanceConfig.combat.defMitigationFactor / (GameBalanceConfig.combat.defMitigationFactor + Math.max(0, defense));
    const effectiveDamage = Math.max(1, Math.floor(rawDamage * mitigation));

    // 6. Lifesteal
    const lifestealHealed =
      playerComputed.lifesteal > 0 ? Math.floor((effectiveDamage * playerComputed.lifesteal) / 100) : 0;

    return {
      hit: true,
      isCrit,
      rawDamage,
      effectiveDamage,
      shieldRestored: 0,
      shieldAbsorbed: 0,
      hpDamage: effectiveDamage,
      lifestealHealed,
      elementMultiplier
    };
  }

  /**
   * 9-step unified incoming damage pipeline including Paladin Holy Shield conversion.
   * Step 9 strictly forbids shield recovery from triggering damage conversion again.
   */
  static applyDamageToPlayer(
    playerChar: CharacterSaveData,
    playerComputed: ComputedAttributes,
    rawIncomingDamage: number,
    attackType: 'melee' | 'ranged' | 'magic',
    element: ElementType = 'none',
    rng: () => number = Math.random
  ): CombatDamageResult {
    // Evasion check
    const dodgeChance = Math.min(55, Math.max(3, playerComputed.eva * 0.45));
    if (rng() * 100 < dodgeChance) {
      return {
        hit: false,
        isCrit: false,
        rawDamage: rawIncomingDamage,
        effectiveDamage: 0,
        shieldRestored: 0,
        shieldAbsorbed: 0,
        hpDamage: 0,
        lifestealHealed: 0,
        elementMultiplier: 1
      };
    }

    // 1. Raw damage
    const rawDamage = Math.max(1, Math.floor(rawIncomingDamage));

    // 2. Defense & Magic Defense mitigation
    const relevantDef = attackType === 'magic' ? playerComputed.mdef : playerComputed.def;
    const mitigation = GameBalanceConfig.combat.defMitigationFactor / (GameBalanceConfig.combat.defMitigationFactor + Math.max(0, relevantDef));

    // 3. Effective damage
    const effectiveDamage = Math.max(1, Math.floor(rawDamage * mitigation));

    // 4. Shield conversion ratio (Paladin only, capped at 100%)
    const conversionPct =
      playerChar.classId === 'paladin'
        ? Math.min(GameBalanceConfig.paladin.maxShieldConversionPct, Math.max(0, playerComputed.shieldConversionPct))
        : 0;

    // 5. Split effective damage into shield conversion amount & direct damage
    const convertedToShield = Math.floor((effectiveDamage * conversionPct) / 100);
    const directDamage = Math.max(0, effectiveDamage - convertedToShield);

    // 6. Restore shield (clamped to maxShield; never triggers conversion again)
    let shieldRestored = 0;
    if (convertedToShield > 0 && playerComputed.maxShield > 0) {
      const before = playerChar.shield;
      playerChar.shield = Math.min(playerComputed.maxShield, playerChar.shield + convertedToShield);
      shieldRestored = playerChar.shield - before;
    }

    // 7. Direct damage absorbed by existing shield first
    let shieldAbsorbed = 0;
    let remainingDamage = directDamage;
    if (remainingDamage > 0 && playerChar.shield > 0) {
      shieldAbsorbed = Math.min(playerChar.shield, remainingDamage);
      playerChar.shield -= shieldAbsorbed;
      remainingDamage -= shieldAbsorbed;
    }

    // 8. Remaining damage subtracted from HP
    const hpDamage = Math.min(playerChar.hp, remainingDamage);
    playerChar.hp = Math.max(0, playerChar.hp - hpDamage);

    return {
      hit: true,
      isCrit: false,
      rawDamage,
      effectiveDamage,
      shieldRestored,
      shieldAbsorbed,
      hpDamage,
      lifestealHealed: 0,
      elementMultiplier: 1
    };
  }
}
