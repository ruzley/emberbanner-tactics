// Unit artwork: every class is drawn from canvas paths with a distinct
// silhouette (plumed knight, hooded archer, horse lancer, tower-shield
// warden, ash wolf, horned warlord...). Player units wear teal and gold,
// the ashen host wears charcoal and ember-red. Shapes carry a thin dark
// outline and a lit edge so figures pop off the painted terrain, and a
// glowing team ring (sky blue for heroes, ember red for foes) anchors
// every unit to its tile.
const PALETTES = {
player: { main: '#2e6f8e', dark: '#1d4a61', trim: '#e8c15a', cloth: '#3f8fb5', skin: '#e8b98d' },
enemy: { main: '#5a3a3a', dark: '#332222', trim: '#e06428', cloth: '#7a4440', skin: '#c99b78' },
};
const ACCENTS = {
knight: '#7fc4e8', archer: '#7fae4c', mage: '#b06fd6', cleric: '#f2e3b3',
lancer: '#e8c15a', warden: '#9fb4c7', raider: '#c0392b', crossbow: '#8a8f6a',
hexer: '#5fd68a', brute: '#d68a4c', wolf: '#6b6f7a', warlord: '#ff7a2e',
shaman: '#e8d8a8', golem: '#ff9a3c',
};
const OUTLINE = 'rgba(26,17,10,0.42)';
function poly(ctx, pts, fill, outline = true) {
ctx.beginPath();
ctx.moveTo(pts[0][0], pts[0][1]);
for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
ctx.closePath();
ctx.fillStyle = fill;
ctx.fill();
if (outline) {
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.1;
  ctx.lineJoin = 'round';
  ctx.stroke();
}
}
function blob(ctx, x, y, rx, ry, fill, outline = true) {
ctx.beginPath();
ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
ctx.fillStyle = fill;
ctx.fill();
if (outline && rx > 2) {
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1;
  ctx.stroke();
}
}
function limb(ctx, x1, y1, x2, y2, w, color) {
ctx.lineCap = 'round';
ctx.beginPath();
ctx.moveTo(x1, y1);
ctx.lineTo(x2, y2);
ctx.lineWidth = w + 1.7;
ctx.strokeStyle = OUTLINE;
ctx.stroke();
ctx.beginPath();
ctx.moveTo(x1, y1);
ctx.lineTo(x2, y2);
ctx.lineWidth = w;
ctx.strokeStyle = color;
ctx.stroke();
}
function figure(ctx, unit, pal, accent) {
const cls = unit.cls;
const big = cls === 'brute' || cls === 'warlord' || cls === 'warden' || cls === 'golem';
const bulk = big ? 1.22 : 1;
const robe = cls === 'mage' || cls === 'cleric' || cls === 'hexer' || cls === 'shaman';
if (!robe) {
  poly(ctx, [[-8 * bulk, -15], [-16 * bulk, 20], [-9 * bulk, 22], [-5 * bulk, -8]], pal.dark);
  poly(ctx, [[-16 * bulk, 20], [-13 * bulk, 21.4], [-8.5 * bulk, -6], [-10 * bulk, -6]], accent, false);
}
poly(ctx, [[-11 * bulk, 22], [-8 * bulk, -6], [8 * bulk, -6], [12 * bulk, 22]], robe ? pal.main : pal.dark);
poly(ctx, [[-11 * bulk, 22], [-8 * bulk, -6], [-2, -6], [-3, 22]], 'rgba(0,0,0,0.20)', false);
poly(ctx, [[4, -6], [8 * bulk, -6], [12 * bulk, 22], [7, 22]], 'rgba(255,240,200,0.14)', false);
limb(ctx, -10.6 * bulk, 21.2, 11.6 * bulk, 21.2, 1.8, pal.trim);
blob(ctx, -5.5 * bulk, 22.4, 3.4, 1.9, '#3a2a1e');
blob(ctx, 6 * bulk, 22.4, 3.4, 1.9, '#3a2a1e');
poly(ctx, [[-9 * bulk, -4], [-7 * bulk, -16], [7 * bulk, -16], [9 * bulk, -4]], robe ? pal.cloth : pal.main);
poly(ctx, [[1, -16], [7 * bulk, -16], [9 * bulk, -4], [4, -4]], 'rgba(255,240,200,0.16)', false);
limb(ctx, -7 * bulk, -15, 7 * bulk, -15, 2.4, pal.trim);
limb(ctx, -8.6 * bulk, -5, 8.6 * bulk, -5, 2.6, '#4a3423');
blob(ctx, 0, -5, 2.2, 2, pal.trim);
blob(ctx, 0, -10.5, 3.1, 3.6, accent);
blob(ctx, -0.9, -11.8, 1.1, 1.4, 'rgba(255,255,255,0.75)', false);
blob(ctx, -8 * bulk, -14.5, 4.2, 3.4, robe ? pal.main : pal.dark);
blob(ctx, 8 * bulk, -14.5, 4.2, 3.4, robe ? pal.main : pal.dark);
blob(ctx, -9.2 * bulk, -15.8, 1.8, 1.2, 'rgba(255,240,200,0.35)', false);
limb(ctx, -7 * bulk, -14, -13 * bulk, -2, 5, pal.dark);
limb(ctx, 7 * bulk, -14, 13 * bulk, -4, 5, pal.dark);
blob(ctx, -13 * bulk, -2, 2.5, 2.5, pal.skin);
blob(ctx, 13 * bulk, -4, 2.6, 2.6, pal.skin);
blob(ctx, 0, -21, 6.4, 7, pal.skin);
blob(ctx, -3.4, -20, 2.6, 4.6, 'rgba(160,100,60,0.28)', false);
blob(ctx, 2.6, -21, 1.15, 1.45, '#2a1c12', false);
blob(ctx, 3, -21.6, 0.4, 0.5, '#ffffff', false);
limb(ctx, 1.2, -23.4, 4, -23, 1.1, 'rgba(60,38,22,0.8)');
if (cls === 'knight') {
  poly(ctx, [[-7, -24], [-6, -31], [6, -31], [7, -24], [3, -26], [-3, -26]], '#c8d4de');
  poly(ctx, [[1, -31], [6, -31], [7, -24], [3, -26]], '#e6eef6', false);
  limb(ctx, -5, -27.5, 5, -27.5, 1.4, '#8fa5b8');
  poly(ctx, [[-2, -31], [3, -39], [9, -36.5], [4, -30]], accent); // plume
  poly(ctx, [[1, -33], [4, -37.5], [7, -36], [3.5, -31.5]], 'rgba(255,255,255,0.4)', false);
  limb(ctx, 13, -4, 24, -21, 3.6, '#e8eef4'); // sword
  limb(ctx, 14.5, -6.5, 23, -19.5, 1.2, '#ffffff');
  limb(ctx, 11, -1, 16, -7, 2.6, pal.trim);
  blob(ctx, 12.4, -2.6, 1.8, 1.8, accent);
  poly(ctx, [[-18.5, -14], [-9, -16.5], [-9, 2], [-13.8, 8.5], [-18.5, 2]], pal.main); // shield
  poly(ctx, [[-16.4, -12], [-11, -13.4], [-11, 0], [-13.8, 4.4], [-16.4, 0]], pal.trim);
  limb(ctx, -13.8, -12, -13.8, 3, 2.2, pal.main); // shield cross
  limb(ctx, -16, -5, -11.6, -5, 2.2, pal.main);
} else if (cls === 'archer' || cls === 'crossbow') {
  poly(ctx, [[-12, -8], [-8.5, -10], [-6.5, 4], [-10, 5.5]], '#6a4a2c');
  for (let i = 0; i < 3; i++) {
    limb(ctx, -10.5 + i * 2, -9, -12 + i * 2.4, -16, 1.3, '#c8a878');
    poly(ctx, [[-13.4 + i * 2.4, -17.5], [-11 + i * 2.4, -15], [-13 + i * 2.4, -13.6]], accent);
  }
  poly(ctx, [[-7, -18], [-6, -29], [2, -33.5], [7, -27], [6, -18], [0, -24]], cls === 'archer' ? '#4c6e35' : '#4a4a42');
  poly(ctx, [[2, -33.5], [7, -27], [6, -18], [2, -23]], 'rgba(255,240,200,0.18)', false);
  if (cls === 'archer') {
    poly(ctx, [[-4, -31], [-7, -37], [-1.5, -33]], accent); // hood feather
    ctx.beginPath();
    ctx.arc(15, -10, 15.5, -1.25, 1.25);
    ctx.lineWidth = 4.6; ctx.strokeStyle = OUTLINE; ctx.stroke();
    ctx.beginPath();
    ctx.arc(15, -10, 15.5, -1.25, 1.25);
    ctx.lineWidth = 3; ctx.strokeStyle = '#7a5230'; ctx.stroke();
    limb(ctx, 20.8, -24.6, 20.8, 4.6, 1.1, '#e8e0cc');
    limb(ctx, 3, -10, 21.5, -10, 1.8, '#c8a878');
    poly(ctx, [[21.5, -12.6], [26, -10], [21.5, -7.4]], '#e8eef4');
    poly(ctx, [[3, -12.4], [7, -10], [3, -7.6]], accent);
  } else {
    limb(ctx, 6, -8, 25, -8, 3.8, '#6a4a2c');
    limb(ctx, 21.5, -17.5, 21.5, 1.5, 2.8, '#8a6a44');
    limb(ctx, 21.5, -17.5, 13, -8, 1.1, '#e8e0cc');
    limb(ctx, 21.5, 1.5, 13, -8, 1.1, '#e8e0cc');
    limb(ctx, 12, -8, 23, -8, 1.5, '#e8eef4');
    poly(ctx, [[23, -10], [27, -8], [23, -6]], '#e8eef4');
  }
} else if (cls === 'mage' || cls === 'hexer') {
  poly(ctx, [[-9.5, -26], [9.5, -26], [3, -45]], cls === 'mage' ? '#5a3a7a' : '#26332a');
  poly(ctx, [[3, -45], [9.5, -26], [4, -26]], 'rgba(255,240,200,0.16)', false);
  for (const [sx, sy] of [[-3, -31], [2.5, -36], [0.5, -29]]) {
    blob(ctx, sx, sy, 1.15, 1.15, '#ffe9a8', false);
  }
  poly(ctx, [[-9.5, -26], [9.5, -26], [7.5, -22], [-7.5, -22]], accent);
  limb(ctx, 13, 20, 15, -26, 3.2, '#6a4a2c'); // staff
  const glow = 0.75 + Math.sin(performance.now() / 280) * 0.25;
  const halo = ctx.createRadialGradient(15.5, -30.5, 1, 15.5, -30.5, 11 * glow);
  halo.addColorStop(0, accent + 'aa');
  halo.addColorStop(1, accent + '00');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(15.5, -30.5, 11 * glow, 0, Math.PI * 2);
  ctx.fill();
  blob(ctx, 15.5, -30.5, 3.4, 3.4, accent);
  blob(ctx, 14.4, -31.8, 1.3, 1.3, '#ffffff', false);
  const oa = performance.now() / 420;
  blob(ctx, 15.5 + Math.cos(oa) * 7, -30.5 + Math.sin(oa) * 4.4, 1.3, 1.3, '#ffe9a8', false);
} else if (cls === 'cleric') {
  const halo = ctx.createRadialGradient(0, -24, 2, 0, -24, 15);
  halo.addColorStop(0, 'rgba(255,226,150,0.5)');
  halo.addColorStop(1, 'rgba(255,226,150,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -24, 15, 0, Math.PI * 2);
  ctx.fill();
  poly(ctx, [[-7, -19], [-6, -30], [6, -30], [7, -19], [0, -25]], '#f2ead2');
  poly(ctx, [[2, -29.6], [6, -30], [7, -19], [3, -22.5]], 'rgba(200,170,110,0.35)', false);
  limb(ctx, 13, 20, 14, -28, 3, '#a87f3f');
  const sunGlow = ctx.createRadialGradient(14, -33, 1, 14, -33, 10);
  sunGlow.addColorStop(0, 'rgba(255,217,104,0.75)');
  sunGlow.addColorStop(1, 'rgba(255,217,104,0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(14, -33, 10, 0, Math.PI * 2);
  ctx.fill();
  blob(ctx, 14, -33, 4.6, 4.6, '#ffd968');
  blob(ctx, 14, -33, 2.4, 2.4, '#fff3c4', false);
  limb(ctx, -8, -8, 8, -8, 2.2, pal.trim);
  limb(ctx, 0, -13.5, 0, -7.5, 2, '#e8c15a'); // chest cross
  limb(ctx, -2.4, -11.5, 2.4, -11.5, 2, '#e8c15a');
} else if (cls === 'warden') {
  poly(ctx, [[-8, -24], [-7, -32.5], [7, -32.5], [8, -24]], '#aebfcc');
  poly(ctx, [[2, -32.5], [7, -32.5], [8, -24], [3, -25]], '#d4e2ec', false);
  limb(ctx, -7, -28, 7, -28, 2.2, pal.trim);
  limb(ctx, 0, -32.5, 0, -25, 1.8, '#7a8c9c'); // helm ridge
  poly(ctx, [[8, -18.5], [20.5, -18.5], [20.5, 14], [14.2, 20.5], [8, 14]], '#8fa5b8');
  poly(ctx, [[14.2, -18.5], [20.5, -18.5], [20.5, 14], [14.2, 20.5]], 'rgba(255,244,214,0.20)', false);
  poly(ctx, [[11, -14.5], [17.5, -14.5], [17.5, 11], [14.2, 15.5], [11, 11]], pal.main);
  poly(ctx, [[11.5, -9], [14.2, -5.5], [17, -9], [17, -5], [14.2, -1.6], [11.5, -5]], pal.trim);
  blob(ctx, 14.2, 4, 2.8, 2.8, pal.trim);
  blob(ctx, 13.3, 3.1, 1, 1, '#fff3c4', false);
  for (const [rx, ry] of [[10, -16.5], [18.5, -16.5], [10, 12], [18.5, 12]]) {
    blob(ctx, rx, ry, 1.15, 1.15, '#5c6e7e', false);
  }
  limb(ctx, -13, -2, -19.5, -18, 3.4, '#6a4a2c'); // maul
  poly(ctx, [[-25, -24.5], [-15, -26.5], [-14, -17], [-24, -15]], '#7a8896');
  poly(ctx, [[-20, -25.6], [-15, -26.5], [-14.4, -21], [-19.6, -20.4]], '#aebfcc', false);
} else if (cls === 'raider') {
  poly(ctx, [[-7, -24], [-6, -31], [6, -31], [7, -24]], '#4a3a34');
  poly(ctx, [[-6, -29], [-13.5, -37], [-12, -27]], '#d8cbb0'); // horns
  poly(ctx, [[6, -29], [13.5, -37], [12, -27]], '#d8cbb0');
  limb(ctx, -5, -26, 5, -26, 1.8, accent);
  limb(ctx, 0.5, -24.5, 4.6, -18.5, 1.7, accent);
  limb(ctx, 13, -4, 17.5, -20, 3.2, '#6a4a2c'); // axe
  poly(ctx, [[15, -27], [27, -22.5], [25, -11.5], [16, -15]], '#b8c2cc');
  poly(ctx, [[21, -24.8], [27, -22.5], [25.6, -16], [20.4, -18.4]], '#e2eaf2', false);
  blob(ctx, 16.6, -19, 1.7, 1.7, pal.trim);
} else if (cls === 'brute') {
  for (const sx of [-11, 11]) {
    poly(ctx, [[sx - 3, -16], [sx, -23], [sx + 3, -16]], '#6e625a');
  }
  blob(ctx, 0, -22, 7.4, 7.6, pal.skin);
  poly(ctx, [[-8, -27.5], [8, -27.5], [6, -20.5], [-6, -20.5]], '#3a2c24'); // brow band
  blob(ctx, 0, -24, 1.9, 1.9, '#ff8a3c', false);
  limb(ctx, 2.4, -19, 5, -19.6, 1.4, '#2a1c12'); // grimace
  limb(ctx, 14, -4, 20.5, -24, 4, '#5a4030'); // slag hammer
  poly(ctx, [[13, -32.5], [27.5, -30.5], [26.5, -18.5], [14, -19.5]], '#6e625a');
  poly(ctx, [[19, -31.6], [27.5, -30.5], [27, -24], [19.4, -25]], '#94887c', false);
  const crack = 0.7 + Math.sin(performance.now() / 340) * 0.3;
  blob(ctx, 20.5, -25, 3.4, 3.4, `rgba(255,122,46,${0.35 * crack})`, false);
  blob(ctx, 20.5, -25, 2.2, 2.2, '#ff8a3c', false);
  limb(ctx, -9, -12, 9, -12, 3, pal.trim);
} else if (cls === 'shaman') {
  poly(ctx, [[-7, -19], [-6, -30], [6, -30], [7, -19], [0, -24]], '#3c3436');
  for (const sx of [-1, 1]) {
    limb(ctx, sx * 4, -29, sx * 11, -40, 2.4, '#d8cbb0');
    limb(ctx, sx * 8, -35, sx * 14, -38, 1.8, '#d8cbb0');
    limb(ctx, sx * 9.5, -37.5, sx * 11, -43, 1.6, '#d8cbb0');
  }
  blob(ctx, 0, -21.5, 5.6, 6.4, '#e8dcc0'); // bone mask
  blob(ctx, -2.2, -22.5, 1.5, 1.9, '#241a16', false);
  blob(ctx, 2.6, -22.5, 1.5, 1.9, '#241a16', false);
  blob(ctx, 2.6, -22.5, 0.7, 0.9, '#ffb03c', false);
  limb(ctx, -2.4, -17.6, 2.4, -17.6, 1.4, '#8a7a5c');
  limb(ctx, 13, 20, 15, -24, 3, '#5a4030'); // rattle staff
  blob(ctx, 15.5, -28, 4.6, 5.4, '#e8dcc0');
  blob(ctx, 14, -29.5, 1.4, 1.7, '#241a16', false);
  blob(ctx, 17, -29.5, 1.4, 1.7, '#241a16', false);
  for (let i = 0; i < 3; i++) blob(ctx, 12.5 + i * 3, -19 + (i % 2) * 2.4, 1.5, 1.5, accent, false);
  const mend = 0.7 + Math.sin(performance.now() / 360) * 0.3;
  blob(ctx, 15.5, -28, 8.5, 8.5, `rgba(232,216,168,${0.16 * mend})`, false);
} else if (cls === 'golem') {
  poly(ctx, [[-13, 22], [-11, -8], [-6, -20], [7, -20], [12, -6], [14, 22]], '#4c423e');
  poly(ctx, [[1, -20], [7, -20], [12, -6], [14, 22], [6, 22]], 'rgba(255,220,180,0.14)', false);
  for (const sx of [-13, 13]) {
    poly(ctx, [[sx - 3, -14], [sx, -24], [sx + 4, -13]], '#5e5148'); // shoulder crags
    blob(ctx, sx + (sx < 0 ? -2 : 2), 12, 5.4, 6.4, '#443a36'); // fists
  }
  blob(ctx, 0, -24, 7.6, 6.6, '#55483f');
  limb(ctx, -6.5, -27.5, 6.5, -27.5, 3.4, '#382e2a'); // brow shelf
  const core = 0.75 + Math.sin(performance.now() / 300) * 0.25;
  blob(ctx, -2.8, -23.5, 1.6, 1.6, '#ffb03c', false);
  blob(ctx, 3, -23.5, 1.6, 1.6, '#ffb03c', false);
  blob(ctx, 0, -8, 5.6, 6.6, `rgba(255,122,46,${0.30 * core})`, false);
  blob(ctx, 0, -8, 3.6, 4.6, '#ff8a3c', false); // molten heart
  blob(ctx, 0, -8, 1.8, 2.4, '#ffe9a8', false);
  limb(ctx, -8, -16, -3, -11, 1.7, '#ff7a2e'); // lava cracks
  limb(ctx, 8, -15, 3.4, -11.5, 1.7, '#ff7a2e');
  limb(ctx, -3, -3, -7, 6, 1.7, '#ff7a2e');
  limb(ctx, 3.4, -3.4, 8, 5, 1.7, '#ff7a2e');
  limb(ctx, -10, 14, 11, 14, 2.6, '#382e2a');
} else if (cls === 'warlord') {
  poly(ctx, [[-13, 22], [-9.5, -14], [-4, -14], [-5, 22]], '#241a1a'); // cape
  poly(ctx, [[-13, 22], [-11, 22.2], [-7.5, -13], [-9.5, -14]], '#7a2c1c', false);
  poly(ctx, [[-8, -24], [-7, -33.5], [7, -33.5], [8, -24], [3, -27], [-3, -27]], '#3a3236');
  poly(ctx, [[2, -33.5], [7, -33.5], [8, -24], [3, -27]], '#574c52', false);
  poly(ctx, [[-7, -31], [-17.5, -43], [-14, -28]], '#d8cbb0');
  poly(ctx, [[7, -31], [17.5, -43], [14, -28]], '#d8cbb0');
  limb(ctx, -6, -29.5, 6, -29.5, 1.8, '#ff7a2e');
  blob(ctx, 3, -22, 1.7, 1.7, '#ffb03c', false); // ember eye
  blob(ctx, 3, -22, 3.2, 3.2, 'rgba(255,140,50,0.30)', false);
  limb(ctx, 14, -4, 19.5, -26, 4, '#4a3428'); // kingsbane axe
  poly(ctx, [[16, -35], [32, -28.5], [29, -13.5], [17, -19]], '#c8ccd4');
  poly(ctx, [[16, -35], [32, -28.5], [30, -22.5], [17, -27.5]], '#ff7a2e');
  poly(ctx, [[24, -31], [32, -28.5], [30.6, -24], [23.6, -26.6]], '#ffd9a8', false);
  blob(ctx, 18, -21, 2, 2, '#ffb03c', false);
}
}
function horseAndRider(ctx, unit, pal, accent) {
const coat = unit.side === 'player' ? '#8a6a4a' : '#4a3a36';
const coatLight = unit.side === 'player' ? '#a8845e' : '#5f4a44';
for (const [lx, bend] of [[-13, 3], [-8, -2], [9, 2], [14, -3]]) {
  limb(ctx, lx, 8, lx + bend, 21, 3.8, coat);
  blob(ctx, lx + bend, 22, 2.3, 1.6, '#2e2118');
}
blob(ctx, 0, 2, 17.5, 8.8, coat); // barrel
blob(ctx, -2, -1.5, 13, 5.4, coatLight, false); // sunlit back
poly(ctx, [[10, -2], [19, -14.5], [25, -12.5], [17, 2]], coat); // neck
poly(ctx, [[18, -15.5], [29.5, -11.5], [28.5, -6], [19, -8]], coat); // head
poly(ctx, [[17, -14.5], [19, -20.5], [22, -14.5]], coat); // ear
blob(ctx, 23.5, -11, 1.3, 1.3, '#1c120a', false); // eye
blob(ctx, 27.8, -7.6, 1, 0.8, 'rgba(20,12,8,0.7)', false); // nostril
poly(ctx, [[11, -6], [18, -16.5], [15, -3]], '#3a2c20'); // mane
poly(ctx, [[13, -8], [17.5, -15.5], [15.6, -6]], 'rgba(255,230,180,0.25)', false);
poly(ctx, [[-16, -2], [-24.5, 10], [-19, 12.5], [-14, 4]], '#3a2c20'); // tail
poly(ctx, [[-7.5, -4.5], [7.5, -4.5], [6.5, 5], [-6.5, 5]], pal.main);
poly(ctx, [[2, -4.5], [7.5, -4.5], [6.5, 5], [3, 5]], 'rgba(255,240,200,0.16)', false);
limb(ctx, -6.8, 3.6, 6.2, 3.6, 2, pal.trim);
blob(ctx, 0, 0, 2.6, 2.6, accent);
blob(ctx, -0.8, -0.9, 0.9, 0.9, '#ffffff', false);
limb(ctx, 20, -13, 27, -8.4, 1.3, pal.trim);
poly(ctx, [[-5, -17], [-11, -2], [-6, -1], [-3.5, -12]], pal.dark);
poly(ctx, [[-6, -6], [-4, -18.5], [5, -18.5], [6, -6]], pal.main);
poly(ctx, [[2, -18.5], [5, -18.5], [6, -6], [3.4, -6]], 'rgba(255,240,200,0.16)', false);
limb(ctx, -4, -17.4, 5, -17.4, 2.2, pal.trim);
blob(ctx, 0.5, -12, 2.2, 2.5, accent);
blob(ctx, 0, -23.5, 5.8, 6.4, pal.skin);
blob(ctx, 2.4, -23.5, 1.05, 1.3, '#2a1c12', false);
poly(ctx, [[-6, -26.5], [-5, -32.5], [5, -32.5], [6, -26.5]], '#c8d4de');
poly(ctx, [[1, -32.5], [5, -32.5], [6, -26.5], [2.6, -27]], '#e6eef6', false);
poly(ctx, [[-1, -32.5], [3, -39], [7.5, -36.5], [3, -31.5]], accent); // plume
limb(ctx, 4, -15, 11, -9, 4.4, pal.dark);
blob(ctx, 11, -9, 2.3, 2.3, pal.skin);
limb(ctx, -6, -22, 30, -14, 3, '#a87f3f'); // lance couched
poly(ctx, [[30, -16.8], [38, -13.6], [30, -10.8]], '#e8eef4');
poly(ctx, [[8, -19.5], [16, -17.2], [11, -11.8]], accent); // pennon
poly(ctx, [[11, -17.8], [16, -17.2], [12.4, -14]], 'rgba(255,255,255,0.35)', false);
}
function wolfFigure(ctx, pal, accent) {
const coat = '#565b66';
const coatLight = '#767c8a';
for (const [lx, bend] of [[-11, 2], [-6, -2], [8, 2], [13, -2]]) {
  limb(ctx, lx, 10, lx + bend, 21, 3.6, coat);
  blob(ctx, lx + bend + 0.8, 22, 2.4, 1.5, '#33373f');
}
blob(ctx, 0, 4, 16.5, 8.4, coat);
blob(ctx, -2, 0.5, 12, 4.8, coatLight, false); // moonlit back
poly(ctx, [[-14, 0], [-25, -7], [-22.5, 4.5], [-14, 7]], coat); // tail
poly(ctx, [[-17, -2], [-24, -6], [-21, 2]], coatLight, false);
poly(ctx, [[10, -2], [20, -10.5], [27.5, -6.5], [27.5, -1], [18, 3.5]], coat); // head
poly(ctx, [[18, -7], [27.5, -6.5], [27.5, -1], [20, 1]], coatLight, false);
poly(ctx, [[14, -8.5], [15, -16], [19.5, -9.5]], coat);
poly(ctx, [[19.5, -9.5], [21.5, -16], [24.5, -8.5]], coat);
poly(ctx, [[15.4, -10], [15.8, -13.8], [17.8, -10.2]], '#8a6a72', false); // inner ear
const eyeGlow = 0.75 + Math.sin(performance.now() / 460) * 0.25;
blob(ctx, 21.5, -5.5, 2.6, 2.6, `rgba(255,176,60,${0.35 * eyeGlow})`, false);
blob(ctx, 21.5, -5.5, 1.45, 1.45, '#ffb03c', false);
blob(ctx, 27, -3.4, 1.2, 1, '#1c1e24', false); // nose
poly(ctx, [[23.5, -1], [27, -1], [25, 2.6]], '#e8eef4'); // fang
poly(ctx, [[20.5, -0.6], [22.8, -0.6], [21.6, 1.8]], '#e8eef4');
for (let i = 0; i < 4; i++) poly(ctx, [[-9 + i * 6, -3], [-6 + i * 6, -10], [-3 + i * 6, -3]], '#434854');
limb(ctx, 9, -4, 13.5, 3, 3, '#3a2a24');
for (let i = 0; i < 3; i++) {
  poly(ctx, [[9.6 + i * 1.7, -2.4 + i * 2.4], [12.6 + i * 1.7, -1.2 + i * 2.4], [10.4 + i * 1.7, 0.4 + i * 2.4]], '#c8ccd4');
}
limb(ctx, -10, -1.6, 8, -1.6, 1.8, accent);
}
export function drawUnitFigure(ctx, unit, px, py, scale = 1, opts = {}) {
const pal = PALETTES[unit.side];
const accent = ACCENTS[unit.cls] || pal.trim;
const hero = unit.side === 'player';
const ringRgb = hero ? '94,196,235' : '240,96,64';
const s = scale * (opts.big ? 1.13 : 1);
const now = performance.now();
const bobPhase = now / 520 + (unit.seed || 0) * 7;
const bob = opts.still ? 0 : Math.sin(bobPhase) * 1.7;
ctx.save();
ctx.translate(px, py);
const shadowSquash = 1 - Math.max(0, -bob) * 0.03;
blob(ctx, 1.5 * s, 24 * s, 18.5 * s * shadowSquash, 5.8 * s, 'rgba(16,20,10,0.38)', false);
blob(ctx, 0, 23.4 * s, 14 * s * shadowSquash, 4.2 * s, 'rgba(10,14,8,0.35)', false);
const pulse = opts.still ? 0.85 : 0.78 + Math.sin(now / 620 + (unit.seed || 0) * 9) * 0.22;
ctx.beginPath();
ctx.ellipse(0, 23.4 * s, 19.5 * s, 6.6 * s, 0, 0, Math.PI * 2);
ctx.lineWidth = 4.6 * s;
ctx.strokeStyle = 'rgba(18,14,10,0.55)';
ctx.stroke();
ctx.beginPath();
ctx.ellipse(0, 23.4 * s, 19.5 * s, 6.6 * s, 0, 0, Math.PI * 2);
ctx.lineWidth = 2.7 * s;
ctx.strokeStyle = `rgba(${ringRgb},${0.92 * pulse + 0.08})`;
ctx.stroke();
ctx.beginPath();
ctx.ellipse(0, 23.4 * s, 19.5 * s, 6.6 * s, 0, Math.PI * 1.08, Math.PI * 1.92);
ctx.lineWidth = 1.3 * s;
ctx.strokeStyle = hero ? 'rgba(215,244,255,0.9)' : 'rgba(255,220,200,0.9)';
ctx.stroke();
ctx.translate(0, bob * s);
const breathe = opts.still ? 1 : 1 + Math.sin(bobPhase) * 0.011;
ctx.scale((unit.face || 1) * s, s * breathe);
if (opts.greyed) ctx.globalAlpha = 0.55;
if (unit.cls === 'lancer') horseAndRider(ctx, unit, pal, accent);
else if (unit.cls === 'wolf') wolfFigure(ctx, pal, accent);
else figure(ctx, unit, pal, accent);
if (opts.flash > 0) {
  const glow = ctx.createRadialGradient(0, -8, 2, 0, -8, 32);
  glow.addColorStop(0, `rgba(255,255,255,${Math.min(0.8, opts.flash)})`);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-34, -46, 68, 76);
}
ctx.restore();
}
export function drawPortrait(ctx, unit, x, y, w, h) {
const pal = PALETTES[unit.side];
const accent = ACCENTS[unit.cls] || pal.trim;
ctx.save();
ctx.beginPath();
ctx.rect(x, y, w, h);
ctx.clip();
const grad = ctx.createLinearGradient(x, y, x, y + h);
grad.addColorStop(0, unit.side === 'player' ? '#2d5a72' : '#5c352c');
grad.addColorStop(0.55, unit.side === 'player' ? '#1d3d4e' : '#3d241e');
grad.addColorStop(1, '#17110c');
ctx.fillStyle = grad;
ctx.fillRect(x, y, w, h);
ctx.save();
ctx.translate(x + w / 2, y + h * 0.62);
for (let i = 0; i < 12; i++) {
  ctx.rotate(Math.PI / 6);
  poly(ctx, [[0, 0], [w * 0.78, -7], [w * 0.78, 7]], i % 2 ? 'rgba(255,205,120,0.10)' : accent + '1f', false);
}
ctx.restore();
const halo = ctx.createRadialGradient(x + w / 2, y + h * 0.4, 2, x + w / 2, y + h * 0.4, w * 0.52);
halo.addColorStop(0, 'rgba(255,232,175,0.34)');
halo.addColorStop(1, 'rgba(255,232,175,0)');
ctx.fillStyle = halo;
ctx.fillRect(x, y, w, h);
ctx.beginPath();
ctx.ellipse(x + w / 2, y + h * 0.94, w * 0.34, h * 0.045, 0, 0, Math.PI * 2);
ctx.fillStyle = 'rgba(0,0,0,0.45)';
ctx.fill();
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
ctx.strokeStyle = 'rgba(10,8,6,0.8)';
ctx.lineWidth = 3;
ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
ctx.strokeStyle = 'rgba(232,193,90,0.8)';
ctx.lineWidth = 1.6;
ctx.strokeRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6);
ctx.fillStyle = '#e8c15a';
for (const [sx, sy] of [[x + 3, y + 3], [x + w - 3, y + 3], [x + 3, y + h - 3], [x + w - 3, y + h - 3]]) {
  ctx.beginPath();
  ctx.arc(sx, sy, 1.9, 0, Math.PI * 2);
  ctx.fill();
}
}
