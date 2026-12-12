import { ClassId, EquipSlot, ItemBonuses, ItemDefinition, Rarity } from '../core/types';

const EQUIPMENT_SEEDS: Array<{
  id: string;
  name: string;
  slot: EquipSlot;
  rarity: Rarity;
  lv: number;
  classes: ClassId[] | 'all';
  bonuses: ItemBonuses;
  safe: number;
  maxEnh: number;
  price: number;
  drops: string[];
  desc: string;
  tint: string;
  setId?: string;
}> = [
  // === 專用與高階武器 (36 weapons) ===
  { id: 'wpn_rusty_sword', name: '見習生鐵劍', slot: 'weapon', rarity: 'common', lv: 1, classes: ['knight', 'paladin'], bonuses: { atk: 12, hit: 2 }, safe: 6, maxEnh: 12, price: 200, drops: ['晨曦新手村'], desc: '適合初入冒險世界的基礎長劍。', tint: '#94a3b8' },
  { id: 'wpn_oak_bow', name: '白楊獵弓', slot: 'weapon', rarity: 'common', lv: 1, classes: ['elf'], bonuses: { atk: 11, hit: 5 }, safe: 6, maxEnh: 12, price: 200, drops: ['晨曦新手村'], desc: '輕巧易上手的木製長弓。', tint: '#84cc16' },
  { id: 'wpn_apprentice_staff', name: '學徒法杖', slot: 'weapon', rarity: 'common', lv: 1, classes: ['mage'], bonuses: { matk: 14, mp: 20 }, safe: 6, maxEnh: 12, price: 200, drops: ['晨曦新手村'], desc: '鑲嵌微弱魔石的法杖。', tint: '#38bdf8' },
  { id: 'wpn_iron_twin_blades', name: '鐵製雙刃', slot: 'weapon', rarity: 'common', lv: 1, classes: ['dark_elf'], bonuses: { atk: 11, critRate: 3 }, safe: 6, maxEnh: 12, price: 200, drops: ['晨曦新手村'], desc: '適合近身突襲的雙持短刃。', tint: '#a855f7' },
  { id: 'wpn_paladin_mace', name: '誓言戰錘', slot: 'weapon', rarity: 'common', lv: 1, classes: ['paladin'], bonuses: { atk: 12, undeadBonusPct: 10 }, safe: 6, maxEnh: 12, price: 250, drops: ['晨曦新手村'], desc: '刻有聖光銘文的初階戰錘。', tint: '#facc15' },

  { id: 'wpn_steel_broadsword', name: '精鋼闊劍', slot: 'weapon', rarity: 'uncommon', lv: 10, classes: ['knight', 'paladin'], bonuses: { atk: 24, hit: 4 }, safe: 6, maxEnh: 12, price: 900, drops: ['翡翠平原', '迷霧森林'], desc: '鍛造精良的軍用闊劍。', tint: '#cbd5e1' },
  { id: 'wpn_wind_bow', name: '疾風短弓', slot: 'uncommon', lv: 10, classes: ['elf'], bonuses: { atk: 22, hit: 8, atkSpeed: 5 }, safe: 6, maxEnh: 12, price: 900, drops: ['翡翠平原', '迷霧森林'], desc: '射速極快的精靈獵弓。', tint: '#4ade80' },
  { id: 'wpn_crystal_wand', name: '水晶魔杖', slot: 'uncommon', lv: 10, classes: ['mage'], bonuses: { matk: 28, mp: 45 }, safe: 6, maxEnh: 12, price: 900, drops: ['翡翠平原', '古老礦坑'], desc: '能穩定增幅元素魔力的水晶杖。', tint: '#60a5fa' },
  { id: 'wpn_shadow_claw', name: '黑鐵雙爪', slot: 'uncommon', lv: 10, classes: ['dark_elf'], bonuses: { atk: 23, critRate: 6, critDmg: 10 }, safe: 6, maxEnh: 12, price: 900, drops: ['迷霧森林', '古老礦坑'], desc: '利於撕裂護甲的雙爪。', tint: '#c084fc' },

  { id: 'wpn_crimson_greatsword', name: '赤焰大劍', slot: 'weapon', rarity: 'rare', lv: 25, classes: ['knight'], bonuses: { atk: 48, hp: 90, critRate: 4 }, safe: 6, maxEnh: 13, price: 3200, drops: ['赤岩峽谷', '黑風山脈'], desc: '劍身散發熱浪的重型大劍。', tint: '#ef4444' },
  { id: 'wpn_silver_longbow', name: '銀月長弓', slot: 'weapon', rarity: 'rare', lv: 25, classes: ['elf'], bonuses: { atk: 44, hit: 14, critRate: 6, atkSpeed: 8 }, safe: 6, maxEnh: 13, price: 3200, drops: ['鏡影森林', '赤岩峽谷'], desc: '以銀月樹枝製成的精靈名弓。', tint: '#34d399' },
  { id: 'wpn_azure_staff', name: '蒼藍秘法杖', slot: 'weapon', rarity: 'rare', lv: 25, classes: ['mage'], bonuses: { matk: 56, mp: 100, critRate: 5 }, safe: 6, maxEnh: 13, price: 3200, drops: ['遠古墓穴', '深海遺跡'], desc: '蘊含深海魔力的法杖。', tint: '#2563eb' },
  { id: 'wpn_nightmare_dual', name: '夢魘雙刀', slot: 'weapon', rarity: 'rare', lv: 25, classes: ['dark_elf'], bonuses: { atk: 46, critRate: 10, critDmg: 20, lifesteal: 2 }, safe: 6, maxEnh: 13, price: 3200, drops: ['幽暗沼澤', '遠古墓穴'], desc: '在暗夜中閃爍紫光的雙刀。', tint: '#9333ea' },
  { id: 'wpn_sanctuary_sword', name: '聖殿騎士劍', slot: 'weapon', rarity: 'rare', lv: 25, classes: ['paladin'], bonuses: { atk: 45, matk: 15, undeadBonusPct: 20, stats: { WIS: 2 } }, safe: 6, maxEnh: 13, price: 3400, drops: ['遠古墓穴', '黑風山脈'], desc: '專為驅逐亡靈打造的聖劍。', tint: '#fbbf24' },

  { id: 'wpn_dragon_slayer', name: '屠龍戰劍', slot: 'weapon', rarity: 'heroic', lv: 45, classes: ['knight'], bonuses: { atk: 88, hit: 14, hp: 220, critRate: 8 }, safe: 6, maxEnh: 14, price: 12000, drops: ['魔族神殿', '黑暗城堡'], desc: '曾斬落飛龍的英雄級巨劍。', tint: '#dc2626' },
  { id: 'wpn_tempest_bow', name: '暴風戰弓', slot: 'weapon', rarity: 'heroic', lv: 45, classes: ['elf'], bonuses: { atk: 80, hit: 22, atkSpeed: 14, critRate: 10 }, safe: 6, maxEnh: 14, price: 12000, drops: ['鏡影森林', '冰霜雪原'], desc: '箭矢附帶風暴撕裂之力。', tint: '#10b981' },
  { id: 'wpn_archmage_rod', name: '大魔導權杖', slot: 'weapon', rarity: 'heroic', lv: 45, classes: ['mage'], bonuses: { matk: 98, mp: 200, critRate: 8, stats: { INT: 3 } }, safe: 6, maxEnh: 14, price: 12000, drops: ['魔族神殿', '深淵洞窟'], desc: '高階魔導師的象徵權杖。', tint: '#6366f1' },
  { id: 'wpn_eclipse_blades', name: '蝕月幽影刃', slot: 'weapon', rarity: 'heroic', lv: 45, classes: ['dark_elf'], bonuses: { atk: 84, critRate: 14, critDmg: 35, atkSpeed: 12, lifesteal: 3 }, safe: 6, maxEnh: 14, price: 12000, drops: ['深淵洞窟', '黑暗城堡'], desc: '極致輕盈且致命的暗殺雙刃。', tint: '#d946ef' },

  // 聖騎士 52級 冰霜傳承專屬武器：凜霜聖劍
  { id: 'wpn_frost_holy_sword', name: '凜霜聖劍', slot: 'weapon', rarity: 'legendary', lv: 52, classes: ['paladin'], bonuses: { atk: 128, matk: 45, hit: 18, undeadBonusPct: 45, shieldConversionBonusPct: 70, stats: { STR: 3, WIS: 4 } }, safe: 6, maxEnh: 15, price: 48000, drops: ['永冬君王的傳承任務', '永冬王座'], desc: '永冬君王傳承聖劍：傷害轉護盾比例額外提高70個百分點（最高100%）。', tint: '#67e8f9' },

  { id: 'wpn_sovereign_blade', name: '君王裂界劍', slot: 'weapon', rarity: 'legendary', lv: 65, classes: ['knight'], bonuses: { atk: 145, hit: 20, hp: 420, critRate: 12, critDmg: 25 }, safe: 6, maxEnh: 15, price: 52000, drops: ['黑暗城堡', '混沌領域'], desc: '足以劈開山岳的傳說名劍。', tint: '#f59e0b' },
  { id: 'wpn_celestial_bow', name: '星穹神弓', slot: 'weapon', rarity: 'legendary', lv: 65, classes: ['elf'], bonuses: { atk: 132, hit: 30, atkSpeed: 18, critRate: 14, critDmg: 30 }, safe: 6, maxEnh: 15, price: 52000, drops: ['永冬王座', '混沌領域'], desc: '凝聚星辰光芒的傳說神弓。', tint: '#22c55e' },
  { id: 'wpn_eternity_staff', name: '永恆奧秘杖', slot: 'weapon', rarity: 'legendary', lv: 65, classes: ['mage'], bonuses: { matk: 160, mp: 350, critRate: 12, critDmg: 25, stats: { INT: 5 } }, safe: 6, maxEnh: 15, price: 52000, drops: ['魔族神殿', '最終試煉之地'], desc: '封印古神魔力的法杖。', tint: '#3b82f6' },
  { id: 'wpn_abyss_fangs', name: '深淵滅魂雙刃', slot: 'weapon', rarity: 'legendary', lv: 65, classes: ['dark_elf'], bonuses: { atk: 138, critRate: 18, critDmg: 45, atkSpeed: 16, lifesteal: 5 }, safe: 6, maxEnh: 15, price: 52000, drops: ['混沌領域', '最終試煉之地'], desc: '令魔物聞風喪膽的雙刃。', tint: '#e11d48' },

  { id: 'wpn_mythic_excalibur', name: '創世聖王劍', slot: 'weapon', rarity: 'mythic', lv: 82, classes: ['knight', 'paladin'], bonuses: { atk: 225, hit: 30, hp: 750, critRate: 18, critDmg: 45, undeadBonusPct: 50, stats: { STR: 6, CON: 4 } }, safe: 6, maxEnh: 15, price: 150000, drops: ['最終試煉之地', '世界BOSS'], desc: '傳說繼承者的最高神話聖劍。', tint: '#f43f5e' },
  { id: 'wpn_mythic_worldtree_bow', name: '世界樹靈弓', slot: 'weapon', rarity: 'mythic', lv: 82, classes: ['elf'], bonuses: { atk: 205, hit: 42, atkSpeed: 24, critRate: 20, critDmg: 50, stats: { DEX: 7 } }, safe: 6, maxEnh: 15, price: 150000, drops: ['最終試煉之地', '世界BOSS'], desc: '以世界樹枝幹雕琢的神話之弓。', tint: '#4ade80' },
  { id: 'wpn_mythic_astral_staff', name: '星界真理之杖', slot: 'weapon', rarity: 'mythic', lv: 82, classes: ['mage'], bonuses: { matk: 248, mp: 600, critRate: 18, critDmg: 45, stats: { INT: 8, WIS: 4 } }, safe: 6, maxEnh: 15, price: 150000, drops: ['最終試煉之地', '世界BOSS'], desc: '掌控宇宙星界法則的神話法杖。', tint: '#38bdf8' },
  { id: 'wpn_mythic_shadow_reaper', name: '終焉影噬雙刀', slot: 'weapon', rarity: 'mythic', lv: 82, classes: ['dark_elf'], bonuses: { atk: 215, critRate: 24, critDmg: 65, atkSpeed: 22, lifesteal: 7, stats: { DEX: 5, STR: 4 } }, safe: 6, maxEnh: 15, price: 150000, drops: ['最終試煉之地', '隱藏BOSS'], desc: '一閃之間連靈魂都能斬斷的神話雙刃。', tint: '#c026d3' },

  // === 聖騎士 永冬君王套裝 (6件，最大護盾容量提升至基礎3倍) ===
  { id: 'arm_winter_king_helm', name: '永冬君王冠冕', slot: 'helmet', rarity: 'legendary', lv: 52, classes: ['paladin'], setId: 'winter_king_set', bonuses: { def: 28, mdef: 24, hp: 220, mp: 90, stats: { WIS: 2 } }, safe: 4, maxEnh: 12, price: 24000, drops: ['永冬君王的傳承任務', '永冬王座'], desc: '永冬君王套裝：集齊套裝使神聖護盾上限提高至基礎3倍。', tint: '#67e8f9' },
  { id: 'arm_winter_king_plate', name: '永冬君王聖鎧', slot: 'armor', rarity: 'legendary', lv: 52, classes: ['paladin'], setId: 'winter_king_set', bonuses: { def: 52, mdef: 36, hp: 420, stats: { CON: 3, WIS: 2 } }, safe: 4, maxEnh: 12, price: 32000, drops: ['永冬君王的傳承任務', '永冬王座'], desc: '永冬君王套裝核心鎧甲，散發極寒神聖庇佑。', tint: '#38bdf8' },
  { id: 'arm_winter_king_cloak', name: '永冬君王披風', slot: 'cloak', rarity: 'legendary', lv: 52, classes: ['paladin'], setId: 'winter_king_set', bonuses: { def: 22, mdef: 30, eva: 6, mp: 100 }, safe: 4, maxEnh: 12, price: 22000, drops: ['永冬君王的傳承任務', '永冬王座'], desc: '永冬君王套裝披風，抵禦魔法侵蝕。', tint: '#bae6fd' },
  { id: 'arm_winter_king_gloves', name: '永冬君王護手', slot: 'gloves', rarity: 'legendary', lv: 52, classes: ['paladin'], setId: 'winter_king_set', bonuses: { def: 20, atk: 18, hit: 10, critRate: 5 }, safe: 4, maxEnh: 12, price: 22000, drops: ['永冬君王的傳承任務', '永冬王座'], desc: '永冬君王套裝護手，強化聖劍揮砍力道。', tint: '#7dd3fc' },
  { id: 'arm_winter_king_boots', name: '永冬君王戰靴', slot: 'boots', rarity: 'legendary', lv: 52, classes: ['paladin'], setId: 'winter_king_set', bonuses: { def: 22, moveSpeed: 18, eva: 6, hp: 160 }, safe: 4, maxEnh: 12, price: 22000, drops: ['永冬君王的傳承任務', '永冬王座'], desc: '永冬君王套裝戰靴，踏冰而行。', tint: '#0ea5e9' },
  { id: 'arm_winter_king_shield', name: '永冬君王聖盾', slot: 'shield', rarity: 'legendary', lv: 52, classes: ['paladin'], setId: 'winter_king_set', bonuses: { def: 42, mdef: 30, hp: 280, shieldMaxMultiplier: 3 }, safe: 4, maxEnh: 12, price: 30000, drops: ['永冬君王的傳承任務', '永冬王座'], desc: '永冬君王傳承聖盾：直接啟用最大護盾容量3倍加成。', tint: '#e0f2fe' }
];

// Programmatically generate 125+ additional rich original equipments across all slots & tiers (total > 155 equipments)
const TIERS: Array<{
  tierName: string;
  lv: number;
  rarity: Rarity;
  safe: number;
  scale: number;
  price: number;
  dropMap: string;
  tint: string;
}> = [
  { tierName: '旅人', lv: 1, rarity: 'common', safe: 4, scale: 1, price: 180, dropMap: '晨曦新手村', tint: '#94a3b8' },
  { tierName: '斥候', lv: 8, rarity: 'common', safe: 4, scale: 1.6, price: 420, dropMap: '翡翠平原', tint: '#a3a3a3' },
  { tierName: '精鐵', lv: 15, rarity: 'uncommon', safe: 4, scale: 2.4, price: 950, dropMap: '迷霧森林', tint: '#4ade80' },
  { tierName: '秘銀', lv: 22, rarity: 'uncommon', safe: 4, scale: 3.3, price: 1700, dropMap: '古老礦坑', tint: '#86efac' },
  { tierName: '赤岩', lv: 30, rarity: 'rare', safe: 4, scale: 4.6, price: 3400, dropMap: '赤岩峽谷', tint: '#38bdf8' },
  { tierName: '黑風', lv: 38, rarity: 'rare', safe: 4, scale: 6.0, price: 5800, dropMap: '黑風山脈', tint: '#60a5fa' },
  { tierName: '深海', lv: 46, rarity: 'heroic', safe: 4, scale: 7.8, price: 10500, dropMap: '深海遺跡', tint: '#c084fc' },
  { tierName: '冰霜', lv: 55, rarity: 'heroic', safe: 4, scale: 9.8, price: 16500, dropMap: '冰霜雪原', tint: '#a855f7' },
  { tierName: '魔族', lv: 65, rarity: 'legendary', safe: 4, scale: 12.5, price: 29000, dropMap: '魔族神殿', tint: '#f59e0b' },
  { tierName: '黑暗王座', lv: 75, rarity: 'legendary', safe: 4, scale: 15.5, price: 46000, dropMap: '黑暗城堡', tint: '#fbbf24' },
  { tierName: '混沌神域', lv: 85, rarity: 'mythic', safe: 4, scale: 20.0, price: 88000, dropMap: '混沌領域', tint: '#f43f5e' },
  { tierName: '永恆創世', lv: 92, rarity: 'mythic', safe: 4, scale: 25.0, price: 135000, dropMap: '最終試煉之地', tint: '#fb7185' }
];

const SLOT_TEMPLATES: Array<{
  slot: EquipSlot;
  suffix: string;
  baseBonuses: (s: number) => ItemBonuses;
}> = [
  { slot: 'helmet', suffix: '頭盔', baseBonuses: (s) => ({ def: Math.round(4 * s), mdef: Math.round(2 * s), hp: Math.round(25 * s) }) },
  { slot: 'armor', suffix: '戰甲', baseBonuses: (s) => ({ def: Math.round(8 * s), mdef: Math.round(4 * s), hp: Math.round(55 * s) }) },
  { slot: 'cloak', suffix: '披風', baseBonuses: (s) => ({ def: Math.round(3 * s), mdef: Math.round(5 * s), eva: Math.round(1.2 * s) }) },
  { slot: 'gloves', suffix: '護手', baseBonuses: (s) => ({ def: Math.round(3 * s), atk: Math.round(2.5 * s), hit: Math.round(1.5 * s) }) },
  { slot: 'boots', suffix: '戰靴', baseBonuses: (s) => ({ def: Math.round(3 * s), moveSpeed: Math.min(28, Math.round(2 * s)), eva: Math.round(1 * s) }) },
  { slot: 'shield', suffix: '盾牌', baseBonuses: (s) => ({ def: Math.round(6 * s), mdef: Math.round(3 * s), hp: Math.round(35 * s) }) },
  { slot: 'necklace', suffix: '項鍊', baseBonuses: (s) => ({ hp: Math.round(30 * s), mp: Math.round(20 * s), critRate: Math.min(18, Math.round(0.8 * s)) }) },
  { slot: 'ring1', suffix: '戒指', baseBonuses: (s) => ({ atk: Math.round(2.8 * s), matk: Math.round(2.8 * s), critDmg: Math.round(2.2 * s) }) },
  { slot: 'belt', suffix: '腰帶', baseBonuses: (s) => ({ hp: Math.round(45 * s), def: Math.round(2.5 * s), mp: Math.round(15 * s) }) },
  { slot: 'accessory', suffix: '聖徽', baseBonuses: (s) => ({ atk: Math.round(2 * s), matk: Math.round(2 * s), def: Math.round(2 * s), hit: Math.round(1.5 * s) }) },
  { slot: 'weapon', suffix: '戰刃', baseBonuses: (s) => ({ atk: Math.round(9.5 * s), matk: Math.round(7.5 * s), hit: Math.round(1.5 * s) }) }
];

const GENERATED_EQUIPMENTS: ItemDefinition[] = [];
for (const tier of TIERS) {
  for (const tpl of SLOT_TEMPLATES) {
    GENERATED_EQUIPMENTS.push({
      id: `eq_${tier.lv}_${tpl.slot}`,
      name: `${tier.tierName}${tpl.suffix}`,
      category: tpl.slot === 'weapon' ? 'weapon' : 'equipment',
      slot: tpl.slot,
      rarity: tier.rarity,
      requiredLevel: tier.lv,
      allowedClasses: tpl.slot === 'shield' ? ['knight', 'paladin', 'elf', 'mage'] : 'all',
      baseBonuses: tpl.baseBonuses(tier.scale),
      maxEnhance: 12,
      safeEnhance: tier.safe,
      sellPriceGold: Math.round(tier.price * 0.45),
      buyPriceGold: tier.price,
      dropSources: [tier.dropMap],
      collectionGroup: `${tier.tierName}套組`,
      description: `${tier.tierName}階級打造的${tpl.suffix}，可透過強化卷軸提升能力。`,
      visualTint: tier.tint
    });
  }
}

const MANUAL_EQUIPMENTS: ItemDefinition[] = EQUIPMENT_SEEDS.map((e) => ({
  id: e.id,
  name: e.name,
  category: e.slot === 'weapon' ? 'weapon' : 'equipment',
  slot: e.slot,
  rarity: e.rarity,
  requiredLevel: e.lv,
  allowedClasses: e.classes,
  baseBonuses: e.bonuses,
  maxEnhance: e.maxEnh,
  safeEnhance: e.safe,
  sellPriceGold: Math.round(e.price * 0.45),
  buyPriceGold: e.price,
  dropSources: e.drops,
  collectionGroup: e.setId ? '永冬君王傳承' : '傳說鍛造圖鑑',
  description: e.desc,
  visualTint: e.tint,
  setId: e.setId
}));

// === 消耗品、藥水、強化卷軸、收藏與材料 ===
export const CONSUMABLE_ITEMS: ItemDefinition[] = [
  {
    id: 'pot_hp_small',
    name: '初級治癒藥水',
    category: 'potion',
    rarity: 'common',
    requiredLevel: 1,
    allowedClasses: 'all',
    baseBonuses: {},
    maxEnhance: 0,
    safeEnhance: 0,
    sellPriceGold: 10,
    buyPriceGold: 30,
    dropSources: ['商店', '一般怪物'],
    description: '立即恢復 120 點 HP。',
    visualTint: '#ef4444',
    potionEffect: { hpRestore: 120 }
  },
  {
    id: 'pot_hp_medium',
    name: '中級濃縮紅水',
    category: 'potion',
    rarity: 'uncommon',
    requiredLevel: 15,
    allowedClasses: 'all',
    baseBonuses: {},
    maxEnhance: 0,
    safeEnhance: 0,
    sellPriceGold: 35,
    buyPriceGold: 95,
    dropSources: ['商店', '菁英怪物'],
    description: '立即恢復 360 點 HP。',
    visualTint: '#dc2626',
    potionEffect: { hpRestore: 360 }
  },
  {
    id: 'pot_hp_large',
    name: '終極神聖藥水',
    category: 'potion',
    rarity: 'rare',
    requiredLevel: 40,
    allowedClasses: 'all',
    baseBonuses: {},
    maxEnhance: 0,
    safeEnhance: 0,
    sellPriceGold: 90,
    buyPriceGold: 240,
    dropSources: ['商店', 'BOSS'],
    description: '立即恢復 950 點 HP。',
    visualTint: '#b91c1c',
    potionEffect: { hpRestore: 950 }
  },
  {
    id: 'pot_mp_small',
    name: '初級魔力藥水',
    category: 'potion',
    rarity: 'common',
    requiredLevel: 1,
    allowedClasses: 'all',
    baseBonuses: {},
    maxEnhance: 0,
    safeEnhance: 0,
    sellPriceGold: 15,
    buyPriceGold: 45,
    dropSources: ['商店', '一般怪物'],
    description: '立即恢復 80 點 MP。',
    visualTint: '#3b82f6',
    potionEffect: { mpRestore: 80 }
  },
  {
    id: 'pot_mp_large',
    name: '高純度魔力藥水',
    category: 'potion',
    rarity: 'rare',
    requiredLevel: 30,
    allowedClasses: 'all',
    baseBonuses: {},
    maxEnhance: 0,
    safeEnhance: 0,
    sellPriceGold: 80,
    buyPriceGold: 210,
    dropSources: ['商店', '菁英怪物'],
    description: '立即恢復 320 點 MP。',
    visualTint: '#1d4ed8',
    potionEffect: { mpRestore: 320 }
  },
  {
    id: 'scr_weapon',
    name: '武器強化卷軸',
    category: 'scroll',
    rarity: 'rare',
    requiredLevel: 1,
    allowedClasses: 'all',
    baseBonuses: {},
    maxEnhance: 0,
    safeEnhance: 0,
    sellPriceGold: 450,
    buyPriceGold: 1500,
    dropSources: ['商店', '全地圖掉落'],
    description: '強化武器 +1，超過安全強化區間有失敗風險。',
    visualTint: '#f59e0b',
    scrollEffect: { target: 'weapon' }
  },
  {
    id: 'scr_armor',
    name: '防具強化卷軸',
    category: 'scroll',
    rarity: 'rare',
    requiredLevel: 1,
    allowedClasses: 'all',
    baseBonuses: {},
    maxEnhance: 0,
    safeEnhance: 0,
    sellPriceGold: 350,
    buyPriceGold: 1200,
    dropSources: ['商店', '全地圖掉落'],
    description: '強化防具與飾品 +1，超過安全強化區間有失敗風險。',
    visualTint: '#38bdf8',
    scrollEffect: { target: 'armor' }
  },
  {
    id: 'scr_weapon_blessed',
    name: '祝福武器強化卷軸',
    category: 'scroll',
    rarity: 'heroic',
    requiredLevel: 1,
    allowedClasses: 'all',
    baseBonuses: {},
    maxEnhance: 0,
    safeEnhance: 0,
    sellPriceGold: 1800,
    buyPriceDiamond: 120,
    dropSources: ['BOSS掉落', '商城'],
    description: '大幅提高武器強化成功率，失敗時不會損壞裝備。',
    visualTint: '#facc15',
    scrollEffect: { target: 'blessed_weapon' }
  },
  {
    id: 'scr_armor_blessed',
    name: '祝福防具強化卷軸',
    category: 'scroll',
    rarity: 'heroic',
    requiredLevel: 1,
    allowedClasses: 'all',
    baseBonuses: {},
    maxEnhance: 0,
    safeEnhance: 0,
    sellPriceGold: 1500,
    buyPriceDiamond: 100,
    dropSources: ['BOSS掉落', '商城'],
    description: '大幅提高防具強化成功率，失敗時不會損壞裝備。',
    visualTint: '#a855f7',
    scrollEffect: { target: 'blessed_armor' }
  },
  {
    id: 'mat_magic_crystal',
    name: '魔力結晶',
    category: 'material',
    rarity: 'uncommon',
    requiredLevel: 1,
    allowedClasses: 'all',
    baseBonuses: {},
    maxEnhance: 0,
    safeEnhance: 0,
    sellPriceGold: 180,
    dropSources: ['全地圖怪物'],
    description: '製作高階裝備與收藏的基礎魔力材料。',
    visualTint: '#60a5fa'
  },
  {
    id: 'col_ancient_emblem',
    name: '遠古王者紋章',
    category: 'collection',
    rarity: 'heroic',
    requiredLevel: 1,
    allowedClasses: 'all',
    baseBonuses: { atk: 5, def: 5 },
    maxEnhance: 0,
    safeEnhance: 0,
    sellPriceGold: 1200,
    dropSources: ['區域BOSS', '世界BOSS'],
    collectionGroup: '王者遺物收藏',
    description: '珍貴的收藏遺物，禁止自動販賣。',
    visualTint: '#eab308'
  },
  {
    id: 'qst_winter_core',
    name: '永冬寒冰核心',
    category: 'quest',
    rarity: 'legendary',
    requiredLevel: 52,
    allowedClasses: ['paladin'],
    baseBonuses: {},
    maxEnhance: 0,
    safeEnhance: 0,
    sellPriceGold: 0,
    dropSources: ['永冬王座'],
    description: '聖騎士 52 級「永冬君王的傳承」任務關鍵道具。',
    visualTint: '#67e8f9'
  }
];

export const ALL_ITEMS: ItemDefinition[] = [
  ...MANUAL_EQUIPMENTS,
  ...GENERATED_EQUIPMENTS,
  ...CONSUMABLE_ITEMS
];
