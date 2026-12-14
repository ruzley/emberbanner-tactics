// Turn engine: campaign and scenario setup, unit orders, animated movement
// and combat resolution, abilities, Banner Momentum and its Surge, the
// shaman's mending and the golem's emberhide, the enemy phase, win/lose.
import { CLASSES, HEROES, SCENARIOS } from './data.js';
import { G, tileCenter, logLine, showBanner, addFloater, burst } from './state.js';
import { reachableTiles, unitAt, terrainAt, inWeaponRange, dist, key } from './board.js';
import { forecast, gainXp } from './combat.js';
import { planEnemyAction } from './ai.js';
import { sfx } from './audio.js';
const waiters = [];
export const wait = (sec) => new Promise((resolve) => waiters.push({ t: 0, dur: sec, resolve }));
export function updateFx(dt) {
for (let i = waiters.length - 1; i >= 0; i--) {
  waiters[i].t += dt;
  if (waiters[i].t >= waiters[i].dur) { waiters[i].resolve(); waiters.splice(i, 1); }
}
if (G.banner) { G.banner.t += dt; if (G.banner.t > G.banner.dur) G.banner = null; }
for (const f of G.floaters) { f.t += dt; f.py -= dt * 44; }
G.floaters = G.floaters.filter((f) => f.t < 1.25);
for (const p of G.particles) {
  p.t += dt;
  p.px += p.vx * dt; p.py += p.vy * dt;
  p.vy += (p.gravity || 0) * dt;
}
G.particles = G.particles.filter((p) => p.t < p.life);
for (const pr of G.projectiles) pr.t += dt;
G.projectiles = G.projectiles.filter((pr) => pr.t < pr.dur);
G.shake = Math.max(0, G.shake - dt * 26);
for (const u of G.units) {
  u.flash = Math.max(0, (u.flash || 0) - dt * 3.2);
  u.dispHp += (u.hp - u.dispHp) * Math.min(1, dt * 7);
  if (!u.alive && u.corpseT !== undefined) u.corpseT += dt;
}
if (G.screen === 'battle' && G.rng.chance(22)) {
  G.particles.push({
    px: G.rng.range(30, 880), py: 690, vx: G.rng.range(-9, 16), vy: G.rng.range(-34, -16),
    t: 0, life: G.rng.range(2.4, 4.5), color: 'rgba(255,166,80,0.75)', size: G.rng.range(1.2, 2.6), gravity: -4,
  });
}
}
export function newCampaign(difficulty = 'normal') {
G.difficulty = difficulty;
G.campaign = { heroes: {}, cleared: [] };
for (const hero of HEROES) {
  const cls = CLASSES[hero.cls];
  G.campaign.heroes[hero.id] = {
    level: 1, xp: 0, maxHp: cls.hp, atk: cls.atk, def: cls.def, res: cls.res, spd: cls.spd,
  };
}
G.stats = { kills: 0, losses: 0, turns: 0, damageDealt: 0 };
startScenario(0);
}
function makeUnit(fields) {
const cls = CLASSES[fields.cls];
const c = tileCenter(fields.x, fields.y);
return {
  ...fields,
  px: c.px, py: c.py, face: fields.side === 'player' ? 1 : -1,
  seed: G.rng.next(), alive: true, acted: false, moved: false, movedTiles: 0,
  origin: { x: fields.x, y: fields.y }, cd: 0, rallyAtk: 0, wallDef: 0, surgeAtk: 0,
  flash: 0, dispHp: fields.hp, move: cls.move,
};
}
export function startScenario(index) {
G.epoch = (G.epoch || 0) + 1;
G.scenarioIndex = index;
const sc = SCENARIOS[index];
G.scenario = sc;
G.grid = sc.map.map((row) => row.split(''));
G.units = [];
G.turn = 1;
G.phase = 'player';
G.selected = null;
G.mode = 'idle';
G.menu = null;
G.forecast = null;
G.log = [];
G.reinforcementsDone = false;
G.momentum = 0;
G.surgeActive = false;
G.busy = false;
G.screen = 'battle';
for (const hero of HEROES) {
  const rec = G.campaign.heroes[hero.id];
  const [x, y] = sc.heroes[hero.id];
  G.units.push(makeUnit({
    id: hero.id, name: hero.name, title: hero.title, cls: hero.cls, side: 'player', x, y,
    level: rec.level, xp: rec.xp, hp: rec.maxHp, maxHp: rec.maxHp,
    atk: rec.atk, def: rec.def, res: rec.res, spd: rec.spd,
  }));
}
for (const foe of sc.foes) spawnFoe(foe);
logLine(sc.objective + '.');
showBanner(sc.title, sc.objective, '#f3d9a4', 2.1);
sfx.banner();
}
function spawnFoe(foe) {
const cls = CLASSES[foe.cls];
const hard = G.difficulty === 'hard';
const hp = cls.hp + G.scenario.scale.hp + (hard ? 4 : 0);
const unit = makeUnit({
  id: foe.cls + '-' + Math.floor(G.rng.next() * 1e9), name: foe.name, cls: foe.cls,
  side: 'enemy', x: foe.x, y: foe.y, level: G.scenarioIndex + 1, xp: 0,
  hp, maxHp: hp, atk: cls.atk + G.scenario.scale.atk + (hard ? 2 : 0),
  def: cls.def, res: cls.res, spd: cls.spd, boss: !!foe.boss,
});
G.units.push(unit);
return unit;
}
function saveHeroes() {
for (const u of G.units) {
  if (u.side !== 'player') continue;
  const rec = G.campaign.heroes[u.id];
  rec.level = u.level; rec.xp = u.xp; rec.maxHp = u.maxHp;
  rec.atk = u.atk; rec.def = u.def; rec.res = u.res; rec.spd = u.spd;
}
}
export function selectUnit(unit) {
G.selected = unit;
G.mode = 'move';
G.menu = null;
G.forecast = null;
G.reachable = reachableTiles(unit);
sfx.select();
}
export function cancelSelection() {
const unit = G.selected;
if (unit && unit.moved && !unit.acted && G.mode !== 'canto') {
  unit.x = unit.origin.x; unit.y = unit.origin.y;
  const c = tileCenter(unit.x, unit.y);
  unit.px = c.px; unit.py = c.py;
  unit.moved = false; unit.movedTiles = 0;
  G.reachable = reachableTiles(unit);
  G.mode = 'move';
  G.menu = null;
  sfx.cancel();
  return;
}
G.selected = null;
G.mode = 'idle';
G.menu = null;
G.forecast = null;
sfx.cancel();
}
async function animateMove(unit, path) {
unit.movedTiles = path.length - 1;
for (let i = 1; i < path.length; i++) {
  const from = tileCenter(path[i - 1].x, path[i - 1].y);
  const to = tileCenter(path[i].x, path[i].y);
  if (to.px !== from.px) unit.face = to.px > from.px ? 1 : -1;
  const steps = 6;
  for (let s = 1; s <= steps; s++) {
    unit.px = from.px + ((to.px - from.px) * s) / steps;
    unit.py = from.py + ((to.py - from.py) * s) / steps - Math.sin((s / steps) * Math.PI) * 3;
    await wait(0.016);
  }
  if (i % 2 === 0) sfx.move();
}
const last = path[path.length - 1];
unit.x = last.x; unit.y = last.y;
const c = tileCenter(unit.x, unit.y);
unit.px = c.px; unit.py = c.py;
}
export async function confirmMove(tile) {
const unit = G.selected;
if (!unit || G.busy) return;
const reach = G.reachable.get(key(tile.x, tile.y));
if (!reach) return;
G.busy = true;
G.mode = 'idle';
await animateMove(unit, reach.path);
unit.moved = true;
G.busy = false;
openActionMenu(unit);
}
export function foesInRange(unit) {
return G.units.filter((u) => u.alive && u.side !== unit.side && inWeaponRange(unit, u.x, u.y));
}
export function alliesInHealRange(unit) {
return G.units.filter(
  (u) => u.alive && u.side === unit.side && u.hp < u.maxHp && dist(unit.x, unit.y, u.x, u.y) <= 2,
);
}
export function openActionMenu(unit) {
const cls = CLASSES[unit.cls];
const items = [];
const targets = foesInRange(unit);
items.push({ id: 'attack', label: 'Attack', enabled: targets.length > 0, hint: cls.weapon });
if (cls.ability) {
  const ready = unit.cd <= 0;
  let enabled = ready;
  if (cls.ability.kind === 'attack') enabled = ready && targets.length > 0;
  items.push({
    id: 'ability', label: cls.ability.name, enabled,
    hint: ready ? cls.ability.blurb : `Ready in ${unit.cd} turn${unit.cd > 1 ? 's' : ''}`,
  });
}
if (unit.cls === 'cleric') {
  items.push({ id: 'mend', label: 'Mend', enabled: alliesInHealRange(unit).length > 0, hint: `Restore ${cls.heal} HP to an ally` });
}
if (G.scenario.objectiveKind === 'seize' && unit.id === 'aldric'
    && terrainAt(unit.x, unit.y).id === 'fort') {
  items.push({ id: 'seize', label: 'Seize the Fort', enabled: true, hint: 'Claim the bell fort and win' });
}
items.push({ id: 'wait', label: 'Wait', enabled: true, hint: 'End this unit\'s turn' });
if (unit.moved) items.push({ id: 'undo', label: 'Undo Move', enabled: true, hint: 'Return to the start tile' });
G.menu = { unit, items };
G.mode = 'menu';
G.forecast = null;
sfx.menu();
}
export async function menuAction(id) {
const unit = G.selected;
if (!unit || G.busy) return;
const cls = CLASSES[unit.cls];
if (id === 'undo') { cancelSelection(); return; }
if (id === 'wait') { finishUnit(unit); return; }
if (id === 'seize') {
  G.menu = null;
  logLine('Ser Aldric raises the Emberbanner over the bell fort!');
  await victory();
  return;
}
if (id === 'attack') { G.mode = 'target-attack'; G.targets = foesInRange(unit); G.menu = null; return; }
if (id === 'mend') { G.mode = 'target-heal'; G.targets = alliesInHealRange(unit); G.menu = null; return; }
if (id === 'ability') {
  const kind = cls.ability.kind;
  if (kind === 'attack') { G.mode = 'target-ability'; G.targets = foesInRange(unit); G.menu = null; return; }
  if (kind === 'tile') { G.mode = 'target-tile'; G.menu = null; return; }
  G.menu = null;
  await useSelfAbility(unit);
}
}
function finishUnit(unit) {
unit.acted = true;
unit.moved = false;
G.selected = null;
G.mode = 'idle';
G.menu = null;
G.forecast = null;
checkAutoEndTurn();
}
function checkAutoEndTurn() {
if (G.screen !== 'battle' || G.phase !== 'player' || G.busy) return;
const heroes = G.units.filter((u) => u.alive && u.side === 'player');
if (heroes.length && heroes.every((u) => u.acted)) {
  setTimeout(() => { if (G.phase === 'player' && !G.busy) endPlayerTurn(); }, 650);
}
}
export function gainMomentum(amount, unit = null) {
if (G.screen !== 'battle') return; // may refill during a Surge; spending waits a turn
const before = G.momentum;
G.momentum = Math.min(100, G.momentum + amount);
if (unit && G.momentum > before) {
  const c = tileCenter(unit.x, unit.y);
  addFloater(c.px, c.py - 84, `⚑ +${G.momentum - before}`, '#ffd968');
}
if (before < 100 && G.momentum >= 100) {
  logLine(G.surgeActive ? '⚑ Banner Momentum is full again — Surge ready next turn!'
                        : '⚑ Banner Momentum is full — press B (or the Surge button)!');
  sfx.rally();
}
}
export function activateSurge() {
if (G.screen !== 'battle' || G.phase !== 'player' || G.busy || G.howto) return false;
if (G.momentum < 100 || G.surgeActive) return false;
const heroes = G.units.filter((u) => u.alive && u.side === 'player');
if (!heroes.some((u) => !u.acted)) return false; // nobody left to lead
G.momentum = 0;
G.surgeActive = true;
for (const hero of heroes) {
  hero.surgeAtk = 3;
  hero.move += 1;
  const c = tileCenter(hero.x, hero.y);
  burst(c.px, c.py - 16, '#ffd968', 16, 120, 0.75, 3);
  addFloater(c.px, c.py - 52, '⚑ +3 ATK · +1 MOV', '#ffd968', true);
}
if (G.selected && G.mode === 'move') G.reachable = reachableTiles(G.selected);
if (G.selected && G.mode === 'canto') {
  G.reachable = reachableTiles(G.selected, Math.max(0, G.selected.move - G.selected.movedTiles));
}
G.forecast = null;
showBanner('⚑ BANNER SURGE!', 'Every hero: +3 ATK and +1 MOV this turn', '#ffd968', 1.5);
logLine('⚑ Banner Surge! Every hero gains +3 ATK and +1 MOV this turn.');
sfx.rally();
sfx.banner();
return true;
}
async function useSelfAbility(unit) {
G.busy = true;
const ability = CLASSES[unit.cls].ability;
unit.cd = ability.cd;
const c = tileCenter(unit.x, unit.y);
if (ability.id === 'rally') {
  sfx.rally();
  burst(c.px, c.py - 14, '#ffd968', 22, 120, 0.7, 3);
  for (const ally of G.units) {
    if (ally.alive && ally.side === 'player' && ally !== unit && dist(unit.x, unit.y, ally.x, ally.y) === 1) {
      ally.rallyAtk = 3;
      const ac = tileCenter(ally.x, ally.y);
      addFloater(ac.px, ac.py - 44, 'ATK +3', '#ffd968');
    }
  }
  addFloater(c.px, c.py - 52, 'RALLY!', '#ffd968', true);
  logLine(`${unit.name} rallies the line: adjacent allies gain +3 ATK.`);
} else if (ability.id === 'shieldwall') {
  sfx.rally();
  burst(c.px, c.py - 10, '#9fc4e8', 22, 110, 0.7, 3);
  for (const ally of G.units) {
    if (ally.alive && ally.side === 'player' && dist(unit.x, unit.y, ally.x, ally.y) <= 1) {
      ally.wallDef = 4;
      const ac = tileCenter(ally.x, ally.y);
      addFloater(ac.px, ac.py - 44, 'DEF +4', '#9fc4e8');
    }
  }
  addFloater(c.px, c.py - 52, 'SHIELD WALL!', '#9fc4e8', true);
  logLine(`${unit.name} raises a shield wall over the line.`);
} else if (ability.id === 'greatmend') {
  sfx.heal();
  for (const ally of G.units) {
    if (ally.alive && ally.side === 'player' && dist(unit.x, unit.y, ally.x, ally.y) <= 2) {
      healUnit(ally, 12);
    }
  }
  addFloater(c.px, c.py - 52, 'GREATER MEND!', '#a8e8a0', true);
  logLine(`${unit.name} calls the dawn down on the whole line.`);
  gainMomentum(15, unit);
  await awardXp(unit, 14);
}
await wait(0.55);
G.busy = false;
finishUnit(unit);
}
function healUnit(unit, amount) {
const healed = Math.min(amount, unit.maxHp - unit.hp);
unit.hp += healed;
const c = tileCenter(unit.x, unit.y);
if (healed > 0) addFloater(c.px, c.py - 46, '+' + healed, '#8fe388', true);
burst(c.px, c.py - 16, '#a8e8a0', 12, 70, 0.8, 2.6);
return healed;
}
export async function mendTarget(target) {
const unit = G.selected;
if (!unit || G.busy) return;
G.busy = true;
G.mode = 'idle';
unit.face = target.x >= unit.x ? 1 : -1;
sfx.heal();
const healed = healUnit(target, CLASSES[unit.cls].heal + (unit.level - 1));
logLine(`${unit.name} mends ${target.name} for ${healed} HP.`);
if (healed > 0) gainMomentum(12, unit);
await wait(0.5);
await awardXp(unit, 12);
G.busy = false;
finishUnit(unit);
}
export async function fireballTarget(tile) {
const unit = G.selected;
if (!unit || G.busy) return;
G.busy = true;
G.mode = 'idle';
unit.cd = CLASSES[unit.cls].ability.cd;
const from = tileCenter(unit.x, unit.y);
const to = tileCenter(tile.x, tile.y);
unit.face = tile.x >= unit.x ? 1 : -1;
sfx.magic();
G.projectiles.push({ x1: from.px + 12, y1: from.py - 34, x2: to.px, y2: to.py - 8, t: 0, dur: 0.42, kind: 'fire', arc: 90 });
await wait(0.44);
sfx.fireball();
G.shake = 7;
burst(to.px, to.py - 12, '#ff8a3c', 42, 240, 0.75, 4);
burst(to.px, to.py - 12, '#ffd968', 24, 160, 0.6, 3);
addFloater(to.px, to.py - 58, 'FIREBALL!', '#ffb03c', true);
let hits = 0;
for (const foe of G.units) {
  if (!foe.alive || foe.side !== 'enemy') continue;
  if (Math.abs(foe.x - tile.x) <= 1 && Math.abs(foe.y - tile.y) <= 1) {
    hits++;
    const f = forecast(unit, foe, { ability: 'fireball' });
    await applyDamage(unit, foe, f.dmg, 100, f.crit, 'fireball');
  }
}
logLine(hits ? `${unit.name}'s fireball scorches ${hits} foe${hits > 1 ? 's' : ''}.`
             : `${unit.name}'s fireball blackens empty ground.`);
await awardXp(unit, hits ? 12 : 4);
G.busy = false;
if (await checkBattleEnd()) return;
finishUnit(unit);
}
async function awardXp(unit, amount) {
const gains = gainXp(unit, amount);
if (!gains) return;
const c = tileCenter(unit.x, unit.y);
sfx.levelup();
burst(c.px, c.py - 18, '#ffd968', 30, 150, 0.9, 3.2);
const parts = Object.entries(gains).map(([s, v]) => `${s.toUpperCase()} +${v}`).join('  ');
addFloater(c.px, c.py - 62, `LEVEL ${unit.level}!`, '#ffd968', true);
addFloater(c.px, c.py - 38, parts, '#fff3c4');
logLine(`${unit.name} reaches level ${unit.level} (${parts}).`);
await wait(0.85);
}
async function applyDamage(att, def, dmg, hit, crit, kind = 'strike') {
const dc = tileCenter(def.x, def.y);
if (!G.rng.chance(hit)) {
  addFloater(dc.px, dc.py - 48, 'MISS', '#cfd8e3', true);
  sfx.miss();
  logLine(`${att.name}'s blow misses ${def.name}.`);
  await wait(0.34);
  return false;
}
const isCrit = G.rng.chance(crit);
const dealt = isCrit ? dmg * 2 : dmg;
def.hp = Math.max(0, def.hp - dealt);
def.flash = 1;
if (att.side === 'player') G.stats.damageDealt += dealt;
burst(dc.px, dc.py - 16, isCrit ? '#ffd968' : '#e06428', isCrit ? 26 : 15, 170, 0.55, 3.2);
addFloater(dc.px, dc.py - 50, String(dealt), isCrit ? '#ffd968' : '#ffffff', true);
if (isCrit) {
  addFloater(dc.px, dc.py - 76, 'CRITICAL!', '#ffd968', true);
  G.shake = Math.max(G.shake, 5);
  sfx.crit();
} else {
  sfx.hit();
}
logLine(`${att.name} hits ${def.name} for ${dealt}${isCrit ? ' (critical!)' : ''}.`);
if (isCrit && att.side === 'player') gainMomentum(15, att);
await wait(0.42);
if (def.hp <= 0 && def.alive) await killUnit(att, def);
return true;
}
async function killUnit(att, def) {
def.alive = false;
def.corpseT = 0;
const dc = tileCenter(def.x, def.y);
sfx.death();
burst(dc.px, dc.py - 14, def.side === 'player' ? '#7fc4e8' : '#8a8f99', 26, 150, 0.9, 3.4);
addFloater(dc.px, dc.py - 56, def.side === 'player' ? 'FALLEN' : 'SLAIN', def.side === 'player' ? '#7fc4e8' : '#ffb03c', true);
logLine(def.side === 'player' ? `${def.name} has fallen!` : `${def.name} is slain.`);
if (def.side === 'enemy') {
  G.stats.kills++;
  if (att && att.side === 'player') gainMomentum(25, att);
}
else G.stats.losses++;
await wait(0.5);
}
async function strikeAnimation(att, def) {
const ac = tileCenter(att.x, att.y);
const dc = tileCenter(def.x, def.y);
att.face = def.x >= att.x ? 1 : -1;
const cls = CLASSES[att.cls];
const ranged = dist(att.x, att.y, def.x, def.y) >= 2;
if (ranged) {
  if (cls.magic) sfx.magic(); else sfx.bow();
  G.projectiles.push({
    x1: ac.px + att.face * 14, y1: ac.py - 26, x2: dc.px, y2: dc.py - 22,
    t: 0, dur: 0.3, kind: cls.magic ? 'spell' : 'arrow', arc: cls.magic ? 46 : 26,
    color: att.cls === 'hexer' ? '#5fd68a' : '#c89aff',
  });
  await wait(0.32);
} else {
  sfx.sword();
  const dx = Math.sign(dc.px - ac.px) * 17;
  const dy = Math.sign(dc.py - ac.py) * 10;
  for (let s = 1; s <= 4; s++) {
    att.px = ac.px + (dx * s) / 4;
    att.py = ac.py + (dy * s) / 4;
    await wait(0.022);
  }
  burst(dc.px - dx * 0.4, dc.py - 22, '#f3e2b8', 8, 190, 0.3, 2.4);
  for (let s = 3; s >= 0; s--) {
    att.px = ac.px + (dx * s) / 4;
    att.py = ac.py + (dy * s) / 4;
    await wait(0.022);
  }
  att.px = ac.px; att.py = ac.py;
}
}
export async function resolveAttack(att, def, opts = {}) {
const f = forecast(att, def, opts);
await strikeAnimation(att, def);
const landed = await applyDamage(att, def, f.dmg, f.hit, f.crit);
if (def.alive && f.counter) {
  await strikeAnimation(def, att);
  await applyDamage(def, att, f.counter.dmg, f.counter.hit, f.counter.crit);
  if (att.alive && f.counter.strikes > 1 && f.strikes === 1) {
    await strikeAnimation(def, att);
    await applyDamage(def, att, f.counter.dmg, f.counter.hit, f.counter.crit);
  }
}
if (att.alive && def.alive && f.strikes > 1) {
  await strikeAnimation(att, def);
  await applyDamage(att, def, f.dmg, f.hit, f.crit);
}
if (att.side === 'player') {
  await awardXp(att, !def.alive ? 32 : landed ? 11 : 4);
}
}
export async function attackTarget(target, abilityId = null) {
const unit = G.selected;
if (!unit || G.busy) return;
G.busy = true;
G.mode = 'idle';
G.forecast = null;
if (abilityId) unit.cd = CLASSES[unit.cls].ability.cd;
await resolveAttack(unit, target, abilityId ? { ability: abilityId } : {});
G.busy = false;
if (await checkBattleEnd()) return;
if (unit.alive && unit.cls === 'lancer' && unit.movedTiles < unit.move) {
  G.selected = unit;
  G.mode = 'canto';
  G.reachable = reachableTiles(unit, unit.move - unit.movedTiles);
  logLine('Kael rides on (Canto): choose a tile, or click Kael to stay.');
  return;
}
finishUnit(unit);
}
export async function cantoMove(tile) {
const unit = G.selected;
if (!unit || G.busy) return;
const reach = G.reachable.get(key(tile.x, tile.y));
if (!reach) return;
G.busy = true;
G.mode = 'idle';
await animateMove(unit, reach.path);
G.busy = false;
finishUnit(unit);
}
function phaseStartEffects(side) {
for (const unit of G.units) {
  if (!unit.alive || unit.side !== side) continue;
  unit.acted = false;
  unit.moved = false;
  unit.movedTiles = 0;
  unit.origin = { x: unit.x, y: unit.y };
  if (side === 'player') {
    unit.rallyAtk = 0;
    unit.wallDef = 0;
    unit.surgeAtk = 0;
    unit.move = CLASSES[unit.cls].move; // Banner Surge's +1 MOV ends here
    if (unit.cd > 0) unit.cd -= 1;
  }
  const terr = terrainAt(unit.x, unit.y);
  const c = tileCenter(unit.x, unit.y);
  if (terr.heal && unit.hp < unit.maxHp) {
    unit.hp = Math.min(unit.maxHp, unit.hp + terr.heal);
    addFloater(c.px, c.py - 46, '+' + terr.heal, '#8fe388');
  }
  if (terr.burn && unit.cls !== 'mage' && unit.cls !== 'golem') {
    unit.hp = Math.max(1, unit.hp - terr.burn);
    addFloater(c.px, c.py - 46, '-' + terr.burn, '#ff8a3c');
    burst(c.px, c.py - 10, '#ff8a3c', 10, 90, 0.5, 2.6);
    logLine(`${unit.name} is scorched by the emberfield.`);
  }
}
if (side === 'player') G.surgeActive = false;
if (side === 'enemy') {
  for (const golem of G.units) {
    if (!golem.alive || golem.cls !== 'golem') continue;
    for (const hero of G.units) {
      if (!hero.alive || hero.side !== 'player') continue;
      if (dist(golem.x, golem.y, hero.x, hero.y) !== 1) continue;
      hero.hp = Math.max(1, hero.hp - 2);
      const c = tileCenter(hero.x, hero.y);
      addFloater(c.px, c.py - 46, '-2 🔥', '#ff8a3c');
      burst(c.px, c.py - 10, '#ff8a3c', 8, 80, 0.5, 2.6);
      logLine(`${hero.name} is scorched by the Ember Golem's emberhide.`);
    }
  }
}
if (side === 'player') {
  const wren = G.units.find((u) => u.alive && u.cls === 'cleric');
  if (wren) {
    for (const ally of G.units) {
      if (ally.alive && ally.side === 'player' && ally !== wren
          && dist(wren.x, wren.y, ally.x, ally.y) === 1 && ally.hp < ally.maxHp) {
        ally.hp = Math.min(ally.maxHp, ally.hp + 2);
        const c = tileCenter(ally.x, ally.y);
        addFloater(c.px, c.py - 46, '+2', '#a8e8a0');
      }
    }
  }
}
}
export async function endPlayerTurn() {
if (G.busy || G.phase !== 'player' || G.screen !== 'battle') return;
G.selected = null;
G.mode = 'idle';
G.menu = null;
G.forecast = null;
G.phase = 'enemy';
G.busy = true;
const epoch = G.epoch;
showBanner('ENEMY PHASE', `Turn ${G.turn}`, '#f0a08a', 1.15);
sfx.banner();
await wait(0.95);
const sc = G.scenario;
if (sc.reinforcements && !G.reinforcementsDone && G.turn >= sc.reinforcements.turn) {
  G.reinforcementsDone = true;
  for (const foe of sc.reinforcements.foes) {
    if (!unitAt(foe.x, foe.y)) {
      const unit = spawnFoe(foe);
      const c = tileCenter(unit.x, unit.y);
      burst(c.px, c.py - 14, '#e06428', 18, 130, 0.7, 3);
    }
  }
  showBanner('REINFORCEMENTS!', 'More of the ashen host pours in', '#f0a08a', 1.4);
  logLine('Enemy reinforcements arrive from the east!');
  sfx.banner();
  await wait(1.0);
}
phaseStartEffects('enemy');
const foes = G.units.filter((u) => u.alive && u.side === 'enemy')
  .sort((a, b) => (b.boss ? 1 : 0) - (a.boss ? 1 : 0));
for (const foe of foes) {
  if (epoch !== G.epoch) return; // battle was restarted mid-phase
  if (!foe.alive || G.screen !== 'battle') continue;
  const plan = planEnemyAction(foe);
  if (!plan) continue;
  if (plan.tile.x !== foe.x || plan.tile.y !== foe.y) {
    await animateMove(foe, plan.tile.path);
    foe.moved = true;
  }
  if (plan.healTarget && plan.healTarget.alive && plan.healTarget.hp < plan.healTarget.maxHp
      && dist(foe.x, foe.y, plan.healTarget.x, plan.healTarget.y) <= 2) {
    foe.face = plan.healTarget.x >= foe.x ? 1 : -1;
    sfx.heal();
    const healed = healUnit(plan.healTarget, CLASSES[foe.cls].heal || 9);
    addFloater(tileCenter(foe.x, foe.y).px, tileCenter(foe.x, foe.y).py - 56, 'ASHEN RITES', '#a8e8a0', true);
    logLine(`${foe.name} mends ${plan.healTarget.name} for ${healed} HP.`);
    await wait(0.5);
  } else if (plan.target && plan.target.alive && inWeaponRange(foe, plan.target.x, plan.target.y)) {
    await resolveAttack(foe, plan.target);
    if (await checkBattleEnd()) { G.busy = false; return; }
  }
  foe.acted = true;
  await wait(0.12);
}
G.turn += 1;
G.stats.turns += 1;
G.phase = 'player';
phaseStartEffects('player');
G.busy = false;
showBanner('PLAYER PHASE', `Turn ${G.turn} — ${G.scenario.objective}`, '#a8d8f0', 1.15);
sfx.banner();
logLine(`— Turn ${G.turn} —`);
}
async function checkBattleEnd() {
if (G.screen !== 'battle') return true;
const heroesAlive = G.units.some((u) => u.alive && u.side === 'player');
const foesAlive = G.units.some((u) => u.alive && u.side === 'enemy');
const bossAlive = G.units.some((u) => u.alive && u.side === 'enemy' && u.boss);
if (!heroesAlive) { await defeat(); return true; }
if (G.scenario.objectiveKind === 'boss' && !bossAlive) { await victory(); return true; }
if (!foesAlive) { await victory(); return true; }
return false;
}
export function battleStars() {
let stars = 1;
if (G.turn <= G.scenario.par) stars++;
const losses = G.units.filter((u) => u.side === 'player' && !u.alive).length;
if (losses === 0) stars++;
return stars;
}
async function victory() {
saveHeroes();
if (!G.campaign.cleared.includes(G.scenario.id)) G.campaign.cleared.push(G.scenario.id);
G.screen = 'victory';
G.busy = false;
G.selected = null;
G.mode = 'idle';
G.menu = null;
sfx.victory();
for (let i = 0; i < 5; i++) {
  burst(180 + i * 160, 240 + (i % 2) * 70, ['#ffd968', '#7fc4e8', '#a8e8a0'][i % 3], 30, 210, 1.1, 3.4);
}
await wait(0.4);
}
async function defeat() {
G.screen = 'defeat';
G.busy = false;
G.selected = null;
G.mode = 'idle';
G.menu = null;
sfx.defeat();
await wait(0.4);
}
export function restartScenario() {
startScenario(G.scenarioIndex);
}
export function advanceCampaign() {
if (G.scenarioIndex + 1 < SCENARIOS.length) startScenario(G.scenarioIndex + 1);
else G.screen = 'campaign';
}
export function snapshot() {
return {
  screen: G.screen,
  scenario: G.scenario ? G.scenario.id : null,
  turn: G.turn,
  phase: G.phase,
  mode: G.mode,
  busy: G.busy,
  momentum: G.momentum,
  surgeActive: G.surgeActive,
  heroes: G.units.filter((u) => u.side === 'player')
    .map((u) => ({ id: u.id, x: u.x, y: u.y, hp: u.hp, alive: u.alive, acted: u.acted, level: u.level })),
  foes: G.units.filter((u) => u.side === 'enemy')
    .map((u) => ({ name: u.name, cls: u.cls, x: u.x, y: u.y, hp: u.hp, alive: u.alive })),
  log: G.log.slice(-6),
};
}
