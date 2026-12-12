import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { CharacterSystem } from '../core/CharacterSystem';
import { TimeSystem } from '../core/TimeSystem';
import { CharacterSaveData, OfflineRewardSummary } from '../core/types';
import { GameDataRegistry } from '../data/GameDataRegistry';
import { InventorySystem, MAX_INVENTORY_SLOTS } from './InventorySystem';

export class OfflineRewardSystem {
  static calculateAndApply(
    char: CharacterSaveData,
    nowMs: number = Date.now(),
    rng: () => number = Math.random
  ): OfflineRewardSummary | null {
    // Guard against claiming the same offline window twice or clock tampering backwards
    const anchorTime = Math.max(char.lastSavedAt, char.lastOfflineClaimedAt);
    const { rawDeltaSeconds, cappedSeconds, isClockAnomaly } = TimeSystem.computeOfflineDeltaSeconds(
      anchorTime,
      nowMs
    );

    if (isClockAnomaly || cappedSeconds < 30) {
      return null;
    }

    const map = GameDataRegistry.getMap(char.currentMapId) ?? GameDataRegistry.maps[0];
    const normalMonsters = map.monsterSpawns
      .map((s) => GameDataRegistry.getMonster(s.monsterId))
      .filter((m): m is NonNullable<typeof m> => Boolean(m && m.tier === 'normal'));

    if (normalMonsters.length === 0) return null;

    const computed = CharacterSystem.computeAttributes(char);
    const avgMonster = normalMonsters[Math.floor(normalMonsters.length / 2)];

    // Batch simulation: estimate kills per minute based on combat stats vs monster HP/ATK
    const playerDps = Math.max(8, (computed.atk * 0.7 + computed.matk * 0.5) * computed.atkSpeed * (1 + (computed.critRate / 100) * 0.5));
    const mitigation = GameBalanceConfig.combat.defMitigationFactor / (GameBalanceConfig.combat.defMitigationFactor + avgMonster.def);
    const effectiveDps = Math.max(4, playerDps * mitigation);

    const secondsPerKill = Math.max(2.5, avgMonster.hp / effectiveDps + 1.5); // +1.5s travel/loot
    const maxTheoreticalKills = Math.floor(cappedSeconds / secondsPerKill);

    // Factor in incoming damage, potion stock, and death probability
    const incomingDps = Math.max(1, avgMonster.atk * (100 / (100 + computed.def)));
    const damagePerKill = incomingDps * secondsPerKill;
    const hpPotItem = char.inventory.find((i) => i.itemId === char.autoPlay.hpPotionItemId);
    const potCount = hpPotItem?.quantity ?? 0;
    const potDef = GameDataRegistry.getItem(char.autoPlay.hpPotionItemId);
    const hpPerPot = potDef?.potionEffect?.hpRestore ?? 120;

    const totalSustainHp = computed.maxHp + computed.maxShield + potCount * hpPerPot;
    const sustainableKills = Math.floor(totalSustainHp / Math.max(1, damagePerKill * (1 - computed.lifesteal / 100)));

    let actualKills = maxTheoreticalKills;
    let deathsSimulated = 0;

    if (damagePerKill > computed.maxHp * 0.35 && sustainableKills < maxTheoreticalKills) {
      // Simulate periodic deaths & respawn penalties
      const survivalRatio = Math.max(0.25, Math.min(1, sustainableKills / Math.max(1, maxTheoreticalKills)));
      actualKills = Math.floor(maxTheoreticalKills * survivalRatio);
      deathsSimulated = Math.min(12, Math.floor((1 - survivalRatio) * (cappedSeconds / 900)) + 1);
    }

    // Consume used potions proportionally (up to available stock)
    if (hpPotItem && potCount > 0) {
      const potsUsed = Math.min(potCount, Math.floor((actualKills * damagePerKill * 0.35) / hpPerPot));
      if (potsUsed > 0) {
        InventorySystem.removeItem(char, hpPotItem.instanceId, potsUsed);
      }
    }

    const expGained = Math.floor(actualKills * avgMonster.exp * 0.85);
    const goldPerKill = (avgMonster.goldMin + avgMonster.goldMax) * 0.5;
    const goldGained = Math.floor(actualKills * goldPerKill * 0.85);

    CharacterSystem.addExp(char, expGained);
    char.gold += goldGained;

    // Batch item drops (normal monsters only, never unlimited boss drops)
    const dropCounts = new Map<string, number>();
    const dropBonusMult = 1 + computed.dropBonusPct / 100;
    const freeSlots = Math.max(0, MAX_INVENTORY_SLOTS - char.inventory.length);

    for (const drop of avgMonster.drops) {
      const expected = actualKills * drop.chance * dropBonusMult * 0.65;
      const qty = Math.min(25, Math.floor(expected + (rng() < expected % 1 ? 1 : 0)));
      if (qty <= 0) continue;
      const def = GameDataRegistry.getItem(drop.itemId);
      if (!def) continue;
      if (def.category === 'weapon' || def.category === 'equipment') {
        if (freeSlots <= 0) continue;
      }
      if (InventorySystem.addItem(char, drop.itemId, qty)) {
        dropCounts.set(drop.itemId, (dropCounts.get(drop.itemId) ?? 0) + qty);
      }
    }

    char.totalMonsterKills += actualKills;
    char.lastOfflineClaimedAt = nowMs;
    char.lastSavedAt = nowMs;

    const itemsGained = Array.from(dropCounts.entries()).map(([itemId, quantity]) => ({
      itemId,
      name: GameDataRegistry.getItem(itemId)?.name ?? itemId,
      quantity
    }));

    return {
      offlineSeconds: rawDeltaSeconds,
      cappedSeconds,
      mapName: map.name,
      expGained,
      goldGained,
      battlesSimulated: actualKills,
      deathsSimulated,
      itemsGained
    };
  }
}
