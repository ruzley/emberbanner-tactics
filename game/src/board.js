// Board logic: terrain queries, movement ranges (Dijkstra over terrain costs),
// attack ranges, threat zones and line-of-sight-free Manhattan targeting.

import { COLS, ROWS, TERRAIN, CLASSES } from './data.js';
import { G } from './state.js';

export const inBounds = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const key = (x, y) => x + ',' + y;
export const dist = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by);

export function terrainAt(x, y) {
  if (!inBounds(x, y)) return TERRAIN['M'];
  return TERRAIN[G.grid[y][x]] || TERRAIN['.'];
}

export function unitAt(x, y) {
  return G.units.find((u) => u.alive && u.x === x && u.y === y) || null;
}

export const alliesOf = (unit) => G.units.filter((u) => u.alive && u.side === unit.side);
export const foesOf = (unit) => G.units.filter((u) => u.alive && u.side !== unit.side);

// A ranged unit on a hill shoots one tile farther; melee never does.
export function weaponRange(unit, fromX = unit.x, fromY = unit.y) {
  const cls = CLASSES[unit.cls];
  let [lo, hi] = cls.range;
  if (hi >= 2 && terrainAt(fromX, fromY).id === 'hill') hi += 1;
  return [lo, hi];
}

export function inWeaponRange(unit, tx, ty, fromX = unit.x, fromY = unit.y) {
  const [lo, hi] = weaponRange(unit, fromX, fromY);
  const d = dist(fromX, fromY, tx, ty);
  return d >= lo && d <= hi;
}

// Every tile a unit can end its move on, with the cheapest path to each.
// Allies may be passed through but not stopped on; enemies block outright.
export function reachableTiles(unit, movePoints = null) {
  const budget = movePoints === null ? unit.move : movePoints;
  const best = new Map();
  const startK = key(unit.x, unit.y);
  best.set(startK, { x: unit.x, y: unit.y, cost: 0, path: [{ x: unit.x, y: unit.y }] });
  const frontier = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (frontier.length) {
    let bi = 0;
    for (let i = 1; i < frontier.length; i++) if (frontier[i].cost < frontier[bi].cost) bi = i;
    const cur = frontier.splice(bi, 1)[0];
    const curBest = best.get(key(cur.x, cur.y));
    if (!curBest || cur.cost > curBest.cost) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!inBounds(nx, ny)) continue;
      const terr = terrainAt(nx, ny);
      if (terr.cost >= 99) continue;
      const occupant = unitAt(nx, ny);
      if (occupant && occupant.side !== unit.side) continue;
      const cost = cur.cost + terr.cost;
      if (cost > budget) continue;
      const k = key(nx, ny);
      const prev = best.get(k);
      if (prev && prev.cost <= cost) continue;
      best.set(k, { x: nx, y: ny, cost, path: [...curBest.path, { x: nx, y: ny }] });
      frontier.push({ x: nx, y: ny, cost });
    }
  }
  // Cannot stop on a tile another unit holds (the start tile is its own).
  for (const [k, tile] of [...best]) {
    const occupant = unitAt(tile.x, tile.y);
    if (occupant && occupant !== unit) best.delete(k);
  }
  return best;
}

// Tiles from which `unit` could strike tile (tx, ty) after moving.
export function attackTilesFrom(unit, reach, tx, ty) {
  const out = [];
  for (const tile of reach.values()) {
    if (inWeaponRange(unit, tx, ty, tile.x, tile.y)) out.push(tile);
  }
  return out;
}

// Every tile any living enemy could attack next phase: the danger overlay.
export function dangerTiles() {
  const danger = new Set();
  for (const foe of G.units) {
    if (!foe.alive || foe.side !== 'enemy') continue;
    const reach = reachableTiles(foe);
    const [lo, hi] = CLASSES[foe.cls].range;
    for (const tile of reach.values()) {
      const maxR = hi >= 2 && terrainAt(tile.x, tile.y).id === 'hill' ? hi + 1 : hi;
      for (let dx = -maxR; dx <= maxR; dx++) {
        for (let dy = -maxR; dy <= maxR; dy++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d < lo || d > maxR) continue;
          const x = tile.x + dx, y = tile.y + dy;
          if (inBounds(x, y)) danger.add(key(x, y));
        }
      }
    }
  }
  return danger;
}

// Tiles an ability or heal can target from where the unit stands.
export function targetTiles(unit, lo, hi) {
  const out = [];
  for (let x = 0; x < COLS; x++) {
    for (let y = 0; y < ROWS; y++) {
      const d = dist(unit.x, unit.y, x, y);
      if (d >= lo && d <= hi) out.push({ x, y });
    }
  }
  return out;
}
