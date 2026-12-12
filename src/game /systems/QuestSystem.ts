import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { CharacterSystem } from '../core/CharacterSystem';
import { EventBus } from '../core/EventBus';
import { CharacterSaveData, QuestDefinition } from '../core/types';
import { GameDataRegistry } from '../data/GameDataRegistry';
import { InventorySystem } from './InventorySystem';
import { GachaSystem } from './GachaSystem';

export class QuestSystem {
  static getOrInitProgress(char: CharacterSaveData, questId: string) {
    if (!char.questProgress[questId]) {
      char.questProgress[questId] = {
        questId,
        currentCount: 0,
        completed: false,
        claimed: false
      };
    }
    return char.questProgress[questId];
  }

  static isQuestEligible(char: CharacterSaveData, q: QuestDefinition): boolean {
    if (char.level < q.requiredLevel) return false;
    if (q.requiredClass && char.classId !== q.requiredClass) return false;
    return true;
  }

  static recordEvent(
    char: CharacterSaveData,
    objectiveType: QuestDefinition['objectiveType'],
    targetId?: string,
    amount = 1
  ): void {
    GachaSystem.ensureDailyReset(char);

    for (const q of GameDataRegistry.quests) {
      if (!this.isQuestEligible(char, q)) continue;
      if (q.objectiveType !== objectiveType) continue;
      if (q.targetId && q.targetId !== targetId) continue;

      const prog = this.getOrInitProgress(char, q.id);
      if (prog.claimed) continue;

      if (objectiveType === 'reach_level') {
        prog.currentCount = Math.max(prog.currentCount, char.level);
      } else {
        prog.currentCount = Math.min(q.targetCount, prog.currentCount + amount);
      }

      if (!prog.completed && prog.currentCount >= q.targetCount) {
        prog.completed = true;
        EventBus.emit('quest:completed', { questId: q.id, title: q.title });
      }
    }
  }

  static claimReward(char: CharacterSaveData, questId: string): { ok: boolean; message: string } {
    GachaSystem.ensureDailyReset(char);
    const q = GameDataRegistry.getQuest(questId);
    if (!q) return { ok: false, message: '找不到任務' };

    const prog = this.getOrInitProgress(char, questId);
    if (!prog.completed) return { ok: false, message: '任務尚未完成' };
    if (prog.claimed) return { ok: false, message: '獎勵已領取，不可重複領取' };

    prog.claimed = true;
    char.gold += q.rewards.gold;
    char.diamonds += q.rewards.diamonds;

    if (q.rewards.exp > 0) {
      CharacterSystem.addExp(char, q.rewards.exp);
    }

    if (q.rewards.itemIds) {
      for (const itemId of q.rewards.itemIds) {
        InventorySystem.addItem(char, itemId, 1);
      }
    }

    if (q.rewards.unlockSkillId && !char.unlockedSkillIds.includes(q.rewards.unlockSkillId)) {
      char.unlockedSkillIds.push(q.rewards.unlockSkillId);
      const emptyIdx = char.skillHotbar.findIndex((s) => s === null);
      if (emptyIdx !== -1) char.skillHotbar[emptyIdx] = q.rewards.unlockSkillId;
    }

    if (q.rewards.unlockTitle && !char.titles.includes(q.rewards.unlockTitle)) {
      char.titles.push(q.rewards.unlockTitle);
    }

    if (q.id === 'q_class_paladin_frost') {
      char.frostLegacyCompleted = true;
    }

    return { ok: true, message: `已領取「${q.title}」獎勵！` };
  }

  static claimAllDailyBonus(char: CharacterSaveData): { ok: boolean; message: string } {
    GachaSystem.ensureDailyReset(char);
    if (char.dailyAllBonusClaimed) {
      return { ok: false, message: '今日全勤額外獎勵已領取' };
    }

    const dailyQuests = GameDataRegistry.quests.filter((q) => q.type === 'daily');
    const allClaimed = dailyQuests.every((q) => char.questProgress[q.id]?.claimed);
    if (!allClaimed) {
      return { ok: false, message: '需先完成並領取全部 10 項每日任務' };
    }

    char.dailyAllBonusClaimed = true;
    char.diamonds += GameBalanceConfig.dailyQuests.allCompleteBonusDiamonds;
    return { ok: true, message: `獲得每日全勤獎勵 ${GameBalanceConfig.dailyQuests.allCompleteBonusDiamonds} 鑽石！` };
  }
}
