import React, { useState } from 'react';
import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { GameState } from '../../game/core/GameState';
import { EquipSlot, ItemCategory } from '../../game/core/types';
import { GameDataRegistry } from '../../game/data/GameDataRegistry';
import { InventorySystem } from '../../game/systems/InventorySystem';
import { QuestSystem } from '../../game/systems/QuestSystem';

const SLOT_LABELS: Record<EquipSlot, string> = {
  weapon: '武器',
  helmet: '頭盔',
  armor: '盔甲',
  cloak: '斗篷',
  gloves: '手套',
  boots: '鞋子',
  shield: '盾牌',
  necklace: '項鍊',
  ring1: '戒指1',
  ring2: '戒指2',
  belt: '腰帶',
  accessory: '飾品'
};

export const InventoryPanel: React.FC = () => {
  const char = GameState.getCharacter();
  const [filter, setFilter] = useState<'all' | ItemCategory>('all');
  const [msg, setMsg] = useState<string | null>(null);
  const [selectedScrollId, setSelectedScrollId] = useState<string>('');

  if (!char) return null;

  const scrolls = char.inventory.filter((i) => GameDataRegistry.getItem(i.itemId)?.category === 'scroll');
  const activeScrollId = selectedScrollId && scrolls.some((s) => s.instanceId === selectedScrollId)
    ? selectedScrollId
    : scrolls[0]?.instanceId ?? '';

  const filteredItems = char.inventory.filter((i) => {
    if (filter === 'all') return true;
    return GameDataRegistry.getItem(i.itemId)?.category === filter;
  });

  const shopItems = GameDataRegistry.items.filter((i) => i.buyPriceGold || i.buyPriceDiamond).slice(0, 12);

  const handleEquip = (instanceId: string) => {
    const res = InventorySystem.equipItem(char, instanceId);
    setMsg(res.ok ? '已穿戴裝備。' : res.reason ?? '穿戴失敗');
    GameState.notifyUpdated();
  };

  const handleUnequip = (slot: EquipSlot) => {
    const res = InventorySystem.unequipItem(char, slot);
    setMsg(res.ok ? '已卸下裝備。' : res.reason ?? '卸下失敗');
    GameState.notifyUpdated();
  };

  const handleEnhance = (slot: EquipSlot) => {
    if (!activeScrollId) {
      setMsg('背包中沒有強化卷軸。');
      return;
    }
    const res = InventorySystem.enhanceEquipped(char, slot, activeScrollId);
    setMsg(res.message);
    if (res.ok) {
      QuestSystem.recordEvent(char, 'enhance_item', undefined, 1);
    }
    GameState.notifyUpdated();
  };

  const handleBuy = (itemId: string, currency: 'gold' | 'diamond') => {
    const def = GameDataRegistry.getItem(itemId);
    if (!def) return;
    if (currency === 'gold' && def.buyPriceGold) {
      if (char.gold < def.buyPriceGold) return setMsg('金幣不足');
      if (!InventorySystem.addItem(char, itemId, 1)) return setMsg('背包空間不足');
      char.gold -= def.buyPriceGold;
      setMsg(`購買 ${def.name} 成功`);
    } else if (currency === 'diamond' && def.buyPriceDiamond) {
      if (char.diamonds < def.buyPriceDiamond) return setMsg('鑽石不足');
      if (!InventorySystem.addItem(char, itemId, 1)) return setMsg('背包空間不足');
      char.diamonds -= def.buyPriceDiamond;
      setMsg(`購買 ${def.name} 成功`);
    }
    GameState.notifyUpdated();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {msg && <div className="card" style={{ borderColor: '#facc15', color: '#fef08a' }}>{msg}</div>}

      {/* Equipped 12 Slots + Enhancement */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
          <h4 style={{ margin: 0, color: '#facc15' }}>已穿戴裝備 & 強化</h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            <span>強化卷軸：</span>
            <select value={activeScrollId} onChange={(e) => setSelectedScrollId(e.target.value)}>
              {scrolls.length === 0 && <option value="">無可用卷軸</option>}
              {scrolls.map((s) => {
                const def = GameDataRegistry.getItem(s.itemId);
                return (
                  <option key={s.instanceId} value={s.instanceId}>
                    {def?.name} (x{s.quantity})
                  </option>
                );
              })}
            </select>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))', gap: 6 }}>
          {(Object.keys(SLOT_LABELS) as EquipSlot[]).map((slot) => {
            const eq = char.equipment[slot];
            const def = eq ? GameDataRegistry.getItem(eq.itemId) : null;
            return (
              <div key={slot} style={{ background: '#0f172a', padding: '6px 8px', borderRadius: 6, fontSize: 12 }}>
                <div style={{ color: '#94a3b8' }}>{SLOT_LABELS[slot]}</div>
                {eq && def ? (
                  <>
                    <div style={{ color: GameBalanceConfig.rarityColors[def.rarity], fontWeight: 600 }}>
                      {eq.enhanceLevel > 0 ? `+${eq.enhanceLevel} ` : ''}{def.name}
                    </div>
                    <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                      <button style={{ padding: '2px 6px', fontSize: 11 }} onClick={() => handleEnhance(slot)}>強化</button>
                      <button style={{ padding: '2px 6px', fontSize: 11 }} onClick={() => handleUnequip(slot)}>卸下</button>
                    </div>
                  </>
                ) : (
                  <div style={{ color: '#475569' }}>空欄位</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Inventory */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
          <h4 style={{ margin: 0, color: '#facc15' }}>背包（{char.inventory.length} / 80）</h4>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {(['all', 'weapon', 'equipment', 'potion', 'scroll', 'collection', 'material'] as const).map((cat) => (
              <button
                key={cat}
                className={filter === cat ? 'primary' : ''}
                style={{ fontSize: 11, padding: '3px 7px' }}
                onClick={() => setFilter(cat)}
              >
                {cat === 'all' ? '全部' : cat === 'weapon' ? '武器' : cat === 'equipment' ? '防具飾品' : cat === 'potion' ? '藥水' : cat === 'scroll' ? '卷軸' : cat === 'collection' ? '收藏' : '材料'}
              </button>
            ))}
            <button style={{ fontSize: 11, padding: '3px 7px' }} onClick={() => { InventorySystem.sortInventory(char); GameState.notifyUpdated(); }}>整理</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 6, maxHeight: 230, overflowY: 'auto' }}>
          {filteredItems.map((item) => {
            const def = GameDataRegistry.getItem(item.itemId);
            if (!def) return null;
            return (
              <div key={item.instanceId} style={{ background: '#0f172a', padding: '6px 8px', borderRadius: 6, fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: GameBalanceConfig.rarityColors[def.rarity], fontWeight: 600 }}>
                    {item.enhanceLevel > 0 ? `+${item.enhanceLevel} ` : ''}{def.name} x{item.quantity}
                  </span>
                  {item.locked && <span style={{ color: '#facc15' }}>[鎖定]</span>}
                </div>
                <div style={{ color: '#94a3b8', fontSize: 11 }}>{def.description}</div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {def.slot && <button style={{ fontSize: 11, padding: '2px 6px' }} onClick={() => handleEquip(item.instanceId)}>裝備</button>}
                  {def.potionEffect && <button style={{ fontSize: 11, padding: '2px 6px' }} onClick={() => { InventorySystem.usePotion(char, def.id); GameState.notifyUpdated(); }}>使用</button>}
                  <button style={{ fontSize: 11, padding: '2px 6px' }} onClick={() => { InventorySystem.toggleLock(char, item.instanceId); GameState.notifyUpdated(); }}>
                    {item.locked ? '解鎖' : '鎖定'}
                  </button>
                  <button
                    disabled={item.locked || def.category === 'quest' || def.category === 'collection'}
                    style={{ fontSize: 11, padding: '2px 6px' }}
                    onClick={() => {
                      const r = InventorySystem.sellItem(char, item.instanceId, 1);
                      setMsg(r.ok ? `出售獲得 ${r.goldEarned} 金幣` : r.reason ?? '');
                      GameState.notifyUpdated();
                    }}
                  >
                    出售({def.sellPriceGold})
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Shop */}
      <div className="card">
        <h4 style={{ marginTop: 0, color: '#facc15' }}>補給與強化商城</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 6 }}>
          {shopItems.map((def) => (
            <div key={def.id} style={{ background: '#0f172a', padding: '6px 8px', borderRadius: 6, fontSize: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ color: GameBalanceConfig.rarityColors[def.rarity] }}>{def.name}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Lv.{def.requiredLevel}</div>
              </div>
              {def.buyPriceGold ? (
                <button style={{ fontSize: 11 }} onClick={() => handleBuy(def.id, 'gold')}>{def.buyPriceGold} 金幣</button>
              ) : (
                <button className="primary" style={{ fontSize: 11 }} onClick={() => handleBuy(def.id, 'diamond')}>{def.buyPriceDiamond} 鑽石</button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
