import { ElementType, MonsterDefinition, MonsterDropEntry, MonsterTier } from '../core/types';

function makeMonster(
  id: string,
  name: string,
  tier: MonsterTier,
  level: number,
  options: {
    attackType?: 'melee' | 'ranged' | 'magic';
    element?: ElementType;
    isUndead?: boolean;
    bodyColor: string;
    accentColor: string;
    drops?: MonsterDropEntry[];
    bossSkills?: string[];
  }
): MonsterDefinition {
  const tierMult =
    tier === 'normal'
      ? 1
      : tier === 'elite'
        ? 3.2
        : tier === 'area_boss'
          ? 11
          : tier === 'world_boss'
            ? 26
            : 34;

  const expMult =
    tier === 'normal'
      ? 1
      : tier === 'elite'
        ? 3.8
        : tier === 'area_boss'
          ? 14
          : tier === 'world_boss'
            ? 32
            : 45;

  const hp = Math.floor((48 + level * 22 + Math.pow(level, 1.55) * 4.5) * tierMult);
  const atk = Math.floor((8 + level * 3.1) * (tier === 'normal' ? 1 : tier === 'elite' ? 1.35 : 1.75));
  const def = Math.floor((2 + level * 1.45) * (tier === 'normal' ? 1 : 1.35));
  const mdef = Math.floor((2 + level * 1.3) * (tier === 'normal' ? 1 : 1.35));
  const exp = Math.floor((26 + level * 14 + Math.pow(level, 1.45) * 3.2) * expMult);
  const goldBase = Math.floor((14 + level * 7.5) * (tier === 'normal' ? 1 : tier === 'elite' ? 3 : 10));

  const defaultDrops: MonsterDropEntry[] = [
    { itemId: 'pot_hp_small', chance: 0.24, minQty: 1, maxQty: 2 },
    { itemId: 'pot_mp_small', chance: 0.14, minQty: 1, maxQty: 1 },
    { itemId: 'mat_magic_crystal', chance: tier === 'normal' ? 0.08 : 0.45, minQty: 1, maxQty: 2 },
    { itemId: 'scr_weapon', chance: tier === 'normal' ? 0.015 : 0.22, minQty: 1, maxQty: 1 },
    { itemId: 'scr_armor', chance: tier === 'normal' ? 0.02 : 0.25, minQty: 1, maxQty: 1 }
  ];

  if (tier === 'area_boss' || tier === 'world_boss' || tier === 'hidden_boss') {
    defaultDrops.push(
      { itemId: 'scr_weapon_blessed', chance: 0.35, minQty: 1, maxQty: 1 },
      { itemId: 'scr_armor_blessed', chance: 0.35, minQty: 1, maxQty: 1 },
      { itemId: 'col_ancient_emblem', chance: 0.45, minQty: 1, maxQty: 1 }
    );
  }

  return {
    id,
    name,
    tier,
    level,
    hp,
    atk,
    def,
    mdef,
    exp,
    goldMin: Math.floor(goldBase * 0.8),
    goldMax: Math.floor(goldBase * 1.3),
    attackType: options.attackType ?? 'melee',
    element: options.element ?? 'none',
    isUndead: options.isUndead ?? false,
    moveSpeed: tier === 'normal' ? 88 : tier === 'elite' ? 105 : 115,
    attackRange: options.attackType === 'melee' || !options.attackType ? 56 : 165,
    attackCooldownMs: tier === 'normal' ? 1500 : 1250,
    respawnMs: tier === 'normal' ? 5000 : tier === 'elite' ? 12000 : 30000,
    aggroRange: tier === 'normal' ? 180 : 260,
    bodyColor: options.bodyColor,
    accentColor: options.accentColor,
    scale: tier === 'normal' ? 1 : tier === 'elite' ? 1.25 : tier === 'area_boss' ? 1.6 : 1.85,
    bossSkills: options.bossSkills,
    enrageHpPct: tier.includes('boss') ? 30 : undefined,
    drops: [...defaultDrops, ...(options.drops ?? [])]
  };
}

// 60 Normal Monsters (3 per map across 20 maps)
const NORMAL_MONSTER_SPECS: Array<[string, string, number, string, string, boolean?, ElementType?, 'melee' | 'ranged' | 'magic'?]> = [
  ['mob_01', '草原史萊姆', 1, '#4ade80', '#bbf7d0'],
  ['mob_02', '幼年野狼', 2, '#9ca3af', '#e5e7eb'],
  ['mob_03', '稻草人傀儡', 4, '#d97706', '#fde68a'],
  ['mob_04', '翡翠哥布林', 6, '#22c55e', '#bef264'],
  ['mob_05', '平原山豬', 8, '#92400e', '#fcd34d'],
  ['mob_06', '流浪盜賊', 10, '#64748b', '#f87171'],
  ['mob_07', '迷霧毒蜘蛛', 12, '#7e22ce', '#4ade80'],
  ['mob_08', '腐木樹妖', 14, '#15803d', '#a3e635'],
  ['mob_09', '幽林妖精射手', 16, '#10b981', '#fef08a', false, 'wind', 'ranged'],
  ['mob_10', '坑道地精礦工', 18, '#b45309', '#facc15'],
  ['mob_11', '狂暴巨鼠', 20, '#78716c', '#ef4444'],
  ['mob_12', '岩層石魔', 22, '#57534e', '#38bdf8'],
  ['mob_13', '赤岩蜥蜴人', 24, '#dc2626', '#fbbf24'],
  ['mob_14', '峽谷鷹身女妖', 26, '#f97316', '#fde047', false, 'wind', 'ranged'],
  ['mob_15', '火焰幼龍', 28, '#ea580c', '#fef08a', false, 'fire', 'magic'],
  ['mob_16', '墓穴骷髏兵', 30, '#cbd5e1', '#94a3b8', true],
  ['mob_17', '腐化食屍鬼', 32, '#4d7c0f', '#a3e635', true],
  ['mob_18', '亡靈法師學徒', 34, '#6d28d9', '#c084fc', true, 'dark', 'magic'],
  ['mob_19', '黑風狼騎兵', 36, '#334155', '#f87171'],
  ['mob_20', '山脈雙足飛龍', 38, '#475569', '#38bdf8', false, 'wind', 'ranged'],
  ['mob_21', '黑岩食人魔', 40, '#7c2d12', '#fb923c'],
  ['mob_22', '荒原半獸人戰士', 42, '#3f6212', '#bef264'],
  ['mob_23', '半獸人薩滿', 44, '#166534', '#facc15', false, 'fire', 'magic'],
  ['mob_24', '重裝狼人鬥士', 46, '#52525b', '#ef4444'],
  ['mob_25', '沼澤毒蛙怪', 48, '#65a30d', '#a855f7'],
  ['mob_26', '泥沼觸手怪', 50, '#1e293b', '#22d3ee'],
  ['mob_27', '瘟疫怨靈', 52, '#4c1d95', '#4ade80', true, 'dark', 'magic'],
  ['mob_28', '深海人魚衛兵', 54, '#0284c7', '#7dd3fc', false, 'water'],
  ['mob_29', '珊瑚巨蟹', 56, '#e11d48', '#fda4af', false, 'water'],
  ['mob_30', '海淵電鰻巫師', 58, '#1d4ed8', '#facc15', false, 'water', 'magic'],
  ['mob_31', '沙塵蠍王幼體', 60, '#ca8a04', '#fef08a'],
  ['mob_32', '破碎沙蟲', 62, '#a16207', '#fdba74'],
  ['mob_33', '沙漠木乃伊守衛', 64, '#d6d3d1', '#eab308', true],
  ['mob_34', '鏡影幻象狼', 66, '#6366f1', '#e0e7ff'],
  ['mob_35', '迷途暗影精靈', 68, '#4f46e5', '#f472b6', false, 'dark', 'ranged'],
  ['mob_36', '古樹守望者', 70, '#0f766e', '#5eead4'],
  ['mob_37', '地底晶石蛛', 72, '#0ea5e9', '#bae6fd'],
  ['mob_38', '幽湖水元素', 74, '#0369a1', '#67e8f9', false, 'water', 'magic'],
  ['mob_39', '盲眼深淵魚人', 76, '#1e3a8a', '#93c5fd'],
  ['mob_40', '雪原冰狼', 78, '#bae6fd', '#ffffff', false, 'water'],
  ['mob_41', '寒霜巨人', 80, '#38bdf8', '#e0f2fe', false, 'water'],
  ['mob_42', '冰晶雪妖', 82, '#7dd3fc', '#c084fc', false, 'water', 'magic'],
  ['mob_43', '深淵吸血蝙蝠', 83, '#7f1d1d', '#f43f5e', true],
  ['mob_44', '深淵煉獄犬', 84, '#991b1b', '#fb923c', false, 'fire'],
  ['mob_45', '闇影石像鬼', 85, '#3f3f46', '#a855f7'],
  ['mob_46', '魔族狂戰士', 86, '#be123c', '#fda4af', false, 'dark'],
  ['mob_47', '魔族暗黑法師', 87, '#581c87', '#e879f9', false, 'dark', 'magic'],
  ['mob_48', '煉獄魔像', 88, '#450a0a', '#f97316', false, 'fire'],
  ['mob_49', '黑暗近衛騎士', 89, '#18181b', '#ef4444', true],
  ['mob_50', '血月死神侍從', 90, '#881337', '#f43f5e', true, 'dark'],
  ['mob_51', '城堡墮落主教', 91, '#4c0519', '#c084fc', true, 'dark', 'magic'],
  ['mob_52', '永冬寒冰衛士', 92, '#0284c7', '#e0f2fe', true, 'water'],
  ['mob_53', '極寒亡靈騎士', 93, '#0369a1', '#67e8f9', true],
  ['mob_54', '霜魂召喚師', 94, '#0ea5e9', '#a5f3fc', true, 'water', 'magic'],
  ['mob_55', '混沌撕裂者', 95, '#6b21a8', '#f43f5e', false, 'dark'],
  ['mob_56', '虛空眼魔', 96, '#3b0764', '#facc15', false, 'dark', 'magic'],
  ['mob_57', '扭曲虛空龍', 97, '#701a75', '#e879f9', false, 'dark'],
  ['mob_58', '試煉神殿守衛', 98, '#b45309', '#fef08a'],
  ['mob_59', '創世幻影劍聖', 98, '#be185d', '#fbcfe8'],
  ['mob_60', '終焉神域使徒', 99, '#9f1239', '#fde047', false, 'holy', 'magic']
];

export const NORMAL_MONSTERS: MonsterDefinition[] = NORMAL_MONSTER_SPECS.map(
  ([id, name, lv, body, accent, undead, el, atkType]) =>
    makeMonster(id, name, 'normal', lv, {
      bodyColor: body,
      accentColor: accent,
      isUndead: undead,
      element: el,
      attackType: atkType
    })
);

// 15 Elite Monsters
export const ELITE_MONSTERS: MonsterDefinition[] = [
  makeMonster('elt_01', '菁英・巨型史萊姆王', 'elite', 8, { bodyColor: '#16a34a', accentColor: '#fde047' }),
  makeMonster('elt_02', '菁英・暗影妖蛛母', 'elite', 15, { bodyColor: '#6b21a8', accentColor: '#4ade80' }),
  makeMonster('elt_03', '菁英・黃金地精工頭', 'elite', 22, { bodyColor: '#d97706', accentColor: '#fef08a' }),
  makeMonster('elt_04', '菁英・赤岩龍獸', 'elite', 29, { bodyColor: '#b91c1c', accentColor: '#fb923c', element: 'fire' }),
  makeMonster('elt_05', '菁英・不死百夫長', 'elite', 35, { bodyColor: '#94a3b8', accentColor: '#ef4444', isUndead: true }),
  makeMonster('elt_06', '菁英・半獸人督軍', 'elite', 45, { bodyColor: '#3f6212', accentColor: '#facc15' }),
  makeMonster('elt_07', '菁英・毒霧九頭蛇', 'elite', 52, { bodyColor: '#15803d', accentColor: '#c084fc', element: 'water' }),
  makeMonster('elt_08', '菁英・深海利維坦幼體', 'elite', 58, { bodyColor: '#0284c7', accentColor: '#38bdf8', element: 'water' }),
  makeMonster('elt_09', '菁英・黃金法老守衛', 'elite', 65, { bodyColor: '#ca8a04', accentColor: '#fef08a', isUndead: true }),
  makeMonster('elt_10', '菁英・鏡影劍豪', 'elite', 70, { bodyColor: '#4338ca', accentColor: '#e879f9' }),
  makeMonster('elt_11', '菁英・極寒雪巨魔', 'elite', 80, { bodyColor: '#0ea5e9', accentColor: '#ffffff', element: 'water' }),
  makeMonster('elt_12', '菁英・深淵魔將', 'elite', 85, { bodyColor: '#7f1d1d', accentColor: '#f43f5e', element: 'dark' }),
  makeMonster('elt_13', '菁英・墮落聖殿騎士', 'elite', 90, { bodyColor: '#312e81', accentColor: '#f87171', isUndead: true }),
  makeMonster('elt_14', '菁英・永冬冰龍衛', 'elite', 94, { bodyColor: '#0369a1', accentColor: '#67e8f9', isUndead: true, element: 'water' }),
  makeMonster('elt_15', '菁英・混沌審判者', 'elite', 98, { bodyColor: '#581c87', accentColor: '#facc15', element: 'dark' })
];

// 10 Area Bosses
export const AREA_BOSSES: MonsterDefinition[] = [
  makeMonster('boss_area_01', '翡翠狼王・芬里爾', 'area_boss', 12, { bodyColor: '#15803d', accentColor: '#fde047', bossSkills: ['狂野撲擊', '群狼咆哮'] }),
  makeMonster('boss_area_02', '礦坑霸主・熔岩巨像', 'area_boss', 22, { bodyColor: '#9a3412', accentColor: '#facc15', element: 'fire', bossSkills: ['地裂重擊', '熔岩噴發'] }),
  makeMonster('boss_area_03', '赤岩炎龍・伊格尼斯', 'area_boss', 30, { bodyColor: '#dc2626', accentColor: '#fef08a', element: 'fire', bossSkills: ['龍息吐焰', '烈焰風暴'] }),
  makeMonster('boss_area_04', '墓穴死靈王・薩爾', 'area_boss', 38, { bodyColor: '#475569', accentColor: '#c084fc', isUndead: true, element: 'dark', bossSkills: ['亡靈召喚', '死亡凋零'] }),
  makeMonster('boss_area_05', '荒原大酋長・格羅姆', 'area_boss', 48, { bodyColor: '#365314', accentColor: '#ef4444', bossSkills: ['旋風戰斧', '戰神狂怒'] }),
  makeMonster('boss_area_06', '深海海皇・波塞頓幻影', 'area_boss', 60, { bodyColor: '#0369a1', accentColor: '#67e8f9', element: 'water', bossSkills: ['海嘯衝擊', '深淵漩渦'] }),
  makeMonster('boss_area_07', '鏡影女皇・伊莉絲', 'area_boss', 70, { bodyColor: '#6366f1', accentColor: '#f472b6', element: 'dark', bossSkills: ['幻影分身', '心靈震爆'] }),
  makeMonster('boss_area_08', '雪原冰霜巨龍・弗羅斯', 'area_boss', 82, { bodyColor: '#0284c7', accentColor: '#e0f2fe', element: 'water', bossSkills: ['絕對零度', '冰霜吐息'] }),
  makeMonster('boss_area_09', '魔族大將軍・巴洛克', 'area_boss', 88, { bodyColor: '#881337', accentColor: '#fb7185', element: 'fire', bossSkills: ['地獄烈斬', '魔神降臨'] }),
  makeMonster('boss_area_10', '永冬君王・艾瑞斯', 'area_boss', 94, {
    bodyColor: '#0ea5e9',
    accentColor: '#bae6fd',
    isUndead: true,
    element: 'water',
    bossSkills: ['永冬審判', '極寒領域'],
    drops: [{ itemId: 'qst_winter_core', chance: 1.0, minQty: 1, maxQty: 1 }]
  })
];

// 5 World Bosses (Single-player simulated)
export const WORLD_BOSSES: MonsterDefinition[] = [
  makeMonster('boss_world_01', '世界BOSS・紅蓮魔龍巴哈姆特', 'world_boss', 55, { bodyColor: '#991b1b', accentColor: '#facc15', element: 'fire', bossSkills: ['紅蓮核爆', '滅世龍嘯'] }),
  makeMonster('boss_world_02', '世界BOSS・冥界死神阿努比斯', 'world_boss', 68, { bodyColor: '#1e1b4b', accentColor: '#a855f7', isUndead: true, element: 'dark', bossSkills: ['靈魂收割', '冥界審判'] }),
  makeMonster('boss_world_03', '世界BOSS・蒼穹雷帝宙斯幻影', 'world_boss', 78, { bodyColor: '#1d4ed8', accentColor: '#fde047', element: 'wind', bossSkills: ['天罰神雷', '風暴領域'] }),
  makeMonster('boss_world_04', '世界BOSS・深淵魔王路西法', 'world_boss', 89, { bodyColor: '#4c0519', accentColor: '#f43f5e', element: 'dark', bossSkills: ['墮落聖焰', '深淵吞噬'] }),
  makeMonster('boss_world_05', '世界BOSS・創世古龍提亞馬特', 'world_boss', 97, { bodyColor: '#7e22ce', accentColor: '#fef08a', element: 'holy', bossSkills: ['創世吐息', '星辰隕落'] })
];

// 5 Hidden Bosses
export const HIDDEN_BOSSES: MonsterDefinition[] = [
  makeMonster('boss_hidden_01', '隱藏BOSS・迷霧幽靈船長', 'hidden_boss', 40, { bodyColor: '#0f766e', accentColor: '#5eead4', isUndead: true, bossSkills: ['幽靈砲擊', '詛咒之錨'] }),
  makeMonster('boss_hidden_02', '隱藏BOSS・無名劍聖殘影', 'hidden_boss', 62, { bodyColor: '#334155', accentColor: '#f8fafc', bossSkills: ['一閃', '無想劍陣'] }),
  makeMonster('boss_hidden_03', '隱藏BOSS・遠古黃金龍帝', 'hidden_boss', 76, { bodyColor: '#ca8a04', accentColor: '#fef08a', element: 'fire', bossSkills: ['黃金龍炎', '帝王威壓'] }),
  makeMonster('boss_hidden_04', '隱藏BOSS・極寒魔女芙蕾雅', 'hidden_boss', 91, { bodyColor: '#0284c7', accentColor: '#f0abfc', element: 'water', bossSkills: ['冰封萬里', '永恆凍土'] }),
  makeMonster('boss_hidden_05', '隱藏BOSS・混沌虛無神', 'hidden_boss', 99, { bodyColor: '#18181b', accentColor: '#f43f5e', element: 'dark', bossSkills: ['虛無抹殺', '混沌終章'] })
];

export const ALL_MONSTERS: MonsterDefinition[] = [
  ...NORMAL_MONSTERS,
  ...ELITE_MONSTERS,
  ...AREA_BOSSES,
  ...WORLD_BOSSES,
  ...HIDDEN_BOSSES
];
