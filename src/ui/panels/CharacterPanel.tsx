import React, { useState } from 'react';
import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { SaveSystem } from '../../database/SaveSystem';
import { CharacterSystem } from '../../game/core/CharacterSystem';
import { GameState } from '../../game/core/GameState';
import { StatKey } from '../../game/core/types';
import { GameDataRegistry } from '../../game/data/GameDataRegistry';
import { RebirthSystem } from '../../game/systems/RebirthSystem';

const STAT_KEYS: StatKey[] = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];

export const CharacterPanel: React.FC = () => {
  const char = GameState.getCharacter();
  const computed = GameState.getComputed();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmRebirth, setConfirmRebirth] = useState(false);

  if (!char || !computed) return null;
  const classDef = GameDataRegistry.getClass(char.classId);
  const rebirthPreview = RebirthSystem.getPreview(char);
  const neededExp = GameBalanceConfig.getExpRequired(char.level, char.rebirthCount);

  const handleAllocate = (key: StatKey) => {
    if (CharacterSystem.allocateFreeStat(char, key)) {
      GameState.notifyUpdated();
    }
  };

  const handleRebirth = async () => {
    await SaveSystem.createBackup(char);
    const res = RebirthSystem.executeRebirth(char);
    setStatusMsg(res.message);
    setConfirmRebirth(false);
    GameState.notifyUpdated();
    await SaveSystem.save(char);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {statusMsg && <div className="card" style={{ borderColor: '#facc15', color: '#fef08a' }}>{statusMsg}</div>}

      <div className="grid-2">
        <div className="card">
          <h4 style={{ marginTop: 0, color: '#facc15' }}>基本資訊</h4>
          <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div>名稱：<strong>{char.name}</strong>（{char.activeTitle ?? '無稱號'}）</div>
            <div>職業：<strong>{classDef.name}</strong>｜等級：<strong>Lv.{char.level}</strong>｜轉生：<strong>{char.rebirthCount} / 10</strong></div>
            <div>經驗值：{char.exp.toLocaleString()} / {neededExp > 0 ? neededExp.toLocaleString() : 'MAX'}</div>
            <div>HP：{char.hp} / {computed.maxHp}｜MP：{char.mp} / {computed.maxMp}</div>
            {char.classId === 'paladin' && (
              <div style={{ color: '#38bdf8' }}>
                神聖護盾：{char.shield} / {computed.maxShield}（傷害轉換率 {computed.shieldConversionPct}%，初始WIS {char.initialStats.WIS}）
              </div>
            )}
            <div>物理攻擊：{computed.atk}｜魔法攻擊：{computed.matk}</div>
            <div>物理防禦：{computed.def}｜魔法防禦：{computed.mdef}</div>
            <div>命中：{computed.hit}｜閃避：{computed.eva}｜暴擊：{computed.critRate.toFixed(1)}% ({computed.critDmg}%)</div>
            <div>攻速：{computed.atkSpeed}x｜移速：{computed.moveSpeed}｜吸血：{computed.lifesteal}%</div>
            <div>經驗加成：+{computed.expBonusPct}%｜掉寶加成：+{computed.dropBonusPct}%</div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <h4 style={{ margin: 0, color: '#facc15' }}>六項能力（51級+自由配點，上限35）</h4>
            <span style={{ fontSize: 12, color: '#4ade80' }}>剩餘點數：{char.unspentStatPoints}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {STAT_KEYS.map((k) => {
              const baseTotal =
                char.initialStats[k] +
                Math.floor(char.permanentGrowthStats[k]) +
                char.freeAllocatedStats[k];
              return (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, background: '#0f172a', padding: '5px 8px', borderRadius: 6 }}>
                  <span>{GameBalanceConfig.statLabels[k]}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11, color: '#94a3b8' }}>
                      初{char.initialStats[k]} / 成{Math.floor(char.permanentGrowthStats[k])} / 配{char.freeAllocatedStats[k]}
                    </span>
                    <strong style={{ color: '#facc15', minWidth: 24, textAlign: 'right' }}>{computed.finalStats[k]}</strong>
                    <button
                      disabled={char.unspentStatPoints <= 0 || baseTotal >= GameBalanceConfig.maxSingleStat}
                      onClick={() => handleAllocate(k)}
                      style={{ padding: '2px 8px' }}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Rebirth Section */}
      <div className="card">
        <h4 style={{ marginTop: 0, color: '#facc15' }}>轉生系統（99級開放・最高 10 次）</h4>
        <div style={{ fontSize: 13, color: '#cbd5e1', marginBottom: 8 }}>
          目前轉生：{rebirthPreview.currentRebirth} 次（經驗倍率 {rebirthPreview.currentExpMultiplier.toFixed(1)}x）
          → 下次轉生經驗倍率：{rebirthPreview.nextExpMultiplier.toFixed(1)}x。
          轉生後等級重置為 Lv.1，保留初始能力、永久成長、裝備、技能、收藏、變身、娃娃、貨幣與任務成就。
        </div>
        {!confirmRebirth ? (
          <button
            className="primary"
            disabled={!rebirthPreview.eligible}
            onClick={() => setConfirmRebirth(true)}
          >
            {rebirthPreview.eligible ? `進行第 ${rebirthPreview.nextRebirth} 次轉生` : rebirthPreview.reason}
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ color: '#fca5a5', fontSize: 13 }}>確認執行轉生？系統將先自動備份存檔。</span>
            <button className="primary" onClick={handleRebirth}>確認轉生</button>
            <button onClick={() => setConfirmRebirth(false)}>取消</button>
          </div>
        )}
      </div>
    </div>
  );
};
