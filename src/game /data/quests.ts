import { QuestDefinition } from '../core/types';

export const QUESTS: QuestDefinition[] = [
  // === 主線任務 ===
  {
    id: 'q_main_01',
    type: 'main',
    title: '初入傳說之地',
    description: '在晨曦新手村擊敗 5 隻怪物，熟悉基礎戰鬥節奏。',
    requiredLevel: 1,
    objectiveType: 'kill_any',
    targetCount: 5,
    rewards: { exp: 220, gold: 500, diamonds: 50, itemIds: ['pot_hp_small', 'scr_weapon'] }
  },
  {
    id: 'q_main_02',
    type: 'main',
    title: '鍛造與強化之道',
    description: '使用強化卷軸成功強化任意裝備 1 次。',
    requiredLevel: 3,
    objectiveType: 'enhance_item',
    targetCount: 1,
    rewards: { exp: 400, gold: 1000, diamonds: 80, itemIds: ['scr_armor'] }
  },
  {
    id: 'q_main_03',
    type: 'main',
    title: '翡翠狼王的威脅',
    description: '前往翡翠平原討伐區域 BOSS「翡翠狼王・芬里爾」。',
    requiredLevel: 8,
    objectiveType: 'kill_monster',
    targetId: 'boss_area_01',
    targetCount: 1,
    rewards: { exp: 2500, gold: 4500, diamonds: 150, itemIds: ['scr_weapon_blessed'] }
  },
  {
    id: 'q_main_04',
    type: 'main',
    title: '踏入高階試煉',
    description: '將角色等級提升至 50 級，準備迎接自由配點與傳承考驗。',
    requiredLevel: 20,
    objectiveType: 'reach_level',
    targetCount: 50,
    rewards: { exp: 15000, gold: 25000, diamonds: 300, itemIds: ['scr_armor_blessed'] }
  },

  // === 支線 & BOSS & 隱藏任務 ===
  {
    id: 'q_side_01',
    type: 'side',
    title: '召喚夥伴的契約',
    description: '進行 1 次魔法娃娃或變身召喚，體驗收藏加成。',
    requiredLevel: 1,
    objectiveType: 'gacha_pull',
    targetCount: 1,
    rewards: { exp: 300, gold: 800, diamonds: 60 }
  },
  {
    id: 'q_boss_01',
    type: 'boss',
    title: '屠龍者的榮耀',
    description: '擊敗赤岩炎龍・伊格尼斯，證明你的實力。',
    requiredLevel: 25,
    objectiveType: 'kill_monster',
    targetId: 'boss_area_03',
    targetCount: 1,
    rewards: { exp: 12000, gold: 18000, diamonds: 200, itemIds: ['col_ancient_emblem'] }
  },
  {
    id: 'q_hidden_01',
    type: 'hidden',
    title: '虛無神域的挑戰書',
    description: '討伐任意世界BOSS或隱藏BOSS 1 次。',
    requiredLevel: 55,
    objectiveType: 'kill_boss',
    targetCount: 1,
    rewards: { exp: 50000, gold: 60000, diamonds: 500, unlockTitle: '破界傳說' }
  },

  // === 聖騎士專屬 52 級原創劇情：永冬君王的傳承 ===
  {
    id: 'q_class_paladin_frost',
    type: 'class',
    title: '永冬君王的傳承',
    description: '聖騎士 52 級專屬劇情：討伐「永冬君王・艾瑞斯」或累計擊殺 30 隻怪物喚醒永冬冰霜之力，獲得永冬君王套裝、凜霜聖劍與冰霜傳承技能。',
    requiredLevel: 52,
    requiredClass: 'paladin',
    objectiveType: 'kill_any',
    targetCount: 30,
    rewards: {
      exp: 60000,
      gold: 50000,
      diamonds: 400,
      itemIds: [
        'wpn_frost_holy_sword',
        'arm_winter_king_helm',
        'arm_winter_king_plate',
        'arm_winter_king_cloak',
        'arm_winter_king_gloves',
        'arm_winter_king_boots',
        'arm_winter_king_shield'
      ],
      unlockSkillId: 'pal_frost_legacy',
      unlockTitle: '永冬傳承者'
    }
  },

  // === 成就任務 ===
  {
    id: 'q_ach_01',
    type: 'achievement',
    title: '百戰勇者',
    description: '累計擊殺 100 隻怪物。',
    requiredLevel: 1,
    objectiveType: 'kill_any',
    targetCount: 100,
    rewards: { exp: 3500, gold: 5000, diamonds: 150, unlockTitle: '百戰勇者' }
  },
  {
    id: 'q_ach_02',
    type: 'achievement',
    title: '巔峰九十九',
    description: '角色達到最高等級 99 級，解鎖轉生資格。',
    requiredLevel: 1,
    objectiveType: 'reach_level',
    targetCount: 99,
    rewards: { exp: 0, gold: 100000, diamonds: 1000, unlockTitle: '傳說繼承者' }
  },

  // === 每日任務 10 項 (每項 20 鑽石，全數完成額外 +100 鑽石 = 每日最高 300 鑽石) ===
  { id: 'q_daily_01', type: 'daily', title: '每日狩獵 I', description: '今日擊殺 10 隻怪物。', requiredLevel: 1, objectiveType: 'kill_any', targetCount: 10, rewards: { exp: 300, gold: 500, diamonds: 20 } },
  { id: 'q_daily_02', type: 'daily', title: '每日狩獵 II', description: '今日擊殺 25 隻怪物。', requiredLevel: 1, objectiveType: 'kill_any', targetCount: 25, rewards: { exp: 600, gold: 900, diamonds: 20 } },
  { id: 'q_daily_03', type: 'daily', title: '每日狩獵 III', description: '今日擊殺 50 隻怪物。', requiredLevel: 1, objectiveType: 'kill_any', targetCount: 50, rewards: { exp: 1200, gold: 1500, diamonds: 20 } },
  { id: 'q_daily_04', type: 'daily', title: '每日狩獵 IV', description: '今日擊殺 80 隻怪物。', requiredLevel: 1, objectiveType: 'kill_any', targetCount: 80, rewards: { exp: 1800, gold: 2200, diamonds: 20 } },
  { id: 'q_daily_05', type: 'daily', title: '每日BOSS討伐', description: '今日擊殺 1 隻 BOSS 或菁英怪物。', requiredLevel: 1, objectiveType: 'kill_boss', targetCount: 1, rewards: { exp: 1500, gold: 2000, diamonds: 20 } },
  { id: 'q_daily_06', type: 'daily', title: '每日召喚試煉', description: '今日進行 1 次魔法娃娃或變身召喚。', requiredLevel: 1, objectiveType: 'gacha_pull', targetCount: 1, rewards: { exp: 500, gold: 800, diamonds: 20 } },
  { id: 'q_daily_07', type: 'daily', title: '每日精煉裝備', description: '今日嘗試強化裝備 1 次。', requiredLevel: 1, objectiveType: 'enhance_item', targetCount: 1, rewards: { exp: 500, gold: 800, diamonds: 20 } },
  { id: 'q_daily_08', type: 'daily', title: '每日地圖巡禮', description: '今日切換或探索任意地圖 1 次。', requiredLevel: 1, objectiveType: 'visit_map', targetCount: 1, rewards: { exp: 400, gold: 600, diamonds: 20 } },
  { id: 'q_daily_09', type: 'daily', title: '每日百斬鍛鍊', description: '今日擊殺 100 隻怪物。', requiredLevel: 1, objectiveType: 'kill_any', targetCount: 100, rewards: { exp: 2400, gold: 3000, diamonds: 20 } },
  { id: 'q_daily_10', type: 'daily', title: '每日傳說堅持', description: '今日擊殺 120 隻怪物。', requiredLevel: 1, objectiveType: 'kill_any', targetCount: 120, rewards: { exp: 3000, gold: 4000, diamonds: 20 } }
];
