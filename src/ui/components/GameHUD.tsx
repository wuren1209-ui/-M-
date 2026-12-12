import React, { useEffect, useState } from 'react';
import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { EventBus } from '../../game/core/EventBus';
import { GameBridge } from '../../game/core/GameBridge';
import { GameState } from '../../game/core/GameState';
import { TimeSystem } from '../../game/core/TimeSystem';
import { GameDataRegistry } from '../../game/data/GameDataRegistry';
import { InventorySystem } from '../../game/systems/InventorySystem';
import { QuestSystem } from '../../game/systems/QuestSystem';
import { AdminPanel } from '../panels/AdminPanel';
import { ArenaPanel } from '../panels/ArenaPanel';
import { CharacterPanel } from '../panels/CharacterPanel';
import { GachaPanel } from '../panels/GachaPanel';
import { InventoryPanel } from '../panels/InventoryPanel';
import { MapPanel } from '../panels/MapPanel';
import { QuestPanel } from '../panels/QuestPanel';
import { SettingsPanel } from '../panels/SettingsPanel';
import { SkillPanel } from '../panels/SkillPanel';

type PanelKey = null | 'char' | 'inv' | 'skill' | 'gacha' | 'quest' | 'map' | 'arena' | 'settings' | 'admin';

export const GameHUD: React.FC = () => {
  const [, setTick] = useState(0);
  const [activePanel, setActivePanel] = useState<PanelKey>(null);
  const [logs, setLogs] = useState<Array<{ message: string; kind: string }>>([
    { message: '歡迎來到 LINEAGE LEGACY — 傳說的繼承者！', kind: 'system' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [miniMap, setMiniMap] = useState<ReturnType<typeof GameBridge.getMiniMapSnapshot>>(null);

  useEffect(() => {
    const unsub1 = EventBus.on('state:updated', () => setTick((t) => t + 1));
    const unsub2 = EventBus.on('combat:log', (entry) => {
      setLogs((prev) => [...prev.slice(-24), entry]);
    });
    const unsub3 = EventBus.on('admin:open', () => setActivePanel('admin'));

    const timer = setInterval(() => {
      setMiniMap(GameBridge.getMiniMapSnapshot());
    }, 400);

    return () => {
      unsub1();
      unsub2();
      unsub3();
      clearInterval(timer);
    };
  }, []);

  const char = GameState.getCharacter();
  const computed = GameState.getComputed();
  if (!char || !computed) return null;

  const classDef = GameDataRegistry.getClass(char.classId);
  const currentMap = GameDataRegistry.getMap(char.currentMapId);
  const expNeeded = GameBalanceConfig.getExpRequired(char.level, char.rebirthCount);
  const expPct = expNeeded > 0 ? Math.min(100, (char.exp / expNeeded) * 100) : 100;
  const hpPct = Math.min(100, (char.hp / Math.max(1, computed.maxHp)) * 100);
  const mpPct = Math.min(100, (char.mp / Math.max(1, computed.maxMp)) * 100);
  const shieldPct = computed.maxShield > 0 ? Math.min(100, (char.shield / computed.maxShield) * 100) : 0;

  const trackedQuests = GameDataRegistry.quests
    .filter((q) => q.type !== 'daily' && QuestSystem.isQuestEligible(char, q))
    .slice(0, 3);

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    GameBridge.submitChatCommand(chatInput);
    setChatInput('');
  };

  return (
    <div className="hud-layer">
      {/* Top Left: Character Portrait, Lv, HP/MP/Shield/EXP */}
      <div className="hud-top-left hud-interactive">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong style={{ color: '#facc15', fontSize: 13 }}>
            {char.name} <span style={{ color: classDef.accentColor }}>({classDef.name})</span>
          </strong>
          <span style={{ fontSize: 12, color: '#e2e8f0' }}>
            Lv.{char.level}{char.rebirthCount > 0 ? ` (${char.rebirthCount}轉)` : ''}
          </span>
        </div>

        <div style={{ marginTop: 4, fontSize: 11 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>HP</span><span>{char.hp} / {computed.maxHp}</span>
          </div>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${hpPct}%`, background: 'var(--hp-red)' }} /></div>
        </div>

        {char.classId === 'paladin' && (
          <div style={{ marginTop: 4, fontSize: 11 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#7dd3fc' }}>
              <span>神聖護盾</span><span>{char.shield} / {computed.maxShield}</span>
            </div>
            <div className="bar-track"><div className="bar-fill" style={{ width: `${shieldPct}%`, background: 'var(--shield-cyan)' }} /></div>
          </div>
        )}

        <div style={{ marginTop: 4, fontSize: 11 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>MP</span><span>{char.mp} / {computed.maxMp}</span>
          </div>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${mpPct}%`, background: 'var(--mp-blue)' }} /></div>
        </div>

        <div style={{ marginTop: 4, fontSize: 11 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#86efac' }}>
            <span>EXP</span><span>{expPct.toFixed(1)}%</span>
          </div>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${expPct}%`, background: 'var(--exp-green)' }} /></div>
        </div>
      </div>

      {/* Top Right: Currency + MiniMap */}
      <div className="hud-top-right hud-interactive">
        <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-gold)', borderRadius: 8, padding: '4px 10px', fontSize: 12, display: 'flex', gap: 12 }}>
          <span style={{ color: '#facc15' }}>金幣：{char.gold.toLocaleString()}</span>
          <span style={{ color: '#38bdf8' }}>鑽石：{char.diamonds.toLocaleString()}</span>
        </div>

        <div
          onClick={() => setActivePanel('map')}
          style={{
            width: 152,
            height: 110,
            background: 'var(--bg-panel)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 8,
            padding: 6,
            cursor: 'pointer',
            position: 'relative'
          }}
        >
          <div style={{ fontSize: 11, color: '#facc15', marginBottom: 4 }}>
            {currentMap?.name ?? '地圖'}（點擊切換）
          </div>
          <div style={{ position: 'relative', width: '100%', height: 76, background: '#0f172a', borderRadius: 4, overflow: 'hidden' }}>
            {miniMap && (
              <>
                {miniMap.portals.map((p, i) => (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: `${(p.x / miniMap.mapWidth) * 100}%`,
                      top: `${(p.y / miniMap.mapHeight) * 100}%`,
                      width: 6,
                      height: 6,
                      background: '#c084fc',
                      borderRadius: '50%'
                    }}
                  />
                ))}
                {miniMap.monsters.map((m, i) => (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: `${(m.x / miniMap.mapWidth) * 100}%`,
                      top: `${(m.y / miniMap.mapHeight) * 100}%`,
                      width: m.tier.includes('boss') ? 6 : 4,
                      height: m.tier.includes('boss') ? 6 : 4,
                      background: m.tier.includes('boss') ? '#facc15' : '#ef4444',
                      borderRadius: '50%'
                    }}
                  />
                ))}
                <div
                  style={{
                    position: 'absolute',
                    left: `${(miniMap.playerX / miniMap.mapWidth) * 100}%`,
                    top: `${(miniMap.playerY / miniMap.mapHeight) * 100}%`,
                    width: 7,
                    height: 7,
                    background: '#4ade80',
                    borderRadius: '50%',
                    border: '1px solid #fff'
                  }}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Left: Quest Tracker */}
      <div className="hud-left-quests hud-interactive">
        <div style={{ fontWeight: 600, color: '#facc15', marginBottom: 4 }}>任務追蹤</div>
        {trackedQuests.map((q) => {
          const prog = QuestSystem.getOrInitProgress(char, q.id);
          return (
            <div key={q.id} style={{ marginBottom: 4, color: prog.completed ? '#4ade80' : '#cbd5e1' }}>
              <div>{q.title}</div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>
                {prog.claimed ? '已完成領取' : `${prog.currentCount} / ${q.targetCount}`}
              </div>
            </div>
          );
        })}
        <div style={{ fontSize: 10, color: '#64748b', marginTop: 4 }}>
          台北時間：{TimeSystem.getTaipeiTimeString().slice(11, 16)}
        </div>
      </div>

      {/* Right Quick Menu */}
      <div className="hud-right-menu hud-interactive">
        <button onClick={() => setActivePanel('char')}>角色</button>
        <button onClick={() => setActivePanel('inv')}>背包裝備</button>
        <button onClick={() => setActivePanel('skill')}>技能</button>
        <button onClick={() => setActivePanel('gacha')}>召喚圖鑑</button>
        <button onClick={() => setActivePanel('quest')}>任務獎勵</button>
        <button onClick={() => setActivePanel('map')}>世界地圖</button>
        <button onClick={() => setActivePanel('arena')}>競技PK</button>
        <button onClick={() => setActivePanel('settings')}>設定存檔</button>
      </div>

      {/* Bottom Left Chat / Combat Log + Whosyourdaddy trigger */}
      <div className="hud-chat-box hud-interactive">
        <div style={{ maxHeight: 74, overflowY: 'auto', marginBottom: 4 }}>
          {logs.slice(-5).map((l, i) => (
            <div
              key={i}
              style={{
                color:
                  l.kind === 'boss'
                    ? '#f43f5e'
                    : l.kind === 'loot'
                      ? '#facc15'
                      : l.kind === 'system'
                        ? '#38bdf8'
                        : '#cbd5e1'
              }}
            >
              {l.message}
            </div>
          ))}
        </div>
        <form onSubmit={handleChatSubmit} style={{ display: 'flex', gap: 4 }}>
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="對話欄..."
            style={{ flex: 1, padding: '3px 6px', fontSize: 11 }}
          />
          <button type="submit" style={{ padding: '3px 8px', fontSize: 11 }}>送出</button>
        </form>
      </div>

      {/* Bottom Center Skill Hotbar & Auto-Play */}
      <div className="hud-bottom-bar hud-interactive">
        <button
          className={char.autoPlay.enabled ? 'active-toggle' : 'primary'}
          onClick={() => GameBridge.toggleAutoPlay()}
          style={{ minWidth: 74 }}
        >
          {char.autoPlay.enabled ? '掛機中' : '自動掛機'}
        </button>

        {char.skillHotbar.slice(0, 6).map((sid, idx) => {
          const skill = sid ? GameDataRegistry.getSkill(sid) : null;
          return (
            <button
              key={idx}
              disabled={!skill}
              onClick={() => GameBridge.castSkillSlot(idx)}
              style={{
                minWidth: 58,
                fontSize: 11,
                padding: '6px 6px',
                borderColor: skill ? skill.vfxColor : undefined
              }}
              title={skill ? `${skill.name} (MP ${skill.mpCost})` : '空技能欄'}
            >
              {skill ? skill.name.slice(0, 4) : `槽${idx + 1}`}
            </button>
          );
        })}

        <button
          onClick={() => {
            InventorySystem.usePotion(char, char.autoPlay.hpPotionItemId);
            GameState.notifyUpdated();
          }}
          style={{ fontSize: 11, color: '#fca5a5' }}
        >
          喝紅水
        </button>
        <button
          onClick={() => {
            InventorySystem.usePotion(char, char.autoPlay.mpPotionItemId);
            GameState.notifyUpdated();
          }}
          style={{ fontSize: 11, color: '#93c5fd' }}
        >
          喝藍水
        </button>
      </div>

      {/* Modal Panel Host */}
      {activePanel && (
        <div className="modal-backdrop" onClick={() => setActivePanel(null)}>
          <div className="modal-window" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong style={{ color: '#facc15' }}>
                {activePanel === 'char' && '角色資訊・配點・轉生'}
                {activePanel === 'inv' && '背包・裝備・強化・商城'}
                {activePanel === 'skill' && '職業專屬技能'}
                {activePanel === 'gacha' && '變身・魔法娃娃召喚與收藏'}
                {activePanel === 'quest' && '任務與每日獎勵'}
                {activePanel === 'map' && '世界地圖傳送 (20張原創地圖)'}
                {activePanel === 'arena' && '單機模擬 PK・競技場・排行榜'}
                {activePanel === 'settings' && '掛機設定・存檔匯出與匯入'}
                {activePanel === 'admin' && '隱藏管理者測試面板'}
              </strong>
              <button onClick={() => setActivePanel(null)}>關閉</button>
            </div>
            <div className="modal-body">
              {activePanel === 'char' && <CharacterPanel />}
              {activePanel === 'inv' && <InventoryPanel />}
              {activePanel === 'skill' && <SkillPanel />}
              {activePanel === 'gacha' && <GachaPanel />}
              {activePanel === 'quest' && <QuestPanel />}
              {activePanel === 'map' && <MapPanel onClose={() => setActivePanel(null)} />}
              {activePanel === 'arena' && <ArenaPanel />}
              {activePanel === 'settings' && <SettingsPanel />}
              {activePanel === 'admin' && <AdminPanel onClose={() => setActivePanel(null)} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
