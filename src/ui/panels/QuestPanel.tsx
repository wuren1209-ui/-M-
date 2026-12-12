import React, { useState } from 'react';
import { GameState } from '../../game/core/GameState';
import { QuestType } from '../../game/core/types';
import { GameDataRegistry } from '../../game/data/GameDataRegistry';
import { GachaSystem } from '../../game/systems/GachaSystem';
import { QuestSystem } from '../../game/systems/QuestSystem';

export const QuestPanel: React.FC = () => {
  const char = GameState.getCharacter();
  const [tab, setTab] = useState<'all' | QuestType>('daily');
  const [msg, setMsg] = useState<string | null>(null);

  if (!char) return null;
  GachaSystem.ensureDailyReset(char);

  const quests = GameDataRegistry.quests.filter((q) => {
    if (tab !== 'all' && q.type !== tab) return false;
    if (q.requiredClass && q.requiredClass !== char.classId) return false;
    return true;
  });

  const dailyClaimedCount = GameDataRegistry.quests.filter(
    (q) => q.type === 'daily' && char.questProgress[q.id]?.claimed
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {([
          ['daily', '每日任務 (10項)'],
          ['main', '主線'],
          ['class', '職業傳承'],
          ['side', '支線'],
          ['boss', 'BOSS'],
          ['hidden', '隱藏'],
          ['achievement', '成就'],
          ['all', '全部']
        ] as const).map(([key, label]) => (
          <button key={key} className={tab === key ? 'primary' : ''} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>

      {msg && <div className="card" style={{ borderColor: '#facc15', color: '#fef08a' }}>{msg}</div>}

      {tab === 'daily' && (
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ fontSize: 13 }}>
            今日每日進度：<strong>{dailyClaimedCount} / 10</strong>（每項 20 鑽 + 全數完成額外 100 鑽 = 每日最高 300 鑽）
          </div>
          <button
            className="primary"
            disabled={dailyClaimedCount < 10 || char.dailyAllBonusClaimed}
            onClick={() => {
              const res = QuestSystem.claimAllDailyBonus(char);
              setMsg(res.message);
              GameState.notifyUpdated();
            }}
          >
            {char.dailyAllBonusClaimed ? '已領取全勤 100 鑽' : '領取全勤額外 100 鑽'}
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {quests.map((q) => {
          const prog = QuestSystem.getOrInitProgress(char, q.id);
          const eligible = QuestSystem.isQuestEligible(char, q);
          return (
            <div key={q.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div style={{ fontSize: 12 }}>
                <div style={{ fontWeight: 600, color: '#facc15', fontSize: 14 }}>
                  {q.title} {!eligible && <span style={{ color: '#f87171', fontSize: 11 }}>(需 Lv.{q.requiredLevel})</span>}
                </div>
                <div style={{ color: '#cbd5e1', margin: '3px 0' }}>{q.description}</div>
                <div style={{ color: '#94a3b8' }}>
                  進度：{prog.currentCount} / {q.targetCount}｜獎勵：{q.rewards.exp} EXP、{q.rewards.gold} 金幣、{q.rewards.diamonds} 鑽石
                </div>
              </div>
              <button
                className={prog.completed && !prog.claimed ? 'primary' : ''}
                disabled={!prog.completed || prog.claimed}
                onClick={() => {
                  const res = QuestSystem.claimReward(char, q.id);
                  setMsg(res.message);
                  GameState.notifyUpdated();
                }}
              >
                {prog.claimed ? '已領取' : prog.completed ? '領取獎勵' : '進行中'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
