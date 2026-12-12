import React, { useState } from 'react';
import { GameState } from '../../game/core/GameState';
import { GameDataRegistry } from '../../game/data/GameDataRegistry';
import { ArenaOpponent, ArenaSystem } from '../../game/systems/ArenaSystem';

export const ArenaPanel: React.FC = () => {
  const char = GameState.getCharacter();
  const [battleLog, setBattleLog] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  if (!char) return null;

  const opponents = ArenaSystem.generateOpponents(char);
  const leaderboard = ArenaSystem.getSimulatedLeaderboard(char);

  const challenge = (opp: ArenaOpponent, mode: 'pk' | 'arena') => {
    const res = ArenaSystem.simulateMatch(char, opp, mode);
    if (!res.ok) {
      setMsg(res.reason ?? '挑戰失敗');
      return;
    }
    setMsg(
      res.record?.won
        ? `勝利！獲得 ${res.record.rewardGold} 金幣${res.record.rewardDiamonds ? ` 與 ${res.record.rewardDiamonds} 鑽石` : ''}`
        : `惜敗，獲得參與獎勵 ${res.record?.rewardGold ?? 0} 金幣`
    );
    setBattleLog(res.log);
    GameState.notifyUpdated();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="card" style={{ fontSize: 12, color: '#cbd5e1' }}>
        說明：所有對手與排行榜均為<strong>單機本機模擬 NPC</strong>（非真實多人連線）。今日剩餘競技場次數：<strong>{char.dailyArenaRemaining} / 5</strong>｜競技積分：<strong>{char.arenaPoints}</strong>
      </div>

      {msg && <div className="card" style={{ borderColor: '#facc15', color: '#fef08a' }}>{msg}</div>}

      <div className="grid-2">
        <div className="card">
          <h4 style={{ marginTop: 0, color: '#facc15' }}>NPC 挑戰列表（自由PK / 競技場）</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {opponents.map((o) => (
              <div key={o.id} style={{ background: '#0f172a', padding: '6px 8px', borderRadius: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                <div>
                  <strong>{o.name}</strong>
                  <div style={{ color: '#94a3b8', fontSize: 11 }}>
                    {GameDataRegistry.getClass(o.classId).name} Lv.{o.level}｜戰力 {o.powerScore}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button style={{ fontSize: 11 }} onClick={() => challenge(o, 'pk')}>自由PK</button>
                  <button className="primary" style={{ fontSize: 11 }} onClick={() => challenge(o, 'arena')}>競技場</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h4 style={{ marginTop: 0, color: '#facc15' }}>單機模擬排行榜</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
            {leaderboard.map((row) => (
              <div
                key={`${row.rank}_${row.name}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '4px 8px',
                  borderRadius: 4,
                  background: row.isPlayer ? 'rgba(234, 179, 8, 0.2)' : '#0f172a',
                  border: row.isPlayer ? '1px solid #facc15' : 'none'
                }}
              >
                <span>#{row.rank} {row.name} ({GameDataRegistry.getClass(row.classId).name})</span>
                <span>Lv.{row.level} ({row.rebirthCount}轉)｜{row.arenaPoints}分</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {battleLog.length > 0 && (
        <div className="card" style={{ maxHeight: 170, overflowY: 'auto', fontSize: 12 }}>
          <h4 style={{ marginTop: 0, color: '#facc15' }}>最近對戰紀錄</h4>
          {battleLog.map((line, i) => (
            <div key={i} style={{ color: i === 0 ? '#facc15' : '#cbd5e1' }}>{line}</div>
          ))}
        </div>
      )}
    </div>
  );
};
