import { ClassId, ElementType, SkillDefinition } from '../core/types';

interface SkillSeed {
  id: string;
  name: string;
  desc: string;
  type: 'active' | 'passive';
  lv: number;
  mp: number;
  cd: number;
  range: number;
  aoe: number;
  mult: number;
  heal: number;
  el: ElementType;
  color: string;
  status?: SkillDefinition['statusEffect'];
  isFrostLegacy?: boolean;
}

function buildClassSkills(classId: ClassId, seeds: SkillSeed[]): SkillDefinition[] {
  return seeds.map((s) => ({
    id: s.id,
    classId,
    name: s.name,
    description: s.desc,
    type: s.type,
    unlockLevel: s.lv,
    mpCost: s.mp,
    cooldownMs: s.cd,
    range: s.range,
    aoeRadius: s.aoe,
    damageMultiplier: s.mult,
    healAmount: s.heal,
    element: s.el,
    statusEffect: s.status,
    vfxColor: s.color,
    isFrostLegacy: s.isFrostLegacy
  }));
}

export const SKILLS: SkillDefinition[] = [
  // 1. 騎士 (15 skills)
  ...buildClassSkills('knight', [
    { id: 'knt_slash', name: '重擊斬', desc: '凝聚力量劈砍單一目標，造成145%物理傷害。', type: 'active', lv: 1, mp: 8, cd: 2200, range: 75, aoe: 0, mult: 1.45, heal: 0, el: 'none', color: '#ef4444' },
    { id: 'knt_shield_bash', name: '盾擊衝撞', desc: '以重盾撞擊敵人，造成125%傷害並有高機率暈眩2秒。', type: 'active', lv: 3, mp: 14, cd: 5500, range: 80, aoe: 0, mult: 1.25, heal: 0, el: 'none', color: '#f59e0b', status: { type: 'stun', durationMs: 2000, power: 1 } },
    { id: 'knt_iron_skin', name: '鋼鐵意志', desc: '被動：永久提升物理防禦15%與最大HP 8%。', type: 'passive', lv: 5, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#94a3b8' },
    { id: 'knt_war_cry', name: '戰吼震懾', desc: '發出戰吼提升自身攻擊力20%，持續12秒。', type: 'active', lv: 8, mp: 20, cd: 16000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#f97316', status: { type: 'atk_buff', durationMs: 12000, power: 20 } },
    { id: 'knt_counter', name: '反擊屏障', desc: '架起反擊姿態8秒，防禦提升25%並反彈近戰傷害。', type: 'active', lv: 12, mp: 24, cd: 15000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#eab308', status: { type: 'counter', durationMs: 8000, power: 35 } },
    { id: 'knt_whirlwind', name: '旋風烈斬', desc: '揮舞劍氣橫掃周圍敵人，造成165%範圍物理傷害。', type: 'active', lv: 16, mp: 22, cd: 6000, range: 85, aoe: 110, mult: 1.65, heal: 0, el: 'none', color: '#dc2626' },
    { id: 'knt_vitality', name: '生命強化', desc: '被動：大幅提升體質與生命回復效率，最大HP +15%。', type: 'passive', lv: 20, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#22c55e' },
    { id: 'knt_charge', name: '疾風突襲', desc: '衝鋒斬擊目標，造成190%傷害並短暫緩速。', type: 'active', lv: 24, mp: 25, cd: 7000, range: 150, aoe: 0, mult: 1.9, heal: 0, el: 'none', color: '#fb7185', status: { type: 'slow', durationMs: 2500, power: 30 } },
    { id: 'knt_guard_aura', name: '守護光環', desc: '展開防禦光環，物理防禦與魔法防禦提升30%，持續15秒。', type: 'active', lv: 28, mp: 30, cd: 20000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#60a5fa', status: { type: 'def_buff', durationMs: 15000, power: 30 } },
    { id: 'knt_crush', name: '碎甲重劈', desc: '強力劈砍無視部分防禦，造成225%物理傷害。', type: 'active', lv: 34, mp: 28, cd: 7500, range: 80, aoe: 0, mult: 2.25, heal: 0, el: 'none', color: '#b91c1c' },
    { id: 'knt_sword_mastery', name: '劍術大師', desc: '被動：裝備劍類武器時物理攻擊+12%、命中+10。', type: 'passive', lv: 40, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#fbbf24' },
    { id: 'knt_shockwave', name: '大地裂斬', desc: '猛擊地面引發震盪波，對範圍敵人造成240%傷害並暈眩1.5秒。', type: 'active', lv: 46, mp: 36, cd: 10000, range: 95, aoe: 130, mult: 2.4, heal: 0, el: 'earth', color: '#d97706', status: { type: 'stun', durationMs: 1500, power: 1 } },
    { id: 'knt_blood_oath', name: '血戰誓約', desc: '恢復自身生命180點並提高攻擊力25%，持續10秒。', type: 'active', lv: 52, mp: 38, cd: 18000, range: 0, aoe: 0, mult: 0, heal: 180, el: 'none', color: '#ef4444', status: { type: 'atk_buff', durationMs: 10000, power: 25 } },
    { id: 'knt_unyielding', name: '不屈之軀', desc: '被動：暴擊抗性提升且防禦+20、最大HP +18%。', type: 'passive', lv: 60, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#cbd5e1' },
    { id: 'knt_titan_execution', name: '泰坦絕殺陣', desc: '騎士終極奧義，連續劍氣爆發造成340%範圍毀滅傷害。', type: 'active', lv: 70, mp: 55, cd: 14000, range: 95, aoe: 150, mult: 3.4, heal: 0, el: 'none', color: '#f43f5e' }
  ]),

  // 2. 精靈 (15 skills)
  ...buildClassSkills('elf', [
    { id: 'elf_triple_arrow', name: '三重矢', desc: '迅速射出三支連矢，總計造成150%遠程物理傷害。', type: 'active', lv: 1, mp: 10, cd: 2000, range: 240, aoe: 0, mult: 1.5, heal: 0, el: 'wind', color: '#4ade80' },
    { id: 'elf_wind_walk', name: '風之疾走', desc: '召喚風精靈祝福，攻速與移動速度提升20%，持續15秒。', type: 'active', lv: 4, mp: 16, cd: 18000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'wind', color: '#86efac', status: { type: 'atk_buff', durationMs: 15000, power: 18 } },
    { id: 'elf_eagle_eye', name: '鷹眼專注', desc: '被動：永久提升命中率+15與暴擊率+6%。', type: 'passive', lv: 6, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'wind', color: '#a3e635' },
    { id: 'elf_fire_arrow', name: '烈焰箭', desc: '附魔火元素的火箭，造成175%火屬性傷害並附帶灼燒。', type: 'active', lv: 10, mp: 16, cd: 4500, range: 240, aoe: 0, mult: 1.75, heal: 0, el: 'fire', color: '#f97316', status: { type: 'burn', durationMs: 4000, power: 25 } },
    { id: 'elf_frost_arrow', name: '寒冰箭', desc: '凝結水元素射擊，造成165%水屬性傷害並緩速3秒。', type: 'active', lv: 14, mp: 18, cd: 5500, range: 240, aoe: 0, mult: 1.65, heal: 0, el: 'water', color: '#38bdf8', status: { type: 'slow', durationMs: 3000, power: 35 } },
    { id: 'elf_nature_heal', name: '自然之癒', desc: '借助森林生命力恢復自身140點HP。', type: 'active', lv: 18, mp: 22, cd: 10000, range: 0, aoe: 0, mult: 0, heal: 140, el: 'earth', color: '#22c55e' },
    { id: 'elf_arrow_rain', name: '流星箭雨', desc: '向目標區域傾瀉箭雨，造成185%範圍傷害。', type: 'active', lv: 22, mp: 26, cd: 6500, range: 230, aoe: 130, mult: 1.85, heal: 0, el: 'wind', color: '#bef264' },
    { id: 'elf_elemental_resist', name: '元素庇護', desc: '被動：全元素抗性與魔法防禦提升20%。', type: 'passive', lv: 26, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#2dd4bf' },
    { id: 'elf_earth_bind', name: '大地纏繞', desc: '召喚藤蔓束縛敵人，造成170%地屬性傷害並暈眩1.8秒。', type: 'active', lv: 30, mp: 24, cd: 8500, range: 220, aoe: 90, mult: 1.7, heal: 0, el: 'earth', color: '#84cc16', status: { type: 'stun', durationMs: 1800, power: 1 } },
    { id: 'elf_storm_shot', name: '暴風神射', desc: '聚風貫穿目標，造成235%風屬性高爆擊射擊。', type: 'active', lv: 36, mp: 28, cd: 6000, range: 260, aoe: 0, mult: 2.35, heal: 0, el: 'wind', color: '#34d399' },
    { id: 'elf_bow_mastery', name: '精靈箭術精通', desc: '被動：弓箭攻擊力+15%，攻擊速度+12%。', type: 'passive', lv: 42, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'wind', color: '#10b981' },
    { id: 'elf_aqua_barrier', name: '水靈護壁', desc: '召喚水幕提升防禦28%，持續14秒。', type: 'active', lv: 48, mp: 30, cd: 18000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'water', color: '#0ea5e9', status: { type: 'def_buff', durationMs: 14000, power: 28 } },
    { id: 'elf_blaze_volley', name: '炎獄齊射', desc: '發射爆裂火矢，對範圍目標造成260%火屬性傷害。', type: 'active', lv: 55, mp: 38, cd: 9000, range: 240, aoe: 140, mult: 2.6, heal: 0, el: 'fire', color: '#fb923c' },
    { id: 'elf_soul_of_forest', name: '精靈王血脈', desc: '被動：敏捷+4、閃避+10%、暴擊傷害+25%。', type: 'passive', lv: 62, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'wind', color: '#4ade80' },
    { id: 'elf_celestial_tempest', name: '蒼穹星殞箭', desc: '引動四元素之力降下星箭風暴，造成350%範圍傷害。', type: 'active', lv: 70, mp: 55, cd: 13000, range: 260, aoe: 160, mult: 3.5, heal: 0, el: 'wind', color: '#a3e635' }
  ]),

  // 3. 法師 (15 skills)
  ...buildClassSkills('mage', [
    { id: 'mag_firebolt', name: '火焰箭', desc: '射出濃縮火球，造成155%火屬性魔法傷害。', type: 'active', lv: 1, mp: 10, cd: 1800, range: 230, aoe: 0, mult: 1.55, heal: 0, el: 'fire', color: '#f97316' },
    { id: 'mag_heal', name: '治癒術', desc: '以魔力治癒傷勢，立即恢復220點HP。', type: 'active', lv: 3, mp: 18, cd: 6000, range: 0, aoe: 0, mult: 0, heal: 220, el: 'holy', color: '#4ade80' },
    { id: 'mag_meditation', name: '冥想術', desc: '被動：大幅提升最大MP +18%與魔力回復效率。', type: 'passive', lv: 5, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#38bdf8' },
    { id: 'mag_ice_lance', name: '極寒冰槍', desc: '召喚冰槍貫穿敵人，造成185%冰屬性魔法傷害並緩速。', type: 'active', lv: 9, mp: 18, cd: 4200, range: 230, aoe: 0, mult: 1.85, heal: 0, el: 'water', color: '#60a5fa', status: { type: 'slow', durationMs: 3000, power: 40 } },
    { id: 'mag_fireball', name: '爆裂火球', desc: '投擲火球引爆目標區域，造成205%火屬性範圍傷害。', type: 'active', lv: 13, mp: 26, cd: 5500, range: 220, aoe: 120, mult: 2.05, heal: 0, el: 'fire', color: '#ef4444', status: { type: 'burn', durationMs: 4000, power: 30 } },
    { id: 'mag_mana_shield', name: '魔力護盾', desc: '構築魔法結界，防禦與魔防提升32%，持續15秒。', type: 'active', lv: 17, mp: 25, cd: 18000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#818cf8', status: { type: 'def_buff', durationMs: 15000, power: 32 } },
    { id: 'mag_lightning', name: '連鎖雷擊', desc: '釋放高壓雷電，造成215%風屬性魔法傷害並短暫麻痺。', type: 'active', lv: 21, mp: 28, cd: 6500, range: 220, aoe: 100, mult: 2.15, heal: 0, el: 'wind', color: '#facc15', status: { type: 'stun', durationMs: 1400, power: 1 } },
    { id: 'mag_arcane_wisdom', name: '奧術智慧', desc: '被動：魔法攻擊力+15%，魔法防禦+18。', type: 'passive', lv: 25, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#a78bfa' },
    { id: 'mag_blizzard', name: '暴風雪', desc: '降下冰霜風暴席捲戰場，造成240%範圍冰傷與緩速。', type: 'active', lv: 30, mp: 38, cd: 8500, range: 220, aoe: 150, mult: 2.4, heal: 0, el: 'water', color: '#38bdf8', status: { type: 'slow', durationMs: 3500, power: 45 } },
    { id: 'mag_greater_heal', name: '聖光大治癒', desc: '釋放強大治癒波動，立即恢復450點HP。', type: 'active', lv: 35, mp: 35, cd: 10000, range: 0, aoe: 0, mult: 0, heal: 450, el: 'holy', color: '#86efac' },
    { id: 'mag_mana_drain', name: '魔力汲取', desc: '被動：每次施放技能後回復少量魔力，魔法爆擊率+8%。', type: 'passive', lv: 40, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#22d3ee' },
    { id: 'mag_flame_pillar', name: '煉獄火柱', desc: '召喚灼熱火柱吞噬敵人，造成280%單體毀滅火傷。', type: 'active', lv: 46, mp: 42, cd: 8000, range: 220, aoe: 90, mult: 2.8, heal: 0, el: 'fire', color: '#fb7185' },
    { id: 'mag_arcane_amplify', name: '魔力增幅', desc: '激發潛在魔力，魔法攻擊提升30%，持續12秒。', type: 'active', lv: 52, mp: 36, cd: 18000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#c084fc', status: { type: 'atk_buff', durationMs: 12000, power: 30 } },
    { id: 'mag_elemental_master', name: '元素大宗師', desc: '被動：全魔法攻擊+20%，智力+4。', type: 'passive', lv: 60, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'none', color: '#60a5fa' },
    { id: 'mag_meteor', name: '隕石天降', desc: '召喚巨大隕石轟擊大地，造成380%超廣域毀滅魔法傷害。', type: 'active', lv: 70, mp: 68, cd: 14000, range: 240, aoe: 180, mult: 3.8, heal: 0, el: 'fire', color: '#f43f5e' }
  ]),

  // 4. 黑暗妖精 (15 skills)
  ...buildClassSkills('dark_elf', [
    { id: 'de_shadow_slash', name: '暗影雙斬', desc: '以雙刀高速連斬，造成155%物理傷害。', type: 'active', lv: 1, mp: 8, cd: 1800, range: 70, aoe: 0, mult: 1.55, heal: 0, el: 'dark', color: '#a855f7' },
    { id: 'de_venom_blade', name: '劇毒之刃', desc: '塗毒刀刃切開目標，造成140%傷害並使敵人持續中毒。', type: 'active', lv: 4, mp: 14, cd: 5000, range: 75, aoe: 0, mult: 1.4, heal: 0, el: 'dark', color: '#22c55e', status: { type: 'poison', durationMs: 5000, power: 30 } },
    { id: 'de_uncanny_dodge', name: '暗影閃避', desc: '被動：閃避率+12%，移動速度+10%。', type: 'passive', lv: 6, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'dark', color: '#c084fc' },
    { id: 'de_double_break', name: '雙重破壞', desc: '大幅提升暴擊率與暴擊傷害，持續12秒。', type: 'active', lv: 10, mp: 20, cd: 16000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'dark', color: '#e879f9', status: { type: 'atk_buff', durationMs: 12000, power: 25 } },
    { id: 'de_shadow_step', name: '影襲突刺', desc: '瞬步切入敵陣突刺，造成190%暗屬性物理傷害。', type: 'active', lv: 14, mp: 18, cd: 5000, range: 160, aoe: 0, mult: 1.9, heal: 0, el: 'dark', color: '#9333ea' },
    { id: 'de_crimson_lifesteal', name: '嗜血秘術', desc: '斬擊吸取生命，造成170%傷害並回復120點HP。', type: 'active', lv: 18, mp: 22, cd: 8000, range: 75, aoe: 0, mult: 1.7, heal: 120, el: 'dark', color: '#f43f5e' },
    { id: 'de_burning_spirit', name: '燃燒鬥志', desc: '被動：攻擊速度+15%，暴擊率+10%。', type: 'passive', lv: 22, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'fire', color: '#fb7185' },
    { id: 'de_phantom_blade', name: '幻影刀舞', desc: '高速旋轉雙刃斬擊周圍敵人，造成210%範圍傷害。', type: 'active', lv: 26, mp: 26, cd: 6500, range: 85, aoe: 115, mult: 2.1, heal: 0, el: 'dark', color: '#d946ef' },
    { id: 'de_shadow_fang', name: '暗影之牙', desc: '強化雙刃鋒利度，攻擊力提升28%，持續14秒。', type: 'active', lv: 32, mp: 26, cd: 17000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'dark', color: '#a855f7', status: { type: 'atk_buff', durationMs: 14000, power: 28 } },
    { id: 'de_fatal_strike', name: '致命處決', desc: '鎖定要害發動必殺一擊，造成260%高暴擊傷害。', type: 'active', lv: 38, mp: 30, cd: 7500, range: 75, aoe: 0, mult: 2.6, heal: 0, el: 'dark', color: '#e11d48' },
    { id: 'de_dual_mastery', name: '雙刀大師', desc: '被動：物理攻擊+14%，暴擊傷害+30%。', type: 'passive', lv: 44, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'dark', color: '#f472b6' },
    { id: 'de_veil_of_night', name: '黑夜帷幕', desc: '進入暗影護持，閃避與防禦提升25%，持續12秒。', type: 'active', lv: 50, mp: 32, cd: 18000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'dark', color: '#6366f1', status: { type: 'def_buff', durationMs: 12000, power: 25 } },
    { id: 'de_eclipse_slash', name: '蝕月連斬', desc: '連續五段暗影斬擊，對範圍造成285%傷害並暈眩1.2秒。', type: 'active', lv: 56, mp: 40, cd: 9500, range: 90, aoe: 120, mult: 2.85, heal: 0, el: 'dark', color: '#c026d3', status: { type: 'stun', durationMs: 1200, power: 1 } },
    { id: 'de_assassin_instinct', name: '刺客本能', desc: '被動：命中+15、吸血+4%、敏捷+4。', type: 'passive', lv: 63, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'dark', color: '#ec4899' },
    { id: 'de_abyss_judgment', name: '深淵終結斬', desc: '黑暗妖精終極奧義，撕裂空間造成360%範圍暴擊斬殺。', type: 'active', lv: 70, mp: 55, cd: 13000, range: 95, aoe: 145, mult: 3.6, heal: 0, el: 'dark', color: '#7e22ce' }
  ]),

  // 5. 聖騎士 (15 skills - original class)
  ...buildClassSkills('paladin', [
    { id: 'pal_holy_strike', name: '聖光懲擊', desc: '以神聖之力劈砍敵人，造成150%神聖傷害，對不死系額外提升。', type: 'active', lv: 1, mp: 10, cd: 2000, range: 75, aoe: 0, mult: 1.5, heal: 0, el: 'holy', color: '#fde047' },
    { id: 'pal_sacred_heal', name: '聖光撫慰', desc: '召喚聖光治癒自身，立即恢復200點HP並補充少量護盾。', type: 'active', lv: 3, mp: 18, cd: 6500, range: 0, aoe: 0, mult: 0, heal: 200, el: 'holy', color: '#fef08a' },
    { id: 'pal_holy_shield_mastery', name: '聖盾庇佑', desc: '被動：神聖護盾上限+15%，對不死系怪物傷害+25%。', type: 'passive', lv: 5, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'holy', color: '#bae6fd', status: { type: 'undead_bane', durationMs: 0, power: 25 } },
    { id: 'pal_divine_aegis', name: '神聖壁壘', desc: '強化防禦與護盾抗性，防禦力+28%，持續14秒。', type: 'active', lv: 9, mp: 22, cd: 16000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'holy', color: '#38bdf8', status: { type: 'def_buff', durationMs: 14000, power: 28 } },
    { id: 'pal_holy_counter', name: '聖光反擊', desc: '開啟神聖反擊力場10秒，反彈近戰傷害並震懾敵人。', type: 'active', lv: 13, mp: 24, cd: 15000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'holy', color: '#fbbf24', status: { type: 'counter', durationMs: 10000, power: 40 } },
    { id: 'pal_sanctuary_nova', name: '聖域審判', desc: '引爆神聖光環，對周圍敵人造成185%範圍神聖傷害。', type: 'active', lv: 18, mp: 26, cd: 6500, range: 90, aoe: 135, mult: 1.85, heal: 0, el: 'holy', color: '#facc15' },
    { id: 'pal_undead_purger', name: '淨化之誓', desc: '被動：對不死系傷害額外+30%，魔法防禦+15。', type: 'passive', lv: 22, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'holy', color: '#fde68a' },
    { id: 'pal_judgment_hammer', name: '審判聖錘', desc: '投擲光之聖錘重擊目標，造成210%傷害並暈眩1.8秒。', type: 'active', lv: 26, mp: 26, cd: 7500, range: 150, aoe: 0, mult: 2.1, heal: 0, el: 'holy', color: '#f59e0b', status: { type: 'stun', durationMs: 1800, power: 1 } },
    { id: 'pal_valor_aura', name: '英勇聖歌', desc: '激勵戰意，攻擊力與神聖傷害提升25%，持續14秒。', type: 'active', lv: 32, mp: 28, cd: 17000, range: 0, aoe: 0, mult: 0, heal: 0, el: 'holy', color: '#fef08a', status: { type: 'atk_buff', durationMs: 14000, power: 25 } },
    { id: 'pal_radiant_cleave', name: '輝光裂空斬', desc: '揮出神聖劍氣，造成245%範圍神聖傷害並治癒150點HP。', type: 'active', lv: 38, mp: 34, cd: 8000, range: 95, aoe: 120, mult: 2.45, heal: 150, el: 'holy', color: '#fcd34d' },
    { id: 'pal_sacred_vitality', name: '生命轉換', desc: '被動：將部分精神轉為生命與護盾韌性，最大HP +16%、WIS +3。', type: 'passive', lv: 44, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'holy', color: '#7dd3fc' },
    { id: 'pal_frost_legacy', name: '永冬冰霜傳承', desc: '52級傳承技能：解放極寒聖光，造成295%範圍冰聖雙屬性傷害並緩速，同時大幅強化護盾。', type: 'active', lv: 52, mp: 42, cd: 10000, range: 110, aoe: 150, mult: 2.95, heal: 120, el: 'holy', color: '#67e8f9', status: { type: 'slow', durationMs: 3500, power: 40 }, isFrostLegacy: true },
    { id: 'pal_heavenly_bastion', name: '天界聖盾陣', desc: '展開天界防護，防禦+35%且立即恢復350點HP。', type: 'active', lv: 58, mp: 45, cd: 18000, range: 0, aoe: 0, mult: 0, heal: 350, el: 'holy', color: '#38bdf8', status: { type: 'def_buff', durationMs: 15000, power: 35 } },
    { id: 'pal_immortal_faith', name: '不朽信仰', desc: '被動：神聖護盾上限額外+25%，傷害減免+8%。', type: 'passive', lv: 64, mp: 0, cd: 0, range: 0, aoe: 0, mult: 0, heal: 0, el: 'holy', color: '#e0f2fe' },
    { id: 'pal_seraphim_wrath', name: '熾天使天罰', desc: '聖騎士終極奧義，降下神聖光柱造成370%超範圍傷害並治療280點HP。', type: 'active', lv: 70, mp: 60, cd: 14000, range: 110, aoe: 170, mult: 3.7, heal: 280, el: 'holy', color: '#fef08a' }
  ])
];
