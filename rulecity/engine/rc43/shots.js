// =====================================================================
// RC43 – In a town where the fastest eater wins a brand new house (skinny kid Pablo vs. Big Bruno the hot dog champion; food-truck race: fountain push, spaghetti-rope swing, pie hits the mayor, uphill sprint to the giant chocolate cake – twist: tiny Grandma, who cooked everything, eats the whole cake in one bite and has won the house fifty years in a row). Timed to rc43/words.json
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem, dustSystem } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const pop = (T, t0, d = .35) => { const u = seg(T, t0, t0 + d); return u <= 0 ? 0.001 : u < .7 ? easeOut(u / .7) * 1.25 : lerp(1.25, 1, (u - .7) / .3); };
const PP = (a, b) => (T) => T > b ? b : a; // punch helper

// ---------- characters ----------
function pablo(f = 'determined') { const c = makeChar({ skin: SKINS.tan, shirt: 0xff7f1a, pants: 0x3b5bdb, hair: 'curly', hairColor: 0x2a1d14, face: f, shoes: 0xffffff }); c.g.scale.set(.66, .74, .66); const num = sign('7', 1.1, 1.1, '#ffffff', '#ff7f1a', { border: '#ff7f1a' }); num.position.set(0, 1.1, .56); c.hips.add(num); return c; }
function bruno(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0xe94b3c, pants: 0x2b2b2b, hair: 'bald', face: f, mustache: true, shoes: 0x2b2b2b }); c.torso.scale.set(1.5, 1.15, 1.6); c.g.scale.setScalar(1.75); const bib = box(c.hips, 1.4, 1.2, .1, 0xffd23a, 0, 1.1, .82, .05); const num = sign('1', .9, .9, '#ffd23a', '#e94b3c', { border: '#e94b3c' }); num.position.set(0, 1.1, .9); c.hips.add(num); c.armL.position.x = -2.2; c.armR.position.x = 2.2; c.legL.position.x = -.75; c.legR.position.x = .75; return c; }
function granny(f = 'calm') { const c = makeChar({ skin: SKINS.pale, shirt: 0xcdb4db, pants: 0x6d4c41, dress: 0xff8fab, hair: 'bun', hairColor: 0xe8e8e8, face: f, shoes: 0x6d4c41 }); box(c.hips, 1.7, 1.4, .1, 0xffffff, 0, .9, .56, .05); c.g.scale.setScalar(.62); return c; }
function mailman(f = 'shock') { return makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1f3a8a, face: f }); }
function dentist(f = 'shock') { return makeChar({ skin: SKINS.pale, shirt: 0xffffff, sleeve: 0xffffff, pants: 0x8ecae6, hair: 'side', hairColor: 0x8a4b20, face: f, shoes: 0xffffff }); }
function mayor(f = 'grin') { return makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x2b2b2b, tie: 0xe94b3c, pants: 0x2b2b2b, hair: 'tophat', face: f, mustache: true }); }
function fan(f = 'happy', i = 0) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[i % COLS.length], pants: [0x23314d, 0x2b2b2b, 0x3b5bdb][i % 3], hair: ['spiky', 'curly', 'long', 'side', 'default', 'bun', 'cap'][i % 7], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], capColor: COLS[(i + 3) % COLS.length], face: f }); }
function parent(f = 'happy', i = 0) { return makeChar({ skin: SKINS.tan, shirt: [0x3dd16b, 0x2fa3a8][i], pants: 0x23314d, dress: i ? undefined : 0x3dd16b, hair: ['long', 'default'][i], hairColor: 0x2a1d14, face: f }); }
function crowdRow(scene, n, x0, dx, z, ry, f = 'happy', seed = 0) { const a = []; for (let i = 0; i < n; i++) { const c = fan(f, i + seed); c.g.position.set(x0 + i * dx, 0, z + (i % 2) * 1.6); c.g.rotation.y = ry; scene.add(c.g); a.push(c); } return a; }
function chew(c, T, k = 1) { c.head.rotation.x = Math.sin(T * 22) * .08 * k; c.head.scale.x = 1 + Math.abs(Math.sin(T * 22)) * .06 * k; }

// ---------- food ----------
function pizza(parent, r = 1.6) { const g = new THREE.Group(); parent.add(g); const base = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .22, 28), M(0xe8b25a)); g.add(base); const ch = new THREE.Mesh(new THREE.CylinderGeometry(r * .88, r * .88, .25, 28), M(0xffd23a)); ch.position.y = .03; g.add(ch); for (let i = 0; i < 7; i++) { const a = i * 2.4, d = r * (.25 + (i % 3) * .2); const p = new THREE.Mesh(new THREE.CylinderGeometry(r * .13, r * .13, .3, 12), M(0xc0392b)); p.position.set(Math.cos(a) * d, .06, Math.sin(a) * d); g.add(p); } g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function hotdog(parent, s = 1) { const g = new THREE.Group(); parent.add(g); box(g, 2.2 * s, .5 * s, .8 * s, 0xe8b25a, 0, 0, 0, .22 * s); const sa = new THREE.Mesh(new THREE.CapsuleGeometry(.24 * s, 2.2 * s, 4, 10), M(0xb5452f)); sa.rotation.z = HALF; sa.position.y = .3 * s; g.add(sa); box(g, 1.8 * s, .08 * s, .14 * s, 0xffd23a, 0, .56 * s, 0, .04); return g; }
function taco(parent) { const g = new THREE.Group(); parent.add(g); const sh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .5, 20, 1, true, 0, Math.PI), M(0xf0c060, { side: THREE.DoubleSide })); sh.rotation.z = HALF; g.add(sh); box(g, .4, .5, 1.6, 0x3dd16b, 0, .5, 0, .1); box(g, .35, .3, 1.5, 0x8a4b20, 0, .25, 0, .1); return g; }
function donut(parent, col = 0xff8fab) { const g = new THREE.Group(); parent.add(g); const d = new THREE.Mesh(new THREE.TorusGeometry(.7, .32, 12, 24), M(0xd99a50)); d.rotation.x = HALF; g.add(d); const ic = new THREE.Mesh(new THREE.TorusGeometry(.7, .26, 8, 24, Math.PI * 2), M(col)); ic.rotation.x = HALF; ic.position.y = .12; g.add(ic); return g; }
function burger(parent, s = 1) { const g = new THREE.Group(); parent.add(g); const L = [[.5, 0xe8b25a, 1.1], [.3, 0x6b3a1f, 1.15], [.12, 0xffd23a, 1.2], [.15, 0x3dd16b, 1.2], [.15, 0xe94b3c, 1.05], [.6, 0xe8b25a, 1.1]]; let y = 0; L.forEach(([h, c, r]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * s, r * s, h * s, 20), M(c)); m.position.y = y + h * s / 2; m.castShadow = true; g.add(m); y += h * s; }); return g; }
function iceCream(parent, col = 0xff8fab) { const g = new THREE.Group(); parent.add(g); const cn = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.6, 12), M(0xd99a50)); cn.rotation.x = Math.PI; cn.position.y = -.8; g.add(cn); const sc = new THREE.Mesh(new THREE.SphereGeometry(.6, 14, 10), M(col)); sc.position.y = .1; g.add(sc); return g; }
function pie(parent) { const g = new THREE.Group(); parent.add(g); const p = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1, .4, 22), M(0xd99a50)); g.add(p); const c = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 8, 0, Math.PI * 2, 0, HALF), M(0xffffff)); c.scale.y = .5; c.position.y = .2; g.add(c); const ch = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), M(0xe94b3c)); ch.position.y = .8; g.add(ch); return g; }
function cake(parent, s = 1) { const g = new THREE.Group(); parent.add(g); const tiers = [[3.2, 1.6], [2.4, 1.4], [1.6, 1.2]]; let y = 0; tiers.forEach(([r, h], i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * s, r * s, h * s, 28), M(0x5a3420)); m.position.y = y + h * s / 2; m.castShadow = m.receiveShadow = true; g.add(m); const ic = new THREE.Mesh(new THREE.TorusGeometry(r * s, .14 * s, 6, 28), M(0xff8fab)); ic.rotation.x = HALF; ic.position.y = y + h * s; g.add(ic); y += h * s; }); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; box(g, .18 * s, .9 * s, .18 * s, [0xff5fa2, 0x4fc3ff, 0xffd23a][i % 3], Math.cos(a) * .9 * s, y + .45 * s, Math.sin(a) * .9 * s, .04); const fl = new THREE.Mesh(new THREE.SphereGeometry(.14 * s, 8, 6), M(0xffd23a, { emissive: 0xffa020, emissiveIntensity: 1 })); fl.position.set(Math.cos(a) * .9 * s, y + 1.05 * s, Math.sin(a) * .9 * s); g.add(fl); } const ch = new THREE.Mesh(new THREE.SphereGeometry(.4 * s, 12, 10), M(0xe94b3c)); ch.position.y = y + .3 * s; g.add(ch); return g; }
function noodle(parent, len = 30, col = 0xf2d27a) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, len, 8), M(col)); m.geometry.translate(0, -len / 2, 0); m.castShadow = true; parent.add(m); return m; }
function splat(parent, col = 0xffffff) { const g = new THREE.Group(); parent.add(g); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.35 + (i % 3) * .15, 8, 6), M(col)); const a = i * .7; b.position.set(Math.cos(a) * .7 * (i % 4) / 3, Math.sin(a) * .5 * (i % 4) / 3, 0); g.add(b); } return g; }

// ---------- props ----------
const TRUCKS = { PIZZA: ['#e94b3c', 0xe94b3c], TACOS: ['#3dd16b', 0x3dd16b], DONUTS: ['#ff5fa2', 0xff8fab], 'HOT DOGS': ['#f0b23a', 0xf0b23a], BURGERS: ['#8e44ad', 0x9b6bd6], 'ICE CREAM': ['#4fc3ff', 0x8ecae6], SPAGHETTI: ['#2fa3a8', 0x2fa3a8] };
function foodTruck(parent, name, x = 0, z = 0, ry = 0) {
  const [hex, col] = TRUCKS[name]; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, 10, 5.4, 4.4, col, 0, 3.8, 0, .4); box(g, 3, 3.8, 4.2, 0xf2f2f2, 6.3, 3, 0, .35); box(g, 2.2, 1.6, 4.3, 0x9fd2ff, 6.8, 3.8, 0, .1);
  box(g, 6, 2.2, .2, 0x222831, -.6, 4.4, 2.2, .05); const aw = box(g, 6.8, .2, 1.8, 0xffffff, -.6, 5.7, 3, .05); aw.rotation.x = .3;
  box(g, 6.4, .3, 1.2, 0xdddddd, -.6, 3.2, 2.7, .05);
  const sg = sign(name, 8, 1.8, hex, '#ffffff'); sg.position.set(-.6, 7.4, 0); sg.rotation.y = 0; g.add(sg); const sg2 = sign(name, 7, 1.4, '#ffffff', hex, { border: hex }); sg2.position.set(-.6, 6.2, 2.25); g.add(sg2);
  [[-3, 2.3], [3, 2.3], [6, 2.3], [-3, -2.3], [3, -2.3], [6, -2.3]].forEach(([a, b]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .6, 16), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(a, 1, b); g.add(w); });
  return g;
}
function bunting(scene, x0, x1, y, z) { const n = Math.round((x1 - x0) / 1.4); const cols = [0xe94b3c, 0xffd23a, 0x2f7bd8, 0x3dd16b, 0xff5fa2]; box(scene, x1 - x0, .06, .06, 0x333333, (x0 + x1) / 2, y, z, .02); const fl = []; for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.1, 3), M(cols[i % 5])); t.rotation.z = Math.PI; t.position.set(x0 + .7 + i * 1.4, y - .6, z); scene.add(t); fl.push(t); } return (T) => fl.forEach((f, i) => f.rotation.x = Math.sin(T * 4 + i) * .3); }
function prizeHouse(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  box(g, 12, 7, 9, 0xfff3c4, 0, 3.5, 0, .1); const roof = new THREE.Mesh(new THREE.ConeGeometry(9.2, 5, 4), M(0xe94b3c, { flatShading: true })); roof.rotation.y = Math.PI / 4; roof.position.y = 9.5; roof.scale.z = .75; roof.castShadow = true; g.add(roof);
  box(g, 2, 3.6, .2, 0x8a5a35, 0, 1.8, 4.55, .05); [[-3.5, 4], [3.5, 4]].forEach(([a, b]) => { box(g, 2.2, 2, .15, 0x9fd2ff, a, b, 4.55, .05); });
  box(g, 12.2, .8, .3, 0xff2d55, 0, 5.6, 4.7, .05); box(g, .8, 7.2, .3, 0xff2d55, 0, 3.6, 4.72, .05); const bow = new THREE.Group(); bow.position.set(0, 6.4, 4.9); g.add(bow); [-1, 1].forEach(sd => { const l = box(bow, 1.8, 1.2, .4, 0xff2d55, sd * .9, 0, 0, .3); l.rotation.z = sd * .4; }); box(bow, .6, .6, .5, 0xd61c43, 0, 0, .05, .15);
  return g;
}
function fountain(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const rim = new THREE.Mesh(new THREE.CylinderGeometry(6, 6.4, 1.6, 32, 1, true), M(0xcfd6de, { side: THREE.DoubleSide })); rim.position.y = .8; rim.castShadow = rim.receiveShadow = true; g.add(rim); const top = new THREE.Mesh(new THREE.TorusGeometry(6.1, .35, 8, 32), M(0xdfe5ec)); top.rotation.x = HALF; top.position.y = 1.6; g.add(top); const w = new THREE.Mesh(new THREE.CircleGeometry(6, 32), M(0x4fb8f0, { roughness: .15 })); w.rotation.x = -HALF; w.position.y = 1.2; g.add(w); const col = new THREE.Mesh(new THREE.CylinderGeometry(.6, .9, 4, 12), M(0xcfd6de)); col.position.y = 2; g.add(col); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 1, .8, 20), M(0xdfe5ec)); bowl.position.y = 4.2; g.add(bowl); const jets = []; for (let i = 0; i < 8; i++) { const j = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), M(0xbfe8ff, { transparent: true, opacity: .8 })); g.add(j); jets.push(j); } g.userData.anim = (T) => jets.forEach((j, i) => { const a = (T * 1.2 + i / 8) % 1; const ang = i / 8 * Math.PI * 2; j.position.set(Math.cos(ang) * (1 + a * 3.5), 4.8 + a * 3 - a * a * 5, Math.sin(ang) * (1 + a * 3.5)); }); return g; }
function splash(scene) { const parts = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), M(0xbfe8ff, { transparent: true, opacity: .85 })); m.visible = false; scene.add(m); parts.push({ m, a: i * 2.4, sp: 2 + (i % 5), up: 6 + (i % 4) * 2.5 }); } return (t, x, y, z) => parts.forEach(p => { if (t < 0 || t > 1.3) { p.m.visible = false; return; } p.m.visible = true; p.m.position.set(x + Math.cos(p.a) * p.sp * t, y + p.up * t - 9 * t * t, z + Math.sin(p.a) * p.sp * t); }); }
function banner(scene, text, x, z, w = 18, col = '#ff2d55') { const sg = sign(text, w, 2.6, col, '#ffffff'); sg.position.set(x, 9, z); scene.add(sg); [-w / 2, w / 2].forEach(a => box(scene, .5, 10, .5, 0x333333, x + a, 5, z, .05)); return sg; }
function airHorn(parent) { const g = new THREE.Group(); parent.add(g); box(g, .5, .9, .5, 0xe94b3c, 0, 0, 0, .1); const c = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.2, 12, 1, true), M(0xdddddd, { side: THREE.DoubleSide })); c.position.y = 1; g.add(c); return g; }
function lines(scene, n = 8, col = 0xffffff) { const a = []; for (let i = 0; i < n; i++) { const m = box(scene, .1, .1, 2.5, col, 0, 0, 0, .03); a.push(m); } return a; }

// ---------- sets ----------
function street(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [90, 320], shadowSize: o.shadow ?? 45 }); const { scene } = sh;
  ground(scene, 0x6fbf5a, 1400); patch(scene, 0, 0, 1400, 14, 0x5a606b); for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04);
  patch(scene, 0, -10, 1400, 6, 0xd8d2c4, .03); patch(scene, 0, 10, 1400, 6, 0xd8d2c4, .03);
  for (let i = 0; i < 26; i++) { const x = -160 + i * 12.5; building(scene, x, -20, 11.5, 10 + ((i * 7 + (o.seed ?? 0)) % 13), 10, COLS[(i + (o.seed ?? 0)) % COLS.length]); if (o.both) building(scene, x + 6, 40, 11.5, 9 + ((i * 5) % 10), 10, COLS[(i + 3) % COLS.length]); }
  for (let x = -150; x < 150; x += 20) { tree(scene, x + 5, -12.5, 0x3fae6a, .8); lamp(scene, x + 15, -11); }
  const fl = bunting(scene, -60, 60, 10, -13);
  return { sh, scene, fl };
}
function plaza(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [90, 320], shadowSize: o.shadow ?? 45 }); const { scene } = sh;
  ground(scene, 0xd8d2c4, 1400); for (let i = 0; i < 20; i++) building(scene, -130 + i * 13, -30, 12, 10 + (i * 7) % 10, 9, COLS[(i + 2) % COLS.length]);
  for (let x = -40; x <= 40; x += 16) tree(scene, x, -18, 0x3fae6a, .8);
  const f = fountain(scene, 0, 0); const fl = bunting(scene, -40, 40, 11, -14);
  return { sh, scene, f, fl };
}
function hillSet(o = {}) {
  const sh = makeShell({ sky: 0xffc98a, fog: [90, 320], shadowSize: 55 }); const { scene } = sh; ground(scene, 0x6fbf5a, 1400);
  const tilt = new THREE.Group(); tilt.rotation.z = .2; scene.add(tilt);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 12), M(0x5a606b, { roughness: .95 })); road.rotation.x = -HALF; road.position.y = .05; road.receiveShadow = true; tilt.add(road);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 70), M(0x5fae4a, { roughness: .95 })); grass.rotation.x = -HALF; grass.receiveShadow = true; tilt.add(grass);
  for (let x = -150; x < 150; x += 8) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.5, .35), M(0xffffff)); p.rotation.x = -HALF; p.position.set(x, .08, 0); tilt.add(p); }
  for (let i = 0; i < 24; i++) { const x = -140 + i * 12; const b = new THREE.Mesh(new THREE.BoxGeometry(10, 12 + (i * 5) % 8, 9), M(COLS[i % COLS.length])); b.position.set(x, 4, -18); b.rotation.z = -.2; b.castShadow = b.receiveShadow = true; tilt.add(b); }
  for (let x = -140; x < 140; x += 14) tree(tilt, x, -10, 0x3fae6a, .7);
  return { sh, scene, tilt };
}
function finishSet(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xffc98a, fog: [90, 320], shadowSize: 45, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, 0x6fbf5a, 1400); patch(scene, 0, 4, 30, 400, 0x5a606b); const fl = patch(scene, 0, 0, 30, 1.2, 0xffffff, .04);
  const ph = prizeHouse(scene, 0, -34, 1.3); const bn = banner(scene, 'FINISH', 0, -2, 22); const bk = sign('FINISH', 22, 2.6, '#ff2d55', '#ffffff'); bk.position.set(0, 9, -2.3); bk.rotation.y = Math.PI; scene.add(bk); 
  const tbl = box(scene, 9, 2.2, 5, 0xffffff, 0, 1.1, -10, .1); const ck = cake(scene, 1.25); ck.position.set(0, 2.2, -10);
  for (let i = 0; i < 6; i++) tree(scene, -26 + (i % 3) * 4, -20 + Math.floor(i / 3) * 10, 0x3fae6a, .8), tree(scene, 22 + (i % 3) * 4, -20 + Math.floor(i / 3) * 10, 0x3fae6a, .8);
  const fl2 = bunting(scene, -11, 11, 8, -2.4);
  return { sh, scene, ck, ph, fl: fl2 };
}
// ======================= SHOTS =======================
export const TOTAL = 66.0;
function feed(o, T, t0, t1, a, b, s0 = 1, arc = 2) { const u = seg(T, t0, t1); o.visible = T < t1; o.position.set(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(u * Math.PI) * arc, lerp(a.z, b.z, u)); o.scale.setScalar(Math.max(.001, s0 * (u > .75 ? 1 - (u - .75) / .25 : 1))); o.rotation.set(u * 6, u * 4, 0); }
function stopwatch(scene) { const g = new THREE.Group(); scene.add(g); const f = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, .8, 36), M(0xffffff)); f.rotation.x = HALF; g.add(f); const rim = new THREE.Mesh(new THREE.TorusGeometry(3, .35, 10, 36), M(0xe94b3c)); g.add(rim); box(g, .9, 1, .9, 0xe94b3c, 0, 3.6, 0, .1); const hand = new THREE.Group(); hand.position.z = .45; g.add(hand); box(hand, .22, 2.4, .1, 0x111111, 0, 1.1, 0, .04); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(g, .18, .5, .1, 0x333333, Math.sin(a) * 2.4, Math.cos(a) * 2.4, .45, .03); } g.userData.hand = hand; return g; }

// 1 HOOK – flash-forward: skinny Pablo, a giant pizza flies into his mouth, crowd screams
S(0, 1.0, () => {
  const { sh, scene, fl } = street({ seed: 2 }); const p = pablo('shock'); p.g.position.set(0, 0, 4); scene.add(p.g); const pz = pizza(scene, 2.2); const ft = foodTruck(scene, 'PIZZA', -2, -7);
  const cr = crowdRow(scene, 6, -10, 4, -1, 0, 'shock', 1);
  return { ...sh, update(T) {
    fl(T); idlePose(p, T); p.armL.rotation.z = -2.4; p.armR.rotation.z = 2.4; p.head.rotation.x = -.15; chew(p, T, 1.5);
    { const u = seg(T, -.3, .98); pz.position.set(lerp(3.2, .5, u), lerp(5.2, 3.5, u), 5.2); pz.scale.setScalar(Math.max(.001, 1.1 * (1 - u))); pz.rotation.set(HALF, 0, T * 8); }
    cr.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; });
    const k = easeOut(seg(T, 0, 1)); look(sh.camera, lerp(4, 2, k), lerp(4.5, 4, k), lerp(16, 12, k), .5, 3.6, 4, shake(T, 0, .5, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'THIS KID JUST SWALLOWED...', '#ffffff', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .6 };
  } };
});
// 2 …a whole pizza – close-up: the last slice disappears, cheeks puff
S(1.0, 2.55, () => {
  const { sh, scene } = street({ seed: 2 }); const p = pablo('shock'); scene.add(p.g); const pz = pizza(scene, 1.6);
  return { ...sh, update(T) {
    idlePose(p, T); p.armL.rotation.x = -1.5; p.armR.rotation.x = -1.5; chew(p, T, 2); p.head.scale.set(1 + seg(T, 1.9, 2.3) * .25, 1, 1);
    pz.position.set(lerp(1.6, .4, seg(T, 1.0, 2.0)), 3.4, 1.2); pz.rotation.x = HALF; pz.scale.setScalar(Math.max(.001, 1 - seg(T, 1.1, 2.0)));
    const k = ease(seg(T, 1.0, 2.55)); look(sh.camera, lerp(-3, 2, k), 3.8, lerp(9, 7.5, k), 0, 3.4, 0, shake(T, 1.7, .1, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 1.7, 'A WHOLE PIZZA!', '#ffd23a', .13, true), punch: 1.7 };
  } };
});
// 3 …in three seconds! – giant stopwatch slams down next to Pablo, needle stops on 3
S(2.55, 4.1, () => {
  const { sh, scene, fl } = street({ seed: 2 }); const p = pablo('grin'); p.g.position.set(-2.5, 0, 2); scene.add(p.g); const sw = stopwatch(scene); const cr = crowdRow(scene, 6, -9, 3.6, -5, 0, 'grin', 4); const cf = confettiSystem(scene, 40, V(0, 9, 2));
  return { ...sh, update(T) {
    fl(T); cheerPose(p, T); sw.position.set(3, lerp(18, 7, easeOut(seg(T, 2.6, 2.9))), 0); sw.userData.hand.rotation.z = -Math.min(seg(T, 2.6, 3.0), 1) * Math.PI / 2;
    cr.forEach((c, i) => cheerPose(c, T + i * .2)); cf(T - 3.1);
    const k = ease(seg(T, 2.55, 4.1)); look(sh.camera, lerp(0, 1.5, k), lerp(6, 5, k), lerp(22, 18, k), 1, 5, 0, shake(T, 2.9, .35, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 2.85, 'IN 3 SECONDS!', '#ff2d55', .13, true), punch: 2.88 };
  } };
});
// 4 In a town where the fastest eater… – aerial over the festival street full of food trucks
S(4.1, 6.1, () => {
  const { sh, scene, fl } = street({ seed: 5, both: true }); const names = Object.keys(TRUCKS); names.forEach((n, i) => foodTruck(scene, n, -48 + i * 15, -8)); const run = []; for (let i = 0; i < 14; i++) { const c = fan('happy', i); scene.add(c.g); run.push(c); }
  return { ...sh, update(T) {
    fl(T); run.forEach((c, i) => { runPose(c, T * 12 + i, .9); c.g.position.set(-40 + (T - 4.1) * 9 + (i % 7) * 3.5, 0, -2 + Math.floor(i / 7) * 4); c.g.rotation.y = HALF; });
    const k = ease(seg(T, 4.1, 6.1)); look(sh.camera, lerp(-30, -8, k), lerp(42, 24, k), lerp(42, 30, k), lerp(-20, -8, k), 0, -2, 0, T); sh.focus(-10, 0, 0);
    return { popups: P(T, 4.14, 'IN A TOWN WHERE...', '#ffffff', .13, true, .78).concat(P(T, 4.92, 'THE FASTEST EATER...', '#ffd23a', .13, true)), punch: T > 4.9 ? 4.92 : 4.16 };
  } };
});
// 5 …wins a brand new house! – the prize house with a giant red bow, camera swoops in, confetti
S(6.1, 7.3, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [90, 320], shadowSize: 40 }); const { scene } = sh; ground(scene, 0x6fbf5a, 1400); patch(scene, 0, 12, 6, 24, 0xd8d2c4); const h = prizeHouse(scene, 0, 0, 1); for (let i = 0; i < 4; i++) tree(scene, -16 + i * 32 / 3, -10, 0x3fae6a, .8);
  const cf = confettiSystem(scene, 50, V(0, 12, 3));
  return { ...sh, update(T) {
    h.scale.setScalar(pop(T, 6.13, .4)); cf(T - 6.3);
    const k = easeOut(seg(T, 6.1, 7.3)); look(sh.camera, lerp(14, 6, k), lerp(4, 6, k), lerp(30, 24, k), 0, 5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 6.13, 'WINS A NEW HOUSE!', '#ff2d55', .13, true), punch: 6.15 };
  } };
});
// 6 Every year, the whole town races… – side tracking shot: a stampede of townspeople with forks and napkins
S(7.3, 9.2, () => {
  const { sh, scene, fl } = street({ seed: 7 }); const run = []; for (let i = 0; i < 16; i++) { const c = fan('determined', i + 3); scene.add(c.g); run.push(c); box(c.armR, .15, 1.4, .15, 0xcccccc, 0, -2.2, .3, .04); }
  ['TACOS', 'DONUTS', 'PIZZA'].forEach((n, i) => foodTruck(scene, n, 10 + i * 16, -8));
  return { ...sh, update(T) {
    fl(T); const u = T - 7.3; run.forEach((c, i) => { runPose(c, T * 13 + i, 1); c.g.position.set(-10 + u * 11 + (i % 8) * 3 - (i > 7 ? 1.5 : 0), 0, -3 + (i > 7 ? 4 : 0) + (i % 3)); c.g.rotation.y = HALF; });
    const cx = -2 + u * 11; look(sh.camera, cx - 4, 5, 22, cx + 2, 3, 0, .05, T); sh.focus(cx, 0, 0);
    return { popups: P(T, 7.31, 'EVERY YEAR...', '#ffffff', .13, true, 1.05).concat(P(T, 8.38, 'THE WHOLE TOWN RACES!', '#3dd16b', .13, true)), punch: T > 8.36 ? 8.38 : 7.33, speed: .4 };
  } };
});
// 7 …from food truck to food truck. – low angle as runners grab food from truck windows
S(9.2, 10.58, () => {
  const { sh, scene, fl } = street({ seed: 7 }); const t1 = foodTruck(scene, 'TACOS', -6, -6); const t2 = foodTruck(scene, 'DONUTS', 12, -6); const run = []; const items = []; for (let i = 0; i < 8; i++) { const c = fan('grin', i + 5); scene.add(c.g); run.push(c); const it = i % 2 ? taco(c.armR) : donut(c.armR); it.position.set(0, -2.3, .5); it.scale.setScalar(.6); }
  return { ...sh, update(T) {
    fl(T); const u = T - 9.2; run.forEach((c, i) => { runPose(c, T * 13 + i, 1); c.armR.rotation.x = -1.3; c.g.position.set(-22 + u * 16 + i * 3.4, 0, 1 + (i % 3) * 1.6); c.g.rotation.y = HALF; });
    const k = ease(seg(T, 9.2, 10.58)); look(sh.camera, lerp(-6, 6, k), 2, 15, lerp(-2, 10, k), 4.5, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 9.23, 'FOOD TRUCK...', '#ffffff', .13, true, .85).concat(P(T, 10.12, '...TO FOOD TRUCK!', '#ffd23a', .13, true)), punch: T > 10.1 ? 10.12 : 9.25, speed: .3 };
  } };
});
// 8 The mailman chokes on a taco. – mailman stuffs a whole taco, turns red, a kid pats his back
S(10.58, 12.33, () => {
  const { sh, scene, fl } = street({ seed: 9 }); foodTruck(scene, 'TACOS', 0, -7); const m = mailman('grin'); m.g.position.set(0, 0, 3); scene.add(m.g); const tc = taco(scene); const bag = box(m.hips, .5, 1.4, 1.2, 0x8a5a35, 1.2, .6, 0, .1);
  return { ...sh, update(T) {
    fl(T); idlePose(m, T); feed(tc, T, 10.6, 11.2, V(2, 3, 5), V(0, 4.6, 3.8), 1.3, .6);
    if (T > 11.2) { m.setFace('shock'); m.armL.rotation.x = -2.2; m.armR.rotation.x = -2.2; m.armL.rotation.z = .5; m.armR.rotation.z = -.5; m.g.position.x = Math.sin(T * 30) * .12; m.head.rotation.x = -.3; } else { m.setFace('grin'); m.armR.rotation.x = -1.8; }
    const k = ease(seg(T, 10.58, 12.33)); look(sh.camera, lerp(-5, -2, k), 5, lerp(16, 12, k), 0, 4.3, 3, shake(T, 11.15, .2, .4), T); sh.focus(0, 0, 3);
    return { popups: P(T, 10.69, 'THE MAILMAN...', '#ffffff', .13, true, .45).concat(P(T, 11.15, 'CHOKES ON A TACO!', '#3dd16b', .13, true)), punch: T > 11.13 ? 11.15 : 10.7, flash: T > 11.15 && T < 11.25 ? .3 : 0, flashColor: '255,80,80' };
  } };
});
// 9 The dentist faints at the donuts! – dentist sees a mountain of donuts and falls backward like a plank
S(12.33, 14.2, () => {
  const { sh, scene, fl } = street({ seed: 11 }); foodTruck(scene, 'DONUTS', -3, -7); const d = dentist('shock'); scene.add(d.g); const pile = []; for (let i = 0; i < 15; i++) { const dn = donut(scene, [0xff8fab, 0x8e44ad, 0xffffff, 0x6b3a1f][i % 4]); const row = i < 6 ? 0 : i < 10 ? 1 : i < 13 ? 2 : 3; const col = i < 6 ? i : i < 10 ? i - 6 : i < 13 ? i - 10 : i - 13; dn.position.set(-4 + col * 1.6 + row * .8, 2.6 + row * .9, -3.6); dn.rotation.x = -.9; pile.push(dn); }
  box(scene, 10, 2.3, 2.5, 0x8a5a35, -1, 1.15, -3.6, .1);
  return { ...sh, update(T) {
    fl(T); idlePose(d, T); d.armL.rotation.z = -2.6; d.armR.rotation.z = 2.6; const f = easeIn(seg(T, 13.0, 13.45)); d.g.rotation.x = -f * HALF; d.g.position.set(1, f * .5, 3 + f * 1.2);
    pile.forEach((p, i) => p.position.y += Math.sin(T * 6 + i) * .003);
    const k = ease(seg(T, 12.33, 14.2)); look(sh.camera, lerp(8, 10, k), lerp(5, 7, k), lerp(14, 16, k), 0, 2.6, 1, shake(T, 13.45, .3, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 12.5, 'THE DENTIST...', '#ffffff', .13, true, .42).concat(P(T, 12.92, 'FAINTS!', '#ff8fab', .13, true)), punch: T > 13.43 ? 13.45 : 12.52 };
  } };
});
// 10 This year, little Pablo… – skinny Pablo stretches at the start line, tiny next to the crowd
S(14.2, 15.6, () => {
  const { sh, scene, fl } = street({ seed: 13 }); const p = pablo('determined'); p.g.position.set(0, 0, 3); scene.add(p.g); const cr = crowdRow(scene, 5, -8, 4, -3, 0, 'happy', 8);
  return { ...sh, update(T) {
    fl(T); idlePose(p, T); const s = Math.sin(T * 5); p.armL.rotation.z = -2.8; p.armR.rotation.z = 2.8; p.hips.rotation.z = s * .25; cr.forEach((c, i) => idlePose(c, T + i));
    const k = ease(seg(T, 14.2, 15.6)); look(sh.camera, lerp(-6, -2, k), lerp(7, 4, k), lerp(15, 11, k), 0, 3.2, 3, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 14.85, 'LITTLE PABLO', '#ff7f1a', .13, true), punch: 14.87 };
  } };
});
// 11 …wants the house for his family. – Pablo with mom, dad and baby sister look at the house through a fence
S(15.6, 17.05, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [90, 320], shadowSize: 40 }); const { scene } = sh; ground(scene, 0x6fbf5a, 1400); prizeHouse(scene, 0, -26, 1);
  for (let i = 0; i < 14; i++) box(scene, .4, 2.4, .3, 0xffffff, -13 + i * 2, 1.2, -8, .05); box(scene, 28, .3, .2, 0xffffff, 0, 1.9, -8, .05);
  const p = pablo('love'); p.g.position.set(0, 0, -5); p.g.rotation.y = Math.PI; scene.add(p.g); const fam = [parent('happy', 0), parent('happy', 1)]; fam.forEach((c, i) => { c.g.position.set(i ? 3.4 : -3.4, 0, -4); c.g.rotation.y = Math.PI; scene.add(c.g); });
  return { ...sh, update(T) {
    idlePose(p, T); fam.forEach((c, i) => { idlePose(c, T + i); }); fam[0].armR.rotation.z = .9; fam[1].armL.rotation.z = -.9;
    const k = ease(seg(T, 15.6, 17.05)); look(sh.camera, lerp(-3, 2, k), lerp(4, 6, k), lerp(6, 8, k), 0, lerp(4, 6, k), -20, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 15.73, 'WANTS THE HOUSE', '#ffffff', .13, true, .63).concat(P(T, 16.39, 'FOR HIS FAMILY!', '#ff5fa2', .13, true)), punch: T > 16.37 ? 16.39 : 15.75 };
  } };
});
// 12 But his rival… – a giant shadow falls over Pablo, camera tilts up and up
S(17.05, 18.0, () => {
  const { sh, scene, fl } = street({ seed: 13 }); const p = pablo('shock'); p.g.position.set(0, 0, 4); scene.add(p.g); const b = bruno('angry'); b.g.position.set(0, 0, -1); scene.add(b.g);
  return { ...sh, update(T) {
    fl(T); idlePose(p, T); p.head.rotation.x = -.6; idlePose(b, T);
    const k = ease(seg(T, 17.05, 18.0)); look(sh.camera, 1, lerp(2.5, 4, k), 13, 0, lerp(3, 9, k), 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 17.35, 'WATCH OUT...', '#ffffff', .13, true), vignette: .5, punch: 17.37 };
  } };
});
// 13 Big Bruno, the hot dog champion – Bruno flexes, a belt of hot dogs, gold trophy belt, crowd cheers
S(18.0, 19.95, () => {
  const { sh, scene, fl } = street({ seed: 15 }); foodTruck(scene, 'HOT DOGS', -2, -9); const b = bruno('grin'); b.g.position.set(0, 0, 0); scene.add(b.g); const hd = hotdog(b.armR, 1.4); hd.position.set(0, -2.3, .7); hd.rotation.x = HALF;
  const belt = box(b.hips, 3.4, .5, 1.9, 0xffd23a, 0, .1, 0, .1); const cr = crowdRow(scene, 6, -14, 5.6, -5, 0, 'love', 2);
  return { ...sh, update(T) {
    fl(T); idlePose(b, T); b.armL.rotation.z = -2.2 + Math.sin(T * 6) * .2; b.armR.rotation.x = -1.2; cr.forEach((c, i) => cheerPose(c, T + i * .3));
    const k = ease(seg(T, 18.0, 19.95)); look(sh.camera, lerp(-10, 6, k), lerp(5, 9, k), lerp(26, 24, k), 0, 8, 0, shake(T, 18.0, .4, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 18.0, 'BIG BRUNO!', '#e94b3c', .13, true, 1.02).concat(P(T, 19.04, 'HOT DOG CHAMPION!', '#ffd23a', .13, true)), punch: T > 19.02 ? 19.04 : 18.02, flash: T < 18.08 ? .4 : 0 };
  } };
});
// 14 …as big as a bus! – Bruno stands next to a yellow bus, exactly as tall, the bus driver gasps
S(19.95, 21.35, () => {
  const { sh, scene, fl } = street({ seed: 17 }); const bus = vehicle(scene, 0xf2c230, 14, true); bus.position.set(-8, 0, 0); const b = bruno('grin'); b.g.position.set(5, 0, 0); scene.add(b.g); const p = pablo('shock'); p.g.position.set(11, 0, 3); scene.add(p.g);
  return { ...sh, update(T) {
    fl(T); idlePose(b, T); b.armL.rotation.z = -1.6; idlePose(p, T); p.head.rotation.x = -.5; bus.position.y = T > 20.6 ? Math.abs(Math.sin(T * 20)) * .1 : 0;
    const k = ease(seg(T, 19.95, 21.35)); look(sh.camera, lerp(0, 2, k), 6, lerp(34, 30, k), 1, 5.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 20.0, 'AS BIG AS A BUS!', '#f2c230', .13, true), punch: 20.02 };
  } };
});
// 15 CTA 1 – Comment "HUNGRY": Pablo points at the viewer, Bruno looms behind chewing
S(21.35, 23.75, () => {
  const { sh, scene, fl } = street({ seed: 19 }); foodTruck(scene, 'PIZZA', 4, -10); const p = pablo('grin'); p.g.position.set(1.5, 0, 7); scene.add(p.g); const b = bruno('grin'); b.g.position.set(-5, 0, -7); b.g.rotation.y = .4; scene.add(b.g); const hd = hotdog(b.armR, 1.4); hd.position.set(0, -2.3, .7);
  return { ...sh, update(T) {
    fl(T); idlePose(p, T); p.armR.rotation.x = -1.5; p.armR.rotation.y = .1; idlePose(b, T); chew(b, T); b.armR.rotation.x = -2.4 + Math.sin(T * 8) * .2;
    const k = ease(seg(T, 21.35, 23.75)); look(sh.camera, lerp(1, -.5, k), 3, lerp(17, 16, k), lerp(.5, 0, k), 3, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 21.4, text: 'COMMENT "HUNGRY"', sub: 'would you race Bruno?' }, punch: 21.4 };
  } };
});
// 16 The horn blows! – the mayor blasts an air horn at the START line, racers explode off the line
S(23.75, 24.85, () => {
  const { sh, scene, fl } = street({ seed: 21 }); banner(scene, 'START', 0, -1, 20, '#2f7bd8'); const m = mayor('grin'); m.g.position.set(-12, 0, 4); m.g.rotation.y = HALF; scene.add(m.g); const h = airHorn(m.armR); h.position.set(0, -2.2, .5); h.rotation.x = HALF;
  const p = pablo('determined'); p.g.position.set(-1, 0, 2); scene.add(p.g); const b = bruno('angry'); b.g.position.set(-2, 0, -3); scene.add(b.g); const rs = lines(scene, 10);
  return { ...sh, update(T) {
    fl(T); idlePose(m, T); m.armR.rotation.x = -1.6; const go = T > 24.15; [p, b].forEach((c, i) => { if (go) { runPose(c, T * 14, 1); c.g.position.x = -1 - i + (T - 24.15) * 18; c.g.rotation.y = HALF; } else { idlePose(c, T); c.g.rotation.y = HALF; c.hips.rotation.x = .4; } });
    rs.forEach((r, i) => { r.visible = T > 23.85; r.position.set(-10 + Math.cos(i) * (1 + (T - 23.85) * 6), 6 + Math.sin(i * 1.7) * 1.5, 4.5 + Math.sin(i) * (1 + (T - 23.85) * 6)); r.lookAt(-12, 6, 4); });
    const k = ease(seg(T, 23.75, 24.85)); look(sh.camera, lerp(-8, 2, k), 5, lerp(18, 22, k), lerp(-8, 2, k), 4, 0, shake(T, 23.8, .45, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 23.8, 'THE HORN BLOWS!', '#ffffff', .13, true), punch: 23.8, flash: T < 23.9 ? .45 : 0, speed: go ? .7 : 0 };
  } };
});
// 17 Bruno swallows ten hot dogs… – a conveyor stream of hot dogs flies straight into Bruno's mouth
S(24.85, 26.6, () => {
  const { sh, scene, fl } = street({ seed: 23 }); foodTruck(scene, 'HOT DOGS', -12, -6, .3); const b = bruno('shock'); b.g.position.set(4, 0, 0); b.g.rotation.y = -.5; scene.add(b.g); const hds = []; for (let i = 0; i < 10; i++) hds.push(hotdog(scene, 1.4));
  return { ...sh, update(T) {
    fl(T); idlePose(b, T); chew(b, T, 2); b.armL.rotation.z = -1.2; b.armR.rotation.z = 1.2;
    hds.forEach((h, i) => feed(h, T, 25.0 + i * .14, 25.45 + i * .14, V(-9, 5, -3), V(4.3, 7.9, 1.4), 1, 2));
    const k = ease(seg(T, 24.85, 26.6)); look(sh.camera, lerp(-4, -1, k), 7, lerp(20, 17, k), 0, 6.5, 0, shake(T, 25.73, .2, .4), T); sh.focus(0, 0, 0);
    const n = Math.min(10, Math.max(0, Math.floor((T - 25.3) / .14) + 1));
    return { popups: P(T, 25.19, 'SWALLOWS...', '#ffffff', .13, true, .54).concat(P(T, 25.73, '10 HOT DOGS!', '#f0b23a', .13, true)), punch: T > 25.71 ? 25.73 : 25.2 };
  } };
});
// 18 …and pushes Pablo into a fountain. – Bruno belly-bumps Pablo, who flies in an arc into the fountain: SPLASH
S(26.6, 28.35, () => {
  const { sh, scene, f, fl } = plaza(); const b = bruno('angry'); b.g.position.set(-11, 0, 6); b.g.rotation.y = HALF; scene.add(b.g); const p = pablo('shock'); scene.add(p.g); const sp = splash(scene);
  return { ...sh, update(T) {
    fl(T); f.userData.anim(T); const hitT = 26.85; const u = seg(T, hitT, 27.55);
    if (T < hitT) { runPose(b, T * 12, .8); b.g.position.x = -11 + (T - 26.6) * 8; } else { idlePose(b, T); b.armL.rotation.z = -1; b.armR.rotation.z = 1; b.hips.rotation.x = -.3; }
    p.g.position.set(lerp(-6.5, 0, u), T < hitT ? 0 : u < 1 ? Math.sin(u * Math.PI) * 6 + lerp(0, .3, u) : .2, lerp(6, 1.5, u)); p.g.rotation.set(u * 4, HALF, 0); if (T < hitT) runPose(p, T * 14, 1); else { resetPose(p); p.armL.rotation.z = -2.6; p.armR.rotation.z = 2.6; p.legL.rotation.x = .8; }
    if (T > 27.55) { p.g.position.y = .2; p.g.rotation.set(0, 0, 0); p.g.visible = T < 27.62; }
    sp(T - 27.55, 0, 1.3, 1.5);
    const k = ease(seg(T, 26.6, 28.35)); look(sh.camera, lerp(-8, 5, k), lerp(6, 9, k), lerp(28, 23, k), lerp(-7, 0, k), 4, 2, shake(T, 27.55, .4, .5) + shake(T, hitT, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 26.62, 'PUSH!', '#e94b3c', .13, true, .9).concat(P(T, 27.55, 'SPLASH!', '#4fc3ff', .13, true)), punch: T > 27.53 ? 27.55 : 26.85 };
  } };
});
// 19 Pablo climbs out… – dripping Pablo hauls himself over the rim, a fish on his head
S(28.35, 29.75, () => {
  const { sh, scene, f, fl } = plaza(); const p = pablo('determined'); scene.add(p.g); const fish = new THREE.Group(); p.head.add(fish); fish.position.set(0, 1.6, 0); box(fish, .9, .4, .2, 0xff9f1a, 0, 0, 0, .1); const tl = box(fish, .3, .5, .1, 0xff9f1a, -.55, 0, 0, .05); const drips = []; for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 4), M(0x4fc3ff)); scene.add(d); drips.push(d); }
  return { ...sh, update(T) {
    fl(T); f.userData.anim(T); const u = seg(T, 28.35, 29.5); idlePose(p, T); p.armL.rotation.x = -2.6 + u * 1.5; p.armR.rotation.x = -2.6 + u * 1.5; p.g.position.set(0, lerp(-1, 1.6, easeOut(u)), lerp(5.6, 6.6, u)); fish.rotation.z = Math.sin(T * 20) * .3;
    drips.forEach((d, i) => { const a = (T * 1.5 + i / 8) % 1; d.position.set(-1 + (i % 4) * .6, p.g.position.y + 3 - a * 4, 6.6 + .4); });
    const k = ease(seg(T, 28.35, 29.75)); look(sh.camera, lerp(3, 1, k), 3.5, lerp(14, 13, k), 0, 3, 6, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 28.4, 'PABLO CLIMBS OUT!', '#ff7f1a', .13, true), punch: 28.4 };
  } };
});
// 20 …grabs a giant spaghetti noodle like a rope – a noodle dangles from the spaghetti truck's huge pot crane
S(29.75, 31.4, () => {
  const { sh, scene, fl } = street({ seed: 25 }); foodTruck(scene, 'SPAGHETTI', 0, -8); const pot = new THREE.Mesh(new THREE.CylinderGeometry(3, 2.6, 3, 24), M(0x9aa0a8, { metalness: .5, roughness: .3 })); pot.position.set(-1, 14, -2); scene.add(pot); const nd = []; for (let i = 0; i < 4; i++) { const n = noodle(scene, 12 + i * .5); n.position.set(-1.8 + i * .5, 14, -1.5 + (i % 2)); nd.push(n); }
  const p = pablo('determined'); scene.add(p.g);
  return { ...sh, update(T) {
    fl(T); nd.forEach((n, i) => { n.rotation.z = Math.sin(T * 2 + i) * .05; }); const u = seg(T, 29.75, 30.5); runPose(p, T * 14, u < 1 ? 1 : 0); p.g.position.set(lerp(8, .2, u), T > 30.5 ? seg(T, 30.5, 31.4) * 2 : 0, 0); p.g.rotation.y = -HALF;
    if (T > 30.5) { resetPose(p); p.armL.rotation.x = -3; p.armR.rotation.x = -3; p.g.rotation.y = Math.PI * .9; }
    const k = ease(seg(T, 29.75, 31.4)); look(sh.camera, lerp(7, 3, k), lerp(4, 6, k), lerp(16, 13, k), 0, lerp(4, 8, k), -1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 29.87, 'GIANT SPAGHETTI...', '#f2d27a', .13, true, 1.1).concat(P(T, 31.0, '...ROPE!', '#ffffff', .13, true)), punch: T > 30.98 ? 31.0 : 29.89 };
  } };
});
// 21 …and swings over the crowd to the burger truck! – Tarzan swing across the screaming crowd
S(31.4, 33.69, () => {
  const { sh, scene, fl } = street({ seed: 25 }); const bt = foodTruck(scene, 'BURGERS', 26, -7); const piv = new THREE.Group(); piv.position.set(6, 26, 0); scene.add(piv); const n = noodle(piv, 18); const p = pablo('grin'); piv.add(p.g);
  const cr = []; for (let i = 0; i < 14; i++) { const c = fan('shock', i + 4); c.g.position.set(-6 + (i % 7) * 3.2, 0, -1 + Math.floor(i / 7) * 3.2); scene.add(c.g); cr.push(c); }
  return { ...sh, update(T) {
    fl(T); const u = seg(T, 31.4, 33.4); const a = lerp(-1.1, 1.05, ease(u)); piv.rotation.z = a; p.g.position.set(0, -18 - 4.4 * .74 + 1.5, 0); p.g.rotation.set(0, HALF, 0); resetPose(p); p.armL.rotation.x = -3; p.armR.rotation.x = -3; p.legL.rotation.x = -.6; p.legR.rotation.x = .4;
    cr.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.head.rotation.x = -.4; });
    const px = 6 + Math.sin(a) * 16; look(sh.camera, px - 2, 9, 28, px + 2, 9, 0, 0, T); sh.focus(px, 0, 0);
    return { popups: P(T, 31.61, 'SWINGS OVER THE CROWD!', '#ffd23a', .13, true, 1.22).concat(P(T, 32.85, 'BURGER TRUCK!', '#9b6bd6', .13, true)), punch: T > 32.83 ? 32.85 : 31.63, speed: .5 };
  } };
});
// 22 Bruno throws a huge pie at him – Bruno winds up and hurls a cream pie, it spins toward camera
S(33.69, 35.35, () => {
  const { sh, scene, fl } = street({ seed: 27 }); foodTruck(scene, 'BURGERS', -6, -9); const b = bruno('angry'); b.g.position.set(0, 0, 0); b.g.rotation.y = .3; scene.add(b.g); const pi = pie(scene);
  return { ...sh, update(T) {
    fl(T); idlePose(b, T); const w = seg(T, 33.7, 34.4); const th = seg(T, 34.4, 34.6); b.armR.rotation.x = lerp(0, -3.0, w) + th * 3.6; b.hips.rotation.y = lerp(0, .5, w) - th * .9;
    if (T < 34.45) { b.g.updateMatrixWorld(true); pi.position.copy(b.armR.localToWorld(V(0, -2.6, .6))); pi.rotation.set(HALF, 0, 0); } else { const u = T - 34.45; pi.position.set(2 + u * 3, 8 - u * 2, 2 + u * 12); pi.rotation.set(HALF, u * 12, 0); }
    pi.scale.setScalar(1.4);
    const k = ease(seg(T, 33.69, 35.35)); look(sh.camera, lerp(-3, 6, k), lerp(7, 8, k), lerp(22, 20, k), 1, 7, 0, shake(T, 34.45, .3, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 33.69, 'BRUNO THROWS...', '#ffffff', .13, true, .88).concat(P(T, 34.59, 'A HUGE PIE!', '#ffffff', .13, true)), punch: T > 34.57 ? 34.59 : 33.71 };
  } };
});
// 23 Pablo ducks – slow-mo: the pie spins inches over Pablo's head
S(35.35, 36.45, () => {
  const { sh, scene, fl } = street({ seed: 27 }); const p = pablo('shock'); p.g.position.set(0, 0, 0); p.g.rotation.y = -HALF; scene.add(p.g); const pi = pie(scene); pi.scale.setScalar(1.4);
  return { ...sh, update(T) {
    fl(T); const d = seg(T, 35.4, 35.6); resetPose(p); p.hips.position.y = 2 - d * 1.2; p.legL.rotation.x = -d * 1.4; p.legR.rotation.x = -d * 1.4; p.hips.rotation.x = d * .5; p.armL.rotation.x = -d * 2.6; p.armR.rotation.x = -d * 2.6;
    const u = seg(T, 35.35, 36.45); pi.position.set(lerp(-10, 10, u), 4.0, 0); pi.rotation.set(HALF - .2, 0, T * 6);
    look(sh.camera, 2, 3.4, 13, 0, 3, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 35.4, 'PABLO DUCKS!', '#ff7f1a', .13, true), punch: 35.4, speed: .4 };
  } };
});
// 24 …and the pie hits the mayor! – SPLAT right into the mayor's face, his top hat flies off
S(36.45, 37.77, () => {
  const { sh, scene, fl } = street({ seed: 29 }); banner(scene, 'START', 0, -3, 20, '#2f7bd8'); const m = mayor('shock'); scene.add(m.g); const pi = pie(scene); pi.scale.setScalar(1.4); const sp = splat(m.head, 0xffffff); sp.position.set(0, .7, .8); const sp2 = splash(scene);
  return { ...sh, update(T) {
    fl(T); idlePose(m, T); const hit = 36.85; const u = seg(T, 36.45, hit); pi.visible = T < hit; pi.position.set(lerp(-10, 0, u), lerp(6, 4.8, u), 1); pi.rotation.set(0, 0, HALF);
    sp.visible = T > hit; sp.scale.setScalar(pop(T, hit, .2)); if (T > hit) { m.g.rotation.x = -seg(T, hit, hit + .3) * .3; m.armL.rotation.z = -2.4; m.armR.rotation.z = 2.4; }
    sp2(T - hit, 0, 4.8, 1);
    const k = ease(seg(T, 36.45, 37.77)); look(sh.camera, lerp(5, 3, k), 5, lerp(12, 10, k), 0, 4.6, 0, shake(T, hit, .4, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 36.85, 'SPLAT!', '#ffffff', .13, true, .5).concat(P(T, 37.08, 'THE MAYOR!', '#ffd23a', .13, true)), punch: T > 37.06 ? 37.08 : 36.85 };
  } };
});
// 25 Spa– spaghetti, burgers – eating montage: food streams into Pablo's and Bruno's mouths side by side
S(37.77, 39.35, () => {
  const { sh, scene, fl } = street({ seed: 31 }); foodTruck(scene, 'SPAGHETTI', -12, -9); foodTruck(scene, 'BURGERS', 6, -9); const p = pablo('shock'); p.g.position.set(-3, 0, 3); scene.add(p.g); const b = bruno('shock'); b.g.position.set(5, 0, 0); scene.add(b.g);
  const items = []; for (let i = 0; i < 12; i++) { if (i < 6) { const g = new THREE.Group(); scene.add(g); const pl = new THREE.Mesh(new THREE.CylinderGeometry(1, .8, .3, 16), M(0xffffff)); g.add(pl); const sp = new THREE.Mesh(new THREE.SphereGeometry(.8, 12, 8), M(0xf2d27a)); sp.scale.y = .5; sp.position.y = .3; g.add(sp); const mb = new THREE.Mesh(new THREE.SphereGeometry(.25, 8, 6), M(0x8a3b20)); mb.position.y = .7; g.add(mb); items.push(g); } else items.push(burger(scene, .8)); }
  return { ...sh, update(T) {
    fl(T); idlePose(p, T); idlePose(b, T); chew(p, T, 2); chew(b, T, 2);
    items.forEach((it, i) => { const toP = i % 2 === 0; const t0 = (i < 6 ? 37.8 : 38.9) + (i % 6) * .12; feed(it, T, t0, t0 + .45, V(toP ? -10 : 12, 4, -4), toP ? V(-3, 3.4, 3.6) : V(5, 7.9, 1.4), 1, 1.5); });
    const k = ease(seg(T, 37.77, 39.35)); look(sh.camera, lerp(-2, 2, k), 5.5, lerp(22, 20, k), 1, 5, 1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 38.15, 'SPAGHETTI!', '#f2d27a', .13, true, .77).concat(P(T, 38.92, 'BURGERS!', '#9b6bd6', .13, true)), punch: T > 38.9 ? 38.92 : 38.15 };
  } };
});
// 26 …ice cream – brain freeze: both freeze blue for a second, ice crystals
S(39.35, 40.15, () => {
  const { sh, scene, fl } = street({ seed: 33 }); foodTruck(scene, 'ICE CREAM', 0, -9); const p = pablo('shock'); p.g.position.set(-2.4, 0, 3); scene.add(p.g); const b = bruno('shock'); b.g.position.set(5, 0, -2); scene.add(b.g);
  const ic1 = iceCream(p.armR, 0xff8fab); ic1.position.set(0, -2.6, .6); const ic2 = iceCream(b.armR, 0x8ecae6); ic2.position.set(0, -2.6, .6);
  return { ...sh, update(T) {
    fl(T); idlePose(p, T); idlePose(b, T); p.armR.rotation.x = -1.9; b.armR.rotation.x = -1.9; const fr = T > 39.7; [p, b].forEach(c => { c.g.position.y = fr ? 0 : Math.abs(Math.sin(T * 10)) * .2; });
    const k = easeOut(seg(T, 39.35, 40.15)); look(sh.camera, 1, 5, lerp(27, 24, k), 1.5, 5, 0, shake(T, 39.7, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 39.38, 'ICE CREAM!', '#8ecae6', .13, true), punch: 39.4, flash: fr && T < 39.85 ? .35 : 0, flashColor: '120,200,255' };
  } };
});
// 27 …they race up the hill to the last truck! – steep golden-hour hill, both sprint upward neck and neck
S(40.15, 42.15, () => {
  const { sh, scene, tilt } = hillSet(); const p = pablo('determined'); tilt.add(p.g); const b = bruno('angry'); tilt.add(b.g); const ds = dustSystem(scene, 16, 0xd9cbb0); const top = foodTruck(tilt, 'PIZZA', 60, -7);
  return { ...sh, update(T) {
    const u = T - 40.15; const x = -10 + u * 9; runPose(p, T * 16, 1); runPose(b, T * 10, 1); p.g.position.set(x + 1, 0, 2.5); b.g.position.set(x - 1 + Math.sin(T * 3) * .8, 0, -2.5); p.g.rotation.y = HALF; b.g.rotation.y = HALF;
    const wp = tilt.localToWorld(V(x, 0, 0)); look(sh.camera, wp.x - 3, wp.y + 6, 24, wp.x + 1, wp.y + 5, 0, .05, T); sh.focus(wp.x, wp.y, 0);
    return { popups: P(T, 40.35, 'UP THE HILL!', '#ffffff', .13, true, .9).concat(P(T, 41.27, 'THE LAST TRUCK!', '#ffd23a', .13, true)), punch: T > 41.25 ? 41.27 : 40.37, speed: .5 };
  } };
});
// 28 CTA 2 – Follow now: front tracking shot, Bruno's belly bounces, Pablo pumps his arms
S(42.15, 44.65, () => {
  const { sh, scene, tilt } = hillSet(); const p = pablo('determined'); tilt.add(p.g); const b = bruno('angry'); tilt.add(b.g); const hd = hotdog(b.armR, 1.4); hd.position.set(0, -2.3, .7);
  return { ...sh, update(T) {
    const u = T - 42.15; const x = 8 + u * 8; runPose(p, T * 16, 1); runPose(b, T * 10, 1); p.g.position.set(x + 2, 0, 3); b.g.position.set(x - 3, 0, -2.5); p.g.rotation.y = HALF; b.g.rotation.y = HALF;
    const wp = tilt.localToWorld(V(x + 18, 4, 4)); const tp = tilt.localToWorld(V(x, 3, 0)); look(sh.camera, wp.x, wp.y + 2, 18, tp.x, tp.y, 0, .06, T); sh.focus(tp.x, tp.y, 0);
    return { cta: { kind: 'follow', t0: 42.17, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 42.17, speed: .4 };
  } };
});
// 29 At the finish waits one giant chocolate cake. – reveal: FINISH banner, the prize house, a three-tier cake
S(44.65, 47.3, () => {
  const { sh, scene, ck, fl } = finishSet(); const cr = []; for (let i = 0; i < 10; i++) { const c = fan('love', i + 6); c.g.position.set(i < 5 ? -14 - (i % 2) * 2 : 14 + (i % 2) * 2, 0, -6 + (i % 5) * 4); c.g.rotation.y = i < 5 ? HALF : -HALF; scene.add(c.g); cr.push(c); }
  return { ...sh, update(T) {
    fl(T); cr.forEach((c, i) => cheerPose(c, T + i * .2)); ck.rotation.y = T * .4;
    const sw = T > 45.95; const k = ease(seg(T, sw ? 45.95 : 44.65, sw ? 47.3 : 45.95));
    if (!sw) look(sh.camera, lerp(-10, 0, k), lerp(20, 10, k), lerp(34, 22, k), 0, 6, -10, 0, T); else look(sh.camera, lerp(4, 2, k), lerp(7, 6.5, k), lerp(4, 1, k), 0, 5, -10, shake(T, 46.0, .25, .3), T);
    sh.focus(0, 0, -8);
    return { popups: P(T, 44.85, 'THE FINISH...', '#ffffff', .13, true, 1.13).concat(P(T, 46.0, 'GIANT CHOCOLATE CAKE!', '#8a4b20', .13, true)), punch: T > 45.98 ? 46.0 : 44.87 };
  } };
});
// 30 Pablo jumps, Bruno jumps… – slow-motion dive from both sides toward the cake
S(47.3, 49.33, () => {
  const { sh, scene, ck, fl } = finishSet(); const p = pablo('determined'); scene.add(p.g); const b = bruno('angry'); scene.add(b.g);
  return { ...sh, update(T) {
    fl(T); const up = seg(T, 47.38, 49.33); const ub = seg(T, 48.38, 49.33);
    resetPose(p); p.armL.rotation.x = -3; p.armR.rotation.x = -3; p.g.rotation.set(up > 0 ? -1.1 : 0, Math.PI, 0); p.g.position.set(-1.5, 2 + Math.sin(up * HALF) * 7, lerp(8, -3, ease(up)));
    resetPose(b); if (ub > 0) { b.armL.rotation.x = -3; b.armR.rotation.x = -3; } else runPose(b, T * 10, 1); b.g.rotation.set(ub > 0 ? -1.1 : 0, Math.PI, 0); b.g.position.set(-5, Math.sin(ub * HALF) * 6, lerp(12, 2, ease(ub)) + (ub > 0 ? 0 : 4 - (T - 47.3) * 2));
    const k = ease(seg(T, 47.3, 49.33)); look(sh.camera, lerp(8, 5, k), lerp(11, 10, k), lerp(-24, -22, k), -1, 5, 4, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 47.38, 'PABLO JUMPS...', '#ff7f1a', .13, true, 1.0).concat(P(T, 48.38, 'BRUNO JUMPS...', '#e94b3c', .13, true)), punch: T > 48.36 ? 48.38 : 47.4, speed: .35 };
  } };
});
// 31 But then… – freeze frame mid-air, everything darkens
S(49.33, 50.6, () => {
  const { sh, scene, ck, fl } = finishSet({ sun: 1.0, hemi: .55 }); const p = pablo('shock'); scene.add(p.g); const b = bruno('shock'); scene.add(b.g);
  resetPose(p); p.armL.rotation.x = -3; p.armR.rotation.x = -3; p.g.rotation.set(-1.1, Math.PI, 0); p.g.position.set(1.5, 9, -3); resetPose(b); b.armL.rotation.x = -3; b.armR.rotation.x = -3; b.g.rotation.set(-1.1, Math.PI, 0); b.g.position.set(-5, 8, 2);
  return { ...sh, update(T) {
    const k = ease(seg(T, 49.33, 50.6)); look(sh.camera, lerp(5, 3, k), 11, lerp(-22, -19, k), -1, 6, 1, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 49.36, 'BUT THEN...', '#ffffff', .13, true), vignette: .8, punch: 49.36 };
  } };
});
// 32 …a tiny old lady steps between them. – Grandma walks in under the frozen jumpers, ladle in hand
S(50.6, 52.42, () => {
  const { sh, scene, ck, fl } = finishSet({ sun: 1.6, hemi: .9 }); const p = pablo('shock'); scene.add(p.g); const b = bruno('shock'); scene.add(b.g); const gm = granny('calm'); scene.add(gm.g); const ld = box(gm.armR, .2, 2, .2, 0x9aa0a8, 0, -2.2, .4, .05); box(gm.armR, .7, .3, .7, 0x9aa0a8, 0, -3.2, .6, .1);
  resetPose(p); p.armL.rotation.x = -3; p.armR.rotation.x = -3; p.g.rotation.x = -1.1; p.g.position.set(-3, 9, -2); resetPose(b); b.armL.rotation.x = -3; b.armR.rotation.x = -3; b.g.rotation.x = -1.1; b.g.position.set(6, 8, 2);
  return { ...sh, update(T) {
    fl(T); const u = seg(T, 50.6, 51.9); runPose(gm, T * 6, u < 1 ? .35 : 0); if (u >= 1) idlePose(gm, T); gm.g.position.set(lerp(-9, 0, u), 0, -5.5); gm.g.rotation.y = u < 1 ? HALF : 0;
    const k = ease(seg(T, 50.6, 52.42)); look(sh.camera, lerp(-2, 0, k), lerp(4.5, 3.5, k), lerp(14, 8, k), lerp(-2, 0, k), lerp(5, 3.5, k), -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 50.23 + .4, 'A TINY OLD LADY', '#cdb4db', .13, true), vignette: .4, punch: 50.65 };
  } };
});
// 33 "Who do you think cooked all this?" – close-up, Grandma whispers, apron full of flour
S(52.42, 54.38, () => {
  const { sh, scene, fl } = finishSet({ sun: 1.6, hemi: .9 }); const gm = granny('calm'); gm.g.position.set(0, 0, -5.5); scene.add(gm.g); const ld = box(gm.armR, .2, 2, .2, 0x9aa0a8, 0, -2.2, .4, .05);
  return { ...sh, update(T) {
    fl(T); idlePose(gm, T); gm.armR.rotation.x = -.8; gm.head.rotation.z = Math.sin(T * 2) * .08;
    const k = ease(seg(T, 52.42, 54.38)); look(sh.camera, lerp(1.5, .5, k), 2.9, lerp(1.5, .2, k), 0, 2.8, -5.5, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 52.46, '"WHO COOKED ALL THIS?"', '#ffffff', .13, true), vignette: .5, punch: 52.48 };
  } };
});
// 34 Gulp! – Grandma's head stretches, the whole cake flies into her mouth
S(54.38, 55.12, () => {
  const { sh, scene, ck, fl } = finishSet(); const gm = granny('shock'); gm.g.position.set(0, 0, -5.5); scene.add(gm.g);
  return { ...sh, update(T) {
    fl(T); idlePose(gm, T); gm.armL.rotation.z = -2.4; gm.armR.rotation.z = 2.4; const g = seg(T, 54.4, 54.95); gm.head.scale.setScalar(1 + Math.sin(Math.min(1, seg(T, 54.4, 55.0)) * Math.PI) * 1.4);
    ck.position.set(0, lerp(2.2, 3.2, g), lerp(-10, -5.2, g)); ck.scale.setScalar(Math.max(.001, 1.25 * (1 - g))); ck.rotation.y = T * 8;
    look(sh.camera, 3, 4, 7, 0, 3, -6, shake(T, 54.45, .45, .5), T); sh.focus(0, 0, -6);
    return { popups: P(T, 54.4, 'GULP!', '#ff2d55', .13, true), punch: 54.4, flash: T < 54.5 ? .5 : 0 };
  } };
});
// 35 Grandma eats the whole cake in one bite! – empty table, crumbs, Pablo and Bruno land face-first in the plate
S(55.12, 57.46, () => {
  const { sh, scene, ck, fl } = finishSet(); ck.visible = false; const gm = granny('grin'); gm.g.position.set(0, 0, -5); scene.add(gm.g); const p = pablo('shock'); scene.add(p.g); const b = bruno('shock'); scene.add(b.g); const ds = dustSystem(scene, 20, 0x5a3420);
  return { ...sh, update(T) {
    fl(T); idlePose(gm, T); gm.armR.rotation.z = .4; gm.hips.rotation.z = Math.sin(T * 3) * .05; const l = easeIn(seg(T, 55.12, 55.5));
    resetPose(p); p.armL.rotation.x = -3; p.armR.rotation.x = -3; p.g.rotation.x = -HALF; p.g.position.set(-2, lerp(8, 2.6, l), -10); resetPose(b); b.armL.rotation.x = -3; b.armR.rotation.x = -3; b.g.rotation.x = -HALF; b.g.position.set(3, lerp(9, 2.6, l), -11);
    ds(T - 55.5, 0, -10);
    const k = ease(seg(T, 55.12, 57.46)); look(sh.camera, lerp(-6, -3, k), lerp(5, 4.5, k), lerp(8, 5, k), 0, 3, -7, shake(T, 55.5, .35, .4), T); sh.focus(0, 0, -7);
    return { popups: P(T, 55.12, 'THE WHOLE CAKE...', '#ffffff', .13, true, 1.5).concat(P(T, 56.62, 'IN ONE BITE!', '#ff2d55', .13, true)), punch: T > 56.6 ? 56.62 : 55.5 };
  } };
});
// 36 She has won the house fifty years in a row! – Grandma on her porch with fifty gold trophies, "GRANDMA'S HOUSE" on the mailbox
S(57.46, 59.95, () => {
  const sh = makeShell({ sky: 0xffc98a, fog: [90, 320], shadowSize: 40 }); const { scene } = sh; ground(scene, 0x6fbf5a, 1400); prizeHouse(scene, 0, -8, 1);
  const gm = granny('grin'); gm.g.position.set(0, 0, -2.5); scene.add(gm.g); const tro = []; for (let i = 0; i < 50; i++) { const g = new THREE.Group(); const row = Math.floor(i / 10), col = i % 10; g.position.set(-6.3 + col * 1.4, .3 + row * 1.1, -2.9 - row * .05); scene.add(g); box(g, .5, .2, .5, 0xb8860b, 0, 0, 0, .04); const c = new THREE.Mesh(new THREE.CylinderGeometry(.35, .15, .6, 10), M(0xffd23a, { metalness: .6, roughness: .3 })); c.position.y = .45; g.add(c); tro.push(g); }
  const mb = sign("GRANDMA'S", 3, 1, '#ff5fa2'); mb.position.set(7, 3, 2); scene.add(mb); box(scene, .3, 2.5, .3, 0x6d4c41, 7, 1.25, 1.9, .05); const cf = confettiSystem(scene, 50, V(0, 10, -2));
  return { ...sh, update(T) {
    cheerPose(gm, T); tro.forEach((g, i) => { g.scale.setScalar(pop(T, 57.6 + i * .025, .25)); g.rotation.y = T * 2 + i; }); cf(T - 58.46);
    const k = ease(seg(T, 57.46, 59.95)); look(sh.camera, lerp(-4, 3, k), lerp(4, 6, k), lerp(14, 16, k), 0, 4, -3, shake(T, 58.46, .2, .3), T); sh.focus(0, 0, -3);
    return { popups: P(T, 57.46, 'SHE WON THE HOUSE...', '#ffffff', .13, true, 1.0).concat(P(T, 58.46, '50 YEARS IN A ROW!', '#ffd23a', .13, true)), punch: T > 58.44 ? 58.46 : 57.48 };
  } };
});
// 37 Should Pablo race Grandma next year? – face-off: Pablo vs tiny Grandma with VS flash, Bruno sulks behind
S(59.95, 61.77, () => {
  const { sh, scene, fl } = street({ seed: 35 }); const p = pablo('determined'); p.g.position.set(-2.4, 0, 3); p.g.rotation.y = .6; scene.add(p.g); const gm = granny('grin'); gm.g.position.set(2.4, 0, 3); gm.g.rotation.y = -.6; scene.add(gm.g); const b = bruno('tired'); b.g.position.set(1, 0, -14); scene.add(b.g); const vs = sign('VS', 2.4, 1.6, '#ff2d55'); vs.position.set(0, 3.4, 3.4); scene.add(vs);
  return { ...sh, update(T) {
    fl(T); idlePose(p, T); p.armL.rotation.z = -.4; p.armR.rotation.z = .4; idlePose(gm, T); gm.armR.rotation.z = 2.6; idlePose(b, T); vs.scale.setScalar(pop(T, 60.0, .3) * (1 + Math.sin(T * 8) * .05));
    const k = ease(seg(T, 59.95, 61.77)); look(sh.camera, 0, 3.2, lerp(17, 14, k), 0, 3.6, 0, shake(T, 61.12, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 60.0, 'PABLO VS GRANDMA...', '#ffffff', .13, true, 1.1).concat(P(T, 61.12, '...NEXT YEAR?', '#ffd23a', .13, true)), punch: T > 61.1 ? 61.12 : 60.02 };
  } };
});
// 38 end – Grandma runs a victory lap in front of her house, Pablo and Bruno chase her; end card
S(61.77, 66.0, () => {
  const sh = makeShell({ sky: 0xffc98a, fog: [90, 320], shadowSize: 40 }); const { scene } = sh; ground(scene, 0x6fbf5a, 1400); prizeHouse(scene, 0, -16, 1); const gm = granny('grin'); scene.add(gm.g); const p = pablo('determined'); scene.add(p.g); const b = bruno('tired'); b.g.scale.setScalar(1.3); scene.add(b.g); const cf = confettiSystem(scene, 40, V(0, 10, -4));
  return { ...sh, update(T) {
    const u = T - 61.77; const run = (c, a, sp) => { runPose(c, T * sp, 1); c.g.position.set(Math.cos(a) * 9, 0, Math.sin(a) * 5 - 2); c.g.rotation.y = -a + Math.PI; };
    run(gm, u * .9, 18); run(p, u * .9 - .6, 15); run(b, u * .9 - 1.3, 9); cf((T - 61.8) % 2.4);
    look(sh.camera, 0, 9, 26, 0, 4, -3, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 61.79, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, .9), endcard: T - 63.0, punch: 61.79 };
  } };
});
