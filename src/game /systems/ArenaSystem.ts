import { CharacterSystem } from '../core/CharacterSystem';
import { ArenaRecord, CharacterSaveData, ClassId } from '../core/types';
import { GameDataRegistry } from '../data/GameDataRegistry';
import { GachaSystem } from './GachaSystem';

export interface ArenaOpponent {
  id: string;
  name: string;
  classId: ClassId;
  level: number;
  powerScore: number;
  arenaPoints: number;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  classId: ClassId;
  level: number;
  rebirthCount: number;
  arenaPoints: number;
  isPlayer: boolean;
}

const NPC_NAMES: Array<{ name: string; classId: ClassId }> = [
  { name: '銀月騎士・亞瑟', classId: 'knight' },
  { name: '疾風射手・莉亞', classId: 'elf' },
  { name: '星界魔導・梅林', classId: 'mage' },
  { name: '暗影刃・賽拉斯', classId: 'dark_elf' },
  { name: '聖盾使者・羅蘭', classId: 'paladin' },
  { name: '赤焰劍豪・凱恩', classId: 'knight' },
  { name: '翡翠遊俠・艾琳', classId: 'elf' },
  { name: '冰霜女巫・芙蕾雅', classId: 'mage' }
];

export class ArenaSystem {
  static generateOpponents(playerChar: CharacterSaveData): ArenaOpponent[] {
    const baseLv = Math.max(1, playerChar.level);
    return NPC_NAMES.slice(0, 5).map((npc, idx) => {
      const lv = Math.min(99, Math.max(1, baseLv + (idx - 2) * 3));
      const powerScore = Math.floor(lv * 48 + idx * 120);
      return {
        id: `npc_arena_${idx}`,
        name: npc.name,
        classId: npc.classId,
        level: lv,
        powerScore,
        arenaPoints: 950 + idx * 140
      };
    });
  }

  static simulateMatch(
    playerChar: CharacterSaveData,
    opponent: ArenaOpponent,
    mode: 'pk' | 'arena',
    rng: () => number = Math.random
  ): { ok: boolean; reason?: string; record?: ArenaRecord; log: string[] } {
    GachaSystem.ensureDailyReset(playerChar);
    if (mode === 'arena' && playerChar.dailyArenaRemaining <= 0) {
      return { ok: false, reason: '今日競技場挑戰次數已用完（台灣時間 00:00 重置）', log: [] };
    }

    const computed = CharacterSystem.computeAttributes(playerChar);
    const npcClass = GameDataRegistry.getClass(opponent.classId);

    // Local simulated NPC combat stats
    let playerHp = computed.maxHp + computed.maxShield;
    let npcHp = Math.floor(npcClass.baseHp + opponent.level * npcClass.hpPerLevel * 1.35);
    const npcAtk = Math.floor(14 + opponent.level * 4.6);
    const npcDef = Math.floor(6 + opponent.level * 2.1);

    const log: string[] = [`[單機模擬${mode === 'arena' ? '競技場' : '自由PK'}] ${playerChar.name} VS ${opponent.name} (Lv.${opponent.level})`];

    let round = 0;
    while (playerHp > 0 && npcHp > 0 && round < 20) {
      round += 1;
      const pDmg = Math.max(
        5,
        Math.floor(((computed.atk * 0.7 + computed.matk * 0.5) * (0.9 + rng() * 0.25)) * (100 / (100 + npcDef)))
      );
      const isCrit = rng() * 100 < computed.critRate;
      const finalPDmg = isCrit ? Math.floor(pDmg * (computed.critDmg / 100)) : pDmg;
      npcHp = Math.max(0, npcHp - finalPDmg);
      log.push(`第${round}回合：你造成 ${finalPDmg}${isCrit ? ' (爆擊!)' : ''} 傷害，對手剩餘 ${npcHp} HP`);

      if (npcHp <= 0) break;

      const nDmg = Math.max(4, Math.floor(npcAtk * (0.9 + rng() * 0.25) * (100 / (100 + computed.def))));
      playerHp = Math.max(0, playerHp - nDmg);
      log.push(`第${round}回合：${opponent.name} 反擊造成 ${nDmg} 傷害，你剩餘 ${playerHp} 有效血量`);
    }

    const won = npcHp <= 0 || playerHp >= npcHp;
    const rewardGold = won ? 800 + opponent.level * 45 : 200;
    const rewardDiamonds = mode === 'arena' && won ? 30 : 0;

    if (mode === 'arena') {
      playerChar.dailyArenaRemaining -= 1;
      playerChar.arenaPoints = Math.max(100, playerChar.arenaPoints + (won ? 25 : -10));
    }

    playerChar.gold += rewardGold;
    playerChar.diamonds += rewardDiamonds;

    const record: ArenaRecord = {
      timestamp: Date.now(),
      opponentName: opponent.name,
      opponentClass: opponent.classId,
      opponentLevel: opponent.level,
      won,
      mode,
      rewardGold,
      rewardDiamonds
    };
    playerChar.arenaHistory.unshift(record);
    if (playerChar.arenaHistory.length > 30) playerChar.arenaHistory.length = 30;

    return { ok: true, record, log };
  }

  static getSimulatedLeaderboard(playerChar: CharacterSaveData): LeaderboardEntry[] {
    const entries: Omit<LeaderboardEntry, 'rank'>[] = NPC_NAMES.map((npc, i) => ({
      name: npc.name,
      classId: npc.classId,
      level: Math.min(99, 30 + i * 9),
      rebirthCount: i >= 5 ? i - 4 : 0,
      arenaPoints: 1100 + i * 180,
      isPlayer: false
    }));

    entries.push({
      name: playerChar.name,
      classId: playerChar.classId,
      level: playerChar.level,
      rebirthCount: playerChar.rebirthCount,
      arenaPoints: playerChar.arenaPoints,
      isPlayer: true
    });

    entries.sort((a, b) => b.arenaPoints - a.arenaPoints || b.level - a.level);
    return entries.map((e, idx) => ({ ...e, rank: idx + 1 }));
  }
}
