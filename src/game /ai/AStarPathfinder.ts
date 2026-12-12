export interface GridPoint {
  x: number;
  y: number;
}

interface AStarNode {
  x: number;
  y: number;
  g: number;
  h: number;
  f: number;
  parent: AStarNode | null;
}

export class AStarPathfinder {
  static findPath(
    start: GridPoint,
    goal: GridPoint,
    gridWidth: number,
    gridHeight: number,
    isBlocked: (x: number, y: number) => boolean,
    maxIterations = 600
  ): GridPoint[] {
    const sx = Math.max(0, Math.min(gridWidth - 1, Math.round(start.x)));
    const sy = Math.max(0, Math.min(gridHeight - 1, Math.round(start.y)));
    const gx = Math.max(0, Math.min(gridWidth - 1, Math.round(goal.x)));
    const gy = Math.max(0, Math.min(gridHeight - 1, Math.round(goal.y)));

    if (sx === gx && sy === gy) return [];
    if (isBlocked(gx, gy)) return [];

    const open: AStarNode[] = [];
    const closed = new Set<string>();
    const bestG = new Map<string, number>();

    const key = (x: number, y: number) => `${x},${y}`;
    const heuristic = (x: number, y: number) => Math.abs(x - gx) + Math.abs(y - gy);

    const startNode: AStarNode = { x: sx, y: sy, g: 0, h: heuristic(sx, sy), f: heuristic(sx, sy), parent: null };
    open.push(startNode);
    bestG.set(key(sx, sy), 0);

    const dirs = [
      { dx: 1, dy: 0, cost: 1 },
      { dx: -1, dy: 0, cost: 1 },
      { dx: 0, dy: 1, cost: 1 },
      { dx: 0, dy: -1, cost: 1 },
      { dx: 1, dy: 1, cost: 1.414 },
      { dx: 1, dy: -1, cost: 1.414 },
      { dx: -1, dy: 1, cost: 1.414 },
      { dx: -1, dy: -1, cost: 1.414 }
    ];

    let iterations = 0;
    while (open.length > 0 && iterations < maxIterations) {
      iterations += 1;
      let bestIdx = 0;
      for (let i = 1; i < open.length; i++) {
        if (open[i].f < open[bestIdx].f) bestIdx = i;
      }

      const current = open.splice(bestIdx, 1)[0];
      const ck = key(current.x, current.y);
      if (current.x === gx && current.y === gy) {
        const path: GridPoint[] = [];
        let curr: AStarNode | null = current;
        while (curr && !(curr.x === sx && curr.y === sy)) {
          path.push({ x: curr.x, y: curr.y });
          curr = curr.parent;
        }
        path.reverse();
        return path;
      }

      closed.add(ck);

      for (const d of dirs) {
        const nx = current.x + d.dx;
        const ny = current.y + d.dy;
        if (nx < 0 || ny < 0 || nx >= gridWidth || ny >= gridHeight) continue;
        const nk = key(nx, ny);
        if (closed.has(nk) || isBlocked(nx, ny)) continue;

        // Prevent corner cutting
        if (d.dx !== 0 && d.dy !== 0) {
          if (isBlocked(current.x + d.dx, current.y) || isBlocked(current.x, current.y + d.dy)) {
            continue;
          }
        }

        const tentativeG = current.g + d.cost;
        const prevBest = bestG.get(nk);
        if (prevBest !== undefined && tentativeG >= prevBest) continue;

        bestG.set(nk, tentativeG);
        const h = heuristic(nx, ny);
        open.push({
          x: nx,
          y: ny,
          g: tentativeG,
          h,
          f: tentativeG + h,
          parent: current
        });
      }
    }

    return [];
  }
}
