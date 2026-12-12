import React from 'react';
import { GameState } from '../../game/core/GameState';
import { GameDataRegistry } from '../../game/data/GameDataRegistry';

export const SkillPanel: React.FC = () => {
  const char = GameState.getCharacter();
  if (!char) return null;

  const skills = GameDataRegistry.getSkillsForClass(char.classId);

  const assignToHotbar = (skillId: string, slotIdx: number) => {
    const existing = char.skillHotbar.indexOf(skillId);
    if (existing !== -1) char.skillHotbar[existing] = null;
    char.skillHotbar[slotIdx] = skillId;
    GameState.notifyUpdated();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="card" style={{ fontSize: 12, color: '#cbd5e1' }}>
        目前職業共有 <strong>{skills.length}</strong> 種專屬技能（主動與被動），升級至對應等級自動解鎖（聖騎士「永冬冰霜傳承」於 52 級職業任務解鎖）。
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8 }}>
        {skills.map((s) => {
          const unlocked = char.unlockedSkillIds.includes(s.id);
          const hotbarSlot = char.skillHotbar.indexOf(s.id);
          return (
            <div key={s.id} className="card" style={{ opacity: unlocked ? 1 : 0.55 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ color: s.vfxColor }}>{s.name}</strong>
                <span style={{ fontSize: 11, color: unlocked ? '#4ade80' : '#94a3b8' }}>
                  {unlocked ? '已解鎖' : `Lv.${s.unlockLevel} 解鎖`}・{s.type === 'active' ? '主動' : '被動'}
                </span>
              </div>
              <div style={{ fontSize: 12, color: '#cbd5e1', margin: '4px 0' }}>{s.description}</div>
              {s.type === 'active' && (
                <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 6 }}>
                  MP 消耗：{s.mpCost}｜冷卻：{(s.cooldownMs / 1000).toFixed(1)} 秒｜倍率：{(s.damageMultiplier * 100).toFixed(0)}%
                </div>
              )}
              {unlocked && s.type === 'active' && (
                <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>快捷列：</span>
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
                    <button
                      key={idx}
                      className={hotbarSlot === idx ? 'primary' : ''}
                      style={{ padding: '2px 6px', fontSize: 11 }}
                      onClick={() => assignToHotbar(s.id, idx)}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
