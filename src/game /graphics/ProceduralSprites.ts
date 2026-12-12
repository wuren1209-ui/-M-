import Phaser from 'phaser';
import { ClassId } from '../core/types';

/**
 * [PLACEHOLDER_ASSET_PACK]
 * 原創可替換素材架構：目前使用程序化 Canvas 繪製多層立體 2.5D 角色、怪物、BOSS 與環境物件，
 * 未來可直接替換為外部 Spritesheet / Atlas 而無需修改 WorldScene 邏輯。
 */
export class ProceduralSprites {
  static registerAllTextures(scene: Phaser.Scene): void {
    const classes: ClassId[] = ['knight', 'elf', 'mage', 'dark_elf', 'paladin'];
    for (const c of classes) {
      this.createClassTexture(scene, c);
    }
    this.createPropTextures(scene);
  }

  static getClassTextureKey(classId: ClassId): string {
    return `char_${classId}`;
  }

  static getMonsterTextureKey(monsterId: string, bodyColor: string, accentColor: string, isBoss: boolean): string {
    const safeKey = `mobtex_${monsterId}`;
    return safeKey;
  }

  static ensureMonsterTexture(
    scene: Phaser.Scene,
    monsterId: string,
    bodyColor: string,
    accentColor: string,
    tier: string
  ): string {
    const key = `mobtex_${monsterId}`;
    if (scene.textures.exists(key)) return key;

    const size = tier.includes('boss') ? 84 : tier === 'elite' ? 68 : 56;
    const tex = scene.textures.createCanvas(key, size, size);
    if (!tex) return key;
    const ctx = tex.getContext();
    const cx = size / 2;
    const cy = size * 0.62;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, size * 0.86, size * 0.3, size * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boss aura ring
    if (tier.includes('boss')) {
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(cx, size * 0.84, size * 0.38, size * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Torso / body armor
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.22, cy + size * 0.14);
    ctx.lineTo(cx - size * 0.16, cy - size * 0.24);
    ctx.lineTo(cx + size * 0.16, cy - size * 0.24);
    ctx.lineTo(cx + size * 0.22, cy + size * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Shoulder spikes / pauldrons
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.26, cy - size * 0.16);
    ctx.lineTo(cx - size * 0.12, cy - size * 0.28);
    ctx.lineTo(cx - size * 0.08, cy - size * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.26, cy - size * 0.16);
    ctx.lineTo(cx + size * 0.12, cy - size * 0.28);
    ctx.lineTo(cx + size * 0.08, cy - size * 0.12);
    ctx.closePath();
    ctx.fill();

    // Head & Horns
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(cx, cy - size * 0.3, size * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing eyes
    ctx.fillStyle = tier.includes('boss') ? '#fde047' : '#f87171';
    ctx.fillRect(cx - 6, cy - size * 0.32, 4, 3);
    ctx.fillRect(cx + 2, cy - size * 0.32, 4, 3);

    // Crown for bosses / elite
    if (tier !== 'normal') {
      ctx.fillStyle = tier.includes('boss') ? '#facc15' : '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - size * 0.42);
      ctx.lineTo(cx - 6, cy - size * 0.54);
      ctx.lineTo(cx, cy - size * 0.45);
      ctx.lineTo(cx + 6, cy - size * 0.54);
      ctx.lineTo(cx + 10, cy - size * 0.42);
      ctx.closePath();
      ctx.fill();
    }

    tex.refresh();
    return key;
  }

  private static createClassTexture(scene: Phaser.Scene, classId: ClassId): void {
    const key = this.getClassTextureKey(classId);
    if (scene.textures.exists(key)) return;

    const w = 64;
    const h = 72;
    const tex = scene.textures.createCanvas(key, w, h);
    if (!tex) return;
    const ctx = tex.getContext();
    const cx = 32;

    const palette: Record<ClassId, { armor: string; cape: string; accent: string; skin: string }> = {
      knight: { armor: '#b91c1c', cape: '#7f1d1d', accent: '#facc15', skin: '#fcd3a1' },
      elf: { armor: '#15803d', cape: '#14532d', accent: '#a3e635', skin: '#fde6c4' },
      mage: { armor: '#1d4ed8', cape: '#312e81', accent: '#38bdf8', skin: '#fde6c4' },
      dark_elf: { armor: '#581c87', cape: '#1e1b4b', accent: '#e879f9', skin: '#cbd5e1' },
      paladin: { armor: '#ca8a04', cape: '#0284c7', accent: '#e0f2fe', skin: '#fde6c4' }
    };
    const p = palette[classId];

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, 63, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flowing Cape
    ctx.fillStyle = p.cape;
    ctx.beginPath();
    ctx.moveTo(cx - 10, 26);
    ctx.lineTo(cx - 17, 56);
    ctx.lineTo(cx + 17, 56);
    ctx.lineTo(cx + 10, 26);
    ctx.closePath();
    ctx.fill();

    // Legs / Greaves
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx - 9, 46, 7, 15);
    ctx.fillRect(cx + 2, 46, 7, 15);

    // Armored Torso
    ctx.fillStyle = p.armor;
    ctx.beginPath();
    ctx.moveTo(cx - 12, 24);
    ctx.lineTo(cx + 12, 24);
    ctx.lineTo(cx + 9, 47);
    ctx.lineTo(cx - 9, 47);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Pauldrons
    ctx.fillStyle = p.accent;
    ctx.fillRect(cx - 15, 23, 7, 8);
    ctx.fillRect(cx + 8, 23, 7, 8);

    // Head
    ctx.fillStyle = p.skin;
    ctx.beginPath();
    ctx.arc(cx, 16, 8, 0, Math.PI * 2);
    ctx.fill();

    // Class-specific Helm / Hat / Crown
    ctx.fillStyle = p.accent;
    if (classId === 'knight' || classId === 'paladin') {
      ctx.beginPath();
      ctx.moveTo(cx - 9, 15);
      ctx.lineTo(cx, 4);
      ctx.lineTo(cx + 9, 15);
      ctx.closePath();
      ctx.fill();
    } else if (classId === 'mage') {
      ctx.beginPath();
      ctx.moveTo(cx - 12, 13);
      ctx.lineTo(cx, 1);
      ctx.lineTo(cx + 12, 13);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(cx - 8, 8, 16, 4);
    }

    // Class-specific Weapon
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 3;
    if (classId === 'elf') {
      ctx.beginPath();
      ctx.arc(cx + 14, 34, 14, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
    } else if (classId === 'mage') {
      ctx.beginPath();
      ctx.moveTo(cx + 14, 54);
      ctx.lineTo(cx + 14, 14);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(cx + 14, 12, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (classId === 'dark_elf') {
      ctx.beginPath();
      ctx.moveTo(cx - 16, 42);
      ctx.lineTo(cx - 24, 24);
      ctx.moveTo(cx + 16, 42);
      ctx.lineTo(cx + 24, 24);
      ctx.stroke();
    } else {
      // Sword + Shield for Knight / Paladin
      ctx.beginPath();
      ctx.moveTo(cx + 15, 44);
      ctx.lineTo(cx + 24, 18);
      ctx.stroke();
      ctx.fillStyle = p.armor;
      ctx.fillRect(cx - 19, 28, 9, 15);
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx - 19, 28, 9, 15);
    }

    tex.refresh();
  }

  private static createPropTextures(scene: Phaser.Scene): void {
    // Tree
    if (!scene.textures.exists('prop_tree')) {
      const tex = scene.textures.createCanvas('prop_tree', 56, 76);
      if (tex) {
        const ctx = tex.getContext();
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(28, 68, 18, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5c3a21';
        ctx.fillRect(23, 42, 10, 26);
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.moveTo(28, 6);
        ctx.lineTo(6, 46);
        ctx.lineTo(50, 46);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.moveTo(28, 12);
        ctx.lineTo(11, 36);
        ctx.lineTo(45, 36);
        ctx.closePath();
        ctx.fill();
        tex.refresh();
      }
    }

    // Rock
    if (!scene.textures.exists('prop_rock')) {
      const tex = scene.textures.createCanvas('prop_rock', 48, 40);
      if (tex) {
        const ctx = tex.getContext();
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(24, 33, 18, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(8, 30);
        ctx.lineTo(14, 10);
        ctx.lineTo(30, 8);
        ctx.lineTo(41, 28);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(14, 10);
        ctx.lineTo(30, 8);
        ctx.lineTo(25, 22);
        ctx.closePath();
        ctx.fill();
        tex.refresh();
      }
    }

    // Loot Chest
    if (!scene.textures.exists('prop_loot')) {
      const tex = scene.textures.createCanvas('prop_loot', 28, 26);
      if (tex) {
        const ctx = tex.getContext();
        ctx.fillStyle = '#92400e';
        ctx.fillRect(4, 9, 20, 13);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(4, 9, 20, 4);
        ctx.fillRect(12, 12, 4, 5);
        tex.refresh();
      }
    }
  }
}
