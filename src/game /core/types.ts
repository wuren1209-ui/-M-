export type ClassId = 'knight' | 'elf' | 'mage' | 'dark_elf' | 'paladin';

export type StatKey = 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA';

export type StatsBlock = Record<StatKey, number>;

export type Rarity = 'common' | 'uncommon' | 'rare' | 'heroic' | 'legendary' | 'mythic';

export type ElementType = 'none' | 'fire' | 'water' | 'wind' | 'earth' | 'holy' | 'dark';

export type EquipSlot =
  | 'weapon'
  | 'helmet'
  | 'armor'
  | 'cloak'
  | 'gloves'
  | 'boots'
  | 'shield'
  | 'necklace'
  | 'ring1'
  | 'ring2'
  | 'belt'
  | 'accessory';

export type ItemCategory =
  | 'weapon'
  | 'equipment'
  | 'potion'
  | 'scroll'
  | 'quest'
  | 'collection'
  | 'consumable'
  | 'material';

export type MonsterTier = 'normal' | 'elite' | 'area_boss' | 'world_boss' | 'hidden_boss';

export type QuestType = 'main' | 'side' | 'daily' | 'achievement' | 'class' | 'hidden' | 'boss';

export type AutoPlayState =
  | 'Idle'
  | 'SearchTarget'
  | 'MoveToTarget'
  | 'Attack'
  | 'UseSkill'
  | 'Loot'
  | 'ReturnToArea'
  | 'Recover'
  | 'Dead'
  | 'StuckRecovery';

export interface ClassDefinition {
  id: ClassId;
  name: string;
  roleTitle: string;
  description: string;
  primaryColor: string;
  accentColor: string;
  baseHp: number;
  baseMp: number;
  hpPerLevel: number;
  mpPerLevel: number;
  attackRange: number;
  baseMoveSpeed: number;
  baseAttackSpeed: number;
  statGrowth: Record<StatKey, number>;
  exclusiveWeaponType: string;
}

export interface SkillDefinition {
  id: string;
  classId: ClassId;
  name: string;
  description: string;
  type: 'active' | 'passive';
  unlockLevel: number;
  mpCost: number;
  cooldownMs: number;
  range: number;
  aoeRadius: number;
  damageMultiplier: number;
  healAmount: number;
  element: ElementType;
  statusEffect?: {
    type: 'stun' | 'slow' | 'burn' | 'poison' | 'shield_boost' | 'atk_buff' | 'def_buff' | 'counter' | 'undead_bane';
    durationMs: number;
    power: number;
  };
  vfxColor: string;
  isFrostLegacy?: boolean;
}

export interface ItemBonuses {
  atk?: number;
  matk?: number;
  def?: number;
  mdef?: number;
  hp?: number;
  mp?: number;
  hit?: number;
  eva?: number;
  critRate?: number;
  critDmg?: number;
  atkSpeed?: number;
  moveSpeed?: number;
  lifesteal?: number;
  shieldMaxMultiplier?: number;
  shieldConversionBonusPct?: number;
  undeadBonusPct?: number;
  stats?: Partial<StatsBlock>;
}

export interface ItemDefinition {
  id: string;
  name: string;
  category: ItemCategory;
  slot?: EquipSlot;
  rarity: Rarity;
  requiredLevel: number;
  allowedClasses: ClassId[] | 'all';
  requiredStats?: Partial<StatsBlock>;
  baseBonuses: ItemBonuses;
  maxEnhance: number;
  safeEnhance: number;
  sellPriceGold: number;
  buyPriceGold?: number;
  buyPriceDiamond?: number;
  dropSources: string[];
  collectionGroup?: string;
  description: string;
  visualTint: string;
  setId?: string;
  potionEffect?: {
    hpRestore?: number;
    mpRestore?: number;
  };
  scrollEffect?: {
    target: 'weapon' | 'armor' | 'blessed_weapon' | 'blessed_armor' | 'teleport';
  };
}

export interface InventoryItem {
  instanceId: string;
  itemId: string;
  quantity: number;
  enhanceLevel: number;
  locked: boolean;
}

export interface MonsterDropEntry {
  itemId: string;
  chance: number; // 0..1
  minQty: number;
  maxQty: number;
}

export interface MonsterDefinition {
  id: string;
  name: string;
  tier: MonsterTier;
  level: number;
  hp: number;
  atk: number;
  def: number;
  mdef: number;
  exp: number;
  goldMin: number;
  goldMax: number;
  attackType: 'melee' | 'ranged' | 'magic';
  element: ElementType;
  isUndead?: boolean;
  moveSpeed: number;
  attackRange: number;
  attackCooldownMs: number;
  respawnMs: number;
  aggroRange: number;
  bodyColor: string;
  accentColor: string;
  scale: number;
  bossSkills?: string[];
  enrageHpPct?: number;
  drops: MonsterDropEntry[];
}

export interface MapPortal {
  targetMapId: string;
  label: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}

export interface MapDefinition {
  id: string;
  index: number;
  name: string;
  description: string;
  recommendedLevel: number;
  widthTiles: number;
  heightTiles: number;
  groundColor: string;
  groundAccent: string;
  ambientTint: string;
  hasSafeZone: boolean;
  safeZoneRadiusTiles: number;
  spawnX: number;
  spawnY: number;
  monsterSpawns: Array<{
    monsterId: string;
    count: number;
  }>;
  portals: MapPortal[];
  exclusiveDropIds: string[];
}

export interface DollDefinition {
  id: string;
  name: string;
  rarity: Rarity;
  atk: number;
  def: number;
  hp: number;
  mp: number;
  expBonusPct: number;
  dropBonusPct: number;
  moveSpeedPct: number;
  specialEffect: string;
  color: string;
}

export interface MorphDefinition {
  id: string;
  name: string;
  rarity: Rarity;
  atkSpeedPct: number;
  moveSpeedPct: number;
  atk: number;
  def: number;
  hp: number;
  mp: number;
  hit: number;
  specialAbility: string;
  color: string;
}

export interface QuestDefinition {
  id: string;
  type: QuestType;
  title: string;
  description: string;
  requiredLevel: number;
  requiredClass?: ClassId;
  objectiveType: 'kill_any' | 'kill_monster' | 'kill_boss' | 'reach_level' | 'enhance_item' | 'gacha_pull' | 'visit_map';
  targetId?: string;
  targetCount: number;
  rewards: {
    exp: number;
    gold: number;
    diamonds: number;
    itemIds?: string[];
    unlockSkillId?: string;
    unlockTitle?: string;
  };
}

export interface QuestProgress {
  questId: string;
  currentCount: number;
  completed: boolean;
  claimed: boolean;
}

export interface ComputedAttributes {
  maxHp: number;
  maxMp: number;
  maxShield: number;
  shieldConversionPct: number;
  atk: number;
  matk: number;
  def: number;
  mdef: number;
  hit: number;
  eva: number;
  critRate: number;
  critDmg: number;
  atkSpeed: number;
  moveSpeed: number;
  lifesteal: number;
  expBonusPct: number;
  dropBonusPct: number;
  undeadBonusPct: number;
  finalStats: StatsBlock;
}

export interface AutoPlaySettings {
  enabled: boolean;
  huntRangeTiles: number;
  prioritizeBoss: boolean;
  useSkills: boolean;
  hpPotionThresholdPct: number;
  mpPotionThresholdPct: number;
  autoLoot: boolean;
  autoSellEnabled: boolean;
  autoSellMaxRarity: Rarity;
  autoSellWhitelistIds: string[];
  autoSellBlacklistIds: string[];
  hpPotionItemId: string;
  mpPotionItemId: string;
}

export interface GachaRecord {
  timestamp: number;
  pool: 'doll' | 'morph';
  isFree: boolean;
  results: Array<{ id: string; name: string; rarity: Rarity; isDuplicate: boolean }>;
}

export interface ArenaRecord {
  timestamp: number;
  opponentName: string;
  opponentClass: ClassId;
  opponentLevel: number;
  won: boolean;
  mode: 'pk' | 'arena';
  rewardGold: number;
  rewardDiamonds: number;
}

export interface OfflineRewardSummary {
  offlineSeconds: number;
  cappedSeconds: number;
  mapName: string;
  expGained: number;
  goldGained: number;
  battlesSimulated: number;
  deathsSimulated: number;
  itemsGained: Array<{ itemId: string; name: string; quantity: number }>;
}

export interface CharacterSaveData {
  name: string;
  classId: ClassId;
  level: number;
  exp: number;
  hp: number;
  mp: number;
  shield: number;
  rebirthCount: number;
  titles: string[];
  activeTitle: string | null;
  initialDiceRolls: StatsBlock;
  initialStats: StatsBlock;
  permanentGrowthStats: StatsBlock;
  freeAllocatedStats: StatsBlock;
  unspentStatPoints: number;
  gold: number;
  diamonds: number;
  currentMapId: string;
  position: { x: number; y: number };
  equipment: Partial<Record<EquipSlot, InventoryItem>>;
  inventory: InventoryItem[];
  unlockedSkillIds: string[];
  skillHotbar: Array<string | null>; // 8 slots
  ownedDolls: Record<string, number>;
  equippedDollId: string | null;
  ownedMorphs: Record<string, number>;
  equippedMorphId: string | null;
  unlockedCollections: string[];
  questProgress: Record<string, QuestProgress>;
  dailyResetDateTaipei: string;
  dailyFreeDollPullsRemaining: number;
  dailyFreeMorphPullsRemaining: number;
  dailyArenaRemaining: number;
  dailyAllBonusClaimed: boolean;
  gachaHistory: GachaRecord[];
  arenaHistory: ArenaRecord[];
  arenaPoints: number;
  bossKillCounts: Record<string, number>;
  totalMonsterKills: number;
  autoPlay: AutoPlaySettings;
  frostLegacyCompleted: boolean;
  lastSavedAt: number;
  lastOfflineClaimedAt: number;
}

export interface SaveFilePayload {
  schemaVersion: number;
  savedAt: number;
  isTestIsolated?: boolean;
  character: CharacterSaveData;
}
