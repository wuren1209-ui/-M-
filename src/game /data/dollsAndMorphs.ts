import { DollDefinition, MorphDefinition } from '../core/types';

export const MAGIC_DOLLS: DollDefinition[] = [
  // Common
  { id: 'doll_slime', name: '嫩芽史萊姆娃娃', rarity: 'common', atk: 3, def: 3, hp: 40, mp: 15, expBonusPct: 4, dropBonusPct: 3, moveSpeedPct: 2, specialEffect: '經驗加成 +4%', color: '#4ade80' },
  { id: 'doll_wolf', name: '小灰狼娃娃', rarity: 'common', atk: 5, def: 2, hp: 35, mp: 10, expBonusPct: 4, dropBonusPct: 4, moveSpeedPct: 4, specialEffect: '移動速度 +4%', color: '#94a3b8' },
  // Uncommon
  { id: 'doll_goblin', name: '貪財哥布林娃娃', rarity: 'uncommon', atk: 6, def: 5, hp: 70, mp: 25, expBonusPct: 8, dropBonusPct: 8, moveSpeedPct: 5, specialEffect: '掉寶率 +8%', color: '#22c55e' },
  { id: 'doll_owl', name: '智慧貓頭鷹娃娃', rarity: 'uncommon', atk: 4, def: 5, hp: 55, mp: 60, expBonusPct: 9, dropBonusPct: 5, moveSpeedPct: 4, specialEffect: 'MP 上限 +60', color: '#60a5fa' },
  // Rare
  { id: 'doll_succubus', name: '星光精靈娃娃', rarity: 'rare', atk: 12, def: 8, hp: 130, mp: 90, expBonusPct: 14, dropBonusPct: 10, moveSpeedPct: 8, specialEffect: '經驗加成 +14%', color: '#38bdf8' },
  { id: 'doll_stone_golem', name: '守護石魔娃娃', rarity: 'rare', atk: 8, def: 16, hp: 220, mp: 40, expBonusPct: 12, dropBonusPct: 10, moveSpeedPct: 5, specialEffect: '防禦 +16', color: '#78716c' },
  // Heroic
  { id: 'doll_lich', name: '秘法巫妖娃娃', rarity: 'heroic', atk: 24, def: 16, hp: 280, mp: 180, expBonusPct: 22, dropBonusPct: 16, moveSpeedPct: 10, specialEffect: '經驗 +22%・掉寶 +16%', color: '#c084fc' },
  { id: 'doll_valkyrie', name: '輝煌女武神娃娃', rarity: 'heroic', atk: 28, def: 20, hp: 320, mp: 120, expBonusPct: 20, dropBonusPct: 18, moveSpeedPct: 12, specialEffect: '全傷害顯著提升', color: '#a855f7' },
  // Legendary
  { id: 'doll_ice_queen', name: '極寒女王娃娃', rarity: 'legendary', atk: 45, def: 35, hp: 600, mp: 320, expBonusPct: 35, dropBonusPct: 28, moveSpeedPct: 16, specialEffect: '經驗 +35%・掉寶 +28%', color: '#f59e0b' },
  { id: 'doll_baphomet', name: '深淵魔神娃娃', rarity: 'legendary', atk: 52, def: 30, hp: 560, mp: 260, expBonusPct: 32, dropBonusPct: 30, moveSpeedPct: 18, specialEffect: '高額攻擊與經驗雙加成', color: '#ef4444' },
  // Mythic
  { id: 'doll_genesis_dragon', name: '創世神龍娃娃', rarity: 'mythic', atk: 90, def: 65, hp: 1200, mp: 600, expBonusPct: 55, dropBonusPct: 45, moveSpeedPct: 24, specialEffect: '傳說級全屬性增幅 +55% 經驗', color: '#f43f5e' }
];

export const MORPHS: MorphDefinition[] = [
  // Common
  { id: 'morph_militia', name: '邊境民兵', rarity: 'common', atkSpeedPct: 6, moveSpeedPct: 4, atk: 5, def: 3, hp: 50, mp: 15, hit: 3, specialAbility: '基礎攻速 +6%', color: '#94a3b8' },
  { id: 'morph_scout', name: '森林斥候', rarity: 'common', atkSpeedPct: 8, moveSpeedPct: 6, atk: 4, def: 2, hp: 40, mp: 20, hit: 6, specialAbility: '基礎命中 +6', color: '#4ade80' },
  // Uncommon
  { id: 'morph_knight_errant', name: '流浪騎士', rarity: 'uncommon', atkSpeedPct: 14, moveSpeedPct: 8, atk: 12, def: 8, hp: 110, mp: 35, hit: 8, specialAbility: '攻速 +14%', color: '#22c55e' },
  { id: 'morph_wind_archer', name: '疾風射手', rarity: 'uncommon', atkSpeedPct: 16, moveSpeedPct: 10, atk: 10, def: 5, hp: 85, mp: 55, hit: 12, specialAbility: '攻速 +16%・移速 +10%', color: '#86efac' },
  // Rare
  { id: 'morph_crimson_blader', name: '赤焰劍士', rarity: 'rare', atkSpeedPct: 24, moveSpeedPct: 12, atk: 24, def: 14, hp: 220, mp: 80, hit: 14, specialAbility: '近戰連擊強化', color: '#38bdf8' },
  { id: 'morph_arcane_sage', name: '星辰魔導', rarity: 'rare', atkSpeedPct: 20, moveSpeedPct: 12, atk: 26, def: 12, hp: 180, mp: 160, hit: 14, specialAbility: '魔力與施法節奏提升', color: '#60a5fa' },
  // Heroic
  { id: 'morph_death_knight', name: '幽冥死騎', rarity: 'heroic', atkSpeedPct: 38, moveSpeedPct: 18, atk: 46, def: 28, hp: 450, mp: 150, hit: 22, specialAbility: '經典高速揮砍節奏', color: '#c084fc' },
  { id: 'morph_shadow_assassin', name: '暗夜影舞者', rarity: 'heroic', atkSpeedPct: 42, moveSpeedPct: 22, atk: 48, def: 22, hp: 380, mp: 140, hit: 26, specialAbility: '極致攻速 +42%', color: '#a855f7' },
  // Legendary
  { id: 'morph_dragon_lord', name: '龍皇戰神', rarity: 'legendary', atkSpeedPct: 58, moveSpeedPct: 26, atk: 85, def: 52, hp: 900, mp: 320, hit: 35, specialAbility: '傳說級龍威降臨・攻速 +58%', color: '#f59e0b' },
  { id: 'morph_winter_sovereign', name: '永冬聖皇', rarity: 'legendary', atkSpeedPct: 54, moveSpeedPct: 25, atk: 82, def: 58, hp: 980, mp: 380, hit: 34, specialAbility: '極寒聖光環繞・攻防一體', color: '#38bdf8' },
  // Mythic
  { id: 'morph_eternal_hero', name: '永恆創世英靈', rarity: 'mythic', atkSpeedPct: 80, moveSpeedPct: 35, atk: 145, def: 90, hp: 1800, mp: 700, hit: 50, specialAbility: '神話覺醒・攻速 +80% 全能壓制', color: '#f43f5e' }
];
