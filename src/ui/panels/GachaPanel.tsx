import React, { useState } from 'react';
import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { GameState } from '../../game/core/GameState';
import { GachaRecord } from '../../game/core/types';
import { GameDataRegistry } from '../../game/data/GameDataRegistry';
import { GachaSystem } from '../../game/systems/GachaSystem';
import { QuestSystem } from '../../game/systems/QuestSystem';

export const GachaPanel: React.FC = () => {
  const char = GameState.getCharacter();
  const [pool, setPool] = useState<'morph' | 'doll'>('morph');
  const [lastPull, setLastPull] = useState<GachaRecord | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  if (!char) return null;
  GachaSystem.ensureDailyReset(char);

  const freeLeft = pool === 'doll' ? char.dailyFreeDollPullsRemaining : char.dailyFreeMorphPullsRemaining;
  const catalog = pool === 'doll' ? GameDataRegistry.dolls : GameDataRegistry.morphs;
  const ownedMap = pool === 'doll' ? char.ownedDolls : char.ownedMorphs;
  const equippedId = pool === 'doll' ? char.equippedDollId : char.equippedMorphId;

  const handlePull = (mode: 'free_single' | 'paid_single' | 'paid_10_plus_1') => {
    const res = GachaSystem.pull(char, pool, mode);
    if (!res.ok) {
      setMsg(res.reason ?? '召喚失敗');
      return;
    }
    setMsg(null);
    setLastPull(res.record ?? null);
    QuestSystem.recordEvent(char, 'gacha_pull', undefined, 1);
    GameState.notifyUpdated();
  };

  const handleEquip = (id: string) => {
    if (!ownedMap[id]) return;
    if (pool === 'doll') {
      char.equippedDollId = char.equippedDollId === id ? null : id;
    } else {
      char.equippedMorphId = char.equippedMorphId === id ? null : id;
    }
    GameState.notifyUpdated();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className={pool === 'morph' ? 'primary' : ''} onClick={() => setPool('morph')}>
          變身召喚 & 圖鑑（免費剩 {char.dailyFreeMorphPullsRemaining}/10）
        </button>
        <button className={pool === 'doll' ? 'primary' : ''} onClick={() => setPool('doll')}>
          魔法娃娃召喚 & 圖鑑（免費剩 {char.dailyFreeDollPullsRemaining}/10）
        </button>
      </div>

      {msg && <div className="card" style={{ borderColor: '#ef4444', color: '#fca5a5' }}>{msg}</div>}

      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ fontSize: 12, color: '#cbd5e1' }}>
          <div>每日台灣時間 00:00 重置 10 次免費單抽（變身與娃娃獨立計算）。</div>
          <div>公開機率（付費）：普通 45%｜精良 30%｜稀有 17%｜英雄 6%｜傳說 1.7%｜神話 0.3%</div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button disabled={freeLeft <= 0} onClick={() => handlePull('free_single')}>
            免費單抽 ({freeLeft}/10)
          </button>
          <button onClick={() => handlePull('paid_single')}>
            單抽 (300 鑽)
          </button>
          <button className="primary" onClick={() => handlePull('paid_10_plus_1')}>
            10+1 連抽 (2700 鑽)
          </button>
        </div>
      </div>

      {lastPull && (
        <div className="card" style={{ borderColor: '#facc15' }}>
          <div style={{ fontWeight: 600, color: '#facc15', marginBottom: 6 }}>
            最新召喚結果（{lastPull.isFree ? '免費池' : '鑽石池'}・共 {lastPull.results.length} 抽）
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {lastPull.results.map((r, i) => (
              <span
                key={i}
                style={{
                  background: '#0f172a',
                  border: `1px solid ${GameBalanceConfig.rarityColors[r.rarity]}`,
                  color: GameBalanceConfig.rarityColors[r.rarity],
                  padding: '4px 8px',
                  borderRadius: 6,
                  fontSize: 12
                }}
              >
                [{GameBalanceConfig.rarityLabels[r.rarity]}] {r.name} {r.isDuplicate ? '(重複+250金)' : '★新'}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Collection Grid */}
      <div className="card">
        <h4 style={{ marginTop: 0, color: '#facc15' }}>
          {pool === 'morph' ? '變身圖鑑' : '魔法娃娃圖鑑'}（已持有 {Object.keys(ownedMap).length} / {catalog.length}）
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(225px, 1fr))', gap: 8 }}>
          {catalog.map((item) => {
            const count = ownedMap[item.id] ?? 0;
            const isEquipped = equippedId === item.id;
            return (
              <div
                key={item.id}
                style={{
                  background: '#0f172a',
                  border: `1px solid ${isEquipped ? '#facc15' : 'rgba(148,163,184,0.2)'}`,
                  borderRadius: 8,
                  padding: 8,
                  opacity: count > 0 ? 1 : 0.45,
                  fontSize: 12
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong style={{ color: GameBalanceConfig.rarityColors[item.rarity] }}>{item.name}</strong>
                  <span>{count > 0 ? `持有 x${count}` : '未持有'}</span>
                </div>
                <div style={{ color: '#94a3b8', fontSize: 11, margin: '4px 0' }}>
                  {'specialAbility' in item ? item.specialAbility : item.specialEffect}
                </div>
                <div style={{ fontSize: 11, color: '#cbd5e1', marginBottom: 6 }}>
                  攻+{item.atk} 防+{item.def} HP+{item.hp} MP+{item.mp}
                </div>
                {count > 0 && (
                  <button
                    className={isEquipped ? 'active-toggle' : ''}
                    style={{ width: '100%', fontSize: 11, padding: '3px' }}
                    onClick={() => handleEquip(item.id)}
                  >
                    {isEquipped ? '已裝備（點擊卸下）' : '裝備使用'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
