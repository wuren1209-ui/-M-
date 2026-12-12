import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { CharacterSystem } from '../core/CharacterSystem';
import { CharacterSaveData, EquipSlot, InventoryItem } from '../core/types';
import { GameDataRegistry } from '../data/GameDataRegistry';

export const MAX_INVENTORY_SLOTS = 80;

export class InventorySystem {
  static addItem(char: CharacterSaveData, itemId: string, quantity = 1, enhanceLevel = 0): boolean {
    const def = GameDataRegistry.getItem(itemId);
    if (!def || quantity <= 0) return false;

    const stackable = def.category !== 'weapon' && def.category !== 'equipment';
    if (stackable) {
      const existing = char.inventory.find((i) => i.itemId === itemId);
      if (existing) {
        existing.quantity += quantity;
        return true;
      }
    }

    if (char.inventory.length >= MAX_INVENTORY_SLOTS) {
      return false;
    }

    if (stackable) {
      char.inventory.push({
        instanceId: `inst_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        itemId,
        quantity,
        enhanceLevel: 0,
        locked: false
      });
    } else {
      for (let i = 0; i < quantity; i++) {
        if (char.inventory.length >= MAX_INVENTORY_SLOTS) return i > 0;
        char.inventory.push({
          instanceId: `inst_${Date.now()}_${Math.random().toString(36).slice(2, 7)}_${i}`,
          itemId,
          quantity: 1,
          enhanceLevel,
          locked: false
        });
      }
    }

    if (def.collectionGroup && !char.unlockedCollections.includes(def.collectionGroup)) {
      char.unlockedCollections.push(def.collectionGroup);
    }

    return true;
  }

  static removeItem(char: CharacterSaveData, instanceId: string, quantity = 1): boolean {
    const idx = char.inventory.findIndex((i) => i.instanceId === instanceId);
    if (idx === -1) return false;
    const item = char.inventory[idx];
    if (item.quantity < quantity) return false;
    item.quantity -= quantity;
    if (item.quantity <= 0) {
      char.inventory.splice(idx, 1);
    }
    return true;
  }

  static equipItem(char: CharacterSaveData, instanceId: string): { ok: boolean; reason?: string } {
    const idx = char.inventory.findIndex((i) => i.instanceId === instanceId);
    if (idx === -1) return { ok: false, reason: '找不到該物品' };
    const invItem = char.inventory[idx];
    const def = GameDataRegistry.getItem(invItem.itemId);
    if (!def || !def.slot) return { ok: false, reason: '此物品無法裝備' };

    if (char.level < def.requiredLevel) {
      return { ok: false, reason: `需要等級 ${def.requiredLevel}` };
    }
    if (def.allowedClasses !== 'all' && !def.allowedClasses.includes(char.classId)) {
      return { ok: false, reason: '職業不符，無法裝備' };
    }

    let targetSlot: EquipSlot = def.slot;
    if (targetSlot === 'ring1' && char.equipment.ring1 && !char.equipment.ring2) {
      targetSlot = 'ring2';
    }

    const prevEquipped = char.equipment[targetSlot];
    char.inventory.splice(idx, 1);
    if (prevEquipped) {
      char.inventory.push(prevEquipped);
    }
    char.equipment[targetSlot] = invItem;

    const computed = CharacterSystem.computeAttributes(char);
    CharacterSystem.clampVitals(char, computed);
    return { ok: true };
  }

  static unequipItem(char: CharacterSaveData, slot: EquipSlot): { ok: boolean; reason?: string } {
    const equipped = char.equipment[slot];
    if (!equipped) return { ok: false, reason: '該欄位沒有裝備' };
    if (char.inventory.length >= MAX_INVENTORY_SLOTS) {
      return { ok: false, reason: '背包已滿，無法卸下' };
    }
    delete char.equipment[slot];
    char.inventory.push(equipped);

    // Immediately clamp shield/hp/mp if max capacity drops
    const computed = CharacterSystem.computeAttributes(char);
    CharacterSystem.clampVitals(char, computed);
    return { ok: true };
  }

  static usePotion(char: CharacterSaveData, itemId: string): { ok: boolean; hpRestored: number; mpRestored: number } {
    const invItem = char.inventory.find((i) => i.itemId === itemId && i.quantity > 0);
    if (!invItem) return { ok: false, hpRestored: 0, mpRestored: 0 };
    const def = GameDataRegistry.getItem(itemId);
    if (!def || !def.potionEffect) return { ok: false, hpRestored: 0, mpRestored: 0 };

    const computed = CharacterSystem.computeAttributes(char);
    let hpRestored = 0;
    let mpRestored = 0;
    if (def.potionEffect.hpRestore) {
      const before = char.hp;
      char.hp = Math.min(computed.maxHp, char.hp + def.potionEffect.hpRestore);
      hpRestored = char.hp - before;
    }
    if (def.potionEffect.mpRestore) {
      const before = char.mp;
      char.mp = Math.min(computed.maxMp, char.mp + def.potionEffect.mpRestore);
      mpRestored = char.mp - before;
    }

    this.removeItem(char, invItem.instanceId, 1);
    return { ok: true, hpRestored, mpRestored };
  }

  static enhanceEquipped(
    char: CharacterSaveData,
    slot: EquipSlot,
    scrollInstanceId: string,
    rng: () => number = Math.random
  ): { ok: boolean; success: boolean; destroyed: boolean; message: string; newLevel: number } {
    const target = char.equipment[slot];
    if (!target) {
      return { ok: false, success: false, destroyed: false, message: '該裝備欄位為空', newLevel: 0 };
    }
    const targetDef = GameDataRegistry.getItem(target.itemId);
    const scrollItem = char.inventory.find((i) => i.instanceId === scrollInstanceId);
    const scrollDef = scrollItem ? GameDataRegistry.getItem(scrollItem.itemId) : undefined;
    if (!targetDef || !scrollItem || !scrollDef?.scrollEffect) {
      return { ok: false, success: false, destroyed: false, message: '缺少有效的強化卷軸', newLevel: target.enhanceLevel };
    }

    const isWeapon = targetDef.category === 'weapon';
    const isBlessed =
      scrollDef.scrollEffect.target === 'blessed_weapon' ||
      scrollDef.scrollEffect.target === 'blessed_armor';
    const matchesWeapon =
      scrollDef.scrollEffect.target === 'weapon' || scrollDef.scrollEffect.target === 'blessed_weapon';
    const matchesArmor =
      scrollDef.scrollEffect.target === 'armor' || scrollDef.scrollEffect.target === 'blessed_armor';

    if ((isWeapon && !matchesWeapon) || (!isWeapon && !matchesArmor)) {
      return { ok: false, success: false, destroyed: false, message: '卷軸類型與裝備不符', newLevel: target.enhanceLevel };
    }

    if (target.enhanceLevel >= targetDef.maxEnhance) {
      return { ok: false, success: false, destroyed: false, message: '已達最高強化等級', newLevel: target.enhanceLevel };
    }

    this.removeItem(char, scrollItem.instanceId, 1);

    const rate = GameBalanceConfig.enhancement.getSuccessRate(
      target.enhanceLevel,
      targetDef.safeEnhance,
      isBlessed
    );

    if (rng() <= rate) {
      target.enhanceLevel += 1;
      const computed = CharacterSystem.computeAttributes(char);
      CharacterSystem.clampVitals(char, computed);
      return {
        ok: true,
        success: true,
        destroyed: false,
        message: `強化成功！${targetDef.name} 提升至 +${target.enhanceLevel}（成功率 ${Math.round(rate * 100)}%）`,
        newLevel: target.enhanceLevel
      };
    }

    // Failure beyond safe zone
    if (!isBlessed && !target.locked && target.enhanceLevel >= targetDef.safeEnhance + 3) {
      delete char.equipment[slot];
      const computed = CharacterSystem.computeAttributes(char);
      CharacterSystem.clampVitals(char, computed);
      return {
        ok: true,
        success: false,
        destroyed: true,
        message: `強化失敗！${targetDef.name} 因超過安全強化過多而結晶化消失。`,
        newLevel: 0
      };
    }

    target.enhanceLevel = Math.max(targetDef.safeEnhance, target.enhanceLevel - 1);
    return {
      ok: true,
      success: false,
      destroyed: false,
      message: `強化失敗，${targetDef.name} 維持/退回至 +${target.enhanceLevel}。`,
      newLevel: target.enhanceLevel
    };
  }

  static toggleLock(char: CharacterSaveData, instanceId: string): boolean {
    const item = char.inventory.find((i) => i.instanceId === instanceId);
    if (!item) return false;
    item.locked = !item.locked;
    return true;
  }

  static sellItem(char: CharacterSaveData, instanceId: string, quantity = 1): { ok: boolean; goldEarned: number; reason?: string } {
    const item = char.inventory.find((i) => i.instanceId === instanceId);
    if (!item) return { ok: false, goldEarned: 0, reason: '找不到物品' };
    if (item.locked) return { ok: false, goldEarned: 0, reason: '已鎖定物品無法出售' };
    const def = GameDataRegistry.getItem(item.itemId);
    if (!def) return { ok: false, goldEarned: 0, reason: '無效物品' };
    if (def.category === 'quest' || def.category === 'collection') {
      return { ok: false, goldEarned: 0, reason: '任務與收藏道具不可出售' };
    }

    const qty = Math.min(quantity, item.quantity);
    const goldEarned = def.sellPriceGold * qty;
    this.removeItem(char, instanceId, qty);
    char.gold += goldEarned;
    return { ok: true, goldEarned };
  }

  static runAutoSell(char: CharacterSaveData): { soldCount: number; goldEarned: number } {
    if (!char.autoPlay.autoSellEnabled) return { soldCount: 0, goldEarned: 0 };
    const maxRarityIdx = GameBalanceConfig.rarityOrder.indexOf(char.autoPlay.autoSellMaxRarity);

    let soldCount = 0;
    let goldEarned = 0;
    const toSell: string[] = [];

    for (const item of char.inventory) {
      if (item.locked) continue;
      const def = GameDataRegistry.getItem(item.itemId);
      if (!def) continue;
      if (def.category !== 'weapon' && def.category !== 'equipment') continue;
      if (char.autoPlay.autoSellBlacklistIds.includes(def.id)) continue;

      const isWhitelisted = char.autoPlay.autoSellWhitelistIds.includes(def.id);
      const rarityIdx = GameBalanceConfig.rarityOrder.indexOf(def.rarity);
      if (isWhitelisted || rarityIdx <= maxRarityIdx) {
        toSell.push(item.instanceId);
      }
    }

    for (const instId of toSell) {
      const res = this.sellItem(char, instId, 1);
      if (res.ok) {
        soldCount += 1;
        goldEarned += res.goldEarned;
      }
    }

    return { soldCount, goldEarned };
  }

  static sortInventory(char: CharacterSaveData): void {
    const order = ['weapon', 'equipment', 'potion', 'scroll', 'collection', 'quest', 'material', 'consumable'];
    char.inventory.sort((a, b) => {
      const da = GameDataRegistry.getItem(a.itemId);
      const db = GameDataRegistry.getItem(b.itemId);
      if (!da || !db) return 0;
      const ca = order.indexOf(da.category);
      const cb = order.indexOf(db.category);
      if (ca !== cb) return ca - cb;
      const ra = GameBalanceConfig.rarityOrder.indexOf(db.rarity);
      const rb = GameBalanceConfig.rarityOrder.indexOf(da.rarity);
      if (ra !== rb) return ra - rb;
      return da.name.localeCompare(db.name, 'zh-Hant');
    });
  }
}
