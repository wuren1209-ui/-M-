import { MapDefinition } from '../core/types';

const MAP_SPECS: Array<{
  id: string;
  name: string;
  desc: string;
  lv: number;
  ground: string;
  accent: string;
  tint: string;
  safe: boolean;
  eliteId?: string;
  bossId?: string;
  drops: string[];
}> = [
  { id: 'map_01', name: '晨曦新手村', desc: '冒險者出發的寧靜村莊，四周有溫和的史萊姆與野狼。', lv: 1, ground: '#2a4d34', accent: '#3c6e47', tint: '#ffffff', safe: true, drops: ['wpn_rusty_sword', 'eq_1_armor'] },
  { id: 'map_02', name: '翡翠平原', desc: '廣闊翠綠的草原，適合初階冒險者練功與熟悉戰鬥。', lv: 6, ground: '#2d5a3c', accent: '#448056', tint: '#ffffff', safe: true, eliteId: 'elt_01', bossId: 'boss_area_01', drops: ['wpn_steel_broadsword', 'eq_8_armor'] },
  { id: 'map_03', name: '迷霧森林', desc: '終年瀰漫薄霧的古老林地，藏有毒蜘蛛與樹妖。', lv: 12, ground: '#1f3d2b', accent: '#2e573e', tint: '#a7f3d0', safe: false, eliteId: 'elt_02', drops: ['wpn_wind_bow', 'eq_15_armor'] },
  { id: 'map_04', name: '古老礦坑', desc: '廢棄已久的秘銀礦道，地精與石魔盤踞其中。', lv: 18, ground: '#3b332b', accent: '#52463a', tint: '#fde68a', safe: false, eliteId: 'elt_03', bossId: 'boss_area_02', drops: ['wpn_crystal_wand', 'eq_22_armor'] },
  { id: 'map_05', name: '赤岩峽谷', desc: '熾熱紅岩構成的峽谷，火焰幼龍與蜥蜴人出沒。', lv: 24, ground: '#5c2b23', accent: '#7c3a2f', tint: '#fed7aa', safe: false, eliteId: 'elt_04', bossId: 'boss_area_03', drops: ['wpn_crimson_greatsword', 'eq_30_armor'] },
  { id: 'map_06', name: '遠古墓穴', desc: '沉睡著無數亡靈戰士的陰森墓地，聖騎士在此大顯神威。', lv: 30, ground: '#272936', accent: '#3a3e52', tint: '#c4b5fd', safe: false, eliteId: 'elt_05', bossId: 'boss_area_04', drops: ['wpn_sanctuary_sword', 'wpn_nightmare_dual'] },
  { id: 'map_07', name: '黑風山脈', desc: '強風呼嘯的險峻山嶺，雙足飛龍盤旋於天際。', lv: 36, ground: '#333b42', accent: '#48545e', tint: '#cbd5e1', safe: false, drops: ['eq_38_armor', 'wpn_azure_staff'] },
  { id: 'map_08', name: '獸人荒原', desc: '半獸人部落聚集的荒野，充滿野性與戰火。', lv: 42, ground: '#4a4629', accent: '#666038', tint: '#fef08a', safe: false, eliteId: 'elt_06', bossId: 'boss_area_05', drops: ['wpn_dragon_slayer', 'wpn_tempest_bow'] },
  { id: 'map_09', name: '幽暗沼澤', desc: '毒霧瀰漫的濕地，潛伏著九頭蛇與瘟疫怨靈。', lv: 48, ground: '#1f362c', accent: '#2c4d3e', tint: '#86efac', safe: false, eliteId: 'elt_07', bossId: 'boss_hidden_01', drops: ['wpn_eclipse_blades', 'eq_46_armor'] },
  { id: 'map_10', name: '深海遺跡', desc: '沉沒海底的古代神殿，閃爍著蔚藍水光。', lv: 54, ground: '#163854', accent: '#1e4e75', tint: '#7dd3fc', safe: false, eliteId: 'elt_08', bossId: 'boss_area_06', drops: ['eq_46_weapon', 'eq_55_helmet'] },
  { id: 'map_11', name: '破碎沙漠', desc: '烈日炙烤的黃金沙海，埋藏古代法老寶藏。', lv: 60, ground: '#6b5327', accent: '#8c6d33', tint: '#fde68a', safe: false, eliteId: 'elt_09', bossId: 'boss_world_01', drops: ['eq_55_armor', 'wpn_archmage_rod'] },
  { id: 'map_12', name: '鏡影森林', desc: '如夢似幻的紫夜林地，幻象與真實交錯。', lv: 66, ground: '#2a244f', accent: '#3d3470', tint: '#e9d5ff', safe: false, eliteId: 'elt_10', bossId: 'boss_area_07', drops: ['wpn_celestial_bow', 'eq_65_armor'] },
  { id: 'map_13', name: '地底湖', desc: '散發螢光的地下水晶湖泊，迴盪神秘水流聲。', lv: 72, ground: '#132a42', accent: '#1c3e61', tint: '#67e8f9', safe: false, bossId: 'boss_world_02', drops: ['wpn_eternity_staff', 'eq_65_weapon'] },
  { id: 'map_14', name: '冰霜雪原', desc: '終年暴雪的極北凍土，冰狼與寒霜巨人橫行。', lv: 78, ground: '#3e5c76', accent: '#5a7f9e', tint: '#e0f2fe', safe: false, eliteId: 'elt_11', bossId: 'boss_area_08', drops: ['wpn_sovereign_blade', 'eq_75_armor'] },
  { id: 'map_15', name: '深淵洞窟', desc: '通往魔界的裂隙，充斥炙熱與黑暗魔氣。', lv: 82, ground: '#361923', accent: '#4d2332', tint: '#fda4af', safe: false, eliteId: 'elt_12', bossId: 'boss_world_03', drops: ['wpn_abyss_fangs', 'eq_75_weapon'] },
  { id: 'map_16', name: '魔族神殿', desc: '魔族祭司舉行儀式的宏偉黑曜石神殿。', lv: 85, ground: '#2b1636', accent: '#402152', tint: '#f0abfc', safe: false, bossId: 'boss_area_09', drops: ['eq_85_armor', 'scr_weapon_blessed'] },
  { id: 'map_17', name: '黑暗城堡', desc: '魔王軍團鎮守的鐵血要塞，危機四伏。', lv: 88, ground: '#1f1f26', accent: '#32323d', tint: '#fca5a5', safe: false, eliteId: 'elt_13', bossId: 'boss_world_04', drops: ['eq_85_weapon', 'col_ancient_emblem'] },
  { id: 'map_18', name: '永冬王座', desc: '永冬君王艾瑞斯的極寒聖殿，聖騎士傳承試煉之地。', lv: 91, ground: '#173753', accent: '#255580', tint: '#bae6fd', safe: false, eliteId: 'elt_14', bossId: 'boss_area_10', drops: ['wpn_frost_holy_sword', 'arm_winter_king_plate', 'qst_winter_core'] },
  { id: 'map_19', name: '混沌領域', desc: '空間法則崩解的異界戰場，強者雲集。', lv: 94, ground: '#2d1140', accent: '#441a61', tint: '#f9a8d4', safe: false, bossId: 'boss_hidden_04', drops: ['eq_92_armor', 'wpn_mythic_shadow_reaper'] },
  { id: 'map_20', name: '最終試煉之地', desc: '傳說繼承者的終極巔峰戰場，創世古龍與神話裝備的誕生地。', lv: 97, ground: '#3b1522', accent: '#592033', tint: '#fef08a', safe: false, eliteId: 'elt_15', bossId: 'boss_world_05', drops: ['wpn_mythic_excalibur', 'wpn_mythic_worldtree_bow', 'wpn_mythic_astral_staff', 'eq_92_weapon'] }
];

export const ALL_MAPS: MapDefinition[] = MAP_SPECS.map((spec, idx) => {
  const m1 = `mob_${String(idx * 3 + 1).padStart(2, '0')}`;
  const m2 = `mob_${String(idx * 3 + 2).padStart(2, '0')}`;
  const m3 = `mob_${String(idx * 3 + 3).padStart(2, '0')}`;

  const spawns: MapDefinition['monsterSpawns'] = [
    { monsterId: m1, count: 5 },
    { monsterId: m2, count: 4 },
    { monsterId: m3, count: 4 }
  ];
  if (spec.eliteId) spawns.push({ monsterId: spec.eliteId, count: 1 });
  if (spec.bossId) spawns.push({ monsterId: spec.bossId, count: 1 });

  const portals: MapDefinition['portals'] = [];
  if (idx > 0) {
    portals.push({
      targetMapId: MAP_SPECS[idx - 1].id,
      label: `前往 ${MAP_SPECS[idx - 1].name}`,
      x: 4,
      y: 12,
      targetX: 20,
      targetY: 12
    });
  }
  if (idx < MAP_SPECS.length - 1) {
    portals.push({
      targetMapId: MAP_SPECS[idx + 1].id,
      label: `前往 ${MAP_SPECS[idx + 1].name}`,
      x: 22,
      y: 12,
      targetX: 6,
      targetY: 12
    });
  }

  return {
    id: spec.id,
    index: idx + 1,
    name: spec.name,
    description: spec.desc,
    recommendedLevel: spec.lv,
    widthTiles: 26,
    heightTiles: 24,
    groundColor: spec.ground,
    groundAccent: spec.accent,
    ambientTint: spec.tint,
    hasSafeZone: spec.safe,
    safeZoneRadiusTiles: spec.safe ? 4 : 0,
    spawnX: 12,
    spawnY: 12,
    monsterSpawns: spawns,
    portals,
    exclusiveDropIds: spec.drops
  };
});
