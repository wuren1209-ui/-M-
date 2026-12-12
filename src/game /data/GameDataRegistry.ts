import { CLASSES } from './classes';
import { SKILLS } from './skills';
import { ALL_ITEMS } from './items';
import { ALL_MONSTERS } from './monsters';
import { ALL_MAPS } from './maps';
import { MAGIC_DOLLS, MORPHS } from './dollsAndMorphs';
import { QUESTS } from './quests';
import {
  ClassDefinition,
  ClassId,
  DollDefinition,
  ItemDefinition,
  MapDefinition,
  MonsterDefinition,
  MorphDefinition,
  QuestDefinition,
  SkillDefinition
} from '../core/types';

class GameDataRegistryImpl {
  readonly classes = CLASSES;
  readonly skills = SKILLS;
  readonly items = ALL_ITEMS;
  readonly monsters = ALL_MONSTERS;
  readonly maps = ALL_MAPS;
  readonly dolls = MAGIC_DOLLS;
  readonly morphs = MORPHS;
  readonly quests = QUESTS;

  private skillMap = new Map<string, SkillDefinition>();
  private itemMap = new Map<string, ItemDefinition>();
  private monsterMap = new Map<string, MonsterDefinition>();
  private mapMap = new Map<string, MapDefinition>();
  private dollMap = new Map<string, DollDefinition>();
  private morphMap = new Map<string, MorphDefinition>();
  private questMap = new Map<string, QuestDefinition>();

  constructor() {
    for (const s of SKILLS) this.skillMap.set(s.id, s);
    for (const i of ALL_ITEMS) this.itemMap.set(i.id, i);
    for (const m of ALL_MONSTERS) this.monsterMap.set(m.id, m);
    for (const mp of ALL_MAPS) this.mapMap.set(mp.id, mp);
    for (const d of MAGIC_DOLLS) this.dollMap.set(d.id, d);
    for (const mo of MORPHS) this.morphMap.set(mo.id, mo);
    for (const q of QUESTS) this.questMap.set(q.id, q);
  }

  getClass(id: ClassId): ClassDefinition {
    return this.classes[id];
  }

  getSkill(id: string): SkillDefinition | undefined {
    return this.skillMap.get(id);
  }

  getSkillsForClass(classId: ClassId): SkillDefinition[] {
    return this.skills.filter((s) => s.classId === classId);
  }

  getItem(id: string): ItemDefinition | undefined {
    return this.itemMap.get(id);
  }

  getMonster(id: string): MonsterDefinition | undefined {
    return this.monsterMap.get(id);
  }

  getMap(id: string): MapDefinition | undefined {
    return this.mapMap.get(id);
  }

  getDoll(id: string): DollDefinition | undefined {
    return this.dollMap.get(id);
  }

  getMorph(id: string): MorphDefinition | undefined {
    return this.morphMap.get(id);
  }

  getQuest(id: string): QuestDefinition | undefined {
    return this.questMap.get(id);
  }
}

export const GameDataRegistry = new GameDataRegistryImpl();
