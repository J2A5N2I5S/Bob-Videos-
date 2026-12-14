// =====================================================================
// RC42 – In a town where every time you lie, your nose turns into a different animal (car salesman Vince lies to a family about an old red car – elephant trunk, duck beak, rhino horn; the handbrake clicks, the car rolls downhill through the market, Vince grabs the bumper with his trunk and stops it one inch before the toy store – twist: the car's radio says "I am a brand new car" and a giant pig nose pops out of its hood: the car was lying the whole time). Timed to rc42/words.json (voice atempo 1.15)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, dustSystem } from '../kit.js';

export const TOTAL = 65.5;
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

// ---------- characters ----------
function vince(f = 'grin') { return makeChar({ skin: SKINS.tan, shirt: 0xffffff, sleeve: 0x8e44ad, vest: 0x8e44ad, tie: 0xffd23a, pants: 0x8e44ad, hair: 'side', hairColor: 0x111111, face: f, shoes: 0x2b2b2b }); }
function dad(f = 'happy') { return makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0xe94b3c, face: f }); }
function mom(f = 'happy') { return makeChar({ skin: SKINS.brown, shirt: 0x3dd16b, pants: 0x23314d, dress: 0x3dd16b, hair: 'long', hairColor: 0x2a1d14, face: f }); }
function kid(f = 'happy', i = 0) { const c = makeChar({ skin: SKINS.brown, shirt: [0xffd23a, 0xff5fa2][i % 2], pants: 0x3b5bdb, hair: ['spiky', 'bun'][i % 2], hairColor: 0x111111, face: f, shoes: 0xffffff }); c.g.scale.setScalar(.65); return c; }
function mailman(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0x2f7bd8, sleeve: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1f3a8a, face: f }); const b = box(c.hips, .5, 1.4, 1.2, 0x8a5a35, 1.2, .6, 0, .1); return c; }
function mayor(f = 'grin') { return makeChar({ skin: SKINS.pale, shirt: 0xffffff, vest: 0x2b2b2b, tie: 0xe94b3c, pants: 0x2b2b2b, hair: 'tophat', face: f, mustache: true }); }
function granny(f = 'shock', i = 0) { const cols = [0xcdb4db, 0x8ecae6, 0xffafcc]; return makeChar({ skin: [SKINS.pale, SKINS.tan, SKINS.dark][i % 3], shirt: cols[i % 3], pants: 0x6d4c41, dress: cols[i % 3], hair: 'bun', hairColor: 0xdedede, face: f, shoes: 0x6d4c41 }); }
function shopper(f = 'shock', i = 0) { const r = rng(40 + i); return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[i % COLS.length], pants: [0x23314d, 0x2b2b2b, 0x3b5bdb][i % 3], hair: ['spiky', 'curly', 'long', 'side', 'default'][i % 5], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f }); }

// ---------- animal noses ----------
function addNose(c, kind) {
  const g = new THREE.Group(); g.position.set(0, .5, .66); c.head.add(g); g.userData.kind = kind;
  if (kind === 'trunk') {
    let par = g; const segs = [];
    for (let i = 0; i < 9; i++) { const s = new THREE.Group(); s.position.z = i === 0 ? 0 : .42; par.add(s); const w = .62 - i * .045; box(s, w, w, .5, 0x9aa3ad, 0, 0, .22, .1); segs.push(s); par = s; }
    box(segs[8], .45, .45, .15, 0x6f7780, 0, 0, .5, .05); g.userData.segs = segs;
  } else if (kind === 'pig') {
    box(g, .7, .5, .35, 0xff9fb8, 0, 0, .15, .14); box(g, .14, .2, .05, 0x7a2a3a, -.15, 0, .34, .03); box(g, .14, .2, .05, 0x7a2a3a, .15, 0, .34, .03);
  } else if (kind === 'duck') {
    box(g, 1.0, .18, .9, 0xff9f1a, 0, .05, .42, .08); box(g, .9, .14, .8, 0xe8850c, 0, -.12, .38, .06);
  } else if (kind === 'flamingo') {
    box(g, .34, .34, .8, 0xff6fa8, 0, 0, .38, .1); const tip = new THREE.Group(); tip.position.z = .78; tip.rotation.x = .9; g.add(tip); box(tip, .3, .3, .6, 0x1b1b1b, 0, 0, .25, .1);
  } else if (kind === 'rhino') {
    const cn = new THREE.Mesh(new THREE.ConeGeometry(.36, 1.4, 10), M(0xc9c0b0, { flatShading: true })); cn.rotation.x = HALF - .6; cn.position.set(0, .35, .45); cn.castShadow = true; g.add(cn);
    const cn2 = new THREE.Mesh(new THREE.ConeGeometry(.2, .6, 8), M(0xc9c0b0, { flatShading: true })); cn2.rotation.x = HALF - .6; cn2.position.set(0, .75, .1); g.add(cn2);
  }
  return g;
}
function trunkSwing(n, T, k = 1, curl = .25) { if (!n.userData.segs) return; n.userData.segs.forEach((s, i) => { s.rotation.x = (curl + Math.sin(T * 5 - i * .6) * .22 * k) * (i > 0 ? 1 : .4); s.rotation.y = Math.sin(T * 3.3 - i * .5) * .12 * k; }); }
function trunkStraight(n, up = 0) { if (!n.userData.segs) return; n.userData.segs.forEach((s, i) => { s.rotation.x = i === 0 ? -up : 0; s.rotation.y = 0; }); }

// ---------- props ----------
function oldCar(parent, opts = {}) {
  const g = vehicle(parent, opts.color ?? 0xc0392b, 9);
  [[-2, 2.2, 1.85, 1.4, .8], [2.6, 1.6, -1.85, 1.1, .7], [1, 2.6, 1.85, .7, .5], [-3.2, 1.7, -1.85, .9, .6]].forEach(([x, y, z, w, h]) => box(g, w, h, .08, 0x7a4a22, x, y, z, .03));
  box(g, 1.2, .4, 3.8, 0x8a8f99, 4.6, 1.2, 0, .1); box(g, 1.2, .4, 3.8, 0x8a8f99, -4.6, 1.2, 0, .1);
  const ant = box(g, .08, 2.2, .08, 0x333333, -3.6, 4.2, 1.3, .02); ant.rotation.z = .4;
  // headlights as eyes (glow) and radio grill
  const eyes = []; [1.2, -1.2].forEach(z => { const e = new THREE.Mesh(new THREE.BoxGeometry(.25, .6, .8), new THREE.MeshStandardMaterial({ color: 0xfff6b0, emissive: 0xfff2a0, emissiveIntensity: 0 })); e.position.set(4.55, 2, z); g.add(e); eyes.push(e); });
  g.userData.eyes = eyes; g.userData.setEyes = (k) => eyes.forEach(e => e.material.emissiveIntensity = k * 2.5);
  return g;
}
function carNose(car) { const g = new THREE.Group(); g.position.set(4.6, 2.6, 0); g.rotation.y = HALF; car.add(g); box(g, 2.2, 1.6, 1.2, 0xff9fb8, 0, 0, .5, .4); box(g, .45, .7, .1, 0x7a2a3a, -.5, 0, 1.12, .05); box(g, .45, .7, .1, 0x7a2a3a, .5, 0, 1.12, .05); return g; }
function shinyCar(parent, color, x, z, ry = 0) { const c = vehicle(parent, color, 8.5); c.position.set(x, 0, z); c.rotation.y = ry; return c; }
function pennants(scene, x0, x1, y, z) {
  const n = Math.round((x1 - x0) / 1.4); const cols = [0xe94b3c, 0xffd23a, 0x2f7bd8, 0x3dd16b, 0xff5fa2];
  const line = box(scene, x1 - x0, .06, .06, 0x333333, (x0 + x1) / 2, y, z, .02);
  const fl = []; for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.1, 3), M(cols[i % 5])); t.rotation.z = Math.PI; t.position.set(x0 + .7 + i * 1.4, y - .6, z); scene.add(t); fl.push(t); }
  return (T) => fl.forEach((f, i) => f.rotation.x = Math.sin(T * 4 + i) * .3);
}
function dog(parent) { const g = new THREE.Group(); parent.add(g); const c = 0xb5763a; box(g, 1.8, .9, .9, c, 0, 1.2, 0, .2); [[-.6, .4], [.6, .4], [-.6, -.4], [.6, -.4]].forEach(([x, z]) => box(g, .3, .8, .3, c, x, .4, z, .08)); const h = new THREE.Group(); h.position.set(1.1, 1.8, 0); g.add(h); box(h, .9, .8, .8, c, 0, 0, 0, .2); box(h, .5, .35, .5, 0xd9a77c, .55, -.15, 0, .1); box(h, .14, .14, .1, 0x111111, .8, 0, 0, .03); box(h, .2, .5, .25, 0x6b3a1f, -.1, .4, .35, .05); box(h, .2, .5, .25, 0x6b3a1f, -.1, .4, -.35, .05); box(h, .1, .12, .12, 0x111111, .35, .15, .25, .02); box(h, .1, .12, .12, 0x111111, .35, .15, -.25, .02); const mouth = box(h, .4, .1, .4, 0xc0392b, .5, -.38, 0, .03); const tail = box(g, .2, .7, .2, c, -1, 1.7, 0, .05); tail.rotation.z = .5; g.userData = { h, tail, mouth }; return g; }
function chicken(parent) { const g = new THREE.Group(); parent.add(g); box(g, .9, .8, .7, 0xffffff, 0, .9, 0, .2); box(g, .5, .5, .5, 0xffffff, .5, 1.45, 0, .15); box(g, .2, .25, .1, 0xe94b3c, .55, 1.8, 0, .04); box(g, .25, .12, .2, 0xff9f1a, .85, 1.45, 0, .04); [-.15, .15].forEach(z => box(g, .08, .5, .08, 0xff9f1a, 0, .3, z, .02)); const wl = new THREE.Group(); wl.position.set(0, 1.1, .38); g.add(wl); box(wl, .6, .1, .5, 0xf2f2f2, 0, 0, .25, .04); const wr = new THREE.Group(); wr.position.set(0, 1.1, -.38); g.add(wr); box(wr, .6, .1, .5, 0xf2f2f2, 0, 0, -.25, .04); g.userData = { wl, wr }; return g; }
function flapChicken(ch, T, i = 0) { const s = Math.sin(T * 30 + i); ch.userData.wl.rotation.x = -.3 - s * .9; ch.userData.wr.rotation.x = .3 + s * .9; }
const melonTex = (() => { let t; return () => t || (t = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#2e8b3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b5e20'; for (let i = 0; i < 10; i++) { g.fillRect(i * 26, 0, 9, h); } })); })();
function melon(parent, r = .8) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), new THREE.MeshStandardMaterial({ map: melonTex(), roughness: .5 })); m.scale.set(1.2, 1, 1); m.castShadow = true; parent.add(m); return m; }
function melonSlice(parent) { const g = new THREE.Group(); parent.add(g); const h = new THREE.Mesh(new THREE.SphereGeometry(.7, 14, 8, 0, Math.PI * 2, 0, HALF), M(0x2e8b3a)); g.add(h); const f = new THREE.Mesh(new THREE.CircleGeometry(.68, 16), M(0xff4f6b)); f.rotation.x = HALF; f.position.y = .01; g.add(f); g.rotation.x = Math.PI; return g; }
function awningTex(a, b) { return canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, h); } }); }
function stall(parent, x, z, ry = 0, i = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, 6, 2.4, 2.6, 0x8a5a35, 0, 1.2, 0, .1); [-2.8, 2.8].forEach(a => box(g, .25, 6, .25, 0x6d4c41, a, 3, -1.1, .05));
  const aw = new THREE.Mesh(new THREE.BoxGeometry(6.6, .2, 3.4), [M(0xeeeeee), M(0xeeeeee), new THREE.MeshStandardMaterial({ map: awningTex(['#e94b3c', '#2f7bd8', '#3dd16b', '#ffd23a'][i % 4], '#ffffff') }), M(0xeeeeee), M(0xeeeeee), M(0xeeeeee)]); aw.position.set(0, 6, -.2); aw.rotation.x = .25; aw.castShadow = true; g.add(aw);
  const fcols = [0xff7f1a, 0xe94b3c, 0xffd23a, 0x3dd16b, 0x8e44ad]; const fr = [];
  for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), M(fcols[(k + i) % 5])); m.position.set(-2.5 + (k % 7) * .8, 2.75, -.5 + Math.floor(k / 7) * .8); m.castShadow = true; g.add(m); fr.push(m); }
  g.userData.fruit = fr; return g;
}
function fishTruck(parent) { const g = new THREE.Group(); parent.add(g); box(g, 12, 6, 4.4, 0xffffff, 0, 4.4, 0, .3); box(g, 3.2, 4, 4.2, 0x2fa3a8, 7.4, 3.4, 0, .3); box(g, 2.6, 1.6, 4.3, 0x9fd2ff, 7.6, 4.4, 0, .1); const sg = sign('FRESH FISH', 9, 2.4, '#2fa3a8'); sg.position.set(0, 5, 2.25); g.add(sg); [[-4, 2.3], [4, 2.3], [7.4, 2.3], [-4, -2.3], [4, -2.3], [7.4, -2.3]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .6, 16), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(x, 1.1, z); g.add(w); }); return g; }
function radioTex(on) { return canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#1b1b1b'; g.fillRect(0, 0, w, h); g.fillStyle = on ? '#3cff8a' : '#163b25'; g.fillRect(20, 20, 150, 50); g.fillStyle = '#0b0b0b'; g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(on ? '88.8 FM' : '', 95, 46); g.fillStyle = '#888'; g.beginPath(); g.arc(210, 45, 26, 0, 7); g.fill(); g.beginPath(); g.arc(210, 100, 18, 0, 7); g.fill(); for (let i = 0; i < 6; i++) { g.fillStyle = '#444'; g.fillRect(20 + i * 26, 85, 18, 30); } }); }
function noteSprites(scene, n = 5) { const t = canvasTex(128, 128, (c) => { c.font = `700 100px ${FONT}`; c.fillStyle = '#3cff8a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = '#0b3b1a'; c.strokeText('♪', 64, 64); c.fillText('♪', 64, 64); }); const ps = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); scene.add(s); ps.push(s); } return (T, o) => ps.forEach((s, i) => { const a = (T * .7 + i / n) % 1; s.position.set(o.x + Math.sin(a * 7 + i) * 1.5, o.y + a * 4, o.z + a * 2); s.scale.setScalar(.6 + a); s.material.opacity = Math.sin(a * Math.PI); }); }

// ---------- sets ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [90, 320], shadowSize: o.shadow ?? 45 }); const { scene } = sh;
  ground(scene, 0x6fbf5a, 1400); patch(scene, 0, 0, 1400, 14, 0x5a606b); for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04);
  patch(scene, 0, -10, 1400, 6, 0xd8d2c4, .03); patch(scene, 0, 10, 1400, 6, 0xd8d2c4, .03);
  for (let i = 0; i < 26; i++) { const x = -160 + i * 12.5; const h = 10 + ((i * 7 + (o.seed ?? 0)) % 13); building(scene, x, -20, 11.5, h, 10, COLS[(i + (o.seed ?? 0)) % COLS.length]); if (o.both) building(scene, x + 6, 20, 11.5, 9 + ((i * 5) % 10), 10, COLS[(i + 3) % COLS.length]); }
  for (let x = -150; x < 150; x += 20) { tree(scene, x + 5, -12.5, 0x3fae6a, .8); lamp(scene, x + 15, -11); }
  return { sh, scene };
}
function carLot(o = {}) {
  const sh = makeShell({ sky: 0x8fd0ff, fog: [100, 340], shadowSize: o.shadow ?? 40 }); const { scene } = sh;
  ground(scene, 0x6fbf5a, 1400); patch(scene, 0, -4, 80, 44, 0x7d8590); for (let x = -36; x <= 36; x += 6) patch(scene, x, -12, .3, 8, 0xffffff, .04);
  for (let i = 0; i < 14; i++) building(scene, -90 + i * 13, -48, 12, 10 + (i * 5) % 12, 10, COLS[i % COLS.length]);
  const sg = sign("VINCE'S CARS", 22, 5, '#8e44ad', '#ffd23a'); sg.position.set(0, 13, -20); scene.add(sg); [-9, 9].forEach(x => box(scene, .6, 11, .6, 0x333333, x, 5.5, -20.2, .05));
  const deal = sign('BEST DEALS!', 8, 2.4, '#e94b3c'); deal.position.set(-20, 5, -16); scene.add(deal); box(scene, .3, 4, .3, 0x333333, -20, 2, -16.2, .05);
  shinyCar(scene, 0x2f7bd8, -18, -12, .3); shinyCar(scene, 0xffd23a, 18, -12, -.3); shinyCar(scene, 0x3dd16b, -30, -4, .6); shinyCar(scene, 0xffffff, 30, -4, -.6);
  const flags = pennants(scene, -30, 30, 9, -16);
  return { sh, scene, flags };
}
function marketSet(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [80, 300], shadowSize: o.shadow ?? 45 }); const { scene } = sh;
  ground(scene, 0xd9c7a0, 1400); patch(scene, 0, 0, 1400, 12, 0xbfae8a, .02);
  const stalls = []; for (let i = 0; i < 16; i++) { stalls.push(stall(scene, -100 + i * 14, -9, 0, i)); }
  for (let i = 0; i < 22; i++) building(scene, -130 + i * 13, -24, 12, 9 + (i * 7) % 10, 9, COLS[(i + 2) % COLS.length]);
  for (let i = 0; i < 22; i++) building(scene, -124 + i * 13, 42, 12, 9 + (i * 5) % 10, 9, COLS[(i + 5) % COLS.length]);
  return { sh, scene, stalls };
}
function hillSet(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [90, 320], shadowSize: 50 }); const { scene } = sh; ground(scene, 0x6fbf5a, 1400);
  const tilt = new THREE.Group(); tilt.rotation.z = -.22; scene.add(tilt);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 12), M(0x5a606b, { roughness: .95 })); road.rotation.x = -HALF; road.position.y = .05; road.receiveShadow = true; tilt.add(road);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), M(0x5fae4a, { roughness: .95 })); grass.rotation.x = -HALF; grass.receiveShadow = true; tilt.add(grass);
  for (let x = -150; x < 150; x += 8) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.5, .35), M(0xffffff)); p.rotation.x = -HALF; p.position.set(x, .08, 0); tilt.add(p); }
  for (let i = 0; i < 24; i++) { const x = -140 + i * 12; const b = new THREE.Mesh(new THREE.BoxGeometry(10, 12 + (i * 5) % 8, 9), M(COLS[i % COLS.length])); b.position.set(x, 4, -16); b.rotation.z = .22; b.castShadow = b.receiveShadow = true; tilt.add(b); }
  for (let x = -140; x < 140; x += 14) tree(tilt, x, -9, 0x3fae6a, .7);
  return { sh, scene, tilt };
}
function toyStore(scene, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(g, 16, 12, 8, 0xffd23a, 0, 6, 0, .2);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), M(0x9fd2ff, { roughness: .1 })); win.position.set(0, 4, 4.02); g.add(win);
  const sg = sign('TOY STORE', 12, 2.6, '#ff5fa2'); sg.position.set(0, 9.6, 4.15); g.add(sg);
  // teddy + blocks in window
  const ted = new THREE.Group(); ted.position.set(-2.5, 1.6, 3.2); g.add(ted); box(ted, 1.6, 1.8, 1, 0xb5763a, 0, 1, 0, .4); box(ted, 1.3, 1.2, 1, 0xb5763a, 0, 2.5, 0, .4); box(ted, .4, .4, .3, 0xb5763a, -.5, 3.2, 0, .1); box(ted, .4, .4, .3, 0xb5763a, .5, 3.2, 0, .1);
  [[2, 0xe94b3c], [3.3, 0x2f7bd8], [2.6, 0x3dd16b]].forEach(([a, c], i) => box(g, 1, 1, 1, c, a, 1.6 + (i === 2 ? 1 : 0), 3.2, .1));
  return g;
}

// ======================= SHOTS =======================
// 1 HOOK – flash-forward: Vince's giant elephant trunk bursts out in front of the shocked family
S(0, 1.18, () => {
  const { sh, scene, flags } = carLot(); const v = vince('shock'); v.g.position.set(0, 0, 2); scene.add(v.g); const n = addNose(v, 'trunk');
  const car = oldCar(scene); car.position.set(-6, 0, -4); car.rotation.y = .3; const fam = [dad('shock'), mom('shock'), kid('shock', 0)]; fam.forEach((c, i) => { c.g.position.set(5 + i * 2.4, 0, 6 - i); c.g.rotation.y = -1.2; scene.add(c.g); });
  return { ...sh, update(T) {
    flags(T); idlePose(v, T); v.armL.rotation.z = -1.6; v.armR.rotation.z = 1.6; n.scale.setScalar(pop(T, 0, .4) * 1.4); trunkSwing(n, T, 1.6, .1);
    fam.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; });
    const k = easeOut(seg(T, 0, 1.18)); look(sh.camera, lerp(3, 1.5, k), lerp(6, 5.4, k), lerp(16, 11, k), 0, 4.6, 2, shake(T, 0, .5, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'THIS MAN JUST GREW...', '#ffffff', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .5 };
  } };
});
// 2 …an elephant trunk – extreme close-up, the trunk swings and knocks Vince's tie
S(1.18, 2.12, () => {
  const { sh, scene } = carLot(); const v = vince('shock'); scene.add(v.g); const n = addNose(v, 'trunk');
  return { ...sh, update(T) {
    idlePose(v, T); trunkSwing(n, T, 2.2, .05); n.scale.setScalar(1.4); v.head.rotation.y = Math.sin(T * 6) * .2;
    const k = ease(seg(T, 1.18, 2.12)); look(sh.camera, lerp(-3, 2, k), 5.6, lerp(7, 6, k), 0, 4.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 1.2, 'AN ELEPHANT TRUNK!', '#9aa3ad', .13, true), punch: 1.2 };
  } };
});
// 3 …in the middle of a sale! – wide: the trunk smacks the "BEST DEALS" sign, family jumps back
S(2.12, 3.54, () => {
  const { sh, scene, flags } = carLot(); const v = vince('shock'); v.g.position.set(-4, 0, 0); v.g.rotation.y = .5; scene.add(v.g); const n = addNose(v, 'trunk');
  const car = oldCar(scene); car.position.set(-2, 0, -8); const fam = [dad('shock'), mom('shock'), kid('shock', 0), kid('shock', 1)]; fam.forEach((c, i) => { c.g.position.set(4 + i * 2.4, 0, 3 - (i % 2) * 2); c.g.rotation.y = -1.3; scene.add(c.g); });
  const tag = sign('$9,999', 4, 1.6, '#ffd23a', '#e94b3c'); tag.position.set(-2, 5.4, -6); scene.add(tag);
  return { ...sh, update(T) {
    flags(T); idlePose(v, T); n.scale.setScalar(1.4); trunkSwing(n, T, 2, 0); v.armL.rotation.z = -1.2;
    fam.forEach((c, i) => { runPose(c, T * 12 + i, .5); c.g.position.x = 4 + i * 2.4 + seg(T, 2.3, 3.5) * 3; c.g.rotation.y = -1.3; c.setFace('shock'); });
    tag.rotation.z = Math.sin(T * 10) * .3;
    const k = ease(seg(T, 2.12, 3.54)); look(sh.camera, lerp(-2, 4, k), lerp(9, 8, k), lerp(26, 22, k), 0, 4, -1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 2.15, 'IN THE MIDDLE OF A SALE!', '#ffd23a', .13, true), punch: 2.15 };
  } };
});
// 4 In a town where every time you lie… – aerial over a sunny street
S(3.54, 5.15, () => {
  const { sh, scene } = town({ seed: 3, both: true }); const ppl = []; for (let i = 0; i < 10; i++) { const c = shopper('happy', i); c.g.position.set(-20 + i * 4.5, 0, (i % 2 ? -9 : 9)); c.g.rotation.y = i % 2 ? HALF : -HALF; scene.add(c.g); ppl.push(c); }
  const bus = vehicle(scene, 0xf2c230, 14, true); bus.position.set(-30, 0, 2.5);
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { runPose(c, T * 9 + i, .45); c.g.position.x += (i % 2 ? .05 : -.05); }); bus.position.x = -30 + (T - 3.54) * 16;
    const k = ease(seg(T, 3.54, 5.15)); look(sh.camera, lerp(-14, 4, k), lerp(40, 26, k), lerp(40, 32, k), lerp(-6, 2, k), 0, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 3.56, 'IN A TOWN WHERE...', '#ffffff', .13, true, .95).concat(P(T, 4.52, 'EVERY TIME YOU LIE...', '#ffd23a', .13, true)), punch: T > 4.5 ? 4.52 : 3.56 };
  } };
});
// 5 …your nose turns into a different animal! – close-up of a man whose nose cycles through animal noses
S(5.15, 7.2, () => {
  const { sh, scene } = town({ seed: 6 }); const c = shopper('shock', 3); c.g.position.set(0, 0, 4); scene.add(c.g); const kinds = ['pig', 'duck', 'flamingo', 'rhino', 'trunk']; const ns = kinds.map(k => addNose(c, k));
  return { ...sh, update(T) {
    idlePose(c, T); c.armL.rotation.x = -2.4; c.armL.rotation.z = .4; const idx = Math.min(4, Math.floor(seg(T, 5.3, 7.0) * 5)); const t0 = 5.3 + idx * .34;
    ns.forEach((n, i) => { n.visible = i === idx; if (i === idx) n.scale.setScalar(pop(T, t0, .2) * (i === 4 ? 1.1 : 1.2)); }); trunkSwing(ns[4], T, 1.5, .1);
    const k = ease(seg(T, 5.15, 7.2)); look(sh.camera, lerp(3, -2, k), 5.4, lerp(13, 10, k), 0, 4.8, 4, shake(T, t0, .08, .2), T); sh.focus(0, 0, 4);
    return { popups: P(T, 5.4, 'YOUR NOSE TURNS INTO...', '#ffffff', .13, true, 1.0).concat(P(T, 6.45, 'AN ANIMAL!', '#ff5fa2', .13, true)), punch: T > 6.43 ? 6.45 : 5.4 };
  } };
});
// 6 The mailman said he loves dogs… – dog barking at the mailman's legs, he smiles nervously
S(7.2, 8.97, () => {
  const { sh, scene } = town({ seed: 9 }); const m = mailman('grin'); m.g.position.set(0, 0, 6); m.g.rotation.y = .4; scene.add(m.g); const d = dog(scene); d.position.set(3.4, 0, 6); d.rotation.y = Math.PI;
  const fence = []; for (let i = 0; i < 10; i++) fence.push(box(scene, .4, 2.4, .3, 0xffffff, -9 + i * 2, 1.2, 1, .05)); box(scene, 20, .3, .2, 0xffffff, 0, 1.8, 1.1, .05);
  return { ...sh, update(T) {
    idlePose(m, T); m.armR.rotation.x = -1.2; m.armR.rotation.z = .3; m.g.position.x = -Math.sin(T * 8) * .1; d.position.y = Math.abs(Math.sin(T * 14)) * .4; d.userData.mouth.position.y = -.38 - Math.abs(Math.sin(T * 14)) * .15; d.userData.tail.rotation.x = Math.sin(T * 20) * .6;
    const k = ease(seg(T, 7.2, 8.97)); look(sh.camera, lerp(-6, -3, k), lerp(5, 4.8, k), lerp(18, 15, k), 1.5, 3.4, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 7.4, 'THE MAILMAN:', '#ffffff', .13, true, .8).concat(P(T, 8.07, '"I LOVE DOGS!"', '#2f7bd8', .13, true)), punch: T > 8.05 ? 8.07 : 7.4 };
  } };
});
// 7 …and got a pig nose. – pop! pink pig nose, the dog stops barking and tilts its head
S(8.97, 9.9, () => {
  const { sh, scene } = town({ seed: 9 }); const m = mailman('shock'); m.g.position.set(0, 0, 6); scene.add(m.g); const n = addNose(m, 'pig'); const d = dog(scene); d.position.set(3.4, 0, 6); d.rotation.y = Math.PI;
  return { ...sh, update(T) {
    idlePose(m, T); n.scale.setScalar(pop(T, 9.1, .3) * 1.4); d.userData.h.rotation.x = Math.sin(T * 3) * .3;
    const k = easeOut(seg(T, 8.97, 9.9)); look(sh.camera, .5, 5.2, lerp(15, 12.5, k), 0, 4.8, 6, shake(T, 9.1, .2, .3), T); sh.focus(0, 0, 6);
    return { popups: P(T, 9.11, 'PIG NOSE!', '#ff9fb8', .13, true), punch: 9.11 };
  } };
});
// 8 The mayor said taxes are going down… – podium speech, crowd and a big "TAXES ↓" banner
S(9.9, 11.62, () => {
  const { sh, scene } = town({ seed: 12 }); const m = mayor('grin'); m.g.position.set(0, 1.5, 0); scene.add(m.g); box(scene, 14, 1.5, 6, 0xb5452f, 0, .75, 0, .1); box(scene, 2.4, 3, 1.6, 0x8a5a35, 0, 3, 2, .1);
  const ban = sign('TAXES GOING DOWN!', 14, 2.6, '#2f7bd8'); ban.position.set(0, 10, -3); scene.add(ban);
  const crowd = []; for (let i = 0; i < 8; i++) { const c = shopper('happy', i + 2); c.g.position.set(-9 + i * 2.6, 0, 8 + (i % 2) * 2.4); c.g.rotation.y = Math.PI; scene.add(c.g); crowd.push(c); }
  return { ...sh, update(T) {
    idlePose(m, T); m.armR.rotation.z = 2.4 + Math.sin(T * 6) * .3; m.armL.rotation.x = -.8;
    crowd.forEach((c, i) => cheerPose(c, T + i * .3));
    const k = ease(seg(T, 9.9, 11.62)); look(sh.camera, lerp(-8, 6, k), lerp(10, 8, k), lerp(26, 22, k), 0, 4.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 10.02, 'THE MAYOR:', '#ffffff', .13, true, .7).concat(P(T, 10.75, '"TAXES ARE GOING DOWN!"', '#ffd23a', .13, true)), punch: T > 10.73 ? 10.75 : 10.02 };
  } };
});
// 9 …and got a flamingo beak! – close-up, pink curved beak shoots out, crowd gasps
S(11.62, 12.94, () => {
  const { sh, scene } = town({ seed: 12 }); const m = mayor('shock'); m.g.position.set(0, 1.5, 0); scene.add(m.g); box(scene, 14, 1.5, 6, 0xb5452f, 0, .75, 0, .1); const n = addNose(m, 'flamingo');
  return { ...sh, update(T) {
    idlePose(m, T); m.armL.rotation.z = -2.5; m.armR.rotation.z = 2.5; n.scale.setScalar(pop(T, 11.7, .3) * 1.5); m.head.rotation.x = Math.sin(T * 9) * .1;
    const k = easeOut(seg(T, 11.62, 12.94)); look(sh.camera, lerp(5, 3, k), 6.6, lerp(11, 9, k), 0, 6.4, 0, shake(T, 11.7, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 11.66, 'FLAMINGO BEAK!', '#ff6fa8', .13, true), punch: 11.66 };
  } };
});
// 10 Vince sells cars. – car lot reveal, Vince spins his keys, the big sign
S(12.94, 14.42, () => {
  const { sh, scene, flags } = carLot(); const v = vince('grin'); v.g.position.set(0, 0, 0); scene.add(v.g); const key = box(v.armR, .3, .6, .1, 0xffd23a, 0, -2.2, .4, .05);
  return { ...sh, update(T) {
    flags(T); idlePose(v, T); v.armR.rotation.x = -.6; v.armR.rotation.y = T * 12; v.armL.rotation.z = -.4;
    const k = ease(seg(T, 12.94, 14.42)); look(sh.camera, lerp(0, 3, k), lerp(16, 6, k), lerp(30, 15, k), 0, lerp(8, 4.5, k), lerp(-12, 0, k), 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 12.96, 'VINCE SELLS CARS', '#ffd23a', .13, true), punch: 12.96 };
  } };
});
// 11 Today a family wants a safe car for their kids. – family walks onto the lot holding hands
S(14.42, 16.63, () => {
  const { sh, scene, flags } = carLot(); const fam = [dad('happy'), mom('happy'), kid('happy', 0), kid('happy', 1)]; fam.forEach((c, i) => { scene.add(c.g); c.g.rotation.y = -HALF; });
  const v = vince('grin'); v.g.position.set(-10, 0, 2); v.g.rotation.y = HALF; scene.add(v.g);
  return { ...sh, update(T) {
    flags(T); const x = 12 - (T - 14.42) * 3.2; fam.forEach((c, i) => { runPose(c, T * 8 + i, .35); c.g.position.set(x + [0, 2.4, 4.4, 6][i], 0, 2 + [0, .5, 2, 2.2][i]); c.g.rotation.y = -HALF; });
    idlePose(v, T); cheerPose(v, T); v.armL.rotation.z = -2.2;
    const k = ease(seg(T, 14.42, 16.63)); look(sh.camera, x + 3 - k * 3, 5.5, 22, x + 3 - k * 4, 3, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 14.61, 'A FAMILY', '#ffffff', .13, true, .9).concat(P(T, 15.51, 'A SAFE CAR FOR THE KIDS', '#3dd16b', .13, true)), punch: T > 15.49 ? 15.51 : 14.61 };
  } };
});
// 12 Vince points at an old red car. – whip pan to the rusty red car, smoke puffs from the exhaust
S(16.63, 18.39, () => {
  const { sh, scene, flags } = carLot(); const v = vince('grin'); v.g.position.set(-6, 0, 4); v.g.rotation.y = -.6; scene.add(v.g); const car = oldCar(scene); car.position.set(2, 0, 0); car.rotation.y = -.15;
  const puffs = []; for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 0), new THREE.MeshStandardMaterial({ color: 0x555555, transparent: true, opacity: .7, flatShading: true })); scene.add(p); puffs.push(p); }
  return { ...sh, update(T) {
    flags(T); idlePose(v, T); v.armR.rotation.x = -1.6; v.armR.rotation.y = -.3; car.position.y = Math.abs(Math.sin(T * 9)) * .08;
    puffs.forEach((p, i) => { const a = ((T * .9 + i / 6) % 1); p.position.set(2 - 4.8 - a * 3, 1 + a * 3, -.6 + a); p.scale.setScalar(.6 + a * 2); p.material.opacity = .7 * (1 - a); });
    const k = ease(seg(T, 16.63, 18.39)); look(sh.camera, lerp(-12, -4, k), 5, lerp(16, 15, k), lerp(-6, 2, k), 2.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 17.39, 'AN OLD RED CAR', '#e94b3c', .13, true), punch: 17.39 };
  } };
});
// 13 "It's brand new!" – Vince grins at camera, sparkle on his tooth
S(18.39, 19.62, () => {
  const { sh, scene, flags } = carLot(); const v = vince('grin'); v.g.position.set(0, 0, 2); scene.add(v.g); const car = oldCar(scene); car.position.set(1, 0, -5);
  return { ...sh, update(T) {
    flags(T); idlePose(v, T); v.armL.rotation.z = -2.2; v.armR.rotation.x = -1.4;
    const k = easeOut(seg(T, 18.39, 19.62)); look(sh.camera, lerp(2, 0, k), 5.3, lerp(12, 8.5, k), 0, 4.6, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 18.41, '"IT\'S BRAND NEW!"', '#ffffff', .13, true), punch: 18.41 };
  } };
});
// 14 Boom, an elephant trunk! – trunk shoots out toward camera, family gasps
S(19.62, 21.18, () => {
  const { sh, scene } = carLot(); const v = vince('shock'); v.g.position.set(0, 0, 2); scene.add(v.g); const n = addNose(v, 'trunk'); const fam = [dad('shock'), mom('shock')]; fam.forEach((c, i) => { c.g.position.set(5 + i * 2.6, 0, 6); c.g.rotation.y = -1.1; scene.add(c.g); });
  return { ...sh, update(T) {
    idlePose(v, T); v.armL.rotation.z = -1.8; v.armR.rotation.z = 1.8; const s = pop(T, 19.64, .35) * 1.4; n.scale.setScalar(s); trunkSwing(n, T, 1.5, -.1);
    fam.forEach((c, i) => { idlePose(c, T); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; });
    const k = easeOut(seg(T, 19.62, 21.18)); look(sh.camera, lerp(4, 2, k), 5.4, lerp(14, 11, k), 1, 4.4, 2, shake(T, 19.64, .35, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 19.64, 'BOOM!', '#ff2d55', .13, true, .55).concat(P(T, 20.2, 'ELEPHANT TRUNK!', '#9aa3ad', .13, true)), punch: T > 20.18 ? 20.2 : 19.64, flash: T < 19.72 ? .4 : 0 };
  } };
});
// 15 "It never breaks!" – the car door falls off behind him with a clank
S(21.18, 22.26, () => {
  const { sh, scene } = carLot(); const v = vince('grin'); v.g.position.set(-3, 0, 3); v.g.rotation.y = .3; scene.add(v.g); const n = addNose(v, 'trunk'); n.scale.setScalar(1.4);
  const car = oldCar(scene); car.position.set(3, 0, -2); car.rotation.y = -.2; const door = box(scene, 3, 2, .2, 0xc0392b, 0, 0, 0, .1);
  return { ...sh, update(T) {
    idlePose(v, T); trunkSwing(n, T, 1, .2); v.armR.rotation.x = -1.4;
    const u = seg(T, 21.55, 21.9); door.position.set(3.5, lerp(2.4, .3, easeIn(u)), -.1 + u * .6); door.rotation.x = u * 1.3; car.rotation.z = Math.sin(T * 40) * .01 * (u > 0 && u < 1 ? 1 : 0);
    const k = ease(seg(T, 21.18, 22.26)); look(sh.camera, lerp(-3, -1, k), 5.5, lerp(18, 16, k), -.5, 3.6, 0, shake(T, 21.9, .25, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 21.2, '"IT NEVER BREAKS!"', '#ffffff', .13, true), punch: 21.2 };
  } };
});
// 16 Quack, a duck beak! – trunk swaps to an orange duck beak, it flaps open and shut
S(22.26, 23.79, () => {
  const { sh, scene } = carLot(); const v = vince('shock'); v.g.position.set(0, 0, 2); scene.add(v.g); const n = addNose(v, 'duck');
  return { ...sh, update(T) {
    idlePose(v, T); n.scale.setScalar(pop(T, 22.3, .3) * 1.4); n.rotation.x = Math.max(0, Math.sin(T * 18)) * .15; v.armL.rotation.z = -1.6; v.armR.rotation.z = 1.6;
    const k = easeOut(seg(T, 22.26, 23.79)); look(sh.camera, lerp(-3, -1, k), 5.4, lerp(12, 10, k), 0, 4.7, 2, shake(T, 22.3, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 22.28, 'QUACK!', '#ff9f1a', .13, true, .7).concat(P(T, 22.99, 'DUCK BEAK!', '#ffd23a', .13, true)), punch: T > 22.97 ? 22.99 : 22.28 };
  } };
});
// 17 "It's super fast!" – Vince pats the car, a wheel falls off and rolls away
S(23.79, 25.04, () => {
  const { sh, scene, flags } = carLot(); const v = vince('grin'); v.g.position.set(-4, 0, 3); v.g.rotation.y = .4; scene.add(v.g); const n = addNose(v, 'duck'); n.scale.setScalar(1.4);
  const car = oldCar(scene); car.position.set(3, 0, -1); const wheel = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .6, 16), M(0x1a1a1a)); wheel.rotation.x = HALF; scene.add(wheel);
  return { ...sh, update(T) {
    flags(T); idlePose(v, T); v.armR.rotation.x = -1.2 + Math.abs(Math.sin(T * 10)) * .3; const u = seg(T, 24.2, 25.04); wheel.position.set(3 + 3.4 + u * 9, 1, 1.85 + u * 2); wheel.rotation.y = u * 3; wheel.rotation.z = -u * 12; car.rotation.x = u > 0 ? -.05 : 0;
    const k = ease(seg(T, 23.79, 25.04)); look(sh.camera, lerp(-1, 2, k), 6, 22, lerp(-1, 2, k), 3, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 23.81, '"IT\'S SUPER FAST!"', '#ffffff', .13, true), punch: 23.81 };
  } };
});
// 18 Crack, a rhino horn! – horn bursts out, cracks the windshield of a shiny car next to him
S(25.04, 26.64, () => {
  const { sh, scene } = carLot(); const v = vince('shock'); v.g.position.set(0, 0, 2); scene.add(v.g); const n = addNose(v, 'rhino'); const ds = dustSystem(scene, 16, 0xc9c0b0);
  return { ...sh, update(T) {
    idlePose(v, T); n.scale.setScalar(pop(T, 25.06, .3) * 1.5); v.armL.rotation.z = -2.4; v.armR.rotation.z = 2.4; ds(T - 25.06, 0, 4);
    const k = easeOut(seg(T, 25.04, 26.64)); look(sh.camera, lerp(5, 3, k), 5, lerp(11, 9, k), 0, 4.8, 2, shake(T, 25.06, .35, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 25.06, 'CRACK!', '#ffffff', .13, true, .6).concat(P(T, 25.7, 'RHINO HORN!', '#c9c0b0', .13, true)), punch: T > 25.68 ? 25.7 : 25.06, flash: T < 25.14 ? .4 : 0 };
  } };
});
// 19 CTA 1 – Comment "NOSE": Vince with horn points at the viewer, family in the back
S(26.64, 29.08, () => {
  const { sh, scene, flags } = carLot(); const v = vince('grin'); v.g.position.set(0, 0, 2); scene.add(v.g); const n = addNose(v, 'rhino'); n.scale.setScalar(1.5);
  const fam = [dad('angry'), mom('angry'), kid('angry', 0)]; fam.forEach((c, i) => { c.g.position.set(-5 + i * 3, 0, -5); scene.add(c.g); }); const car = oldCar(scene); car.position.set(6, 0, -6);
  return { ...sh, update(T) {
    flags(T); idlePose(v, T); v.armR.rotation.x = -1.5 + Math.sin(T * 8) * .1; fam.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -.6; c.armR.rotation.z = .6; });
    const sw = T > 27.9; const k = ease(seg(T, sw ? 27.9 : 26.64, sw ? 29.08 : 27.9));
    if (!sw) look(sh.camera, lerp(-3, 0, k), 5.6, lerp(15, 12, k), 0, 4, 0, 0, T); else look(sh.camera, lerp(2, 3, k), 5, lerp(12, 11, k), 0, 4.2, 0, 0, T);
    sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 26.66, text: 'COMMENT "NOSE"', sub: 'did you spot the lie?' }, punch: 26.66 };
  } };
});
// 20 Then the handbrake clicks… – close-up inside the car: the handbrake lever drops by itself
S(29.08, 30.4, () => {
  const sh = makeShell({ sky: 0x8fd0ff, fog: null, shadowSize: 10 }); const { scene } = sh; ground(scene, 0x7d8590, 200);
  box(scene, 8, 1.6, 8, 0x3a2a24, 0, .8, 0, .2); const lever = new THREE.Group(); lever.position.set(0, 2.2, 0); scene.add(lever); box(lever, .3, .3, 1.8, 0x333333, 0, 0, .8, .1); box(lever, .4, .4, .6, 0xe94b3c, 0, 0, 1.7, .1); box(scene, 1.2, .6, 1.2, 0x222222, 0, 1.9, 0, .1);
  const seats = [box(scene, 2.2, 2.4, 2.8, 0x6d4c41, -1.3, 2.6, -2, .3), box(scene, 2.2, 2.4, 2.8, 0x6d4c41, 1.3, 2.6, -2, .3)];
  return { ...sh, update(T) {
    const u = seg(T, 29.6, 29.8); lever.rotation.x = lerp(-.7, 0, easeIn(u)) + (u >= 1 ? Math.sin((T - 29.8) * 30) * .05 * Math.max(0, 1 - (T - 29.8) * 3) : 0);
    look(sh.camera, lerp(2.5, 2, seg(T, 29.08, 30.4)), 4.6, 4.5, 0, 2.4, 1, shake(T, 29.8, .15, .3), T); sh.focus(0, 2, 0);
    return { popups: P(T, 29.39, 'HANDBRAKE...', '#ffffff', .13, true, .4).concat(P(T, 29.81, 'CLICK!', '#ffd23a', .13, true)), punch: T > 29.79 ? 29.81 : 29.39, vignette: .4 };
  } };
});
// 21 …the car rolls down the hill – car rolls away down the steep street, Vince and family behind
S(30.4, 32.14, () => {
  const { sh, scene, tilt } = hillSet(); const car = oldCar(tilt); const v = vince('shock'); tilt.add(v.g); const n = addNose(v, 'rhino'); n.scale.setScalar(1.5);
  return { ...sh, update(T) {
    const u = T - 30.4; const cx = -6 + u * u * 7 + u * 3; car.position.set(cx, 0, 0); car.children.forEach(c => { if (c.geometry && c.geometry.type === 'CylinderGeometry' && c.geometry.parameters.radiusTop === 1) c.rotation.y = -cx; });
    runPose(v, T * 12, .7); v.g.position.set(-14 + u * 3, 0, 3); v.g.rotation.y = HALF;
    const p = car.position.clone(); tilt.localToWorld(p); look(sh.camera, p.x - 10, p.y + 10, 26, p.x + 2, p.y + 1, 0, .1, T); sh.focus(p.x, p.y, 0);
    return { popups: P(T, 30.61, 'ROLLING DOWN THE HILL!', '#ff9f1a', .13, true), punch: 30.61, speed: .5 };
  } };
});
// 22 …straight into the market! – market wide, car bursts in between the stalls, shoppers dive
S(32.14, 33.11, () => {
  const { sh, scene, stalls } = marketSet(); const car = oldCar(scene); const ppl = []; for (let i = 0; i < 6; i++) { const c = shopper('shock', i); c.g.position.set(-6 + i * 5, 0, (i % 2 ? 3 : -3)); scene.add(c.g); ppl.push(c); }
  return { ...sh, update(T) {
    const u = T - 32.14; car.position.set(-26 + u * 26, 0, 0); car.rotation.y = Math.sin(T * 8) * .05;
    ppl.forEach((c, i) => { idlePose(c, T); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.g.position.y = Math.abs(Math.sin(T * 7 + i)) * 1.2; });
    look(sh.camera, lerp(6, 2, seg(T, 32.14, 33.11)), 9, 24, -6 + u * 6, 2, 0, shake(T, 32.14, .3, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 32.16, 'INTO THE MARKET!', '#3dd16b', .13, true), punch: 32.16, speed: .4 };
  } };
});
// 23 Vince runs after it. – tracking shot beside running Vince, horn becomes trunk again (he lies "I'm fine")
S(33.11, 34.68, () => {
  const { sh, scene } = marketSet(); const v = vince('determined'); scene.add(v.g); const n = addNose(v, 'trunk'); n.scale.setScalar(1.4); const car = oldCar(scene);
  return { ...sh, update(T) {
    const u = T - 33.11; const x = u * 14; runPose(v, T * 15, 1); v.g.position.set(x, 0, 1); v.g.rotation.y = HALF; trunkSwing(n, T * 2, 1.2, -.2); car.position.set(x + 16, 0, 0);
    look(sh.camera, x - 3, 5, 13, x + 2, 3.5, 0, .05, T); sh.focus(x, 0, 0);
    return { popups: P(T, 33.13, 'VINCE RUNS AFTER IT!', '#ffffff', .13, true), punch: 33.13, speed: .6 };
  } };
});
// 24 He jumps over fruit stands – Vince vaults a fruit stall, oranges fly
S(34.68, 35.65, () => {
  const { sh, scene } = marketSet(); const v = vince('determined'); scene.add(v.g); const n = addNose(v, 'trunk'); n.scale.setScalar(1.4); const st = stall(scene, 0, 0, HALF, 1);
  return { ...sh, update(T) {
    const u = seg(T, 34.68, 35.65); v.g.position.set(0, Math.sin(u * Math.PI) * 6, lerp(-7, 7, u)); v.g.rotation.y = 0; resetPose(v); v.legL.rotation.x = -1.4; v.legR.rotation.x = .6; v.armL.rotation.z = -2.4; v.armR.rotation.z = 2.4; trunkSwing(n, T, 1.6, -.4);
    st.userData.fruit.forEach((f, i) => { if (u > .4) { const a = u - .4; f.position.y = 2.75 + Math.sin(i) * 0 + a * (6 + i % 4) - 12 * a * a; f.position.x = -2.5 + (i % 7) * .8 + Math.cos(i) * a * 6; } });
    look(sh.camera, 16, 6, lerp(-4, 4, u), 0, 5, lerp(-2, 3, u), 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 34.7, 'JUMPS OVER FRUIT!', '#ff9f1a', .13, true), punch: 34.7 };
  } };
});
// 25 …slides under a fish truck – low angle, Vince slides on his back under the truck, a fish lands on his face
S(35.65, 36.52, () => {
  const { sh, scene } = marketSet(); const v = vince('shock'); scene.add(v.g); const n = addNose(v, 'trunk'); n.scale.setScalar(1.4); const tr = fishTruck(scene); tr.position.set(0, .9, 0); tr.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = seg(T, 35.65, 36.52); resetPose(v); v.g.rotation.x = -HALF; v.g.position.set(0, .9, lerp(-12, 6, u)); trunkStraight(n, .3); v.armL.rotation.z = -2.8; v.armR.rotation.z = 2.8;
    look(sh.camera, 3, 1.6, 15, 0, 1.4, lerp(-6, 4, u), 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 35.67, 'SLIDES UNDER A TRUCK!', '#2fa3a8', .13, true), punch: 35.67, speed: .5 };
  } };
});
// 26 …and grabs the bumper with his trunk. – trunk stretches and wraps the rear bumper
S(36.52, 38.05, () => {
  const { sh, scene } = marketSet(); const v = vince('determined'); scene.add(v.g); const n = addNose(v, 'trunk'); const car = oldCar(scene);
  return { ...sh, update(T) {
    const u = T - 36.52; const cx = 4 + u * 9; car.position.set(cx, 0, 0); runPose(v, T * 15, 1); v.g.position.set(cx - 11 + Math.min(u, .5) * 2, 0, 0); v.g.rotation.y = HALF;
    const g = seg(T, 36.9, 37.3); n.scale.set(1.4, 1.4, lerp(1.4, 2.8, g)); trunkStraight(n, -.05); if (g < 1) trunkSwing(n, T, 1, 0);
    look(sh.camera, cx - 7, 5, 16, cx - 6, 3, 0, shake(T, 37.3, .2, .3), T); sh.focus(cx, 0, 0);
    return { popups: P(T, 37.3, 'GRAB!', '#ffd23a', .13, true), punch: T > 37.28 ? 37.3 : 36.54, speed: .5 };
  } };
});
// 27 Watermel– watermelons fly everywhere – car smashes a melon stand, melons fly toward camera
S(38.05, 40.31, () => {
  const { sh, scene } = marketSet(); const car = oldCar(scene); const v = vince('shock'); scene.add(v.g); const n = addNose(v, 'trunk'); const ms = []; for (let i = 0; i < 14; i++) ms.push(melon(scene, .8)); const sl = []; for (let i = 0; i < 6; i++) sl.push(melonSlice(scene));
  box(scene, 6, 2, 3, 0x8a5a35, 6, 1, 3.5, .1); const r = rng(11); const vel = ms.map(() => V((r() - .3) * 10, 8 + r() * 8, 3 + r() * 10));
  return { ...sh, update(T) {
    const u = T - 38.05; const cx = -6 + u * 8; car.position.set(cx, 0, 0); v.g.position.set(cx - 11, .4, 0); v.g.rotation.y = HALF; resetPose(v); v.legL.rotation.x = -.6; v.legR.rotation.x = -.6; v.hips.rotation.x = -.4; n.scale.set(1.4, 1.4, 2.8); trunkStraight(n, -.05);
    const hit = 38.5; ms.forEach((m, i) => { const a = Math.max(0, T - hit - i * .04); m.position.set(6 + (i % 4) * 1.2 - 1.8 + vel[i].x * a, Math.max(.8, 2.6 + (i % 2) * .8 + vel[i].y * a - 9 * a * a), 3.5 + vel[i].z * a); m.rotation.set(a * 5, a * 4, 0); });
    sl.forEach((s, i) => { const a = Math.max(0, T - hit - .1); s.position.set(5 + i * .8 + a * (i - 3) * 3, Math.max(.3, 3 + a * 9 - 10 * a * a), 4 + a * 5); s.rotation.set(Math.PI + a * 6, a * 3, 0); });
    const k = ease(seg(T, 38.05, 40.31)); look(sh.camera, lerp(10, 6, k), lerp(5, 6, k), lerp(20, 18, k), lerp(4, 2, k), 3, 3, shake(T, hit, .35, .5), T); sh.focus(4, 0, 0);
    return { popups: P(T, 38.82, 'WATERMELONS!', '#3dd16b', .13, true), punch: T > 38.8 ? 38.82 : 38.07 };
  } };
});
// 28 …chickens flap, and the grandmas scream! – chickens flutter through the air, three grandmas scream
S(40.31, 42.5, () => {
  const { sh, scene } = marketSet(); const chs = []; for (let i = 0; i < 8; i++) chs.push(chicken(scene)); const gr = [granny('shock', 0), granny('shock', 1), granny('shock', 2)]; gr.forEach((c, i) => { c.g.position.set(-3 + i * 3, 0, 4); scene.add(c.g); });
  const car = oldCar(scene);
  return { ...sh, update(T) {
    chs.forEach((c, i) => { flapChicken(c, T, i); const a = T - 40.31; c.position.set(-6 + i * 1.8 + Math.sin(a * 3 + i) * 2, 2 + Math.abs(Math.sin(a * 4 + i)) * 4 + (i % 3), -1 + Math.cos(a * 2 + i) * 2); c.rotation.y = a * 2 + i; });
    gr.forEach((c, i) => { idlePose(c, T); c.armL.rotation.z = -2.7 + Math.sin(T * 20 + i) * .2; c.armR.rotation.z = 2.7 - Math.sin(T * 20 + i) * .2; c.g.position.y = Math.abs(Math.sin(T * 9 + i)) * .5; });
    const u = T - 40.31; car.position.set(-30 + u * 26, 0, -2);
    const sw = T > 41.2; const k = ease(seg(T, sw ? 41.2 : 40.31, sw ? 42.5 : 41.2));
    if (!sw) look(sh.camera, lerp(-4, 2, k), 6, 18, 0, 5, 0, 0, T); else look(sh.camera, lerp(1, 0, k), 4.8, lerp(13, 11, k), 0, 4.2, 4, shake(T, 41.22, .15, .4), T);
    sh.focus(0, 0, 0);
    return { popups: P(T, 40.33, 'CHICKENS FLAP!', '#ffffff', .13, true, .88).concat(P(T, 41.22, 'GRANDMAS SCREAM!', '#ff5fa2', .13, true)), punch: T > 41.2 ? 41.22 : 40.33 };
  } };
});
// 29 CTA 2 – Follow now: Vince water-skis behind the car on his shoes, holding on with the trunk
S(42.5, 44.87, () => {
  const { sh, scene } = marketSet(); const car = oldCar(scene); const v = vince('determined'); scene.add(v.g); const n = addNose(v, 'trunk'); const ds = dustSystem(scene, 18, 0xd9cbb0);
  return { ...sh, update(T) {
    const u = T - 42.5; const cx = u * 12; car.position.set(cx, 0, 0); v.g.position.set(cx - 11, .2, Math.sin(T * 3) * 1.2); v.g.rotation.y = HALF; resetPose(v); v.hips.rotation.x = -.3; v.legL.rotation.x = -.5; v.legR.rotation.x = -.3; v.armL.rotation.z = -1.4; v.armR.rotation.z = 1.4;
    n.scale.set(1.4, 1.4, 2.8); trunkStraight(n, -.15); ds(((T - 42.5) % 1.2), cx - 11, 0);
    look(sh.camera, cx - 17, 6, 15, cx - 8, 3, 0, .06, T); sh.focus(cx - 5, 0, 0);
    return { cta: { kind: 'follow', t0: 42.52, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 42.52, speed: .5 };
  } };
});
// 30 Vince pulls with all his strength – heels dig in, sparks, the car slows
S(44.87, 46.75, () => {
  const { sh, scene } = marketSet(); const car = oldCar(scene); const v = vince('angry'); scene.add(v.g); const n = addNose(v, 'trunk'); const ts = toyStore(scene, 30, 0); ts.rotation.y = -HALF; const ds = dustSystem(scene, 20, 0xd9cbb0);
  return { ...sh, update(T) {
    const u = seg(T, 44.87, 46.75); const cx = lerp(0, 9, easeOut(u)); car.position.set(cx, 0, 0); v.g.position.set(cx - 11, 0, 0); v.g.rotation.y = HALF; resetPose(v); v.hips.rotation.x = -.4; v.legL.rotation.x = -1.1; v.legR.rotation.x = -.3; v.armL.rotation.x = -1.4; v.armR.rotation.x = -1.4; v.g.position.y = Math.sin(T * 40) * .06;
    n.scale.set(1.4, 1.4, 2.8); trunkStraight(n, -.15); ds(((T - 44.87) % .9), cx - 10, 0);
    const k = ease(u); look(sh.camera, lerp(cx - 8, cx - 6, k), 4.5, 14, cx - 8, 3.4, 0, .08, T); sh.focus(cx - 6, 0, 0);
    return { popups: P(T, 44.89, 'PULL, VINCE!', '#ffd23a', .13, true, .9).concat(P(T, 45.77, 'ALL HIS STRENGTH!', '#ff2d55', .13, true)), punch: T > 45.75 ? 45.77 : 44.89 };
  } };
});
// 31 …stops one inch before the toy store – front bumper freezes just before the teddy in the window
S(46.75, 48.77, () => {
  const { sh, scene } = marketSet(); const car = oldCar(scene); const ts = toyStore(scene, 0, -10.6); car.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = seg(T, 46.75, 47.3); car.position.set(1.5, 0, lerp(14, 2.2, easeOut(u))); car.rotation.z = 0; car.rotation.x = T > 47.3 && T < 47.6 ? Math.sin((T - 47.3) * 30) * .04 : 0;
    const k = ease(seg(T, 46.75, 48.77)); look(sh.camera, lerp(14, 11, k), lerp(4, 3.2, k), lerp(4, 1, k), 1, 2.4, -3.5, shake(T, 47.3, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 47.16, 'ONE INCH!', '#ffffff', .13, true, .8).concat(P(T, 48.0, 'TOY STORE SAVED!', '#ff5fa2', .13, true)), punch: T > 47.98 ? 48.0 : 47.16 };
  } };
});
// 32 The family claps. – family cheering, confetti, Vince exhausted with his trunk on the ground
S(48.77, 49.99, () => {
  const { sh, scene } = marketSet(); const fam = [dad('grin'), mom('grin'), kid('grin', 0), kid('grin', 1)]; fam.forEach((c, i) => { c.g.position.set(-3 + i * 2.4, 0, 2 + (i > 1 ? 1.5 : 0)); scene.add(c.g); });
  const v = vince('tired'); v.g.position.set(6, 0, 0); v.g.rotation.y = -.4; scene.add(v.g); const n = addNose(v, 'trunk'); n.scale.setScalar(1.4); const cf = confettiSystem(scene, 40, V(0, 9, 0));
  return { ...sh, update(T) {
    fam.forEach((c, i) => cheerPose(c, T + i * .2)); idlePose(v, T); trunkSwing(n, T * .5, .4, .5); cf(T - 48.8);
    const k = ease(seg(T, 48.77, 49.99)); look(sh.camera, lerp(-2, 2, k), 5.6, lerp(17, 15, k), 1.5, 3.4, 1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 48.97, 'THE FAMILY CLAPS!', '#3dd16b', .13, true), punch: 48.97 };
  } };
});
// 33 But then… – dark vignette, slow ominous push-in on the parked red car
S(49.99, 51.3, () => {
  const { sh, scene } = marketSet(); sh.sun.intensity = 1.0; sh.hemi.intensity = .6; const car = oldCar(scene); car.rotation.y = -.5;
  return { ...sh, update(T) {
    const k = ease(seg(T, 49.99, 51.3)); look(sh.camera, lerp(16, 10, k), lerp(4, 3.4, k), lerp(12, 8, k), 0, 2.4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 50.09, 'BUT THEN...', '#ffffff', .13, true), vignette: .75, punch: 50.09 };
  } };
});
// 34 …the car's radio turns on by itself. – dashboard close-up: radio display lights up, music notes float
S(51.3, 53.18, () => {
  const sh = makeShell({ sky: 0x2a2f3a, fog: null, sun: .6, hemi: .6, shadowSize: 10 }); const { scene } = sh; ground(scene, 0x222222, 100);
  box(scene, 14, 4, 3, 0x3a2a24, 0, 3, -1, .3); const off = new THREE.MeshStandardMaterial({ map: radioTex(false) }); const onM = new THREE.MeshStandardMaterial({ map: radioTex(true), emissive: 0xffffff, emissiveMap: radioTex(true), emissiveIntensity: .8 });
  const rad = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), off); rad.position.set(0, 3.2, .52); scene.add(rad); const wheel = new THREE.Mesh(new THREE.TorusGeometry(1.6, .22, 8, 24), M(0x1b1b1b)); wheel.position.set(-4.4, 3.8, 1.6); wheel.rotation.x = -.4; scene.add(wheel);
  const gl = new THREE.PointLight(0x3cff8a, 0, 12); gl.position.set(0, 3.4, 2); scene.add(gl); const notes = noteSprites(scene, 6);
  return { ...sh, update(T) {
    const on = T > 51.6; rad.material = on ? onM : off; gl.intensity = on ? 30 + Math.sin(T * 12) * 6 : 0; if (on) notes(T, V(0, 4, .8)); else notes(-10, V(0, -50, 0));
    const k = ease(seg(T, 51.3, 53.18)); look(sh.camera, lerp(-2, 1, k), 3.6, lerp(7, 5, k), 0, 3.3, .5, shake(T, 51.6, .08, .3), T); sh.focus(0, 3, 0);
    return { popups: P(T, 51.58, 'THE RADIO TURNS ON...', '#3cff8a', .13, true, .95).concat(P(T, 52.55, '...BY ITSELF!', '#ffffff', .13, true)), vignette: .6, punch: T > 52.53 ? 52.55 : 51.6 };
  } };
});
// 35 "I am a brand new car." – front of the car, headlights blink like eyes, everybody freezes
S(53.18, 54.94, () => {
  const { sh, scene } = marketSet(); sh.sun.intensity = 1.3; const car = oldCar(scene); car.rotation.y = -HALF; const v = vince('shock'); v.g.position.set(-4.5, 0, 6); v.g.rotation.y = .5; scene.add(v.g); const n = addNose(v, 'trunk'); n.scale.setScalar(1.4);
  const fam = [dad('shock'), mom('shock')]; fam.forEach((c, i) => { c.g.position.set(4 + i * 2.6, 0, 6.5); c.g.rotation.y = -.5; scene.add(c.g); });
  return { ...sh, update(T) {
    car.userData.setEyes(Math.sin(T * 6) > -.2 ? 1 : 0); idlePose(v, T); trunkSwing(n, T, .5, .3); fam.forEach((c, i) => idlePose(c, T));
    const k = ease(seg(T, 53.18, 54.94)); look(sh.camera, lerp(1, 0, k), 4.6, lerp(26, 22, k), 0, 3, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 53.2, '"I AM A BRAND NEW CAR."', '#3cff8a', .13, true), vignette: .45, punch: 53.2 };
  } };
});
// 36 Boing! A giant pig nose pops out of the hood! – huge pink snout springs out, everyone flies back
S(54.94, 57.69, () => {
  const { sh, scene } = marketSet(); const car = oldCar(scene); car.rotation.y = -HALF; const pn = carNose(car); const v = vince('shock'); v.g.position.set(-4.5, 0, 6); v.g.rotation.y = .5; scene.add(v.g); const n = addNose(v, 'trunk'); n.scale.setScalar(1.4);
  const fam = [dad('shock'), mom('shock'), kid('shock', 0)]; fam.forEach((c, i) => { c.g.position.set(4 + i * 2.4, 0, 6.5); c.g.rotation.y = -.5; scene.add(c.g); });
  return { ...sh, update(T) {
    const s = pop(T, 54.96, .45); pn.scale.setScalar(s * 1.3); pn.position.x = 4.6 + Math.sin(Math.max(0, T - 54.96) * 18) * .3 * Math.max(0, 1 - (T - 54.96)); car.userData.setEyes(1);
    idlePose(v, T); v.armL.rotation.z = -2.6; v.armR.rotation.z = 2.6; trunkSwing(n, T, 1.5, -.3); v.g.position.z = 6 + seg(T, 55, 55.4) * 2;
    fam.forEach((c, i) => { idlePose(c, T); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.g.position.y = Math.abs(Math.sin(T * 8 + i)) * .6; });
    const sw = T > 56.2; const k = ease(seg(T, sw ? 56.2 : 54.94, sw ? 57.69 : 56.2));
    if (!sw) look(sh.camera, lerp(0, .5, k), lerp(5, 5.4, k), lerp(25, 22, k), 0, 3.2, 2, shake(T, 54.96, .4, .5), T); else look(sh.camera, lerp(-1, 0, k), 4.2, lerp(13, 11, k), 0, 3, 0, 0, T);
    sh.focus(0, 0, 0);
    return { popups: P(T, 54.96, 'BOING!', '#ff9fb8', .13, true, 1.2).concat(P(T, 56.2, 'GIANT PIG NOSE!', '#ff5fa2', .13, true)), punch: T > 56.18 ? 56.2 : 54.96, flash: T < 55.04 ? .45 : 0 };
  } };
});
// 37 The car was lying the whole time! – Vince and the car nose to nose (trunk vs. pig snout)
S(57.69, 59.55, () => {
  const { sh, scene } = marketSet(); const car = oldCar(scene); car.rotation.y = -.25; const pn = carNose(car); pn.scale.setScalar(1.3); car.userData.setEyes(1); const v = vince('angry'); v.g.position.set(6.2, 0, 4.5); v.g.rotation.y = -HALF - .3; scene.add(v.g); const n = addNose(v, 'trunk'); n.scale.setScalar(1.4);
  return { ...sh, update(T) {
    idlePose(v, T); trunkSwing(n, T, 1, -.1); v.armL.rotation.z = -.5; v.armR.rotation.z = .5; car.position.y = Math.abs(Math.sin(T * 6)) * .2; pn.rotation.z = Math.sin(T * 5) * .1;
    const k = ease(seg(T, 57.69, 59.55)); look(sh.camera, lerp(1, 3, k), 5, lerp(22, 19, k), 2.8, 3, 2, 0, T); sh.focus(4, 0, 2);
    return { popups: P(T, 57.71, 'THE CAR WAS LYING', '#ffffff', .13, true, 1.0).concat(P(T, 58.68, 'THE WHOLE TIME!', '#ffd23a', .13, true)), punch: T > 58.66 ? 58.68 : 57.71 };
  } };
});
// 38 Should Vince keep this car or sell it again? – split: Vince left with SOLD sign, car right
S(59.55, 61.56, () => {
  const { sh, scene, flags } = carLot(); const v = vince('grin'); v.g.position.set(-4.5, 0, 2); v.g.rotation.y = .4; scene.add(v.g); const n = addNose(v, 'trunk'); n.scale.setScalar(1.4);
  const car = oldCar(scene); car.position.set(4, 0, -1); car.rotation.y = -1.2; const pn = carNose(car); pn.scale.setScalar(1.3); car.userData.setEyes(1);
  const sg = sign('KEEP?', 3, 1.4, '#3dd16b'); v.armR.add(sg); sg.position.set(0, -2.4, .6); sg.rotation.x = 1.4;
  return { ...sh, update(T) {
    flags(T); idlePose(v, T); v.armR.rotation.x = -1.4; trunkSwing(n, T, .8, .2); car.position.y = Math.abs(Math.sin(T * 5)) * .15;
    const k = ease(seg(T, 59.55, 61.56)); look(sh.camera, 0, lerp(6, 5.6, k), lerp(28, 24, k), 0, 3.4, 0, shake(T, 60.59, .15, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 59.57, 'KEEP THIS CAR...', '#3dd16b', .13, true, 1.0).concat(P(T, 60.59, '...OR SELL IT AGAIN?', '#ffd23a', .13, true)), punch: T > 60.57 ? 60.59 : 59.57 };
  } };
});
// 39 end – the pig-nosed car hops away through the lot, Vince chases it with his trunk; end card
S(61.56, 65.5, () => {
  const { sh, scene, flags } = carLot(); const car = oldCar(scene); const pn = carNose(car); pn.scale.setScalar(1.3); car.userData.setEyes(1); const v = vince('determined'); scene.add(v.g); const n = addNose(v, 'trunk'); n.scale.setScalar(1.4); const cf = confettiSystem(scene, 40, V(0, 10, -2));
  return { ...sh, update(T) {
    flags(T); const u = T - 61.56; const a = u * .55; car.position.set(Math.cos(a) * 7, Math.abs(Math.sin(T * 6)) * 1.2, Math.sin(a) * 5 - 4); car.rotation.y = -a - HALF + Math.PI;
    const b = a - .45; runPose(v, T * 14, 1); v.g.position.set(Math.cos(b) * 7, 0, Math.sin(b) * 5 - 4); v.g.rotation.y = -b + Math.PI; trunkSwing(n, T * 2, 1.2, -.2); cf((T - 61.6) % 2.2);
    look(sh.camera, 0, 8, 24, 0, 3, -4, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 61.58, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, .8), endcard: T - 62.5, punch: 61.58 };
  } };
});
