import React, { useState } from 'react';
import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { SaveSystem } from '../../database/SaveSystem';
import { GameState } from '../../game/core/GameState';
import { Rarity } from '../../game/core/types';

export const SettingsPanel: React.FC = () => {
  const char = GameState.getCharacter();
  const [importText, setImportText] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  if (!char) return null;

  const handleManualSave = async () => {
    const ok = await SaveSystem.save(char);
    setMsg(ok ? '已成功儲存至 IndexedDB！' : '存檔失敗（測試隔離模式或瀏覽器限制）。');
  };

  const handleExport = () => {
    const json = SaveSystem.exportToJson(char);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lineage_legacy_${char.name}_lv${char.level}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg('已匯出 JSON 存檔檔案。');
  };

  const handleImport = async () => {
    const res = SaveSystem.importFromJson(importText);
    if (!res.ok || !res.character) {
      setMsg(`匯入拒絕：${res.reason}`);
      return;
    }
    await SaveSystem.createBackup(char);
    GameState.setCharacter(res.character);
    await SaveSystem.save(res.character);
    setMsg('JSON 存檔驗證通過並已還原！');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {msg && <div className="card" style={{ borderColor: '#facc15', color: '#fef08a' }}>{msg}</div>}

      <div className="card">
        <h4 style={{ marginTop: 0, color: '#facc15' }}>自動掛機設定</h4>
        <div className="grid-2" style={{ fontSize: 13 }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>HP 藥水觸發門檻 ({char.autoPlay.hpPotionThresholdPct}%)</span>
            <input
              type="range"
              min={15}
              max={90}
              value={char.autoPlay.hpPotionThresholdPct}
              onChange={(e) => {
                char.autoPlay.hpPotionThresholdPct = Number(e.target.value);
                GameState.notifyUpdated();
              }}
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>MP 藥水觸發門檻 ({char.autoPlay.mpPotionThresholdPct}%)</span>
            <input
              type="range"
              min={10}
              max={85}
              value={char.autoPlay.mpPotionThresholdPct}
              onChange={(e) => {
                char.autoPlay.mpPotionThresholdPct = Number(e.target.value);
                GameState.notifyUpdated();
              }}
            />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={char.autoPlay.useSkills}
              onChange={(e) => {
                char.autoPlay.useSkills = e.target.checked;
                GameState.notifyUpdated();
              }}
            />
            <span>掛機自動施放技能</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={char.autoPlay.autoLoot}
              onChange={(e) => {
                char.autoPlay.autoLoot = e.target.checked;
                GameState.notifyUpdated();
              }}
            />
            <span>掛機自動拾取戰利品</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={char.autoPlay.prioritizeBoss}
              onChange={(e) => {
                char.autoPlay.prioritizeBoss = e.target.checked;
                GameState.notifyUpdated();
              }}
            />
            <span>優先鎖定菁英 / BOSS</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={char.autoPlay.autoSellEnabled}
              onChange={(e) => {
                char.autoPlay.autoSellEnabled = e.target.checked;
                GameState.notifyUpdated();
              }}
            />
            <span>自動販賣低階裝備（不賣鎖定/任務/收藏）</span>
          </label>
        </div>

        <div style={{ marginTop: 8, fontSize: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>自動販賣最高品質：</span>
          <select
            value={char.autoPlay.autoSellMaxRarity}
            onChange={(e) => {
              char.autoPlay.autoSellMaxRarity = e.target.value as Rarity;
              GameState.notifyUpdated();
            }}
          >
            {GameBalanceConfig.rarityOrder.slice(0, 4).map((r) => (
              <option key={r} value={r}>{GameBalanceConfig.rarityLabels[r]}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="card">
        <h4 style={{ marginTop: 0, color: '#facc15' }}>IndexedDB 存檔與 JSON 備份還原</h4>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          <button className="primary" onClick={handleManualSave}>立即手動存檔</button>
          <button onClick={handleExport}>匯出 JSON 存檔</button>
        </div>
        <textarea
          rows={4}
          placeholder="貼上匯出的 JSON 存檔內容以進行驗證與還原..."
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          style={{ width: '100%', marginBottom: 8 }}
        />
        <button disabled={!importText.trim()} onClick={handleImport}>驗證並匯入 JSON 存檔</button>
      </div>
    </div>
  );
};
