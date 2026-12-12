import React, { useState } from 'react';
import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { CharacterSystem, DiceRollResult } from '../../game/core/CharacterSystem';
import { ClassId, StatKey } from '../../game/core/types';
import { GameDataRegistry } from '../../game/data/GameDataRegistry';

interface Props {
  onCreate: (name: string, classId: ClassId, roll: DiceRollResult) => void;
}

const STAT_KEYS: StatKey[] = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];

export const CharacterCreateScreen: React.FC<Props> = ({ onCreate }) => {
  const [name, setName] = useState('亞丁繼承者');
  const [selectedClass, setSelectedClass] = useState<ClassId>('knight');
  const [rollResult, setRollResult] = useState<DiceRollResult>(() => CharacterSystem.rollInitialStats());

  const classDef = GameDataRegistry.getClass(selectedClass);
  const totalFinal = STAT_KEYS.reduce((s, k) => s + rollResult.finalStats[k], 0);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        background: 'radial-gradient(circle at top, #1b263b 0%, #0b0f17 70%)',
        padding: '20px 14px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start'
      }}
    >
      <div style={{ width: 'min(920px, 100%)', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ margin: 0, color: '#facc15', letterSpacing: 2 }}>LINEAGE LEGACY — 傳說的繼承者</h1>
          <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: 13 }}>
            2.5D 經典韓系單機 MMORPG｜完全離線・無需登入・永久保存
          </p>
        </div>

        <div className="grid-2">
          {/* Class Selection */}
          <div className="card">
            <h3 style={{ marginTop: 0, color: '#facc15' }}>1. 選擇職業（固定五大職業）</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {GameBalanceConfig.classOrder.map((cid) => {
                const c = GameDataRegistry.getClass(cid);
                const active = cid === selectedClass;
                return (
                  <button
                    key={cid}
                    onClick={() => setSelectedClass(cid)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderColor: active ? c.accentColor : undefined,
                      background: active ? 'rgba(51, 65, 85, 0.95)' : undefined
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ color: active ? '#fef08a' : '#f1f5f9', fontSize: 15 }}>{c.name}</strong>
                      <span style={{ fontSize: 11, color: c.accentColor }}>{c.roleTitle}</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4 }}>{c.description}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3D6 Dice Roller & Character Name */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <h3 style={{ marginTop: 0, color: '#facc15' }}>2. 角色名稱與 3D6 能力骰子</h3>
              <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>角色名稱</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={16}
                placeholder="輸入角色名稱"
                style={{ width: '100%', marginBottom: 12 }}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 13 }}>
                  總點數驗證：<strong style={{ color: totalFinal === 75 ? '#4ade80' : '#ef4444' }}>{totalFinal} / 75</strong>（每項 7~20）
                </span>
                <button onClick={() => setRollResult(CharacterSystem.rollInitialStats())}>重新擲骰 (3D6)</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {STAT_KEYS.map((k) => (
                  <div
                    key={k}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: '#0f172a',
                      padding: '6px 10px',
                      borderRadius: 6,
                      fontSize: 13
                    }}
                  >
                    <span>{GameBalanceConfig.statLabels[k]}</span>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <span style={{ color: '#94a3b8', fontSize: 12 }}>原始 3D6：{rollResult.rawDice[k]}</span>
                      <strong style={{ color: '#facc15', minWidth: 26, textAlign: 'right' }}>{rollResult.finalStats[k]}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ borderTop: '1px solid rgba(148,163,184,0.2)', paddingTop: 10 }}>
              <div style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 8 }}>
                已選職業：<strong>{classDef.name}</strong>｜專屬武器：{classDef.exclusiveWeaponType}｜基礎 HP {classDef.baseHp} / MP {classDef.baseMp}
              </div>
              <button
                className="primary"
                style={{ width: '100%', padding: '10px', fontSize: 15 }}
                disabled={!rollResult.valid || name.trim().length === 0}
                onClick={() => onCreate(name, selectedClass, rollResult)}
              >
                確認能力並進入冒險世界
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
