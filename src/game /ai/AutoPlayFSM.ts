import { AutoPlayState } from '../core/types';

export interface AutoPlayContext {
  enabled: boolean;
  playerHpPct: number;
  playerMpPct: number;
  isDead: boolean;
  hasTarget: boolean;
  targetInRange: boolean;
  canCastReadySkill: boolean;
  hasNearbyLoot: boolean;
  distanceFromAnchorTiles: number;
  huntRangeTiles: number;
  stuckTicks: number;
  hpThresholdPct: number;
  mpThresholdPct: number;
  autoLoot: boolean;
  useSkills: boolean;
}

export class AutoPlayFSM {
  private state: AutoPlayState = 'Idle';

  getState(): AutoPlayState {
    return this.state;
  }

  reset(): void {
    this.state = 'Idle';
  }

  evaluate(ctx: AutoPlayContext): AutoPlayState {
    if (!ctx.enabled) {
      this.state = 'Idle';
      return this.state;
    }

    if (ctx.isDead) {
      this.state = 'Dead';
      return this.state;
    }

    if (ctx.stuckTicks >= 12) {
      this.state = 'StuckRecovery';
      return this.state;
    }

    if (ctx.playerHpPct <= ctx.hpThresholdPct || ctx.playerMpPct <= ctx.mpThresholdPct) {
      this.state = 'Recover';
      return this.state;
    }

    if (ctx.autoLoot && ctx.hasNearbyLoot) {
      this.state = 'Loot';
      return this.state;
    }

    if (ctx.distanceFromAnchorTiles > ctx.huntRangeTiles + 2) {
      this.state = 'ReturnToArea';
      return this.state;
    }

    if (!ctx.hasTarget) {
      this.state = 'SearchTarget';
      return this.state;
    }

    if (!ctx.targetInRange) {
      this.state = 'MoveToTarget';
      return this.state;
    }

    if (ctx.useSkills && ctx.canCastReadySkill) {
      this.state = 'UseSkill';
      return this.state;
    }

    this.state = 'Attack';
    return this.state;
  }
}
