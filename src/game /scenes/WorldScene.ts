import Phaser from 'phaser';
import { GameBalanceConfig } from '../../config/GameBalanceConfig';
import { SaveSystem } from '../../database/SaveSystem';
import { AStarPathfinder, GridPoint } from '../ai/AStarPathfinder';
import { AutoPlayFSM } from '../ai/AutoPlayFSM';
import { CombatSystem } from '../combat/CombatSystem';
import { CharacterSystem } from '../core/CharacterSystem';
import { EventBus } from '../core/EventBus';
import { GameBridge } from '../core/GameBridge';
import { GameState } from '../core/GameState';
import { TimeSystem } from '../core/TimeSystem';
import { MapDefinition, MonsterDefinition } from '../core/types';
import { GameDataRegistry } from '../data/GameDataRegistry';
import { ProceduralSprites } from '../graphics/ProceduralSprites';
import { InventorySystem } from '../systems/InventorySystem';
import { QuestSystem } from '../systems/QuestSystem';

const TILE_W = 64;
const TILE_H = 32;

interface ActiveMonster {
  uid: string;
  def: MonsterDefinition;
  sprite: Phaser.GameObjects.Image;
  hpBarBg: Phaser.GameObjects.Rectangle;
  hpBarFill: Phaser.GameObjects.Rectangle;
  nameText: Phaser.GameObjects.Text;
  gridX: number;
  gridY: number;
  spawnX: number;
  spawnY: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  respawnAtMs: number;
  lastAttackMs: number;
  stunUntilMs: number;
  slowUntilMs: number;
  enraged: boolean;
}

interface LootDrop {
  id: string;
  itemId: string;
  quantity: number;
  gridX: number;
  gridY: number;
  sprite: Phaser.GameObjects.Image;
  createdAtMs: number;
}

export class WorldScene extends Phaser.Scene {
  private currentMap!: MapDefinition;
  private blockedGrid: boolean[][] = [];
  private mapLayer!: Phaser.GameObjects.Container;
  private entityLayer!: Phaser.GameObjects.Container;
  private vfxLayer!: Phaser.GameObjects.Container;
  private dayNightOverlay!: Phaser.GameObjects.Rectangle;

  private playerSprite!: Phaser.GameObjects.Image;
  private playerGridX = 12;
  private playerGridY = 12;
  private playerAnimState: 'idle' | 'walk' | 'run' | 'attack' | 'skill' | 'hit' | 'death' = 'idle';
  private movePath: GridPoint[] = [];
  private autoAnchorX = 12;
  private autoAnchorY = 12;

  private monsters: ActiveMonster[] = [];
  private lootDrops: LootDrop[] = [];
  private targetMonsterUid: string | null = null;

  private skillCooldowns = new Map<string, number>();
  private lastBasicAttackMs = 0;
  private lastAutoSaveMs = 0;
  private lastRegenMs = 0;
  private fixedAccumulatorMs = 0;

  private autoFsm = new AutoPlayFSM();
  private lastProgressX = 12;
  private lastProgressY = 12;
  private stuckTicks = 0;

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };

  constructor() {
    super('WorldScene');
  }

  create(): void {
    ProceduralSprites.registerAllTextures(this);

    this.mapLayer = this.add.container(0, 0);
    this.entityLayer = this.add.container(0, 0);
    this.vfxLayer = this.add.container(0, 0);

    const char = GameState.getCharacter();
    const mapId = char?.currentMapId ?? 'map_01';
    this.playerGridX = char?.position.x ?? 12;
    this.playerGridY = char?.position.y ?? 12;
    this.autoAnchorX = this.playerGridX;
    this.autoAnchorY = this.playerGridY;

    this.loadMap(mapId, this.playerGridX, this.playerGridY);

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
      };
    }

    // Click / tap to move or target monster
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.rightButtonDown()) return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const grid = this.screenToIso(worldPt.x, worldPt.y);
      const gx = Math.max(0, Math.min(this.currentMap.widthTiles - 1, Math.round(grid.x)));
      const gy = Math.max(0, Math.min(this.currentMap.heightTiles - 1, Math.round(grid.y)));

      // Check if clicked near a monster
      const clickedMonster = this.monsters.find(
        (m) => m.alive && Math.hypot(m.gridX - gx, m.gridY - gy) <= 1.6
      );
      if (clickedMonster) {
        this.targetMonsterUid = clickedMonster.uid;
      }

      if (!this.isTileBlocked(gx, gy)) {
        this.movePath = AStarPathfinder.findPath(
          { x: this.playerGridX, y: this.playerGridY },
          { x: gx, y: gy },
          this.currentMap.widthTiles,
          this.currentMap.heightTiles,
          (x, y) => this.isTileBlocked(x, y)
        );
      }
    });

    // Day/night ambient tint overlay fixed to camera
    this.dayNightOverlay = this.add
      .rectangle(0, 0, this.scale.width * 2, this.scale.height * 2, 0x0b1633, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(1000);
    this.updateDayNightOverlay();

    GameBridge.registerWorldActions({
      changeMap: (id, sx, sy) => {
        this.loadMap(id, sx, sy);
      },
      castSkillSlot: (slotIndex) => {
        this.castSkillFromSlot(slotIndex);
      },
      toggleAutoPlay: () => {
        this.autoAnchorX = Math.round(this.playerGridX);
        this.autoAnchorY = Math.round(this.playerGridY);
        this.autoFsm.reset();
        this.stuckTicks = 0;
      },
      spawnTestMonster: (monsterId) => {
        const def = GameDataRegistry.getMonster(monsterId);
        if (def) {
          this.spawnMonsterInstance(def, Math.round(this.playerGridX) + 2, Math.round(this.playerGridY) + 1);
        }
      },
      setPlayerPosition: (x, y) => {
        this.playerGridX = x;
        this.playerGridY = y;
      },
      getMiniMapSnapshot: () => ({
        playerX: this.playerGridX,
        playerY: this.playerGridY,
        mapWidth: this.currentMap.widthTiles,
        mapHeight: this.currentMap.heightTiles,
        monsters: this.monsters.filter((m) => m.alive).map((m) => ({ x: m.gridX, y: m.gridY, tier: m.def.tier })),
        portals: this.currentMap.portals.map((p) => ({ x: p.x, y: p.y, label: p.label }))
      })
    });
  }

  private isoToScreen(gx: number, gy: number): { x: number; y: number } {
    return {
      x: (gx - gy) * (TILE_W / 2),
      y: (gx + gy) * (TILE_H / 2)
    };
  }

  private screenToIso(sx: number, sy: number): { x: number; y: number } {
    const x = (sx / (TILE_W / 2) + sy / (TILE_H / 2)) / 2;
    const y = (sy / (TILE_H / 2) - sx / (TILE_W / 2)) / 2;
    return { x, y };
  }

  private isTileBlocked(gx: number, gy: number): boolean {
    if (gx < 0 || gy < 0 || gx >= this.currentMap.widthTiles || gy >= this.currentMap.heightTiles) return true;
    return this.blockedGrid[gy]?.[gx] ?? false;
  }

  private loadMap(mapId: string, spawnX?: number, spawnY?: number): void {
    const map = GameDataRegistry.getMap(mapId) ?? GameDataRegistry.maps[0];
    this.currentMap = map;
    const char = GameState.getCharacter();
    if (char) {
      char.currentMapId = map.id;
      QuestSystem.recordEvent(char, 'visit_map', map.id, 1);
    }

    this.mapLayer.removeAll(true);
    this.entityLayer.removeAll(true);
    this.vfxLayer.removeAll(true);
    this.monsters = [];
    this.lootDrops = [];
    this.movePath = [];
    this.targetMonsterUid = null;

    // Initialize blocked grid
    this.blockedGrid = Array.from({ length: map.heightTiles }, () =>
      Array.from({ length: map.widthTiles }, () => false)
    );

    const g = this.add.graphics();
    const baseCol = Phaser.Display.Color.HexStringToColor(map.groundColor).color;
    const accentCol = Phaser.Display.Color.HexStringToColor(map.groundAccent).color;

    for (let y = 0; y < map.heightTiles; y++) {
      for (let x = 0; x < map.widthTiles; x++) {
        const pt = this.isoToScreen(x, y);
        const isBorder = x === 0 || y === 0 || x === map.widthTiles - 1 || y === map.heightTiles - 1;
        const elev = (x + y) % 7 === 0 ? -3 : 0;
        const col = isBorder ? 0x1e293b : (x + y) % 2 === 0 ? baseCol : accentCol;

        g.fillStyle(col, 1);
        g.beginPath();
        g.moveTo(pt.x, pt.y + elev);
        g.lineTo(pt.x + TILE_W / 2, pt.y + TILE_H / 2 + elev);
        g.lineTo(pt.x, pt.y + TILE_H + elev);
        g.lineTo(pt.x - TILE_W / 2, pt.y + TILE_H / 2 + elev);
        g.closePath();
        g.fillPath();
        g.lineStyle(1, 0x0f172a, 0.25);
        g.strokePath();

        if (isBorder) {
          this.blockedGrid[y][x] = true;
        }
      }
    }
    this.mapLayer.add(g);

    // Safe Zone ring
    if (map.hasSafeZone) {
      const center = this.isoToScreen(map.spawnX, map.spawnY);
      const safeCircle = this.add.ellipse(center.x, center.y + 16, map.safeZoneRadiusTiles * 58, map.safeZoneRadiusTiles * 30, 0x38bdf8, 0.12);
      safeCircle.setStrokeStyle(2, 0x38bdf8, 0.55);
      this.mapLayer.add(safeCircle);
    }

    // Deterministic decorative obstacles (trees & rocks) away from spawn & portals
    for (let i = 0; i < 18; i++) {
      const ox = ((i * 7 + map.index * 3) % (map.widthTiles - 4)) + 2;
      const oy = ((i * 11 + map.index * 5) % (map.heightTiles - 4)) + 2;
      if (Math.hypot(ox - map.spawnX, oy - map.spawnY) < 4.5) continue;
      if (map.portals.some((p) => Math.hypot(ox - p.x, oy - p.y) < 3)) continue;

      this.blockedGrid[oy][ox] = true;
      const pos = this.isoToScreen(ox, oy);
      const propKey = i % 2 === 0 ? 'prop_tree' : 'prop_rock';
      const prop = this.add.image(pos.x, pos.y - 6, propKey).setDepth(pos.y);
      this.entityLayer.add(prop);
    }

    // Portals
    for (const portal of map.portals) {
      const pos = this.isoToScreen(portal.x, portal.y);
      const ring = this.add.ellipse(pos.x, pos.y + 14, 48, 24, 0xa855f7, 0.32).setStrokeStyle(2, 0xe879f9, 0.9);
      const label = this.add
        .text(pos.x, pos.y - 16, portal.label, {
          fontSize: '12px',
          color: '#f0abfc',
          backgroundColor: '#0f172a99',
          padding: { x: 4, y: 2 }
        })
        .setOrigin(0.5);
      this.mapLayer.add(ring);
      this.mapLayer.add(label);
    }

    // Player Sprite
    this.playerGridX = spawnX ?? map.spawnX;
    this.playerGridY = spawnY ?? map.spawnY;
    this.autoAnchorX = this.playerGridX;
    this.autoAnchorY = this.playerGridY;

    const pPos = this.isoToScreen(this.playerGridX, this.playerGridY);
    const texKey = ProceduralSprites.getClassTextureKey(char?.classId ?? 'knight');
    this.playerSprite = this.add.image(pPos.x, pPos.y, texKey).setOrigin(0.5, 0.78);
    this.entityLayer.add(this.playerSprite);

    this.cameras.main.startFollow(this.playerSprite, true, 0.12, 0.12);
    this.cameras.main.setZoom(1.05);

    // Spawn map monsters
    for (const sp of map.monsterSpawns) {
      const mDef = GameDataRegistry.getMonster(sp.monsterId);
      if (!mDef) continue;
      for (let i = 0; i < sp.count; i++) {
        let mx = map.spawnX;
        let my = map.spawnY;
        for (let attempt = 0; attempt < 25; attempt++) {
          const rx = 2 + Math.floor(Math.random() * (map.widthTiles - 4));
          const ry = 2 + Math.floor(Math.random() * (map.heightTiles - 4));
          if (!this.isTileBlocked(rx, ry) && Math.hypot(rx - map.spawnX, ry - map.spawnY) > 4.5) {
            mx = rx;
            my = ry;
            break;
          }
        }
        this.spawnMonsterInstance(mDef, mx, my);
      }
    }

    EventBus.emit('map:changed', { mapId: map.id });
    EventBus.emit('combat:log', { message: `進入地圖：${map.name}（建議等級 Lv.${map.recommendedLevel}）`, kind: 'system' });
  }

  private spawnMonsterInstance(def: MonsterDefinition, gx: number, gy: number): void {
    const texKey = ProceduralSprites.ensureMonsterTexture(this, def.id, def.bodyColor, def.accentColor, def.tier);
    const pos = this.isoToScreen(gx, gy);
    const sprite = this.add.image(pos.x, pos.y, texKey).setOrigin(0.5, 0.78);
    const hpBarBg = this.add.rectangle(pos.x, pos.y - 44, 44, 5, 0x0f172a).setOrigin(0.5);
    const hpBarFill = this.add.rectangle(pos.x - 22, pos.y - 44, 44, 5, 0xef4444).setOrigin(0, 0.5);
    const nameText = this.add
      .text(pos.x, pos.y - 54, `${def.name} Lv.${def.level}`, {
        fontSize: '11px',
        color: def.tier.includes('boss') ? '#fde047' : def.tier === 'elite' ? '#c084fc' : '#e2e8f0',
        stroke: '#000000',
        strokeThickness: 2
      })
      .setOrigin(0.5);

    this.entityLayer.add([sprite, hpBarBg, hpBarFill, nameText]);

    this.monsters.push({
      uid: `mob_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      def,
      sprite,
      hpBarBg,
      hpBarFill,
      nameText,
      gridX: gx,
      gridY: gy,
      spawnX: gx,
      spawnY: gy,
      hp: def.hp,
      maxHp: def.hp,
      alive: true,
      respawnAtMs: 0,
      lastAttackMs: 0,
      stunUntilMs: 0,
      slowUntilMs: 0,
      enraged: false
    });
  }

  update(_time: number, delta: number): void {
    TimeSystem.advanceGameTime(delta);
    this.fixedAccumulatorMs += delta;

    while (this.fixedAccumulatorMs >= GameBalanceConfig.fixedTimeStepMs) {
      this.fixedAccumulatorMs -= GameBalanceConfig.fixedTimeStepMs;
      this.fixedStep(GameBalanceConfig.fixedTimeStepMs);
    }

    this.updateVisuals();
  }

  private fixedStep(dtMs: number): void {
    const char = GameState.getCharacter();
    const computed = GameState.getComputed();
    if (!char || !computed) return;

    const now = Date.now();

    // Natural HP/MP regeneration every 2s (2x faster in safe zone)
    if (now - this.lastRegenMs >= 2000) {
      this.lastRegenMs = now;
      const inSafe =
        this.currentMap.hasSafeZone &&
        Math.hypot(this.playerGridX - this.currentMap.spawnX, this.playerGridY - this.currentMap.spawnY) <=
          this.currentMap.safeZoneRadiusTiles;
      const mult = inSafe ? 2 : 1;
      const hpGain = Math.max(2, Math.floor(computed.maxHp * 0.015 * mult));
      const mpGain = Math.max(2, Math.floor(computed.maxMp * 0.025 * mult));
      if (char.hp > 0 && (char.hp < computed.maxHp || char.mp < computed.maxMp)) {
        char.hp = Math.min(computed.maxHp, char.hp + hpGain);
        char.mp = Math.min(computed.maxMp, char.mp + mpGain);
        GameState.notifyUpdated();
      }
    }

    // Auto-save every 20 seconds
    if (now - this.lastAutoSaveMs > 20000) {
      this.lastAutoSaveMs = now;
      char.position = { x: Math.round(this.playerGridX), y: Math.round(this.playerGridY) };
      SaveSystem.save(char);
      this.updateDayNightOverlay();
    }

    // Check death & respawn
    if (char.hp <= 0) {
      this.playerAnimState = 'death';
      char.hp = Math.floor(computed.maxHp * 0.6);
      char.mp = Math.floor(computed.maxMp * 0.5);
      char.shield = computed.maxShield;
      this.playerGridX = this.currentMap.spawnX;
      this.playerGridY = this.currentMap.spawnY;
      this.movePath = [];
      EventBus.emit('player:died', { mapName: this.currentMap.name });
      EventBus.emit('combat:log', { message: `你已陣亡，於 ${this.currentMap.name} 安全區復活。`, kind: 'system' });
      GameState.notifyUpdated();
      return;
    }

    // Keyboard movement overrides auto path
    let manualMoveDx = 0;
    let manualMoveDy = 0;
    if (this.cursors?.left.isDown || this.wasd?.A.isDown) manualMoveDx -= 1;
    if (this.cursors?.right.isDown || this.wasd?.D.isDown) manualMoveDx += 1;
    if (this.cursors?.up.isDown || this.wasd?.W.isDown) manualMoveDy -= 1;
    if (this.cursors?.down.isDown || this.wasd?.S.isDown) manualMoveDy += 1;

    const tilesPerSec = computed.moveSpeed / 58;
    const stepDist = tilesPerSec * (dtMs / 1000);

    if (manualMoveDx !== 0 || manualMoveDy !== 0) {
      this.movePath = [];
      // Convert screen-intuitive WASD to iso grid deltas
      const isoDx = (manualMoveDx + manualMoveDy) * 0.707;
      const isoDy = (manualMoveDy - manualMoveDx) * 0.707;
      const nx = this.playerGridX + isoDx * stepDist;
      const ny = this.playerGridY + isoDy * stepDist;
      if (!this.isTileBlocked(Math.round(nx), Math.round(ny))) {
        this.playerGridX = nx;
        this.playerGridY = ny;
        this.playerAnimState = char.equippedMorphId ? 'run' : 'walk';
      }
      this.checkPortals();
    } else if (this.movePath.length > 0) {
      const next = this.movePath[0];
      const dx = next.x - this.playerGridX;
      const dy = next.y - this.playerGridY;
      const dist = Math.hypot(dx, dy);
      if (dist <= stepDist) {
        this.playerGridX = next.x;
        this.playerGridY = next.y;
        this.movePath.shift();
      } else {
        this.playerGridX += (dx / dist) * stepDist;
        this.playerGridY += (dy / dist) * stepDist;
      }
      this.playerAnimState = char.equippedMorphId ? 'run' : 'walk';
      this.checkPortals();
    } else {
      this.playerAnimState = 'idle';
    }

    // Auto-Play FSM
    if (char.autoPlay.enabled) {
      this.runAutoPlayStep(now, char, computed);
    }

    // Basic Attack if target in range
    if (this.targetMonsterUid) {
      const target = this.monsters.find((m) => m.uid === this.targetMonsterUid && m.alive);
      if (target) {
        const classDef = GameDataRegistry.getClass(char.classId);
        const rangeTiles = Math.max(1.6, classDef.attackRange / 42);
        const dist = Math.hypot(target.gridX - this.playerGridX, target.gridY - this.playerGridY);
        const atkInterval = Math.max(350, 1100 / computed.atkSpeed);
        if (dist <= rangeTiles && now - this.lastBasicAttackMs >= atkInterval) {
          this.lastBasicAttackMs = now;
          this.performPlayerAttackOn(target);
        }
      } else {
        this.targetMonsterUid = null;
      }
    }

    // Update Monsters (Respawn, AI Aggro, Chase, Attack)
    this.updateMonsters(now, dtMs);
  }

  private runAutoPlayStep(now: number, char: NonNullable<ReturnType<typeof GameState.getCharacter>>, computed: NonNullable<ReturnType<typeof GameState.getComputed>>): void {
    const hpPct = (char.hp / computed.maxHp) * 100;
    const mpPct = (char.mp / computed.maxMp) * 100;

    // Stuck detection
    if (this.movePath.length > 0 && Math.hypot(this.playerGridX - this.lastProgressX, this.playerGridY - this.lastProgressY) < 0.02) {
      this.stuckTicks += 1;
    } else {
      this.stuckTicks = 0;
      this.lastProgressX = this.playerGridX;
      this.lastProgressY = this.playerGridY;
    }

    const nearbyLoot = this.lootDrops.find((l) => Math.hypot(l.gridX - this.playerGridX, l.gridY - this.playerGridY) <= 6);
    const target = this.monsters.find((m) => m.uid === this.targetMonsterUid && m.alive) ?? null;
    const classDef = GameDataRegistry.getClass(char.classId);
    const rangeTiles = Math.max(1.6, classDef.attackRange / 42);
    const targetInRange = target ? Math.hypot(target.gridX - this.playerGridX, target.gridY - this.playerGridY) <= rangeTiles : false;
    const readySkillIdx = this.findReadySkillSlot(now, char);

    const state = this.autoFsm.evaluate({
      enabled: char.autoPlay.enabled,
      playerHpPct: hpPct,
      playerMpPct: mpPct,
      isDead: char.hp <= 0,
      hasTarget: Boolean(target),
      targetInRange,
      canCastReadySkill: readySkillIdx !== -1,
      hasNearbyLoot: Boolean(nearbyLoot),
      distanceFromAnchorTiles: Math.hypot(this.playerGridX - this.autoAnchorX, this.playerGridY - this.autoAnchorY),
      huntRangeTiles: char.autoPlay.huntRangeTiles,
      stuckTicks: this.stuckTicks,
      hpThresholdPct: char.autoPlay.hpPotionThresholdPct,
      mpThresholdPct: char.autoPlay.mpPotionThresholdPct,
      autoLoot: char.autoPlay.autoLoot,
      useSkills: char.autoPlay.useSkills
    });

    if (state === 'StuckRecovery') {
      this.movePath = [];
      this.targetMonsterUid = null;
      this.stuckTicks = 0;
      this.playerGridX = this.autoAnchorX;
      this.playerGridY = this.autoAnchorY;
      EventBus.emit('combat:log', { message: '[掛機] 偵測到卡點，已自動脫困返回狩獵中心。', kind: 'system' });
      return;
    }

    if (state === 'Recover') {
      if (hpPct <= char.autoPlay.hpPotionThresholdPct) {
        const res = InventorySystem.usePotion(char, char.autoPlay.hpPotionItemId);
        if (res.ok) GameState.notifyUpdated();
      }
      if (mpPct <= char.autoPlay.mpPotionThresholdPct) {
        const res = InventorySystem.usePotion(char, char.autoPlay.mpPotionItemId);
        if (res.ok) GameState.notifyUpdated();
      }
    }

    if (state === 'Loot' && nearbyLoot) {
      if (Math.hypot(nearbyLoot.gridX - this.playerGridX, nearbyLoot.gridY - this.playerGridY) <= 1.3) {
        this.collectLoot(nearbyLoot);
      } else if (this.movePath.length === 0) {
        this.movePath = AStarPathfinder.findPath(
          { x: this.playerGridX, y: this.playerGridY },
          { x: nearbyLoot.gridX, y: nearbyLoot.gridY },
          this.currentMap.widthTiles,
          this.currentMap.heightTiles,
          (x, y) => this.isTileBlocked(x, y)
        );
      }
      return;
    }

    if (state === 'ReturnToArea') {
      this.targetMonsterUid = null;
      this.movePath = AStarPathfinder.findPath(
        { x: this.playerGridX, y: this.playerGridY },
        { x: this.autoAnchorX, y: this.autoAnchorY },
        this.currentMap.widthTiles,
        this.currentMap.heightTiles,
        (x, y) => this.isTileBlocked(x, y)
      );
      return;
    }

    if (state === 'SearchTarget') {
      const aliveMobs = this.monsters.filter((m) => m.alive);
      if (aliveMobs.length > 0) {
        aliveMobs.sort((a, b) => {
          if (char.autoPlay.prioritizeBoss) {
            const ab = a.def.tier.includes('boss') ? 0 : 1;
            const bb = b.def.tier.includes('boss') ? 0 : 1;
            if (ab !== bb) return ab - bb;
          }
          return (
            Math.hypot(a.gridX - this.playerGridX, a.gridY - this.playerGridY) -
            Math.hypot(b.gridX - this.playerGridX, b.gridY - this.playerGridY)
          );
        });
        this.targetMonsterUid = aliveMobs[0].uid;
      }
      return;
    }

    if (state === 'MoveToTarget' && target && this.movePath.length === 0) {
      this.movePath = AStarPathfinder.findPath(
        { x: this.playerGridX, y: this.playerGridY },
        { x: Math.round(target.gridX), y: Math.round(target.gridY) },
        this.currentMap.widthTiles,
        this.currentMap.heightTiles,
        (x, y) => this.isTileBlocked(x, y)
      );
      return;
    }

    if (state === 'UseSkill' && readySkillIdx !== -1) {
      this.castSkillFromSlot(readySkillIdx);
    }
  }

  private findReadySkillSlot(now: number, char: NonNullable<ReturnType<typeof GameState.getCharacter>>): number {
    for (let i = 0; i < char.skillHotbar.length; i++) {
      const sid = char.skillHotbar[i];
      if (!sid) continue;
      const skill = GameDataRegistry.getSkill(sid);
      if (!skill || skill.type !== 'active') continue;
      if (char.mp < skill.mpCost) continue;
      const readyAt = this.skillCooldowns.get(sid) ?? 0;
      if (now >= readyAt) return i;
    }
    return -1;
  }

  private castSkillFromSlot(slotIndex: number): void {
    const char = GameState.getCharacter();
    const computed = GameState.getComputed();
    if (!char || !computed) return;

    const skillId = char.skillHotbar[slotIndex];
    if (!skillId) return;
    const skill = GameDataRegistry.getSkill(skillId);
    if (!skill || skill.type !== 'active') return;

    const now = Date.now();
    const readyAt = this.skillCooldowns.get(skillId) ?? 0;
    if (now < readyAt || char.mp < skill.mpCost) return;

    char.mp -= skill.mpCost;
    this.skillCooldowns.set(skillId, now + skill.cooldownMs);
    this.playerAnimState = 'skill';

    const pScreen = this.isoToScreen(this.playerGridX, this.playerGridY);
    const vfxColor = Phaser.Display.Color.HexStringToColor(skill.vfxColor).color;
    const ring = this.add.circle(pScreen.x, pScreen.y - 16, 18, vfxColor, 0.42);
    this.vfxLayer.add(ring);
    this.tweens.add({
      targets: ring,
      scale: skill.aoeRadius > 0 ? 4.2 : 2.3,
      alpha: 0,
      duration: 380,
      onComplete: () => ring.destroy()
    });

    if (skill.healAmount > 0) {
      const before = char.hp;
      char.hp = Math.min(computed.maxHp, char.hp + skill.healAmount);
      this.spawnFloatingText(pScreen.x, pScreen.y - 42, `+${char.hp - before}`, '#4ade80');
    }

    if (skill.statusEffect && (skill.statusEffect.type === 'atk_buff' || skill.statusEffect.type === 'def_buff' || skill.statusEffect.type === 'counter')) {
      GameState.addBuff({
        type: skill.statusEffect.type,
        power: skill.statusEffect.power,
        expiresAtMs: now + skill.statusEffect.durationMs
      });
      EventBus.emit('combat:log', { message: `施放「${skill.name}」強化狀態！`, kind: 'system' });
    }

    if (skill.damageMultiplier > 0) {
      const targets =
        skill.aoeRadius > 0
          ? this.monsters.filter((m) => m.alive && Math.hypot(m.gridX - this.playerGridX, m.gridY - this.playerGridY) <= Math.max(2.5, skill.aoeRadius / 42))
          : this.monsters.filter((m) => m.uid === this.targetMonsterUid && m.alive).slice(0, 1);

      if (targets.length === 0 && this.monsters.some((m) => m.alive)) {
        const nearest = this.monsters
          .filter((m) => m.alive)
          .sort((a, b) => Math.hypot(a.gridX - this.playerGridX, a.gridY - this.playerGridY) - Math.hypot(b.gridX - this.playerGridX, b.gridY - this.playerGridY))[0];
        if (nearest && Math.hypot(nearest.gridX - this.playerGridX, nearest.gridY - this.playerGridY) <= 5) {
          targets.push(nearest);
        }
      }

      for (const m of targets) {
        this.performPlayerAttackOn(m, skill);
        if (skill.statusEffect?.type === 'stun') m.stunUntilMs = now + skill.statusEffect.durationMs;
        if (skill.statusEffect?.type === 'slow') m.slowUntilMs = now + skill.statusEffect.durationMs;
      }
    }

    GameState.notifyUpdated();
  }

  private performPlayerAttackOn(monster: ActiveMonster, skill?: ReturnType<typeof GameDataRegistry.getSkill>): void {
    const char = GameState.getCharacter();
    const computed = GameState.getComputed();
    if (!char || !computed || !monster.alive) return;

    this.playerAnimState = skill ? 'skill' : 'attack';

    const res = CombatSystem.resolvePlayerAttack(
      char,
      computed,
      {
        def: monster.def.def,
        mdef: monster.def.mdef,
        eva: 6 + monster.def.level * 0.6,
        level: monster.def.level,
        element: monster.def.element,
        isUndead: monster.def.isUndead
      },
      skill
    );

    const mScreen = this.isoToScreen(monster.gridX, monster.gridY);

    if (!res.hit) {
      this.spawnFloatingText(mScreen.x, mScreen.y - 40, 'MISS', '#94a3b8');
      return;
    }

    monster.hp = Math.max(0, monster.hp - res.hpDamage);
    if (res.lifestealHealed > 0) {
      char.hp = Math.min(computed.maxHp, char.hp + res.lifestealHealed);
    }

    this.spawnFloatingText(
      mScreen.x,
      mScreen.y - 45,
      res.isCrit ? `爆擊 ${res.hpDamage}!` : `${res.hpDamage}`,
      res.isCrit ? '#facc15' : '#ffffff',
      res.isCrit
    );

    if (res.isCrit) {
      this.cameras.main.shake(90, 0.004);
    }

    // Boss enrage check
    if (!monster.enraged && monster.def.enrageHpPct && (monster.hp / monster.maxHp) * 100 <= monster.def.enrageHpPct) {
      monster.enraged = true;
      this.spawnFloatingText(mScreen.x, mScreen.y - 68, 'BOSS 狂暴化!', '#f43f5e', true);
      EventBus.emit('combat:log', { message: `${monster.def.name} 進入狂暴狀態！`, kind: 'boss' });
    }

    if (monster.hp <= 0) {
      this.handleMonsterDeath(monster);
    }
  }

  private handleMonsterDeath(monster: ActiveMonster): void {
    const char = GameState.getCharacter();
    const computed = GameState.getComputed();
    if (!char || !computed) return;

    monster.alive = false;
    monster.respawnAtMs = Date.now() + monster.def.respawnMs;
    monster.sprite.setVisible(false);
    monster.hpBarBg.setVisible(false);
    monster.hpBarFill.setVisible(false);
    monster.nameText.setVisible(false);

    if (this.targetMonsterUid === monster.uid) {
      this.targetMonsterUid = null;
    }

    // EXP & Gold
    const goldDrop =
      monster.def.goldMin + Math.floor(Math.random() * Math.max(1, monster.def.goldMax - monster.def.goldMin));
    char.gold += goldDrop;
    char.totalMonsterKills += 1;

    const lvRes = CharacterSystem.addExp(char, monster.def.exp);
    if (lvRes.leveledUp) {
      EventBus.emit('player:level_up', { level: lvRes.newLevel });
      EventBus.emit('combat:log', { message: `恭喜升級！目前等級：Lv.${lvRes.newLevel}`, kind: 'system' });
      QuestSystem.recordEvent(char, 'reach_level', undefined, lvRes.newLevel);
    }

    QuestSystem.recordEvent(char, 'kill_any', undefined, 1);
    QuestSystem.recordEvent(char, 'kill_monster', monster.def.id, 1);
    if (monster.def.tier !== 'normal') {
      QuestSystem.recordEvent(char, 'kill_boss', monster.def.id, 1);
      char.bossKillCounts[monster.def.id] = (char.bossKillCounts[monster.def.id] ?? 0) + 1;
    }

    // Spawn Drops
    const dropBonusMult = 1 + computed.dropBonusPct / 100;
    for (const d of monster.def.drops) {
      if (Math.random() <= d.chance * dropBonusMult) {
        const qty = d.minQty + Math.floor(Math.random() * (d.maxQty - d.minQty + 1));
        const pos = this.isoToScreen(monster.gridX, monster.gridY);
        const sprite = this.add.image(pos.x, pos.y, 'prop_loot').setDepth(pos.y);
        this.entityLayer.add(sprite);
        this.tweens.add({
          targets: sprite,
          y: pos.y - 14,
          duration: 180,
          yoyo: true
        });
        this.lootDrops.push({
          id: `loot_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          itemId: d.itemId,
          quantity: qty,
          gridX: monster.gridX,
          gridY: monster.gridY,
          sprite,
          createdAtMs: Date.now()
        });
      }
    }

    EventBus.emit('combat:log', {
      message: `擊敗 ${monster.def.name}！獲得 ${monster.def.exp} EXP、${goldDrop} 金幣。`,
      kind: 'loot'
    });
    GameState.notifyUpdated();
  }

  private collectLoot(drop: LootDrop): void {
    const char = GameState.getCharacter();
    if (!char) return;
    const def = GameDataRegistry.getItem(drop.itemId);
    if (InventorySystem.addItem(char, drop.itemId, drop.quantity)) {
      EventBus.emit('combat:log', {
        message: `拾取道具：${def?.name ?? drop.itemId} x${drop.quantity}`,
        kind: 'loot'
      });
      InventorySystem.runAutoSell(char);
    }
    drop.sprite.destroy();
    this.lootDrops = this.lootDrops.filter((l) => l.id !== drop.id);
    GameState.notifyUpdated();
  }

  private updateMonsters(now: number, dtMs: number): void {
    const char = GameState.getCharacter();
    const computed = GameState.getComputed();
    if (!char || !computed) return;

    for (const m of this.monsters) {
      if (!m.alive) {
        if (now >= m.respawnAtMs) {
          m.alive = true;
          m.hp = m.maxHp;
          m.enraged = false;
          m.gridX = m.spawnX;
          m.gridY = m.spawnY;
          m.sprite.setVisible(true);
          m.hpBarBg.setVisible(true);
          m.hpBarFill.setVisible(true);
          m.nameText.setVisible(true);
        }
        continue;
      }

      if (now < m.stunUntilMs) continue;

      const distToPlayer = Math.hypot(this.playerGridX - m.gridX, this.playerGridY - m.gridY);
      const aggroTiles = m.def.aggroRange / 42;
      const atkTiles = Math.max(1.4, m.def.attackRange / 42);
      const inSafeZone =
        this.currentMap.hasSafeZone &&
        Math.hypot(this.playerGridX - this.currentMap.spawnX, this.playerGridY - this.currentMap.spawnY) <=
          this.currentMap.safeZoneRadiusTiles;

      if (!inSafeZone && distToPlayer <= aggroTiles) {
        if (distToPlayer <= atkTiles) {
          const cd = m.enraged ? m.def.attackCooldownMs * 0.72 : m.def.attackCooldownMs;
          if (now - m.lastAttackMs >= cd) {
            m.lastAttackMs = now;
            const dmgMult = m.enraged ? 1.35 : 1.0;
            const res = CombatSystem.applyDamageToPlayer(
              char,
              computed,
              m.def.atk * dmgMult,
              m.def.attackType,
              m.def.element
            );
            this.playerAnimState = 'hit';
            const pPos = this.isoToScreen(this.playerGridX, this.playerGridY);
            if (!res.hit) {
              this.spawnFloatingText(pPos.x, pPos.y - 42, '閃避', '#38bdf8');
            } else {
              if (res.shieldRestored > 0) {
                this.spawnFloatingText(pPos.x - 16, pPos.y - 54, `+${res.shieldRestored} 護盾`, '#7dd3fc');
              }
              if (res.hpDamage > 0) {
                this.spawnFloatingText(pPos.x, pPos.y - 42, `-${res.hpDamage}`, '#f87171');
              }
              // Counter buff reflection (Knight / Paladin)
              if (m.def.attackType === 'melee') {
                const counterBuff = GameState.getActiveBuffs().find((b) => b.type === 'counter');
                if (counterBuff) {
                  const reflected = Math.max(1, Math.floor((m.def.atk * dmgMult * counterBuff.power) / 100));
                  m.hp = Math.max(0, m.hp - reflected);
                  const mPos = this.isoToScreen(m.gridX, m.gridY);
                  this.spawnFloatingText(mPos.x, mPos.y - 52, `反擊 ${reflected}`, '#fbbf24');
                  if (m.hp <= 0) {
                    this.handleMonsterDeath(m);
                  }
                }
              }
            }
            GameState.notifyUpdated();
          }
        } else {
          const speedMult = now < m.slowUntilMs ? 0.5 : 1;
          const step = (m.def.moveSpeed / 58) * speedMult * (dtMs / 1000);
          const dx = this.playerGridX - m.gridX;
          const dy = this.playerGridY - m.gridY;
          m.gridX += (dx / distToPlayer) * step;
          m.gridY += (dy / distToPlayer) * step;
        }
      } else {
        // Return to spawn if wandered far
        const distHome = Math.hypot(m.spawnX - m.gridX, m.spawnY - m.gridY);
        if (distHome > 0.4) {
          const step = (m.def.moveSpeed / 65) * (dtMs / 1000);
          m.gridX += ((m.spawnX - m.gridX) / distHome) * step;
          m.gridY += ((m.spawnY - m.gridY) / distHome) * step;
        }
      }
    }
  }

  private checkPortals(): void {
    for (const p of this.currentMap.portals) {
      if (Math.hypot(this.playerGridX - p.x, this.playerGridY - p.y) <= 0.9) {
        this.loadMap(p.targetMapId, p.targetX, p.targetY);
        return;
      }
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string, isCrit = false): void {
    const t = this.add
      .text(x, y, text, {
        fontSize: isCrit ? '18px' : '14px',
        fontStyle: 'bold',
        color,
        stroke: '#000000',
        strokeThickness: 3
      })
      .setOrigin(0.5);
    this.vfxLayer.add(t);
    this.tweens.add({
      targets: t,
      y: y - 34,
      alpha: 0,
      duration: 720,
      onComplete: () => t.destroy()
    });
  }

  private updateDayNightOverlay(): void {
    if (!this.dayNightOverlay) return;
    const dn = TimeSystem.getDayNightPhase();
    this.dayNightOverlay.setFillStyle(dn.overlayColor, dn.overlayAlpha);
  }

  private updateVisuals(): void {
    const pScreen = this.isoToScreen(this.playerGridX, this.playerGridY);
    const bob =
      this.playerAnimState === 'walk' || this.playerAnimState === 'run'
        ? Math.sin(TimeSystem.getGameElapsedMs() * 0.015) * 3
        : 0;
    this.playerSprite.setPosition(pScreen.x, pScreen.y + bob);
    this.playerSprite.setDepth(pScreen.y);

    for (const m of this.monsters) {
      if (!m.alive) continue;
      const pos = this.isoToScreen(m.gridX, m.gridY);
      m.sprite.setPosition(pos.x, pos.y);
      m.sprite.setDepth(pos.y);
      m.hpBarBg.setPosition(pos.x, pos.y - 44).setDepth(pos.y + 1);
      m.hpBarFill
        .setPosition(pos.x - 22, pos.y - 44)
        .setDepth(pos.y + 2)
        .setSize(Math.max(0, 44 * (m.hp / m.maxHp)), 5);
      m.nameText.setPosition(pos.x, pos.y - 54).setDepth(pos.y + 3);
    }
  }
}
