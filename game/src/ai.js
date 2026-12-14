// Enemy intelligence: each foe weighs every tile it can reach and every hero
// it could strike from there — expected damage, kills, counter risk, terrain,
// and the value of the target — then takes the best line it finds. The Ashen
// Shaman instead weighs mending her wounded allies, and usually chooses it.
import { CLASSES } from './data.js';
import { G } from './state.js';
import { reachableTiles, terrainAt, inWeaponRange, dist } from './board.js';
import { forecast } from './combat.js';
const TARGET_VALUE = { cleric: 16, mage: 14, archer: 12, knight: 8, lancer: 10, warden: 4 };
function aggroRange(unit) {
if (unit.boss) return 7;               // the Warlord guards his ground
if (unit.cls === 'brute' || unit.cls === 'golem') return 7; // hold chokepoints
if (unit.cls === 'crossbow' || unit.cls === 'hexer' || unit.cls === 'shaman') return 10;
return 99;                             // raiders and wolves hunt
}
export function planEnemyAction(unit) {
const heroes = G.units.filter((u) => u.alive && u.side === 'player');
if (!heroes.length) return null;
const nearest = Math.min(...heroes.map((h) => dist(unit.x, unit.y, h.x, h.y)));
const reach = reachableTiles(unit);
const home = { x: unit.x, y: unit.y };
let best = null;
const consider = (score, tile, target, healTarget = null) => {
  if (!best || score > best.score) best = { score, tile, target, healTarget };
};
const wounded = unit.cls === 'shaman'
  ? G.units.filter((u) => u.alive && u.side === 'enemy' && u.hp < u.maxHp)
  : [];
for (const tile of reach.values()) {
  const terr = terrainAt(tile.x, tile.y);
  let ground = terr.def * 2.2 + terr.avoid * 0.12;
  if (terr.id === 'fort') ground += 7;
  if (terr.id === 'ember') ground -= 14;
  if (terr.id === 'shallows') ground -= 5;
  const moved = dist(home.x, home.y, tile.x, tile.y);
  for (const ally of wounded) {
    const missing = ally.maxHp - ally.hp;
    if (missing < 5) continue;              // not worth a whole turn yet
    if (dist(tile.x, tile.y, ally.x, ally.y) > 2) continue;
    let score = 68 + missing * 2.1 + ground - moved * 0.12;
    if (ally.boss) score += 26;
    if (ally.cls === 'golem' || ally.cls === 'brute') score += 10;
    if (ally === unit) score -= 14;         // tend the host before herself
    if (ally.hp <= ally.maxHp * 0.35) score += 16; // save the nearly fallen
    consider(score, tile, null, ally);
  }
  const savedX = unit.x, savedY = unit.y, savedMoved = unit.movedTiles;
  unit.x = tile.x; unit.y = tile.y; unit.movedTiles = tile.path.length - 1;
  for (const hero of heroes) {
    if (!inWeaponRange(unit, hero.x, hero.y)) continue;
    const f = forecast(unit, hero);
    const expected = (f.dmg * f.hit) / 100 * f.strikes
      + (f.dmg * f.crit) / 100; // crits add roughly a second blow's worth
    let score = expected * 3.7 + ground + 7;
    if (f.lethal) score += 46;
    score += (TARGET_VALUE[hero.cls] || 8);
    score += (1 - hero.hp / hero.maxHp) * 15;      // finish the wounded
    if (f.counter) score -= (f.counter.dmg * f.counter.hit) / 100 * 1.45;
    if (f.counterLethal) score -= 38;              // do not trade its life away
    if ((unit.cls === 'crossbow' || unit.cls === 'hexer' || unit.cls === 'shaman') && dist(tile.x, tile.y, hero.x, hero.y) < 3) {
      score -= 9;                                   // ranged foes keep their distance
    }
    if (unit.cls === 'wolf') score += (1 - hero.hp / hero.maxHp) * 22;
    score -= moved * 0.15;
    consider(score, tile, hero);
  }
  unit.x = savedX; unit.y = savedY; unit.movedTiles = savedMoved;
  if (nearest <= aggroRange(unit)) {
    const closest = Math.min(...heroes.map((h) => dist(tile.x, tile.y, h.x, h.y)));
    const [lo, hi] = CLASSES[unit.cls].range;
    const ideal = hi >= 2 ? 3 : 1;
    let score = ground - Math.abs(closest - ideal) * 3.4 - moved * 0.1;
    if (closest <= hi && closest >= lo) score += 3; // in striking distance next turn
    consider(score, tile, null);
  } else {
    consider(ground - dist(home.x, home.y, tile.x, tile.y) * 6, tile, null);
  }
}
return best;
}
