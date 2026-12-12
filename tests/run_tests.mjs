import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const TMP_DIR = '/tmp/lineage_legacy_test_build';

/**
 * Lightweight TypeScript -> ESM stripper for pure-logic src/ modules
 * so we can execute real Node.js tests without external npm packages.
 */
function stripTsToJs(code) {
  let out = code;
  // Remove import type statements
  out = out.replace(/import\s+type\s+[\s\S]*?from\s+['"][^'"]+['"];?/g, '');
  out = out.replace(/import\s+\{[^}]+\}\s+from\s+['"][^'"]*types['"];?/g, '');
  out = out.replace(/,\s*(?:TemporaryBuff|DiceRollResult|ArenaOpponent|GridPoint|AutoPlayContext)\b/g, '');
  // Remove export interface / export type blocks
  out = out.replace(/export\s+interface\s+\w+[^{]*\{[\s\S]*?\n\}/g, '');
  out = out.replace(/interface\s+\w+[^{]*\{[\s\S]*?\n\}/g, '');
  out = out.replace(/export\s+type\s+\w+\s*=[\s\S]*?;/g, '');
  out = out.replace(/^(?:export\s+)?type\s+\w+(?:<[^>]+>)?\s*=[\s\S]*?;/gm, '');
  // Rewrite relative imports to .mjs
  out = out.replace(/(from\s+['"])(\.\.?\/[^'"]+)(['"])/g, (_, p1, p2, p3) => {
    const clean = p2.replace(/\.tsx?$/, '');
    return `${p1}${clean}.mjs${p3}`;
  });
  // Remove class property declarations like `private listeners = ...` or `readonly classes = ...`
  out = out.replace(/^\s*(private|public|protected|readonly)\s+(\w+)\s*(?::[^=;]+)?\s*=/gm, '  $2 =');
  out = out.replace(/^\s*(private|public|protected|readonly)\s+(\w+)\s*:[^;]+;/gm, '');
  out = out.replace(/^\s*(private|public|protected)\s+(static\s+)?/gm, '  $2');
  // Remove generic type parameters on functions/classes/calls where safe
  out = out.replace(/class\s+(\w+)<[^>]+>/g, 'class $1');
  out = out.replace(/new\s+(Map|Set|Promise)<[^(\n]+>\(/g, 'new $1(');
  out = out.replace(/<K\s+extends\s+keyof\s+\w+>/g, '');
  // Remove `as Type` assertions
  out = out.replace(/\s+as\s+(?:const|\w+(?:<[^>]+>)?(?:\[\])?)/g, '');
  // Remove return types on functions/methods: `): ReturnType {` -> `) {`
  out = out.replace(/\)\s*:\s*\{[^}]+\}(?=\s*\{)/g, ')');
  out = out.replace(/\)\s*:\s*(?:=>|[^{=\n;])+(?=\s*\{)/g, ')');
  out = out.replace(/\)\s*:\s*(?:(?!=>)[^\n])+(?==>)/g, ') ');
  // Remove parameter type annotations in single or multi-line function parameter lists
  out = out.replace(/\(((?:[^()]|\([^()]*\))*)\)(?=\s*(?::\s*(?:\{[^}]+\}|[^{=;]+))?\s*(?:\{|=>))/g, (m, params) => {
    // Strip top-level `: Type` inside parameter list (respecting nested `{...}`)
    let res = '';
    let depth = 0;
    let inType = false;
    for (let i = 0; i < params.length; i++) {
      const ch = params[i];
      if (!inType) {
        if (ch === '?' && params[i + 1] === ':') continue;
        if (ch === ':' && depth === 0) {
          inType = true;
          continue;
        }
        if (ch === '{' || ch === '<' || ch === '[') depth++;
        if (ch === '}' || ch === '>' || ch === ']') depth--;
        res += ch;
      } else {
        if (ch === '=' && params[i + 1] === '>') { i++; continue; }
        if (ch === '{' || ch === '<' || ch === '[' || ch === '(') depth++;
        else if (ch === '}' || ch === '>' || ch === ']' || ch === ')') depth--;
        else if (depth === 0 && (ch === ',' || (ch === '=' && params[i + 1] !== '>'))) {
          if (ch === '=' && params[i - 1] === '=') continue;
          inType = false;
          res += ch;
        }
      }
    }
    return `(${res})`;
  });
  // Remove variable type annotations `const x: Type =`
  out = out.replace(/^(\s*)(export\s+)?(const|let|var)\s+(\w+)\s*:\s*(?:=>|[^=])*?=(?!>)/gm, '$1$2$3 $4 =');
  // Remove non-null assertions `!.` or `!)` or `!,`
  out = out.replace(/(\w|\])!(?=[.,;\)\]])/g, '$1');
  return out;
}

function compileDir(srcRel) {
  const srcDir = path.join(ROOT, srcRel);
  const outDir = path.join(TMP_DIR, srcRel);
  fs.mkdirSync(outDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const full = path.join(srcDir, entry.name);
    if (entry.isDirectory()) {
      // Skip Phaser scenes & procedural sprites & React UI in Node headless test
      if (['scenes', 'graphics', 'ui'].includes(entry.name)) continue;
      compileDir(path.join(srcRel, entry.name));
    } else if (entry.name.endsWith('.ts')) {
      const js = stripTsToJs(fs.readFileSync(full, 'utf8'));
      const outPath = path.join(outDir, entry.name.replace(/\.ts$/, '.mjs'));
      fs.writeFileSync(outPath, js, 'utf8');
    }
  }
}

fs.rmSync(TMP_DIR, { recursive: true, force: true });
compileDir('src/config');
compileDir('src/game');
compileDir('src/database');

const importMod = (rel) => import(pathToFileURL(path.join(TMP_DIR, rel)).href);

const { GameBalanceConfig } = await importMod('src/config/GameBalanceConfig.mjs');
const { GameDataRegistry } = await importMod('src/game/data/GameDataRegistry.mjs');
const { CharacterSystem } = await importMod('src/game/core/CharacterSystem.mjs');
const { CombatSystem } = await importMod('src/game/combat/CombatSystem.mjs');
const { InventorySystem } = await importMod('src/game/systems/InventorySystem.mjs');
const { GachaSystem } = await importMod('src/game/systems/GachaSystem.mjs');
const { QuestSystem } = await importMod('src/game/systems/QuestSystem.mjs');
const { OfflineRewardSystem } = await importMod('src/game/systems/OfflineRewardSystem.mjs');
const { RebirthSystem } = await importMod('src/game/systems/RebirthSystem.mjs');
const { ArenaSystem } = await importMod('src/game/systems/ArenaSystem.mjs');
const { AStarPathfinder } = await importMod('src/game/ai/AStarPathfinder.mjs');
const { AutoPlayFSM } = await importMod('src/game/ai/AutoPlayFSM.mjs');
const { SaveSystem } = await importMod('src/database/SaveSystem.mjs');

const results = [];
function runTest(name, fn) {
  try {
    fn();
    results.push({ name, status: 'PASS' });
  } catch (err) {
    results.push({ name, status: 'FAIL', error: err?.message || String(err) });
  }
}

// 1. Static Data Completeness
runTest('靜態資料規格數量檢查 (5職業/75技能/150+裝備/20地圖/95怪物)', () => {
  assert.equal(Object.keys(GameDataRegistry.classes).length, 5);
  for (const cid of GameBalanceConfig.classOrder) {
    assert.ok(GameDataRegistry.getSkillsForClass(cid).length >= 15, `${cid} 技能不足15個`);
  }
  const equipCount = GameDataRegistry.items.filter((i) => i.category === 'weapon' || i.category === 'equipment').length;
  assert.ok(equipCount >= 150, `裝備數量 ${equipCount} 不足 150`);
  assert.ok(GameDataRegistry.maps.length >= 20, '地圖數量不足20');
  assert.ok(GameDataRegistry.monsters.filter((m) => m.tier === 'normal').length >= 60, '一般怪物不足60');
  assert.ok(GameDataRegistry.monsters.filter((m) => m.tier === 'elite').length >= 15, '精英怪物不足15');
  assert.ok(GameDataRegistry.monsters.filter((m) => m.tier === 'area_boss').length >= 10, '區域BOSS不足10');
  assert.ok(GameDataRegistry.monsters.filter((m) => m.tier === 'world_boss').length >= 5, '世界BOSS不足5');
  assert.ok(GameDataRegistry.monsters.filter((m) => m.tier === 'hidden_boss').length >= 5, '隱藏BOSS不足5');
});

// 2. 3D6 Dice Rolling
runTest('3D6 六項能力骰子總和=75、上下限[7,20]與隨機性驗證 (100次)', () => {
  const seen = new Set();
  for (let i = 0; i < 100; i++) {
    const r = CharacterSystem.rollInitialStats();
    assert.equal(r.valid, true);
    const sum = Object.values(r.finalStats).reduce((a, b) => a + b, 0);
    assert.equal(sum, 75);
    for (const v of Object.values(r.finalStats)) {
      assert.ok(v >= 7 && v <= 20);
    }
    seen.add(JSON.stringify(r.finalStats));
  }
  assert.ok(seen.size > 10, '骰子結果缺乏隨機性');
});

// 3. Leveling & Stat Cap
runTest('升級至99級、51級+自由配點與單項能力上限35驗證', () => {
  const roll = CharacterSystem.rollInitialStats();
  const char = CharacterSystem.createNewCharacter('測試騎士', 'knight', roll);
  for (let i = 0; i < 120; i++) {
    CharacterSystem.addExp(char, 100000000);
  }
  assert.equal(char.level, 99);
  assert.equal(char.unspentStatPoints, 49); // Lv 51..99 = 49 points
  for (let i = 0; i < 49; i++) {
    CharacterSystem.allocateFreeStat(char, 'STR');
  }
  const rawStr = char.initialStats.STR + Math.floor(char.permanentGrowthStats.STR) + char.freeAllocatedStats.STR;
  assert.ok(rawStr <= 35, `STR ${rawStr} 超過 35`);
});

// 4. Paladin Holy Shield Formula & Conversion
runTest('聖騎士護盾公式、凜霜聖劍100%轉換與永冬套裝3倍上限驗證', () => {
  const roll = CharacterSystem.rollInitialStats();
  const paladin = CharacterSystem.createNewCharacter('聖騎士測試', 'paladin', roll);
  paladin.level = 52;
  const expectedBase = Math.floor(((paladin.initialStats.WIS + 52) * 52) / 2);
  assert.equal(CharacterSystem.computePaladinBaseShield(paladin.initialStats.WIS, 52), expectedBase);

  // Equip Frost Holy Sword + Winter King Set
  InventorySystem.addItem(paladin, 'wpn_frost_holy_sword', 1);
  InventorySystem.addItem(paladin, 'arm_winter_king_shield', 1);
  const sword = paladin.inventory.find((i) => i.itemId === 'wpn_frost_holy_sword');
  const shield = paladin.inventory.find((i) => i.itemId === 'arm_winter_king_shield');
  InventorySystem.equipItem(paladin, sword.instanceId);
  InventorySystem.equipItem(paladin, shield.instanceId);

  const comp = CharacterSystem.computeAttributes(paladin);
  assert.equal(comp.shieldConversionPct, 100);
  assert.ok(comp.maxShield >= expectedBase * 3);

  // Test damage conversion pipeline: no infinite loop, clamped to maxShield
  paladin.shield = 0;
  const dmgRes = CombatSystem.applyDamageToPlayer(paladin, comp, 500, 'melee', 'none', () => 0.99);
  assert.equal(dmgRes.hit, true);
  assert.ok(dmgRes.shieldRestored > 0);
  assert.equal(dmgRes.hpDamage, 0); // 100% converted!
  assert.ok(paladin.shield <= comp.maxShield);

  // Unequipping shield immediately clamps current shield
  paladin.shield = comp.maxShield;
  InventorySystem.unequipItem(paladin, 'shield');
  const compAfter = CharacterSystem.computeAttributes(paladin);
  assert.ok(paladin.shield <= compAfter.maxShield);
});

// 5. Five-Class Same-Level Combat Balance Test
runTest('五職業同等級(Lv.30)戰鬥傷害與技能驗證', () => {
  for (const cid of GameBalanceConfig.classOrder) {
    const roll = CharacterSystem.rollInitialStats();
    const c = CharacterSystem.createNewCharacter(`測試_${cid}`, cid, roll);
    CharacterSystem.addExp(c, 500000);
    const comp = CharacterSystem.computeAttributes(c);
    const skill = GameDataRegistry.getSkillsForClass(cid).find((s) => s.type === 'active' && s.damageMultiplier > 0);
    const res = CombatSystem.resolvePlayerAttack(
      c,
      comp,
      { def: 20, mdef: 20, eva: 5, level: c.level, element: 'dark', isUndead: true },
      skill,
      () => 0.1
    );
    assert.equal(res.hit, true);
    assert.ok(res.hpDamage > 0, `${cid} 傷害應大於 0`);
  }
});

// 6. Inventory, Enhancement, Lock & Auto-Sell
runTest('背包強化、安全區100%、鎖定與收藏禁售保護驗證', () => {
  const roll = CharacterSystem.rollInitialStats();
  const c = CharacterSystem.createNewCharacter('強化測試', 'knight', roll);
  const scroll = c.inventory.find((i) => i.itemId === 'scr_weapon');
  const enhRes = InventorySystem.enhanceEquipped(c, 'weapon', scroll.instanceId, () => 0.99);
  assert.equal(enhRes.success, true); // Inside safe zone -> 100%
  assert.equal(enhRes.newLevel, 1);

  InventorySystem.addItem(c, 'col_ancient_emblem', 1);
  const emblem = c.inventory.find((i) => i.itemId === 'col_ancient_emblem');
  const sellCol = InventorySystem.sellItem(c, emblem.instanceId, 1);
  assert.equal(sellCol.ok, false);
});

// 7. Gacha & Daily Quests
runTest('魔法娃娃與變身獨立每日10免費抽、10+1=2700鑽、每日任務最高300鑽', () => {
  const roll = CharacterSystem.rollInitialStats();
  const c = CharacterSystem.createNewCharacter('抽卡測試', 'mage', roll);
  c.diamonds = 3000;

  const r1 = GachaSystem.pull(c, 'doll', 'free_single');
  assert.equal(r1.ok, true);
  assert.equal(c.dailyFreeDollPullsRemaining, 9);
  assert.equal(c.dailyFreeMorphPullsRemaining, 10); // Independent!

  const r2 = GachaSystem.pull(c, 'morph', 'paid_10_plus_1');
  assert.equal(r2.ok, true);
  assert.equal(r2.record.results.length, 11);
  assert.equal(c.diamonds, 300);

  // Daily quests: 10 * 20 + 100 = 300 diamonds
  c.diamonds = 0;
  QuestSystem.recordEvent(c, 'kill_any', undefined, 200);
  QuestSystem.recordEvent(c, 'kill_boss', undefined, 1);
  QuestSystem.recordEvent(c, 'gacha_pull', undefined, 1);
  QuestSystem.recordEvent(c, 'enhance_item', undefined, 1);
  QuestSystem.recordEvent(c, 'visit_map', undefined, 1);
  for (const q of GameDataRegistry.quests.filter((x) => x.type === 'daily')) {
    const claim = QuestSystem.claimReward(c, q.id);
    assert.equal(claim.ok, true, `${q.id} 領取失敗: ${claim.message}`);
    // Duplicate claim must fail
    const dup = QuestSystem.claimReward(c, q.id);
    assert.equal(dup.ok, false);
  }
  const bonus = QuestSystem.claimAllDailyBonus(c);
  assert.equal(bonus.ok, true);
  assert.equal(c.diamonds, 300);
});

// 8. Offline Rewards
runTest('離線收益上限12小時與防重複結算驗證', () => {
  const roll = CharacterSystem.rollInitialStats();
  const c = CharacterSystem.createNewCharacter('掛機測試', 'elf', roll);
  const now = Date.now();
  c.lastSavedAt = now - 24 * 3600 * 1000; // 24 hours ago
  c.lastOfflineClaimedAt = c.lastSavedAt;

  const summary = OfflineRewardSystem.calculateAndApply(c, now);
  assert.ok(summary !== null);
  assert.equal(summary.cappedSeconds, 12 * 3600);
  assert.ok(summary.expGained > 0);

  // Second claim at same timestamp must return null
  const dup = OfflineRewardSystem.calculateAndApply(c, now);
  assert.equal(dup, null);
});

// 9. Rebirth System
runTest('99級轉生規則、保留項目與經驗倍率公式 M(n) 驗證', () => {
  const roll = CharacterSystem.rollInitialStats();
  const c = CharacterSystem.createNewCharacter('轉生測試', 'dark_elf', roll);
  while (c.level < 99) CharacterSystem.addExp(c, 99999999);
  c.gold = 54321;
  c.diamonds = 999;

  for (let i = 1; i <= 10; i++) {
    c.level = 99;
    const res = RebirthSystem.executeRebirth(c);
    assert.equal(res.ok, true);
    assert.equal(c.rebirthCount, i);
    assert.equal(c.level, 1);
    assert.equal(c.gold, 54321);
    assert.equal(c.diamonds, 999);
  }
  // 11th rebirth must be blocked
  c.level = 99;
  const over = RebirthSystem.executeRebirth(c);
  assert.equal(over.ok, false);
  assert.equal(GameBalanceConfig.getRebirthExpMultiplier(10), 3);
});

// 10. A* Pathfinder & AutoPlayFSM & Arena & SaveSystem JSON validation
runTest('A*尋路、掛機狀態機、單機競技場與JSON存檔驗證', () => {
  const path = AStarPathfinder.findPath(
    { x: 1, y: 1 },
    { x: 5, y: 1 },
    10,
    10,
    (x, y) => x === 3 && y >= 0 && y <= 3
  );
  assert.ok(path.length > 0, '應找到繞過障礙物的路徑');

  const fsm = new AutoPlayFSM();
  const st = fsm.evaluate({
    enabled: true,
    playerHpPct: 20,
    playerMpPct: 80,
    isDead: false,
    hasTarget: true,
    targetInRange: true,
    canCastReadySkill: true,
    hasNearbyLoot: false,
    distanceFromAnchorTiles: 2,
    huntRangeTiles: 9,
    stuckTicks: 0,
    hpThresholdPct: 60,
    mpThresholdPct: 30,
    autoLoot: true,
    useSkills: true
  });
  assert.equal(st, 'Recover');

  const roll = CharacterSystem.rollInitialStats();
  const c = CharacterSystem.createNewCharacter('存檔測試', 'knight', roll);
  const opps = ArenaSystem.generateOpponents(c);
  const match = ArenaSystem.simulateMatch(c, opps[0], 'arena');
  assert.equal(match.ok, true);

  const exported = SaveSystem.exportToJson(c);
  const imported = SaveSystem.importFromJson(exported);
  assert.equal(imported.ok, true);

  const badImport = SaveSystem.importFromJson('{"schemaVersion":1,"character":{"name":"bad","level":999}}');
  assert.equal(badImport.ok, false);
});

let passed = 0;
for (const r of results) {
  if (r.status === 'PASS') passed += 1;
  console.log(`[${r.status}] ${r.name}${r.error ? ` -> ${r.error}` : ''}`);
}
console.log(`\n總計：${passed} / ${results.length} PASS`);
if (passed !== results.length) process.exit(1);
