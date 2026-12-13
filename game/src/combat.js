// Combat mathematics: effective stats with terrain and passives folded in,
// hit/crit/damage forecasts shown before you commit, and experience growth.

import { CLASSES } from './data.js';
import { G } from './state.js';
import { terrainAt, inWeaponRange, dist } from './board.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Temporary modifiers live on the unit: rallyAtk, wallDef, movedTiles.
export function effAtk(unit, opts = {}) {
  let atk = unit.atk + (unit.rallyAtk || 0);
  if (unit.cls === 'lancer' && (unit.movedTiles || 0) >= 4) atk += 3; // Charge
  if (unit.cls === 'mage' && terrainAt(unit.x, unit.y).id === 'ember') atk += 2; // Emberheart
  if (opts.ability === 'rush') atk += 5;
  if (opts.ability === 'fireball') atk -= 2;
  return atk;
}

export function effDef(unit, magic) {
  const terr = terrainAt(unit.x, unit.y);
  const terrainBonus = magic ? Math.floor(terr.def / 2) : terr.def;
  return (magic ? unit.res : unit.def) + terrainBonus + (unit.wallDef || 0);
}

// Bram's Guard: a hero beside the Shieldwarden takes 3 less damage.
export function guardReduction(defender) {
  if (defender.side !== 'player' || defender.cls === 'warden') return 0;
  const warden = G.units.find(
    (u) => u.alive && u.side === 'player' && u.cls === 'warden' && dist(u.x, u.y, defender.x, defender.y) === 1,
  );
  return warden ? 3 : 0;
}

export function strikeDamage(att, def, opts = {}) {
  const magic = CLASSES[att.cls].magic;
  let dmg = effAtk(att, opts) - (opts.ability === 'pierce' ? 0 : effDef(def, magic));
  dmg -= guardReduction(def);
  return Math.max(1, dmg);
}

export function hitChance(att, def, opts = {}) {
  const terr = terrainAt(def.x, def.y);
  let hit = 84 + (att.spd - def.spd) * 2 - terr.avoid;
  // Ser Aldric's Inspire steadies nearby allies.
  if (att.side === 'player' && att.cls !== 'knight') {
    const knight = G.units.find(
      (u) => u.alive && u.side === 'player' && u.cls === 'knight' && dist(u.x, u.y, att.x, att.y) === 1,
    );
    if (knight) hit += 10;
  }
  if (opts.ability === 'pierce') hit += 10;
  return clamp(Math.round(hit), 30, 99);
}

export function critChance(att, def) {
  let crit = CLASSES[att.cls].crit + Math.max(0, att.spd - def.spd);
  if (att.cls === 'archer' && terrainAt(att.x, att.y).id === 'hill') crit += 20; // Deadeye
  return clamp(Math.round(crit), 0, 80);
}

const strikesFor = (att, def) => (att.spd - def.spd >= 4 ? 2 : 1);

// The full preview the panel shows: your blow, their counter, follow-ups.
export function forecast(att, def, opts = {}) {
  const dmg = strikeDamage(att, def, opts);
  const strikes = strikesFor(att, def);
  const canCounter = opts.ability !== 'fireball' && inWeaponRange(def, att.x, att.y);
  const counter = canCounter
    ? {
        dmg: strikeDamage(def, att),
        hit: hitChance(def, att),
        crit: critChance(def, att),
        strikes: strikesFor(def, att),
      }
    : null;
  return {
    dmg,
    hit: hitChance(att, def, opts),
    crit: critChance(att, def),
    strikes,
    counter,
    lethal: dmg * strikes >= def.hp,
    counterLethal: !!counter && counter.dmg * counter.strikes >= att.hp,
  };
}

// Experience: landing blows and heals teach; kills teach most. Returns the
// list of stat gains when a level is gained, for the level-up fanfare.
export function gainXp(unit, amount) {
  if (unit.side !== 'player' || !unit.alive) return null;
  unit.xp += amount;
  if (unit.xp < 100) return null;
  unit.xp -= 100;
  unit.level += 1;
  const growth = CLASSES[unit.cls].growth;
  const gains = {};
  for (const stat of ['hp', 'atk', 'def', 'res', 'spd']) {
    if (G.rng.chance(growth[stat])) {
      gains[stat] = 1;
      if (stat === 'hp') { unit.maxHp += 1; unit.hp += 1; }
      else unit[stat] += 1;
    }
  }
  if (!Object.keys(gains).length) { gains.hp = 1; unit.maxHp += 1; unit.hp += 1; }
  return gains;
}
