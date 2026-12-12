import React from 'react';
import { GameBridge } from '../../game/core/GameBridge';
import { GameState } from '../../game/core/GameState';
import { GameDataRegistry } from '../../game/data/GameDataRegistry';

interface Props {
  onClose: () => void;
}

export const MapPanel: React.FC<Props> = ({ onClose }) => {
  const char = GameState.getCharacter();
  if (!char) return null;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 8 }}>
      {GameDataRegistry.maps.map((m) => {
        const isCurrent = char.currentMapId === m.id;
        const mobNames = m.monsterSpawns
          .map((s) => GameDataRegistry.getMonster(s.monsterId)?.name)
          .filter(Boolean)
          .join('、');

        return (
          <div
            key={m.id}
            className="card"
            style={{
              borderColor: isCurrent ? '#facc15' : undefined,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 6
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ color: '#facc15' }}>{m.index}. {m.name}</strong>
                <span style={{ fontSize: 11, color: '#38bdf8' }}>建議 Lv.{m.recommendedLevel}</span>
              </div>
              <div style={{ fontSize: 12, color: '#cbd5e1', margin: '4px 0' }}>{m.description}</div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>出沒怪物：{mobNames}</div>
            </div>
            <button
              className={isCurrent ? 'active-toggle' : 'primary'}
              disabled={isCurrent}
              onClick={() => {
                GameBridge.changeMap(m.id, m.spawnX, m.spawnY);
                onClose();
              }}
            >
              {isCurrent ? '目前所在地圖' : '立即傳送'}
            </button>
          </div>
        );
      })}
    </div>
  );
};
