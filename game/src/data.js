// Static game data: terrain, unit classes, the six heroes of the Emberbanner,
// the ashen host they fight, and the three campaign scenarios.

export const COLS = 13;
export const ROWS = 9;

// Terrain legend for the scenario maps below.
// cost: movement points to enter (99 = impassable). def/avoid: bonuses for a
// unit standing there. heal: HP restored at the start of its side's phase.
export const TERRAIN = {
  '.': { id: 'plain',   name: 'Meadow',    cost: 1,  def: 0, avoid: 0,  blurb: 'Open ground.' },
  '=': { id: 'road',    name: 'Old Road',  cost: 1,  def: 0, avoid: 0,  blurb: 'Firm footing, no cover.' },
  'T': { id: 'forest',  name: 'Pinewood',  cost: 2,  def: 2, avoid: 15, blurb: '+2 DEF, +15 avoid. Costs 2 to enter.' },
  '^': { id: 'hill',    name: 'Hill',      cost: 2,  def: 1, avoid: 10, blurb: '+1 DEF, +10 avoid. Archers gain +1 range here.' },
  '#': { id: 'ruins',   name: 'Ruins',     cost: 2,  def: 2, avoid: 10, blurb: '+2 DEF, +10 avoid. Costs 2 to enter.' },
  'F': { id: 'fort',    name: 'Fort',      cost: 2,  def: 3, avoid: 10, heal: 5, blurb: '+3 DEF, +10 avoid, restores 5 HP each turn.' },
  'B': { id: 'bridge',  name: 'Bridge',    cost: 1,  def: 0, avoid: 0,  blurb: 'The only dry crossing.' },
  's': { id: 'shallows', name: 'Shallows', cost: 3,  def: 0, avoid: -10, blurb: 'Slow wading: costs 3, -10 avoid.' },
  '~': { id: 'water',   name: 'River',     cost: 99, def: 0, avoid: 0,  blurb: 'Too deep to cross.' },
  'M': { id: 'peak',    name: 'Crag',      cost: 99, def: 0, avoid: 0,  blurb: 'Sheer rock. Impassable.' },
  '*': { id: 'ember',   name: 'Emberfield', cost: 2, def: 0, avoid: 0,  burn: 3, blurb: 'Burning ash: 3 damage at the start of your turn.' },
};

// Unit classes. range is [min, max] in Manhattan tiles; magic strikes RES
// instead of DEF. growth: stat gains rolled on level-up (percent chance each).
export const CLASSES = {
  knight: {
    name: 'Banner Knight', weapon: 'Oathkeeper Blade', hp: 27, atk: 11, def: 6, res: 3, spd: 6,
    move: 5, range: [1, 1], magic: false, crit: 5,
    ability: { id: 'rally', name: 'Rally', cd: 3, kind: 'self', blurb: 'Adjacent allies gain +3 ATK until your next turn.' },
    passive: 'Inspire: adjacent allies gain +10 hit.',
    growth: { hp: 80, atk: 55, def: 50, res: 30, spd: 40 },
  },
  archer: {
    name: 'Longbow Archer', weapon: 'Yew Longbow', hp: 19, atk: 10, def: 3, res: 3, spd: 8,
    move: 5, range: [2, 3], magic: false, crit: 15,
    ability: { id: 'pierce', name: 'Piercing Shot', cd: 3, kind: 'attack', blurb: 'A shot that ignores DEF, +10 hit.' },
    passive: 'Deadeye: +20 crit when shooting from a hill.',
    growth: { hp: 60, atk: 60, def: 30, res: 30, spd: 65 },
  },
  mage: {
    name: 'Ember Mage', weapon: 'Cinder Tome', hp: 17, atk: 12, def: 2, res: 6, spd: 7,
    move: 5, range: [1, 2], magic: true, crit: 10,
    ability: { id: 'fireball', name: 'Fireball', cd: 3, kind: 'tile', blurb: 'Blast every foe in a 3x3 area within 2 tiles. No counter.' },
    passive: 'Emberheart: unharmed by emberfields, +2 ATK standing in one.',
    growth: { hp: 55, atk: 70, def: 25, res: 55, spd: 50 },
  },
  cleric: {
    name: 'Dawn Cleric', weapon: 'Pilgrim Staff', hp: 19, atk: 7, def: 3, res: 7, spd: 7,
    move: 5, range: [1, 2], magic: true, crit: 0, heal: 11,
    ability: { id: 'greatmend', name: 'Greater Mend', cd: 3, kind: 'self', blurb: 'Restore 12 HP to every ally within 2 tiles.' },
    passive: 'Sanctuary: adjacent allies restore 2 HP each turn.',
    growth: { hp: 65, atk: 40, def: 35, res: 65, spd: 55 },
  },
  lancer: {
    name: 'Vale Lancer', weapon: 'Ashwood Lance', hp: 23, atk: 11, def: 4, res: 2, spd: 9,
    move: 7, range: [1, 1], magic: false, crit: 10,
    ability: { id: 'rush', name: 'Lance Rush', cd: 2, kind: 'attack', blurb: 'A charging strike at +5 ATK.' },
    passive: 'Charge: +3 ATK after moving 4+ tiles. Canto: move again after attacking.',
    growth: { hp: 70, atk: 60, def: 40, res: 25, spd: 60 },
  },
  warden: {
    name: 'Shieldwarden', weapon: 'Tower Maul', hp: 33, atk: 9, def: 8, res: 2, spd: 4,
    move: 4, range: [1, 1], magic: false, crit: 0,
    ability: { id: 'shieldwall', name: 'Shield Wall', cd: 3, kind: 'self', blurb: 'Self and adjacent allies gain +4 DEF/RES for a turn.' },
    passive: 'Guard: adjacent allies take 3 less damage.',
    growth: { hp: 90, atk: 45, def: 65, res: 30, spd: 25 },
  },
  raider: {
    name: 'Ash Raider', weapon: 'Notched Axe', hp: 21, atk: 10, def: 4, res: 1, spd: 7,
    move: 5, range: [1, 1], magic: false, crit: 5,
    growth: { hp: 60, atk: 40, def: 30, res: 10, spd: 40 },
  },
  crossbow: {
    name: 'Crossbowman', weapon: 'Iron Crossbow', hp: 18, atk: 10, def: 3, res: 2, spd: 6,
    move: 5, range: [2, 3], magic: false, crit: 10,
    growth: { hp: 50, atk: 45, def: 25, res: 15, spd: 35 },
  },
  hexer: {
    name: 'Hexer', weapon: 'Grave Candle', hp: 17, atk: 11, def: 2, res: 6, spd: 7,
    move: 5, range: [1, 2], magic: true, crit: 10,
    growth: { hp: 45, atk: 55, def: 20, res: 50, spd: 40 },
  },
  brute: {
    name: 'Cinder Brute', weapon: 'Slag Hammer', hp: 34, atk: 13, def: 5, res: 0, spd: 3,
    move: 4, range: [1, 1], magic: false, crit: 0,
    growth: { hp: 85, atk: 50, def: 45, res: 5, spd: 15 },
  },
  wolf: {
    name: 'Ash Wolf', weapon: 'Fangs', hp: 16, atk: 9, def: 2, res: 1, spd: 11,
    move: 7, range: [1, 1], magic: false, crit: 15,
    growth: { hp: 50, atk: 45, def: 20, res: 10, spd: 60 },
  },
  warlord: {
    name: 'Ashen Warlord', weapon: 'Kingsbane Axe', hp: 46, atk: 15, def: 7, res: 4, spd: 7,
    move: 5, range: [1, 2], magic: false, crit: 15, boss: true,
    growth: { hp: 90, atk: 60, def: 55, res: 35, spd: 45 },
  },
};

// The six heroes. They persist across the campaign: wounds mend between
// battles, levels and experience carry over.
export const HEROES = [
  { id: 'aldric', name: 'Ser Aldric', cls: 'knight', title: 'Bearer of the Emberbanner' },
  { id: 'mira',   name: 'Mira',       cls: 'archer', title: 'The Long Shot of Emberfall' },
  { id: 'tomas',  name: 'Tomas',      cls: 'mage',   title: 'Apprentice of the Cinder Court' },
  { id: 'wren',   name: 'Sister Wren', cls: 'cleric', title: 'Voice of the Dawn' },
  { id: 'kael',   name: 'Kael',       cls: 'lancer', title: 'Fastest Lance in the Vale' },
  { id: 'bram',   name: 'Bram',       cls: 'warden', title: 'The Wall That Walks' },
];

export const SCENARIOS = [
  {
    id: 'ford',
    title: 'I. The Ford at Emberfall',
    objective: 'Rout the ashen host',
    objectiveKind: 'rout',
    par: 7,
    intro: 'Raiders hold the far bank of the Emberfall. Cross the bridge, break their line, and drive them from the vale.',
    map: [
      '..T...~..T...',
      '.T..^.s..^...',
      '....T.~..T..T',
      '.==...~..#...',
      '...===B===...',
      '..T...~...T..',
      '.^....s..T...',
      '....T.~....^.',
      '..T...~..T...',
    ],
    heroes: { aldric: [3, 4], bram: [2, 4], kael: [1, 6], mira: [1, 2], tomas: [2, 5], wren: [1, 4] },
    foes: [
      { cls: 'raider', x: 9, y: 4, name: 'Raider' },
      { cls: 'raider', x: 10, y: 3, name: 'Raider' },
      { cls: 'crossbow', x: 11, y: 2, name: 'Crossbowman' },
      { cls: 'raider', x: 9, y: 6, name: 'Raider' },
      { cls: 'wolf', x: 10, y: 6, name: 'Ash Wolf' },
      { cls: 'hexer', x: 11, y: 5, name: 'Hexer' },
      { cls: 'brute', x: 8, y: 4, name: 'Cinder Brute' },
    ],
    scale: { hp: 0, atk: 0 },
  },
  {
    id: 'bell',
    title: 'II. Ruins of the Ninth Bell',
    objective: 'Ser Aldric must seize the bell fort (or rout the host)',
    objectiveKind: 'seize',
    par: 9,
    intro: 'The old bell fort watches the vale road. Take it before the ashen host burns the ruins around it. Expect reinforcements.',
    map: [
      'T....#....T..',
      '..T..#..^....',
      '.^...##...T..',
      '....T....#...',
      '.==....##..F.',
      '..T..#.......',
      '.#...T...^...',
      '....^....T...',
      'T.....#....T.',
    ],
    heroes: { aldric: [2, 4], bram: [2, 3], kael: [1, 6], mira: [1, 2], tomas: [2, 5], wren: [1, 4] },
    foes: [
      { cls: 'raider', x: 8, y: 4, name: 'Raider' },
      { cls: 'raider', x: 9, y: 3, name: 'Raider' },
      { cls: 'crossbow', x: 10, y: 2, name: 'Crossbowman' },
      { cls: 'hexer', x: 9, y: 6, name: 'Hexer' },
      { cls: 'wolf', x: 8, y: 7, name: 'Ash Wolf' },
      { cls: 'raider', x: 7, y: 5, name: 'Raider' },
      { cls: 'brute', x: 10, y: 4, name: 'Bell Captain', boss: true },
      { cls: 'crossbow', x: 11, y: 6, name: 'Crossbowman' },
    ],
    reinforcements: {
      turn: 3,
      foes: [
        { cls: 'wolf', x: 12, y: 1, name: 'Ash Wolf' },
        { cls: 'raider', x: 12, y: 7, name: 'Raider' },
        { cls: 'hexer', x: 12, y: 4, name: 'Hexer' },
      ],
    },
    scale: { hp: 3, atk: 1 },
  },
  {
    id: 'warlord',
    title: 'III. The Ashen Warlord',
    objective: 'Defeat the Ashen Warlord',
    objectiveKind: 'boss',
    par: 9,
    intro: 'Beyond the emberfields waits the Warlord who burned the vale. End him, and the banner flies again.',
    map: [
      '..M...F...M..',
      '.M..T...T..M.',
      '.....*.*.....',
      '.T...***...T.',
      '.....*.*.....',
      '..^.......^..',
      '.T...#.#...T.',
      '....T...T....',
      '..T.......T..',
    ],
    heroes: { aldric: [6, 7], bram: [5, 7], kael: [3, 8], mira: [4, 8], tomas: [8, 8], wren: [7, 7] },
    foes: [
      { cls: 'warlord', x: 6, y: 1, name: 'Ashen Warlord', boss: true },
      { cls: 'brute', x: 4, y: 2, name: 'Cinder Brute' },
      { cls: 'brute', x: 8, y: 2, name: 'Cinder Brute' },
      { cls: 'hexer', x: 4, y: 3, name: 'Hexer' },
      { cls: 'hexer', x: 8, y: 3, name: 'Hexer' },
      { cls: 'crossbow', x: 3, y: 2, name: 'Crossbowman' },
      { cls: 'crossbow', x: 9, y: 2, name: 'Crossbowman' },
      { cls: 'wolf', x: 2, y: 5, name: 'Ash Wolf' },
      { cls: 'wolf', x: 10, y: 5, name: 'Ash Wolf' },
      { cls: 'raider', x: 6, y: 4, name: 'Raider' },
    ],
    scale: { hp: 5, atk: 1 },
  },
];
