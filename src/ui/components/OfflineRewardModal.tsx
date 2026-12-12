import React from 'react';
import { OfflineRewardSummary } from '../../game/core/types';

interface Props {
  summary: OfflineRewardSummary;
  onClose: () => void;
}

export const OfflineRewardModal: React.FC<Props> = ({ summary, onClose }) => {
  const mins = Math.floor(summary.cappedSeconds / 60);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;

  return (
    <div className="modal-backdrop">
      <div className="modal-window" style={{ maxWidth: 460 }}>
        <div className="modal-header">
          <strong style={{ color: '#facc15' }}>離線狩獵收益結算（最高 12 小時）</strong>
          <button onClick={onClose}>關閉</button>
        </div>
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
          <div>掛機地圖：<strong>{summary.mapName}</strong></div>
          <div>有效離線時間：<strong>{hrs} 小時 {remMins} 分</strong>（已套用 12 小時上限）</div>
          <div className="grid-2">
            <div className="card">模擬戰鬥次數：<strong>{summary.battlesSimulated}</strong></div>
            <div className="card">模擬陣亡次數：<strong>{summary.deathsSimulated}</strong></div>
            <div className="card">獲得經驗值：<strong style={{ color: '#4ade80' }}>+{summary.expGained.toLocaleString()}</strong></div>
            <div className="card">獲得金幣：<strong style={{ color: '#facc15' }}>+{summary.goldGained.toLocaleString()}</strong></div>
          </div>
          <div className="card">
            <div style={{ marginBottom: 6, fontWeight: 600 }}>獲得道具</div>
            {summary.itemsGained.length === 0 ? (
              <div style={{ color: '#94a3b8' }}>本次離線未額外掉落道具</div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {summary.itemsGained.map((it) => (
                  <span
                    key={it.itemId}
                    style={{ background: '#0f172a', padding: '3px 8px', borderRadius: 4, fontSize: 12 }}
                  >
                    {it.name} x{it.quantity}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button className="primary" onClick={onClose}>領取並繼續遊戲</button>
        </div>
      </div>
    </div>
  );
};
