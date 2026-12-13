// Unit artwork: every class is drawn from canvas paths with a distinct
// silhouette (plumed knight, hooded archer, horse lancer, tower-shield
// warden, ash wolf, horned warlord...). Player units wear teal and gold,
// the ashen host wears charcoal and ember-red.

const PALETTES = {
  player: { main: '#2e6f8e', dark: '#1d4a61', trim: '#e8c15a', cloth: '#3f8fb5', skin: '#e8b98d' },
  enemy: { main: '#5a3a3a', dark: '#332222', trim: '#e06428', cloth: '#7a4440', skin: '#c99b78' },
};
const ACCENTS = {
  knight: '#7fc4e8', archer: '#7fae4c', mage: '#b06fd6', cleric: '#f2e3b3',
  lancer: '#e8c15a', warden: '#9fb4c7', raider: '#c0392b', crossbow: '#8a8f6a',
  hexer: '#5fd68a', brute: '#d68a4c', wolf: '#6b6f7a', warlord: '#ff7a2e',
};

function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function blob(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.stroke();
}

// A standing figure, feet at (0, 22), head near (0, -24), facing +x.
function figure(ctx, unit, pal, accent) {
  const cls = unit.cls;
  const big = cls === 'brute' || cls === 'warlord' || cls === 'warden';
  const bulk = big ? 1.22 : 1;

  // Cloak / robe skirt
  const robe = cls === 'mage' || cls === 'cleric' || cls === 'hexer';
  poly(ctx, [[-11 * bulk, 22], [-8 * bulk, -6], [8 * bulk, -6], [12 * bulk, 22]], robe ? pal.main : pal.dark);
  poly(ctx, [[-11 * bulk, 22], [-8 * bulk, -6], [-2, -6], [-3, 22]], 'rgba(0,0,0,0.18)');
  // Torso armour
  poly(ctx, [[-9 * bulk, -4], [-7 * bulk, -16], [7 * bulk, -16], [9 * bulk, -4]], robe ? pal.cloth : pal.main);
  limb(ctx, -7 * bulk, -15, 7 * bulk, -15, 2.4, pal.trim);
  blob(ctx, 0, -10, 3, 3.4, accent);
  // Arms
  limb(ctx, -7 * bulk, -14, -13 * bulk, -2, 5, pal.dark);
  limb(ctx, 7 * bulk, -14, 13 * bulk, -4, 5, pal.dark);
  blob(ctx, 13 * bulk, -4, 2.6, 2.6, pal.skin);
  // Head
  blob(ctx, 0, -21, 6.4, 7, pal.skin);
  blob(ctx, 2.6, -21, 1.1, 1.4, '#2a1c12'); // eye

  if (cls === 'knight') {
    poly(ctx, [[-7, -24], [-6, -31], [6, -31], [7, -24], [3, -26], [-3, -26]], '#c8d4de');
    poly(ctx, [[-2, -31], [3, -38], [8, -36], [4, -30]], accent); // plume
    limb(ctx, 13, -4, 24, -20, 3.4, '#e8eef4'); // sword
    limb(ctx, 11, -1, 16, -7, 2.6, pal.trim);
    poly(ctx, [[-18, -14], [-9, -16], [-9, 2], [-13.5, 8], [-18, 2]], pal.main); // shield
    poly(ctx, [[-16, -12], [-11, -13], [-11, 0], [-13.5, 4], [-16, 0]], pal.trim);
  } else if (cls === 'archer' || cls === 'crossbow') {
    poly(ctx, [[-7, -18], [-6, -29], [2, -33], [7, -27], [6, -18], [0, -24]], cls === 'archer' ? '#4c6e35' : '#4a4a42');
    if (cls === 'archer') {
      ctx.beginPath();
      ctx.arc(15, -10, 15, -1.25, 1.25);
      ctx.lineWidth = 3; ctx.strokeStyle = '#7a5230'; ctx.stroke();
      limb(ctx, 20.5, -24, 20.5, 4, 1.2, '#e8e0cc');
      limb(ctx, 4, -10, 21, -10, 1.8, '#c8a878');
      poly(ctx, [[21, -12.5], [25, -10], [21, -7.5]], '#e8eef4');
    } else {
      limb(ctx, 6, -8, 24, -8, 3.6, '#6a4a2c');
      limb(ctx, 21, -17, 21, 1, 2.6, '#8a6a44');
      limb(ctx, 13, -8, 22, -8, 1.4, '#e8eef4');
    }
  } else if (cls === 'mage' || cls === 'hexer') {
    poly(ctx, [[-9, -26], [9, -26], [3, -44]], cls === 'mage' ? '#5a3a7a' : '#26332a');
    poly(ctx, [[-9, -26], [9, -26], [7, -22], [-7, -22]], accent);
    limb(ctx, 13, 20, 15, -26, 3.2, '#6a4a2c'); // staff
    const glow = 0.75 + Math.sin(performance.now() / 280) * 0.25;
    blob(ctx, 15.5, -30, 5.5 * glow, 5.5 * glow, accent + '55');
    blob(ctx, 15.5, -30, 3.2, 3.2, accent);
  } else if (cls === 'cleric') {
    poly(ctx, [[-7, -19], [-6, -30], [6, -30], [7, -19], [0, -25]], '#f2ead2');
    limb(ctx, 13, 20, 14, -28, 3, '#a87f3f');
    blob(ctx, 14, -33, 4.6, 4.6, '#ffd968');
    blob(ctx, 14, -33, 2.4, 2.4, '#fff3c4');
    limb(ctx, -8, -8, 8, -8, 2.2, pal.trim);
  } else if (cls === 'warden') {
    poly(ctx, [[-8, -24], [-7, -32], [7, -32], [8, -24]], '#aebfcc');
    limb(ctx, -7, -28, 7, -28, 2.2, pal.trim);
    poly(ctx, [[8, -18], [20, -18], [20, 14], [14, 20], [8, 14]], '#8fa5b8'); // tower shield
    poly(ctx, [[11, -14], [17, -14], [17, 11], [14, 15], [11, 11]], pal.main);
    blob(ctx, 14, -2, 3, 3, pal.trim);
    limb(ctx, -13, -2, -19, -18, 3.4, '#6a4a2c'); // maul
    poly(ctx, [[-24, -24], [-15, -26], [-14, -17], [-23, -15]], '#7a8896');
  } else if (cls === 'raider') {
    poly(ctx, [[-7, -24], [-6, -31], [6, -31], [7, -24]], '#4a3a34');
    poly(ctx, [[-6, -29], [-13, -36], [-12, -27]], '#d8cbb0'); // horns
    poly(ctx, [[6, -29], [13, -36], [12, -27]], '#d8cbb0');
    limb(ctx, 13, -4, 17, -20, 3.2, '#6a4a2c'); // axe
    poly(ctx, [[15, -26], [26, -22], [24, -12], [16, -15]], '#b8c2cc');
  } else if (cls === 'brute') {
    blob(ctx, 0, -22, 7.4, 7.6, pal.skin);
    poly(ctx, [[-8, -27], [8, -27], [6, -20], [-6, -20]], '#3a2c24'); // brow band
    limb(ctx, 14, -4, 20, -24, 4, '#5a4030'); // slag hammer
    poly(ctx, [[13, -32], [27, -30], [26, -19], [14, -20]], '#6e625a');
    blob(ctx, 20, -25, 2.4, 2.4, '#ff8a3c');
    limb(ctx, -9, -12, 9, -12, 3, pal.trim);
  } else if (cls === 'warlord') {
    poly(ctx, [[-12, 22], [-9, -14], [-4, -14], [-5, 22]], '#241a1a'); // cape
    poly(ctx, [[-8, -24], [-7, -33], [7, -33], [8, -24], [3, -27], [-3, -27]], '#3a3236');
    poly(ctx, [[-7, -31], [-17, -42], [-14, -28]], '#d8cbb0');
    poly(ctx, [[7, -31], [17, -42], [14, -28]], '#d8cbb0');
    blob(ctx, 3, -22, 1.5, 1.5, '#ffb03c'); // ember eye
    limb(ctx, 14, -4, 19, -26, 4, '#4a3428'); // kingsbane axe
    poly(ctx, [[16, -34], [31, -28], [28, -14], [17, -19]], '#c8ccd4');
    poly(ctx, [[16, -34], [31, -28], [29, -23], [17, -27]], '#ff7a2e');
  }
}

function horseAndRider(ctx, unit, pal, accent) {
  const coat = unit.side === 'player' ? '#8a6a4a' : '#4a3a36';
  // Legs
  for (const [lx, bend] of [[-13, 3], [-8, -2], [9, 2], [14, -3]]) {
    limb(ctx, lx, 8, lx + bend, 22, 3.6, coat);
  }
  blob(ctx, 0, 2, 17, 8.5, coat); // barrel
  poly(ctx, [[10, -2], [19, -14], [25, -12], [17, 2]], coat); // neck
  poly(ctx, [[18, -15], [29, -11], [28, -6], [19, -8]], coat); // head
  poly(ctx, [[17, -14], [19, -20], [22, -14]], coat); // ear
  poly(ctx, [[11, -6], [18, -16], [15, -3]], '#3a2c20'); // mane
  poly(ctx, [[-16, -2], [-24, 10], [-19, 12], [-14, 4]], '#3a2c20'); // tail
  poly(ctx, [[-7, -4], [7, -4], [6, 4], [-6, 4]], pal.main); // caparison
  limb(ctx, -7, 3, 6, 3, 2, pal.trim);
  // Rider
  poly(ctx, [[-6, -6], [-4, -18], [5, -18], [6, -6]], pal.main);
  limb(ctx, -4, -17, 5, -17, 2.2, pal.trim);
  blob(ctx, 0, -23, 5.8, 6.4, pal.skin);
  poly(ctx, [[-6, -26], [-5, -32], [5, -32], [6, -26]], '#c8d4de');
  poly(ctx, [[-1, -32], [3, -38], [7, -36], [3, -31]], accent);
  limb(ctx, 4, -15, 11, -9, 4.4, pal.dark);
  limb(ctx, -6, -22, 30, -14, 3, '#a87f3f'); // lance couched
  poly(ctx, [[30, -16.5], [37, -13.5], [30, -11]], '#e8eef4');
  poly(ctx, [[8, -19], [15, -17], [11, -12]], accent); // pennon
}

function wolfFigure(ctx, pal, accent) {
  const coat = '#565b66';
  for (const [lx, bend] of [[-11, 2], [-6, -2], [8, 2], [13, -2]]) {
    limb(ctx, lx, 10, lx + bend, 22, 3.4, coat);
  }
  blob(ctx, 0, 4, 16, 8, coat);
  poly(ctx, [[-14, 0], [-24, -6], [-22, 4], [-14, 7]], coat); // tail
  poly(ctx, [[10, -2], [20, -10], [27, -6], [27, -1], [18, 3]], coat); // head
  poly(ctx, [[14, -8], [15, -15], [19, -9]], coat);
  poly(ctx, [[19, -9], [21, -15], [24, -8]], coat);
  blob(ctx, 21, -5, 1.4, 1.4, '#ffb03c');
  poly(ctx, [[24, -1], [27, -1], [25, 2]], '#e8eef4'); // fang
  for (let i = 0; i < 4; i++) poly(ctx, [[-8 + i * 6, -3], [-5 + i * 6, -9], [-2 + i * 6, -3]], '#434854');
  limb(ctx, -10, -2, 10, -2, 2, accent);
}

export function drawUnitFigure(ctx, unit, px, py, scale = 1, opts = {}) {
  const pal = PALETTES[unit.side];
  const accent = ACCENTS[unit.cls] || pal.trim;
  ctx.save();
  ctx.translate(px, py);
  // Ground shadow and side ring
  blob(ctx, 0, 23 * scale, 17 * scale, 5.5 * scale, 'rgba(0,0,0,0.32)');
  ctx.beginPath();
  ctx.ellipse(0, 23 * scale, 18 * scale, 6 * scale, 0, 0, Math.PI * 2);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = unit.side === 'player' ? 'rgba(94,196,235,0.85)' : 'rgba(240,96,64,0.85)';
  ctx.stroke();
  const bob = opts.still ? 0 : Math.sin(performance.now() / 520 + unit.seed * 7) * 1.1;
  ctx.translate(0, bob * scale);
  ctx.scale((unit.face || 1) * scale, scale);
  if (opts.greyed) ctx.globalAlpha = 0.55;
  if (unit.cls === 'lancer') horseAndRider(ctx, unit, pal, accent);
  else if (unit.cls === 'wolf') wolfFigure(ctx, pal, accent);
  else figure(ctx, unit, pal, accent);
  if (opts.flash > 0) {
    const glow = ctx.createRadialGradient(0, -8, 2, 0, -8, 30);
    glow.addColorStop(0, `rgba(255,255,255,${Math.min(0.8, opts.flash)})`);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-32, -44, 64, 72);
  }
  ctx.restore();
}

// A framed bust for the side panel: big head, class headgear, weapon diagonal.
export function drawPortrait(ctx, unit, x, y, w, h) {
  const pal = PALETTES[unit.side];
  const accent = ACCENTS[unit.cls] || pal.trim;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, unit.side === 'player' ? '#274b5e' : '#4a2c28');
  grad.addColorStop(1, '#17110c');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  // Sunburst rays behind the bust
  ctx.save();
  ctx.translate(x + w / 2, y + h * 0.62);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    poly(ctx, [[0, 0], [w * 0.75, -7], [w * 0.75, 7]], 'rgba(255,205,120,0.10)');
  }
  ctx.restore();
  const cx = x + w / 2;
  const cy = y + h * 0.46;
  const s = h / 92;
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  const fake = { ...unit, face: 1, seed: 0 };
  if (unit.cls === 'lancer' || unit.cls === 'wolf') {
    ctx.translate(0, 6);
    if (unit.cls === 'lancer') horseAndRider(ctx, fake, pal, accent);
    else wolfFigure(ctx, pal, accent);
  } else {
    ctx.translate(0, 26);
    ctx.scale(1.5, 1.5);
    figure(ctx, fake, pal, accent);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(232,193,90,0.65)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6);
}
