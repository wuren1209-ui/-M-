import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { SaveSystem } from './database/SaveSystem';
import { CharacterSystem, DiceRollResult } from './game/core/CharacterSystem';
import { GameState } from './game/core/GameState';
import { ClassId, OfflineRewardSummary } from './game/core/types';
import { WorldScene } from './game/scenes/WorldScene';
import { GachaSystem } from './game/systems/GachaSystem';
import { OfflineRewardSystem } from './game/systems/OfflineRewardSystem';
import { GameHUD } from './ui/components/GameHUD';
import { OfflineRewardModal } from './ui/components/OfflineRewardModal';
import { CharacterCreateScreen } from './ui/screens/CharacterCreateScreen';
import { EventBus } from './game/core/EventBus';

export const App: React.FC = () => {
  const [loaded, setLoaded] = useState(false);
  const [hasCharacter, setHasCharacter] = useState(false);
  const [offlineSummary, setOfflineSummary] = useState<OfflineRewardSummary | null>(null);
  const phaserHostRef = useRef<HTMLDivElement | null>(null);
  const phaserGameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    const unsubOffline = EventBus.on('offline:summary', (s) => setOfflineSummary(s));

    SaveSystem.load().then((savedChar) => {
      if (savedChar) {
        GachaSystem.ensureDailyReset(savedChar);
        const summary = OfflineRewardSystem.calculateAndApply(savedChar);
        GameState.setCharacter(savedChar);
        setHasCharacter(true);
        if (summary) {
          setOfflineSummary(summary);
          SaveSystem.save(savedChar);
        }
      }
      setLoaded(true);
    });

    return () => {
      unsubOffline();
    };
  }, []);

  useEffect(() => {
    if (!hasCharacter || !phaserHostRef.current || phaserGameRef.current) return;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: phaserHostRef.current,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#0b0f17',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },
      scene: [WorldScene]
    });
    phaserGameRef.current = game;

    return () => {
      game.destroy(true);
      phaserGameRef.current = null;
    };
  }, [hasCharacter]);

  const handleCreateCharacter = async (name: string, classId: ClassId, roll: DiceRollResult) => {
    const newChar = CharacterSystem.createNewCharacter(name, classId, roll);
    GameState.setCharacter(newChar);
    await SaveSystem.save(newChar);
    setHasCharacter(true);
  };

  if (!loaded) {
    return (
      <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#facc15' }}>
        載入 LINEAGE LEGACY 離線存檔中...
      </div>
    );
  }

  if (!hasCharacter) {
    return <CharacterCreateScreen onCreate={handleCreateCharacter} />;
  }

  return (
    <div className="game-shell">
      <div ref={phaserHostRef} className="phaser-host" />
      <GameHUD />
      {offlineSummary && (
        <OfflineRewardModal summary={offlineSummary} onClose={() => setOfflineSummary(null)} />
      )}
    </div>
  );
};

export default App;
