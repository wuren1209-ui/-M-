type EventHandler<T = unknown> = (payload: T) => void;

export interface GameEvents {
  'state:updated': void;
  'combat:log': { message: string; kind: 'normal' | 'crit' | 'heal' | 'loot' | 'system' | 'boss' };
  'combat:damage_text': { x: number; y: number; text: string; color: string; isCrit?: boolean };
  'player:level_up': { level: number };
  'player:died': { mapName: string };
  'map:changed': { mapId: string };
  'skill:cast': { skillId: string; x: number; y: number };
  'quest:completed': { questId: string; title: string };
  'admin:open': void;
  'save:completed': { timestamp: number };
  'offline:summary': {
    offlineSeconds: number;
    cappedSeconds: number;
    mapName: string;
    expGained: number;
    goldGained: number;
    battlesSimulated: number;
    deathsSimulated: number;
    itemsGained: Array<{ itemId: string; name: string; quantity: number }>;
  };
}

class EventBusImpl {
  private listeners = new Map<keyof GameEvents, Set<EventHandler<unknown>>>();

  on<K extends keyof GameEvents>(event: K, handler: EventHandler<GameEvents[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(handler as EventHandler<unknown>);
    return () => {
      set?.delete(handler as EventHandler<unknown>);
    };
  }

  emit<K extends keyof GameEvents>(event: K, payload: GameEvents[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const handler of set) {
      handler(payload);
    }
  }
}

export const EventBus = new EventBusImpl();
