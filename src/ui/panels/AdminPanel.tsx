import React, { useState } from 'react';
import { SaveSystem } from '../../database/SaveSystem';
import { CharacterSystem } from '../../game/core/CharacterSystem';
import { EventBus } from '../../game/core/EventBus';
import { GameBridge } from '../../game/core/GameBridge';
import { GameState } from '../../game/core/GameState';
import { GameDataRegistry } from '../../game/data/GameDataRegistry';
import { InventorySystem } from '../../game/systems/InventorySystem';
import { OfflineRewardSystem } from '../../game/systems/OfflineRewardSystem';
import { RebirthSystem } from '../../game/systems/RebirthSystem';

export const AdminPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const char = GameState.getCharacter();
  const [isolated, setIsolated] = useState(GameState.getIsTestIsolated());
  const [selectedItemId, setSelectedItemId] = useState(GameDataRegistry.items[0].id);
  const [selectedMonsterId, setSelectedMonsterId] = useState('boss_area_01');
  const [msg, setMsg] = useState<string | null>(null);

  if (!char) return null;

  const toggleIsolation = () => {
    const next = !isolated;
    setIsolated(next);
    GameState.setTestIsolated(next);
    setMsg(next ? '已啟用測試隔離模式（不會覆蓋正式 IndexedDB 存檔）' : '已關閉測試隔離模式');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="card" style={{ borderColor: '#f43f5e', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <strong style={{ color: '#fda4af' }}>隱藏管理者測試面板（Whosyourdaddy）</strong>
          <div style={{ fontSize: 12, color: '#cbd5e1' }}>
            隔離狀態：{isolated ? '已隔離（不寫入正式存檔）' : '未隔離（會正常存檔）'}
          </div>
        </div>
        <button className={isolated ? 'active-toggle' : 'primary'} onClick={toggleIsolation}>
          {isolated ? '測試隔離中' : '切換為測試隔離'}
        </button>
      </div>

      {msg && <div className="card" style={{ borderColor: '#facc15', color: '#fef08a' }}>{msg}</div>}

      <div className="grid-2">
        <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <h4 style={{ width: '100%', margin: '0 0 6px', color: '#facc15' }}>數值與進度測試</h4>
          <button onClick={() => { CharacterSystem.addExp(char, 5000); GameState.notifyUpdated(); setMsg('增加 5,000 EXP'); }}>+5000 經驗</button>
          <button onClick={() => { CharacterSystem.addExp(char, 500000); GameState.notifyUpdated(); setMsg('增加 500,000 EXP'); }}>+50萬 經驗</button>
          <button onClick={() => {
            while (char.level < 99) {
              CharacterSystem.addExp(char, 99999999);
            }
            GameState.notifyUpdated();
            setMsg('已直接升至 Lv.99');
          }}>直升 Lv.99</button>
          <button onClick={() => { char.gold += 100000; GameState.notifyUpdated(); setMsg('增加 100,000 金幣'); }}>+10萬 金幣</button>
          <button onClick={() => { char.diamonds += 10000; GameState.notifyUpdated(); setMsg('增加 10,000 鑽石'); }}>+1萬 鑽石</button>
          <button onClick={() => {
            const allSkills = GameDataRegistry.getSkillsForClass(char.classId);
            for (const s of allSkills) {
              if (!char.unlockedSkillIds.includes(s.id)) char.unlockedSkillIds.push(s.id);
            }
            GameState.notifyUpdated();
            setMsg('已解鎖全部職業技能');
          }}>解鎖全技能</button>
          <button onClick={() => {
            const fakeLast = Date.now() - 6 * 3600 * 1000;
            char.lastSavedAt = fakeLast;
            char.lastOfflineClaimedAt = fakeLast;
            const summary = OfflineRewardSystem.calculateAndApply(char, Date.now());
            if (summary) EventBus.emit('offline:summary', summary);
            GameState.notifyUpdated();
            setMsg('已模擬 6 小時離線收益');
          }}>測試 6H 離線收益</button>
          <button onClick={() => {
            const r = RebirthSystem.executeRebirth(char);
            GameState.notifyUpdated();
            setMsg(r.message);
          }}>測試轉生</button>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h4 style={{ margin: 0, color: '#facc15' }}>發放裝備 & 召喚測試怪物</h4>
          <div style={{ display: 'flex', gap: 6 }}>
            <select style={{ flex: 1 }} value={selectedItemId} onChange={(e) => setSelectedItemId(e.target.value)}>
              {GameDataRegistry.items.map((it) => (
                <option key={it.id} value={it.id}>{it.name} ({it.id})</option>
              ))}
            </select>
            <button onClick={() => {
              InventorySystem.addItem(char, selectedItemId, 1);
              GameState.notifyUpdated();
              setMsg(`已發放 ${selectedItemId}`);
            }}>發放</button>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <select style={{ flex: 1 }} value={selectedMonsterId} onChange={(e) => setSelectedMonsterId(e.target.value)}>
              {GameDataRegistry.monsters.map((m) => (
                <option key={m.id} value={m.id}>{m.name} (Lv.{m.level})</option>
              ))}
            </select>
            <button onClick={() => {
              GameBridge.spawnTestMonster(selectedMonsterId);
              setMsg(`已召喚 ${selectedMonsterId}`);
            }}>召喚</button>
          </div>
          <button
            style={{ background: '#7f1d1d', borderColor: '#ef4444' }}
            onClick={async () => {
              await SaveSystem.clearAll();
              window.location.reload();
            }}
          >
            重置遊戲（清除 IndexedDB 並重新創角）
          </button>
        </div>
      </div>
    </div>
  );
};
