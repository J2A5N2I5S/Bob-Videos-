// RC30 – In a town where the streets move like treadmills every night (Pia the roller-skating pizza girl races the rolling roads to a birthday party – the birthday boy controls the streets). Timed to rc30/words.json (voice atempo 1.12)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, dustSystem } from '../kit.js';

export const TOTAL = 68.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.2;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
const NIGHT = { sky: 0x3d3f86, sun: 1.5, hemi: 1.05 };
const DUSK = { sky: 0xffa77a, sun: 2.0, hemi: 1.15 };

// ---------- characters ----------
const PIA = { skin: SKINS.tan, shirt: 0xe63946, pants: 0x23314d, hair: 'cap', capColor: 0xe63946, shoes: 0xffffff, face: 'happy' };
function pia(f = 'happy', boxOn = true) {
  const c = makeChar({ ...PIA, face: f });
  box(c.head, 1.2, .9, .4, 0x2a1d14, 0, .55, -.62, .15); const pony = box(c.head, .45, 1.1, .45, 0x2a1d14, 0, .3, -.95, .2); pony.rotation.x = .4;
  [c.legL, c.legR].forEach(l => { box(l, 1.0, .25, 1.3, 0xff5fa2, 0, -2.1, .05, .06); [-.45, .45].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .9, 10), M(0xffd23a)); w.rotation.z = Math.PI / 2; w.position.set(0, -2.32, z); l.add(w); }); });
  c.g.scale.setScalar(1); c.lift = .45; c.hips.userData.base = 2.45;
  if (boxOn) { const pb = pizzaBox(c.armR); pb.position.set(-.2, -2.0, .9); c.pbox = pb; }
  return c;
}
function boyC(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0x2f7bd8, pants: 0x3b5bdb, hair: 'spiky', hairColor: 0xf2c26b, face: f }); const hat = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.5, 12), M(0xff5fa2)); hat.position.set(.15, 2.15, 0); hat.rotation.z = -.2; c.head.add(hat); const pom = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), M(0xffd23a)); pom.position.set(.3, 2.9, 0); c.head.add(pom); return c; }
function joe(f = 'tired') { return makeChar({ skin: SKINS.pale, shirt: 0x8e6b4a, vest: 0x5a3825, pants: 0x6d4c41, hair: 'bald', mustache: true, glasses: true, face: f }); }
function kid(f = 'shock') { return randomChar(f); }
function liftUp(c) { c.hips.position.y += .55; }
function skatePose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 7 * k); c.legL.rotation.x = s * .55; c.legR.rotation.x = -s * .55; c.legL.rotation.z = -.12; c.legR.rotation.z = .12; c.hips.rotation.x = .38; c.head.rotation.x = -.3; c.armL.rotation.x = s * .9; c.armL.rotation.z = -.3; c.armR.rotation.x = -1.1; c.armR.rotation.z = .2; c.hips.position.y = 2 + Math.abs(Math.cos(T * 7 * k)) * .15; liftUp(c); }
function wobblePose(c, T) { skatePose(c, T, 1.6); c.armL.rotation.z = -2.2 + Math.sin(T * 14) * .5; c.hips.rotation.z = Math.sin(T * 9) * .2; c.hips.rotation.x = -.1; }
function jumpPose(c) { resetPose(c); c.legL.rotation.x = -1.1; c.legR.rotation.x = .4; c.armL.rotation.z = -2.4; c.armR.rotation.x = -1.4; c.hips.rotation.x = .2; liftUp(c); }
function pointPose(c, T) { idlePose(c, T, .3); liftUp(c); c.armL.rotation.x = -1.5; c.armL.rotation.z = -.15 + Math.sin(T * 8) * .05; c.armR.rotation.x = -1.1; }
function shockPose(c, T) { idlePose(c, T, .2); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; }
function walkPose(c, T, k = .5) { runPose(c, T * 7, k); c.hips.rotation.x = .05; c.head.rotation.x = 0; }
function throwPose(c, u) { resetPose(c); liftUp(c); c.armR.rotation.x = lerp(-.4, -2.6, easeOut(clamp(u * 3))); c.armR.rotation.z = lerp(1.2, .2, clamp(u * 3)); c.armL.rotation.z = -1.6; c.hips.rotation.y = lerp(.6, -.4, clamp(u * 3)); c.legL.rotation.x = -.6; c.legR.rotation.x = .5; }

// ---------- props ----------
function pizzaBox(parent) { const g = new THREE.Group(); parent.add(g); box(g, 2.0, .35, 2.0, 0xe9d3a8, 0, 0, 0, .05); const t = canvasTex(128, 128, c => { c.fillStyle = '#e9d3a8'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#e63946'; c.beginPath(); c.arc(64, 64, 44, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `700 30px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PIZZA', 64, 66); }); const top = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshStandardMaterial({ map: t })); top.rotation.x = -Math.PI / 2; top.position.y = .18; g.add(top); return g; }
function roadTex(dir = 1) {
  const t = canvasTex(512, 128, (g) => {
    g.fillStyle = '#4e535e'; g.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffd23a' : '#1d1f26'; g.fillRect(i * 32, 0, 32, 10); g.fillRect(i * 32, 118, 32, 10); }
    g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 4; i++) g.fillRect(20 + i * 128, 60, 70, 8);
    g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 4; i++) { const x = 90 + i * 128; g.beginPath(); if (dir > 0) { g.moveTo(x, 26); g.lineTo(x + 22, 44); g.lineTo(x, 62 - 8); g.lineTo(x + 8, 44); } else { g.moveTo(x + 22, 26); g.lineTo(x, 44); g.lineTo(x + 22, 54); g.lineTo(x + 14, 44); } g.fill(); g.beginPath(); if (dir > 0) { g.moveTo(x, 76); g.lineTo(x + 22, 92); g.lineTo(x, 108); g.lineTo(x + 8, 92); } else { g.moveTo(x + 22, 76); g.lineTo(x, 92); g.lineTo(x + 22, 108); g.lineTo(x + 14, 92); } g.fill(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// rolling road along x at z; returns (T, v) => offset ; v>0 moves the surface toward -x
function road(scene, z, w = 10, len = 1400, rot = 0) { const t = roadTex(-1); t.repeat.set(len / 24, 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(len, w), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })); m.rotation.x = -Math.PI / 2; m.rotation.z = rot; m.position.set(0, .03, z); m.receiveShadow = true; scene.add(m); let off = 0, last = null; return (T, v) => { if (last === null) last = T; off += (T - last) * v; last = T; t.offset.x = off / 24; return off; }; }
function roadAt(scene, z, w = 10, len = 1400) { const t = roadTex(-1); t.repeat.set(len / 24, 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(len, w), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })); m.rotation.x = -Math.PI / 2; m.position.set(0, .03, z); m.receiveShadow = true; scene.add(m); return (pos) => { t.offset.x = pos / 24; }; }
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? NIGHT.sky, fog: o.fog ?? [160, 520], shadowSize: o.shadow ?? 40, sun: o.sun ?? NIGHT.sun, hemi: o.hemi ?? NIGHT.hemi }); const { scene } = sh;
  ground(scene, o.groundC ?? 0x7cc66a, 1400);
  if (o.back !== false) for (let i = 0; i < 18; i++) building(scene, -110 + i * 12.5, o.backZ ?? -6, 11.5, 12 + (i * 5) % 10, 10, COLS[(i + (o.seed ?? 0)) % COLS.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, o.frontZ ?? 48, 13, 12 + (i * 3) % 8, 10, COLS[(i + 3) % COLS.length]);
  if (o.lamps !== false) [-40, -20, 0, 20, 40].forEach(x => lamp(scene, x + 6, 6.5));
  if (o.moon !== false) { const mo = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6c8, fog: false })); mo.position.set(o.moonX ?? 60, 95, -220); scene.add(mo); }
  return { sh, scene };
}
function stars(scene, n = 80) { const r = rng(n); for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.6 + r() * .5, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); s.position.set((r() - .5) * 500, 60 + r() * 140, -200 - r() * 60); scene.add(s); } }
function city(scene, seed = 3, n = 60, spread = 200, skip = 14) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = (r() - .5) * spread, z = (r() - .5) * spread; if (Math.abs(z) < skip) continue; const h = 8 + r() * 26; building(scene, x, z, 9 + r() * 5, h, 9 + r() * 5, COLS[i % COLS.length]); } }
function clockTower(parent, x, z, hour = 7.99) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, 7, 30, 7, 0xd9a05b, 0, 15, 0, .1); const roofT = new THREE.Mesh(new THREE.ConeGeometry(5.6, 6, 4), M(0xd6332f)); roofT.position.y = 33; roofT.rotation.y = Math.PI / 4; g.add(roofT);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, .3, 32), M(0xfffbea)); face.rotation.x = Math.PI / 2; face.position.set(0, 24, 3.6); g.add(face);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(g, .25, .5, .1, 0x222222, Math.sin(a) * 2.3, 24 + Math.cos(a) * 2.3, 3.8, .03); }
  const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.set(0, 24, 3.85); mh.position.set(0, 24, 3.9); g.add(hh); g.add(mh); box(hh, .32, 1.5, .1, 0x111111, 0, .7, 0, .04); box(mh, .22, 2.2, .1, 0x111111, 0, 1.05, 0, .04);
  g.userData.set = (h) => { hh.rotation.z = -(h % 12) / 12 * Math.PI * 2; mh.rotation.z = -(h % 1) * Math.PI * 2; };
  g.userData.set(hour); return g;
}
function mailbox(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); box(g, .4, 3, .4, 0x555555, 0, 1.5, 0, .05); box(g, 1.4, 1.2, 2.2, 0x2f7bd8, 0, 3.4, 0, .4); const fl = box(g, .1, .9, .3, 0xe63946, .75, 3.8, -.5, .03); return g; }
function fountain(parent) { const g = new THREE.Group(); parent.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(4, 4.4, 1.4, 20), M(0xd8d8d8)); b.position.y = .7; b.castShadow = true; g.add(b); const w = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, .2, 20), M(0x4fc3ff, { roughness: .2 })); w.position.y = 1.35; g.add(w); const c = new THREE.Mesh(new THREE.CylinderGeometry(.6, .8, 3.5, 12), M(0xd8d8d8)); c.position.y = 2.6; g.add(c); const sp = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.4, 12), M(0x9fe0ff, { transparent: true, opacity: .75 })); sp.position.y = 5.3; sp.rotation.x = Math.PI; g.add(sp); return g; }
function dog(parent, col = 0xc98d5a) { const g = new THREE.Group(); parent.add(g); box(g, 2.4, 1.1, 1.0, col, 0, 1.4, 0, .25); box(g, 1.1, 1.0, 1.0, col, 1.4, 2.0, 0, .25); box(g, .5, .35, .5, 0x222222, 2.0, 1.95, 0, .1); box(g, .25, .5, .3, 0x6b4a2f, 1.2, 2.6, .35, .05); box(g, .25, .5, .3, 0x6b4a2f, 1.2, 2.6, -.35, .05); const tail = box(g, .9, .2, .2, col, -1.5, 1.9, 0, .05); tail.rotation.z = .6; const legs = []; [[-.8, .35], [-.8, -.35], [.8, .35], [.8, -.35]].forEach(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 1.0, z); g.add(p); box(p, .35, 1.0, .35, col, 0, -.5, 0, .08); legs.push(p); }); g.userData.run = (T) => legs.forEach((l, i) => l.rotation.z = Math.sin(T * 16 + (i % 2 ? 0 : Math.PI) + (i > 1 ? Math.PI : 0)) * .7); g.userData.tail = tail; return g; }
function giraffe(parent) { const g = new THREE.Group(); parent.add(g); const sp = 0xf0b23a; box(g, 4, 2.4, 2, sp, 0, 6, 0, .3); [[-1.5, .7], [-1.5, -.7], [1.5, .7], [1.5, -.7]].forEach(([x, z]) => box(g, .5, 5, .5, sp, x, 2.5, z, .1)); const n = box(g, 1, 7, 1, sp, 1.8, 10, 0, .3); n.rotation.z = -.25; box(g, 2.2, 1.2, 1.2, sp, 3.4, 13.4, 0, .3); [[-.6, .3], [.8, -.3], [0, .6]].forEach(([x, z]) => box(g, .9, .6, 2.05, 0x8a5a35, x, 6.4, z * .1, .2)); return g; }
function cake(parent, lit = 1) { const g = new THREE.Group(); parent.add(g); const a = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 1.4, 24), M(0xffafcc)); a.position.y = .7; g.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.0, 24), M(0xffffff)); b.position.y = 1.9; g.add(b); const flames = []; for (let i = 0; i < 6; i++) { const ang = i / 6 * Math.PI * 2; box(g, .18, .8, .18, [0x4fc3ff, 0xffd23a, 0x3dd16b][i % 3], Math.cos(ang) * .9, 2.8, Math.sin(ang) * .9, .04); const f = new THREE.Mesh(new THREE.ConeGeometry(.16, .45, 8), new THREE.MeshBasicMaterial({ color: 0xffa020 })); f.position.set(Math.cos(ang) * .9, 3.45, Math.sin(ang) * .9); g.add(f); flames.push(f); } g.userData.flick = (T, k = 1) => flames.forEach((f, i) => { f.scale.set(k, k * (1 + Math.sin(T * 20 + i) * .25), k); f.visible = k > .05; }); return g; }
function table(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); box(g, 9, .4, 5, 0xffffff, 0, 3.2, 0, .1); box(g, 9.2, 1.1, 5.2, 0xff8fab, 0, 2.7, 0, .1);[[-4, -2], [4, -2], [-4, 2], [4, 2]].forEach(([a, b]) => box(g, .4, 3, .4, 0x8a5a35, a, 1.5, b, .05)); return g; }
function remote(parent, glow = 0) { const g = new THREE.Group(); parent.add(g); box(g, 1.6, 2.6, .6, 0x2b2b2b, 0, 0, 0, .2); const cols = [0xff2d55, 0x3dd16b, 0x4fc3ff, 0xffd23a]; const bts = []; for (let i = 0; i < 4; i++) bts.push(box(g, .45, .45, .2, M(cols[i], { emissive: cols[i], emissiveIntensity: .6 + glow }), (i % 2 - .5) * .7, .5 - Math.floor(i / 2) * .7, .35, .08)); box(g, .9, .4, .2, M(0xff2d55, { emissive: 0xff2d55, emissiveIntensity: 1.5 }), 0, -.8, .35, .08); box(g, .12, 1.6, .12, 0x888888, .5, 2.0, 0, .03); const tip = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), M(0xff2d55, { emissive: 0xff2d55, emissiveIntensity: 2 })); tip.position.set(.5, 2.85, 0); g.add(tip); return g; }
function river(scene, z, w = 40) { const t = canvasTex(256, 256, c => { c.fillStyle = '#3aa7e0'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(i * 30, (i * 53) % 256); c.lineTo(i * 30 + 40, (i * 53) % 256); c.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 4); const m = new THREE.Mesh(new THREE.PlaneGeometry(1400, w), new THREE.MeshStandardMaterial({ map: t, roughness: .2 })); m.rotation.x = -Math.PI / 2; m.position.set(0, .05, z); scene.add(m); return (T) => { t.offset.x = T * .05; }; }
function sparkles(scene, n = 40, col = [0xffe066, 0xffffff, 0xff8fe0, 0x8fe3ff]) {
  const r = rng(n * 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.25 + r() * .25, 0), new THREE.MeshBasicMaterial({ color: col[i % col.length] })); scene.add(m); ps.push({ m, a: r() * 6.28, rr: 1 + r() * 3, h: r() * 6, sp: 1 + r() * 2 }); }
  return (T, x, y, z, k = 1) => ps.forEach(p => { p.m.visible = k > 0; const a = p.a + T * p.sp * 2; p.m.position.set(x + Math.cos(a) * p.rr * k, y + ((p.h + T * p.sp * 2) % 6) * k, z + Math.sin(a) * p.rr * k); p.m.rotation.set(T * 3, T * 4, 0); p.m.scale.setScalar(k); });
}
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
function splash(scene, n = 30) { const r = rng(n + 1); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.4 + r() * .4, 0), new THREE.MeshStandardMaterial({ color: 0xbfe9ff, transparent: true, opacity: .85, flatShading: true })); m.visible = false; scene.add(m); ps.push({ m, v: new THREE.Vector3((r() - .5) * 10, 8 + r() * 10, (r() - .5) * 10) }); } return (t, x, z) => ps.forEach(p => { if (t < 0 || t > 1.4) { p.m.visible = false; return; } p.m.visible = true; p.m.position.set(x + p.v.x * t, Math.max(0, p.v.y * t - 12 * t * t), z + p.v.z * t); }); }

// ======================= SHOTS =======================
// 1 HOOK – Pia flies off a racing street, mid-jump with the pizza, cars sliding backwards under her
S(0, 1.6, () => {
  const { sh, scene } = town({ seed: 1, backZ: -14, frontZ: 60, lamps: false }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 12); const r2 = road(scene, 14, 10);
  const p = pia('shock'); p.g.rotation.y = Math.PI / 2; scene.add(p.g); const cars = [0, 1, 2].map(i => { const v = vehicle(scene, [0xff4f7b, 0x4fc3ff, 0x3dd16b][i]); v.rotation.y = Math.PI; v.position.z = i % 2 ? 2.5 : -2.5; return v; });
  return { ...sh, update(T) {
    const pos = r1(T, 38); r2(T, -30); cars.forEach((v, i) => { v.position.x = 40 - ((T * 38 + i * 26) % 80); });
    p.g.position.set(0, 4 + Math.sin(seg(T, 0, 1.6) * Math.PI) * 3, 0); jumpPose(p); p.g.rotation.z = Math.sin(T * 3) * .1;
    const k = easeOut(seg(T, 0, 1.6)); look(camera, lerp(14, 9, k), lerp(4, 6, k), lerp(16, 13, k), 0, 6, 0, .15, T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'THE ROAD RUNS AWAY!', '#ffd23a', .13, true), punch: 0, speed: .7, vignette: .2 };
  } };
});
// 2 low angle – the street rushes past at full speed, Pia skating against it
S(1.6, 2.9, () => {
  const { sh, scene } = town({ seed: 2, backZ: -14, lamps: false }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 12);
  const p = pia('determined'); p.g.rotation.y = Math.PI / 2; scene.add(p.g); const bins = [0, 1, 2, 3].map(i => box(scene, 1.6, 2.4, 1.6, [0x3dd16b, 0x2f7bd8][i % 2], 0, 1.2, (i % 2 ? -3.5 : -5), .2));
  return { ...sh, update(T) {
    r1(T, 45); bins.forEach((b, i) => { b.position.x = 30 - ((T * 45 + i * 15) % 60); b.rotation.y = T * 3 + i; }); skatePose(p, T, 1.8);
    look(camera, 7, 1.2, 6, -2, 4.2, 0, .12, T); sh.focus(0, 0, 0);
    return { popups: P(T, 1.65, 'FULL SPEED!', '#4fc3ff', .13, true), punch: 1.62, speed: .8 };
  } };
});
// 3 mystery – a dark room, a small hand on a giant glowing remote
S(2.9, 5.0, () => {
  const sh = makeShell({ sky: 0x141a3a, fog: [30, 120], sun: .4, hemi: .4, shadowSize: 16 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x22263a);
  const b = boyC('grin'); b.g.position.set(0, 0, 0); scene.add(b.g); const rm = remote(b.armR, 1); rm.position.set(0, -2.6, .6); rm.rotation.x = .6; rm.scale.setScalar(1.0);
  const sl = new THREE.SpotLight(0xff4060, 300, 40, .35, .6); sl.position.set(0, 14, 8); sl.target = b.g; scene.add(sl);
  return { ...sh, update(T) {
    idlePose(b, T, .2); b.armR.rotation.x = -.6; b.armL.rotation.x = -1.2; b.armL.rotation.z = .4 + Math.sin(T * 12) * .08; b.g.rotation.y = .2;
    const c = ease(seg(T, 2.9, 5.0)); look(camera, lerp(4, 1.5, c), lerp(5, 6, c), lerp(14, 8, c), 0, 4.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 3.7, 'WHO IS CONTROLLING IT?', '#ff2d55', .13, true), punch: 2.92, vignette: .65 };
  } };
});
// 4 In a town where the streets move like treadmills – aerial over rolling streets
S(5.0, 7.0, () => {
  const { sh, scene } = town({ seed: 4, backZ: -14, shadow: 70 }); const camera = sh.camera; stars(scene); const rs = [road(scene, 0, 10), road(scene, 28, 10), road(scene, -28, 10)]; city(scene, 4, 90, 300, 10);
  const cars = [0, 1, 2, 3, 4, 5].map(i => { const v = vehicle(scene, COLS[i]); v.position.z = [0, 28, -28][i % 3] + (i > 2 ? 2 : -2); return v; });
  return { ...sh, update(T) {
    rs.forEach((r, i) => r(T, i % 2 ? -26 : 26)); cars.forEach((v, i) => { const d = [0, 28, -28].indexOf(v.position.z - (i > 2 ? 2 : -2)) % 2 ? -1 : 1; v.position.x = d * (60 - ((T * 26 + i * 37) % 120)); v.rotation.y = d > 0 ? Math.PI : 0; });
    const k = ease(seg(T, 5.0, 7.0)); look(camera, lerp(-30, 10, k), lerp(70, 50, k), lerp(70, 60, k), 0, 0, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.06, 'IN A TOWN...', '#ffffff', .13, true, 1.4).concat(P(T, 6.5, 'STREETS = TREADMILLS', '#ffd23a', .13, true)), punch: 5.02 };
  } };
});
// 5 every night! – a giant treadmill road at night, people walking in place
S(7.0, 8.2, () => {
  const { sh, scene } = town({ seed: 5, backZ: -14, moonX: 0 }); const camera = sh.camera; stars(scene, 120); const r1 = road(scene, 0, 12);
  const ps = [-8, -2, 4, 10].map((x, i) => { const c = kid(i % 2 ? 'shock' : 'tired'); c.g.position.set(x, 0, (i % 2) * 2 - 1); c.g.rotation.y = Math.PI / 2; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    r1(T, 14); ps.forEach((c, i) => walkPose(c, T + i, .7));
    const k = ease(seg(T, 7.0, 8.2)); look(camera, 0, lerp(4, 12, k), 24, 0, lerp(5, 22, k), -20, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 7.14, 'EVERY NIGHT!', '#b8c4ff', .13, true), punch: 7.02 };
  } };
});
// 6 the clock hits eight – every road starts rolling
S(8.2, 10.5, () => {
  const { sh, scene } = town({ seed: 6, backZ: -30, lamps: false }); const camera = sh.camera; stars(scene); const ct = clockTower(scene, 0, -14); const r1 = road(scene, 0, 12);
  return { ...sh, update(T) {
    ct.userData.set(lerp(7.95, 8.0, seg(T, 8.2, 8.5))); const v = T > 9.5 ? easeIn(seg(T, 9.5, 10.5)) * 30 : 0; r1(T, v);
    const sw = T > 9.5; const k = ease(seg(T, sw ? 9.5 : 8.2, sw ? 10.5 : 9.5));
    if (!sw) look(camera, 0, lerp(16, 22, k), lerp(20, 12, k), 0, 24, -10, shake(T, 8.5, .5, .5), T); else look(camera, lerp(16, 10, k), 3, 10, -6, 2, 0, .12, T); sh.focus(0, 0, -6);
    return { popups: P(T, 8.32, '8:00 PM', '#ffffff', .13, true, 1.6).concat(P(T, 9.96, 'ROLLING!', '#ffd23a', .13, true)), punch: sw ? 9.5 : 8.5, speed: sw ? .5 : 0 };
  } };
});
// 7 walk to the store? you end up at the zoo
S(10.5, 12.7, () => {
  const { sh, scene } = town({ seed: 7, backZ: -14 }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 12);
  const c = kid('happy'); c.g.rotation.y = -Math.PI / 2; scene.add(c.g); box(c.armR, .9, 1.1, .9, 0xd9a05b, 0, -2.0, .2, .1);
  const st = sign('STORE', 8, 2.4, '#2f7bd8'); st.position.set(-12, 10, -6); scene.add(st);
  const zg = new THREE.Group(); scene.add(zg); const zs = sign('ZOO', 8, 2.4, '#3dd16b'); zs.position.set(0, 12, -6); zg.add(zs); const gf = giraffe(zg); gf.position.set(4, 0, -5); gf.rotation.y = Math.PI;
  return { ...sh, update(T) {
    const u = T - 10.5; const pos = r1(T, 12); c.g.position.x = 0; walkPose(c, T, .5); zg.position.x = 40 - u * 18 > 6 ? 40 - u * 18 : 6; st.position.x = -12 + u * 0 - u * 18;
    const zoo = T > 11.9; if (zoo) { c.setFace('shock'); shockPose(c, T); }
    look(camera, 2, 6, 24, zoo ? 3 : -2, 6, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 10.54, 'WALK TO THE STORE?', '#ffffff', .13, true, 1.4).concat(P(T, 12.0, 'ZOO!', '#3dd16b', .13, true)), punch: zoo ? 11.98 : 10.52 };
  } };
});
// 8 park your car? it's gone by morning
S(12.7, 14.9, () => {
  const { sh, scene } = town({ seed: 8, backZ: -14 }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 12);
  const car = vehicle(scene, 0xff4f7b); car.position.set(0, 0, -2); const c = kid('happy'); c.g.position.set(-2, 0, 9); scene.add(c.g); const ps = sign('P', 2, 2, '#2f7bd8'); ps.position.set(3, 6, -7); scene.add(ps);
  return { ...sh, update(T) {
    const go = T > 13.6; const v = go ? 35 * easeIn(seg(T, 13.6, 14.2)) : 0; r1(T, v); car.position.x = go ? -Math.pow(T - 13.6, 2) * 40 : 0;
    if (T > 13.9) { shockPose(c, T); c.setFace('shock'); } else { idlePose(c, T, .3); c.armR.rotation.x = -1.4; }
    const k = ease(seg(T, 12.7, 14.9)); look(camera, lerp(8, 4, k), 5, lerp(26, 22, k), -1, 3, 0, shake(T, 13.6, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 12.75, 'PARK YOUR CAR?', '#ffffff', .13, true, 1.05).concat(P(T, 13.82, 'GONE!', '#ff2d55', .13, true)), punch: go ? 13.82 : 12.72, speed: go ? .4 : 0 };
  } };
});
// 9 Grandpa Joe walks to his mailbox... in place
S(14.9, 16.8, () => {
  const { sh, scene } = town({ seed: 9, backZ: -14 }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 14);
  const j = joe('determined'); j.g.rotation.y = Math.PI / 2; j.g.position.set(-2, 0, 0); scene.add(j.g); const mb = mailbox(scene, 3.5, -1);
  return { ...sh, update(T) {
    r1(T, 10); walkPose(j, T, .6); const k = ease(seg(T, 14.9, 16.8)); look(camera, lerp(-3, 1, k), 5, lerp(17, 15, k), 0, 4.2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 14.95, 'GRANDPA JOE', '#ffd23a', .13, true, 1.3).concat(P(T, 16.3, 'MAILBOX...', '#4fc3ff', .13, true)), punch: 14.92 };
  } };
});
// 10 ...for three hours (clock spinning, sweat)
S(16.8, 18.3, () => {
  const { sh, scene } = town({ seed: 10, backZ: -30 }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 14); const ct = clockTower(scene, -14, -18);
  const j = joe('tired'); j.g.rotation.y = Math.PI / 2; j.g.position.set(-1, 0, 0); scene.add(j.g); mailbox(scene, 6, -1);
  return { ...sh, update(T) {
    r1(T, 10); walkPose(j, T, .45); j.hips.rotation.x = .3; ct.userData.set(8 + seg(T, 16.8, 18.3) * 3); const k = ease(seg(T, 16.8, 18.3)); look(camera, lerp(5, 3, k), 6, lerp(16, 19, k), -3, 7, -4, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 17.0, '3 HOURS!', '#ff2d55', .13, true), punch: 16.98, speed: .3 };
  } };
});
// 11 Pia – pizza on roller skates (dusk, before the streets roll)
S(18.3, 20.5, () => {
  const { sh, scene } = town({ seed: 11, ...DUSK, backZ: -14, moon: false }); const camera = sh.camera; patch(scene, 0, 0, 1400, 12, 0x5a5f6a);
  const p = pia('grin'); scene.add(p.g); const shop = sign("PIA'S PIZZA", 12, 2.6, '#e63946'); shop.position.set(0, 13, -0.8); scene.add(shop);
  return { ...sh, update(T) {
    const u = T - 18.3; p.g.rotation.y = Math.sin(u * 3) * .9; p.g.position.set(Math.sin(u * 2) * 2, 0, 1); skatePose(p, T, 1); p.armR.rotation.x = -2.6; p.pbox.position.set(-.2, -2.0, .2);
    const k = ease(seg(T, 18.3, 20.5)); look(camera, lerp(4, -4, k), lerp(4, 6, k), lerp(14, 17, k), 0, 6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 18.36, 'PIA', '#ff5fa2', .13, true, 1.2).concat(P(T, 19.57, 'PIZZA ON SKATES!', '#ffd23a', .13, true)), punch: 18.32 };
  } };
});
// 12 tonight – one last order (receipt pops up)
S(20.5, 22.4, () => {
  const { sh, scene } = town({ seed: 12, ...DUSK, backZ: -14, moon: false }); const camera = sh.camera; patch(scene, 0, 0, 1400, 12, 0x5a5f6a);
  const p = pia('shock'); p.g.position.set(0, 0, 0); scene.add(p.g); const note = sign('LAST ORDER!\n1x BIRTHDAY PIZZA', 5, 3.4, '#ffffff', '#e63946', { border: '#e63946' }); scene.add(note);
  return { ...sh, update(T) {
    idlePose(p, T, .3); liftUp(p); p.armL.rotation.x = -1.3; p.armR.rotation.x = -1.1; const s = easeOut(seg(T, 21.3, 21.6)); note.scale.setScalar((.01 + s) * .8); note.position.set(0, 10.6, 1); note.rotation.y = .2;
    const k = ease(seg(T, 20.5, 22.4)); look(camera, lerp(5, 2, k), 7.5, lerp(16, 14, k), 0, 7.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 20.57, 'TONIGHT...', '#ffffff', .13, true, .85).concat(P(T, 21.43, 'LAST ORDER!', '#ffd23a', .13, true)), punch: T > 21.4 ? 21.4 : 20.52 };
  } };
});
// 13 a birthday party on the other side of town – fly across the city
S(22.4, 24.4, () => {
  const sh = makeShell({ sky: DUSK.sky, fog: [160, 520], shadowSize: 50, sun: DUSK.sun, hemi: DUSK.hemi }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 1400); city(scene, 13, 140, 360, 0);
  const tbl = table(scene, 0, -120); const ck = cake(scene); ck.position.set(0, 3.4, -120); const balloons = []; for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1.2, 14, 10), M(COLS[i])); b.position.set(-8 + i * 3.2, 10 + (i % 2) * 2, -124); scene.add(b); balloons.push(b); }
  for (let i = 0; i < 4; i++) { const c = kid('grin'); c.g.position.set(-6 + i * 4, 0, -114); scene.add(c.g); balloons.push(c); }
  return { ...sh, update(T) {
    ck.userData.flick(T); const k = ease(seg(T, 22.4, 24.4)); look(camera, 0, lerp(70, 18, k), lerp(60, -96, k), 0, lerp(30, 4, k), lerp(-40, -120, k), 0, T); sh.focus(0, 0, -100);
    balloons.forEach((b, i) => { if (b.g) cheerPose(b, T + i); else b.position.y = 10 + Math.sin(T * 2 + i); });
    return { popups: P(T, 22.43, 'BIRTHDAY PARTY!', '#ff5fa2', .13, true, .95).concat(P(T, 23.36, 'OTHER SIDE OF TOWN!', '#ffd23a', .13, true)), punch: 22.42, speed: .4 };
  } };
});
// 14 before the candles go out!
S(24.4, 26.8, () => {
  const sh = makeShell({ sky: 0xffc9a0, fog: [60, 200], shadowSize: 14, sun: 1.8, hemi: 1.1 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 600); table(scene, 0, 0); const ck = cake(scene); ck.position.set(0, 3.4, 0);
  const wind = sparkles(scene, 12, [0xffffff, 0xdff3ff]);
  return { ...sh, update(T) {
    const k2 = 1 - seg(T, 25.8, 26.8) * .6; ck.userData.flick(T, k2); wind(T, 0, 4, 0, .8);
    const k = ease(seg(T, 24.4, 26.8)); look(camera, lerp(5, 2.5, k), lerp(7.5, 6.5, k), lerp(9, 5.5, k), 0, 5.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 25.36, 'BEFORE THE CANDLES GO OUT!', '#ffd23a', .13, true), punch: T > 25.3 ? 25.3 : 24.42, vignette: .3 };
  } };
});
// 15 EIGHT O'CLOCK – BONG
S(26.8, 28.3, () => {
  const { sh, scene } = town({ seed: 15, backZ: -30 }); const camera = sh.camera; stars(scene); const ct = clockTower(scene, 0, -14, 8);
  return { ...sh, update(T) {
    ct.userData.set(8); const k = ease(seg(T, 26.8, 28.3)); look(camera, 0, lerp(24, 24, k), lerp(26, 12, k), 0, 24, -10, shake(T, 26.86, .8, .7), T); sh.focus(0, 0, -10);
    return { popups: P(T, 26.86, '8:00!', '#ff2d55', .13, true), punch: 26.86, vignette: .35 };
  } };
});
// 16 the streets start rolling... THE WRONG WAY! – Pia lurches
S(28.3, 30.2, () => {
  const { sh, scene } = town({ seed: 16, backZ: -14 }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 12);
  const p = pia('shock'); p.g.rotation.y = Math.PI / 2; scene.add(p.g);
  return { ...sh, update(T) {
    const v = 32 * easeIn(seg(T, 28.3, 29.4)) + (T > 29.4 ? 0 : 0); r1(T, v); wobblePose(p, T);
    look(camera, 3, 5, 16, 0, 5, 0, T > 29.3 ? .25 : .05, T); camera.rotateZ(T > 29.3 ? Math.sin(seg(T, 29.3, 30.2) * Math.PI) * .5 : 0); sh.focus(0, 0, 0);
    return { popups: P(T, 28.32, 'ROLLING...', '#ffffff', .13, true, 1.0).concat(P(T, 29.36, 'THE WRONG WAY!', '#ff2d55', .13, true)), punch: T > 29.33 ? 29.33 : 28.32, speed: T > 29.3 ? .7 : .2 };
  } };
});
// 17 CTA comment – Pia skates in place and points at the viewer
S(30.2, 32.7, () => {
  const { sh, scene } = town({ seed: 17, backZ: -14 }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 14);
  const p = pia('grin'); p.g.rotation.y = 0; scene.add(p.g);
  return { ...sh, update(T) {
    r1(T, 0); pointPose(p, T); p.g.position.z = Math.sin(T * 3) * .3; p.g.rotation.y = Math.sin(T * 2) * .1;
    look(camera, 1.5, 6.2, 13 - seg(T, 30.2, 32.7) * 2, 0, 4.4, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 30.3, text: 'COMMENT "PIZZA"', sub: 'would you still deliver it?' }, popups: P(T, 30.25, 'PIZZA OR NOT?', '#ffd23a', .13, true), punch: 30.22 };
  } };
});
// 18 faster and faster – speed lines
S(32.7, 34.6, () => {
  const { sh, scene } = town({ seed: 18, backZ: -14 }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 12);
  const p = pia('determined'); p.g.rotation.y = Math.PI / 2; scene.add(p.g); const lp = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); scene.add(g); lamp(g, 0, 6.5); lp.push(g); }
  return { ...sh, update(T) {
    const v = lerp(30, 60, seg(T, 32.7, 34.6)); r1(T, v); lp.forEach((g, i) => g.position.x = 40 - ((T * v * .6 + i * 14) % 84)); skatePose(p, T, 2.4);
    const k = ease(seg(T, 32.7, 34.6)); look(camera, lerp(14, 9, k), 3.5, lerp(-4, 6, k), 0, 5, 0, .12, T); sh.focus(0, 0, 0);
    return { popups: P(T, 32.76, 'FASTER...', '#ffffff', .13, true, 1.15).concat(P(T, 33.93, 'AND FASTER!', '#ffd23a', .13, true)), punch: T > 33.9 ? 33.9 : 32.72, speed: 1 };
  } };
});
// 19 a bus rolls past her backwards
S(34.6, 36.3, () => {
  const { sh, scene } = town({ seed: 19, backZ: -16 }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 16);
  const p = pia('shock'); p.g.rotation.y = Math.PI / 2; p.g.position.z = 4; scene.add(p.g); const bus = vehicle(scene, 0xffd23a, 14, true); bus.position.z = -3; const kids = [0, 1].map(i => { const c = kid('shock'); c.g.scale.setScalar(.55); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    r1(T, 34); bus.position.x = 30 - (T - 34.6) * 34; kids.forEach((c, i) => { c.g.position.set(bus.position.x - 2 + i * 3, 3.2, -1); shockPose(c, T + i); });
    skatePose(p, T, 1.6); p.head.rotation.y = -.8; look(camera, 6, 5, 22, 0, 4.5, 0, .1, T); sh.focus(0, 0, 0);
    return { popups: P(T, 34.79, 'BUS BACKWARDS!', '#ffd23a', .13, true), punch: 34.62, speed: .5 };
  } };
});
// 20 a fountain sl– slides by
S(36.3, 37.8, () => {
  const { sh, scene } = town({ seed: 20, backZ: -16 }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 16);
  const p = pia('shock'); p.g.rotation.y = Math.PI / 2; p.g.position.z = 4.5; scene.add(p.g); const f = fountain(scene); f.position.z = -2.5; const pg = kid('sleep'); pg.g.scale.setScalar(.7); scene.add(pg.g);
  return { ...sh, update(T) {
    r1(T, 30); f.position.x = 22 - (T - 36.3) * 30; f.rotation.y = T * 2; pg.g.position.set(f.position.x, 1.4, -2.5 + 3.4); pg.g.rotation.y = T * 2;
    skatePose(p, T, 1.6); p.head.rotation.y = -.7; const k = ease(seg(T, 36.3, 37.8)); look(camera, lerp(-6, 2, k), 7, 22, 0, 4, 0, .08, T); sh.focus(0, 0, 0);
    return { popups: P(T, 36.39, 'FOUNTAIN!', '#4fc3ff', .13, true), punch: 36.32, speed: .4 };
  } };
});
// 21 a dog on a leash runs in place
S(37.8, 39.7, () => {
  const { sh, scene } = town({ seed: 21, backZ: -16 }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 16);
  const d = dog(scene); d.position.set(2, 0, -1); const o = kid('shock'); o.g.rotation.y = Math.PI / 2; o.g.position.set(-4, 0, -1); scene.add(o.g); const leash = box(scene, 5.4, .12, .12, 0xe63946, -1, 3.2, -1, .02);
  const p = pia('grin'); p.g.rotation.y = Math.PI / 2; p.g.position.set(-1, 0, 4.5); scene.add(p.g);
  return { ...sh, update(T) {
    r1(T, 26); d.userData.run(T); d.userData.tail.rotation.z = .6 + Math.sin(T * 20) * .4; walkPose(o, T, 1); skatePose(p, T, 1.6); leash.rotation.z = -.15;
    const k = ease(seg(T, 37.8, 39.7)); look(camera, lerp(10, 4, k), 3.5, lerp(14, 17, k), 0, 2.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 37.96, 'DOG RUNS IN PLACE!', '#ffd23a', .13, true), punch: 37.82 };
  } };
});
// 22 she jumps from street to street like a frog
S(39.7, 42.3, () => {
  const { sh, scene } = town({ seed: 22, backZ: -40, front: false, shadow: 50 }); const camera = sh.camera; stars(scene); const rs = [0, 1, 2, 3].map(i => road(scene, 12 - i * 11, 9));
  const p = pia('grin'); scene.add(p.g); p.g.rotation.y = Math.PI;
  const hops = [[39.86, 40.5], [40.6, 41.2], [41.3, 41.9]];
  return { ...sh, update(T) {
    rs.forEach((r, i) => r(T, i % 2 ? -30 : 30)); let z = 12, y = 0, air = false;
    hops.forEach(([a, b], i) => { if (T > a) { const u = seg(T, a, b); z = 12 - i * 11 - u * 11; if (u < 1) { y = Math.sin(u * Math.PI) * 5; air = true; } } });
    p.g.position.set(0, y, z); if (air) jumpPose(p); else skatePose(p, T, 1.3);
    const k = ease(seg(T, 39.7, 42.3)); look(camera, lerp(16, 12, k), lerp(14, 12, k), p.g.position.z + 13, 0, 4, p.g.position.z - 1, 0, T); sh.focus(0, 0, z);
    return { popups: P(T, 39.86, 'JUMP!', '#ffffff', .13, true, 1.6).concat(P(T, 41.57, 'LIKE A FROG!', '#3dd16b', .13, true)), punch: T > 41.55 ? 41.55 : 39.72 };
  } };
});
// 23 CTA follow – Pia skates toward the camera and points
S(42.3, 44.9, () => {
  const { sh, scene } = town({ seed: 23, backZ: -14 }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 14);
  const p = pia('grin'); scene.add(p.g);
  return { ...sh, update(T) {
    r1(T, 20); pointPose(p, T); p.g.rotation.y = Math.sin(T * 2) * .08; p.g.position.x = Math.sin(T * 1.5) * .6;
    look(camera, 1.2, 6.2, 12.5, 0, 4.4, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'follow', t0: 42.45, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' }, popups: P(T, 43.7, 'EVEN CRAZIER!', '#ffd23a', .13, true), punch: 42.32 };
  } };
});
// 24 but the last street speeds up and throws her toward the river
S(44.9, 47.8, () => {
  const { sh, scene } = town({ seed: 24, backZ: -14, front: false, lamps: false }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 12); const rv = river(scene, 40, 40);
  const p = pia('shock'); p.g.rotation.y = Math.PI / 2; scene.add(p.g);
  return { ...sh, update(T) {
    const v = lerp(30, 90, seg(T, 45.3, 46.6)); r1(T, v); rv(T); const fly = seg(T, 46.6, 47.8);
    if (fly > 0) { p.g.position.set(0, Math.sin(fly * Math.PI * .6) * 8, fly * 22); p.g.rotation.x = -fly * 2; jumpPose(p); p.setFace('shock'); } else { wobblePose(p, T); p.g.position.set(0, 0, 0); }
    const sw = T > 46.6; if (!sw) look(camera, 10, 4, 12, 0, 4, 0, .2, T); else look(camera, 26, 10, 10, 0, p.g.position.y + 3, p.g.position.z, .15, T); sh.focus(0, 0, 10);
    return { popups: P(T, 45.71, 'SPEEDS UP!', '#ff2d55', .13, true, 1.6).concat(P(T, 47.39, 'THE RIVER!', '#4fc3ff', .13, true)), punch: sw ? 46.6 : 44.92, speed: T > 45.5 ? 1 : .4 };
  } };
});
// 25 mid-air over the river – Pia throws the pizza box like a frisbee
S(47.8, 50.0, () => {
  const sh = makeShell({ sky: NIGHT.sky, fog: [160, 520], shadowSize: 30, sun: NIGHT.sun, hemi: NIGHT.hemi }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 1400); const rv = river(scene, 0, 120); stars(scene);
  const p = pia('determined', false); p.g.rotation.y = Math.PI / 2; scene.add(p.g); const pb = pizzaBox(scene);
  return { ...sh, update(T) {
    rv(T); const u = T - 47.8; p.g.position.set(u * 2, 9 - u * 1.2, 0); const th = seg(T, 48.6, 49.2); throwPose(p, th);
    if (T < 48.9) { p.updateMatrixWorld?.(); pb.position.set(p.g.position.x + .9, p.g.position.y + 4.2, -1.6); pb.rotation.y = 0; } else { const w = T - 48.9; pb.position.set(p.g.position.x + .9 + w * 14, p.g.position.y + 4.2 + w * 2, -1.6); pb.rotation.y = w * 18; }
    const k = ease(seg(T, 47.8, 50.0)); look(camera, p.g.position.x + lerp(7, 5, k), p.g.position.y + 5, 12, p.g.position.x + 2, p.g.position.y + 4, 0, .08, T); sh.focus(p.g.position.x, 0, 0);
    return { popups: P(T, 48.0, 'PIZZA...', '#ffffff', .13, true, 1.1).concat(P(T, 49.14, 'FRISBEE!', '#ffd23a', .13, true)), punch: T > 49.1 ? 49.1 : 47.82, speed: .4 };
  } };
});
// 26 it spins over the water...
S(50.0, 51.9, () => {
  const sh = makeShell({ sky: NIGHT.sky, fog: [160, 520], shadowSize: 30, sun: NIGHT.sun, hemi: NIGHT.hemi }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 1400); const rv = river(scene, 0, 120); stars(scene);
  const pb = pizzaBox(scene); pb.scale.setScalar(1.4); const sp = sparkles(scene, 30);
  return { ...sh, update(T) {
    rv(T); const u = T - 50.0; pb.position.set(u * 12, 8 + Math.sin(u * 3) * .6, 0); pb.rotation.y = T * 14; pb.rotation.z = Math.sin(T * 4) * .15; sp(T, pb.position.x - 2, 6, 0, .9);
    look(camera, pb.position.x - 6, 9.5, 9, pb.position.x, 8, 0, 0, T); sh.focus(pb.position.x, 0, 0);
    return { popups: P(T, 50.0, 'SPINNING...', '#ffffff', .13, true, 1.0).concat(P(T, 51.02, 'OVER THE WATER!', '#4fc3ff', .13, true)), punch: 50.02, speed: .5 };
  } };
});
// 27 ...and lands right on the birthday table!
S(51.9, 53.1, () => {
  const sh = makeShell({ sky: 0x5a5aa0, fog: [80, 300], shadowSize: 18, sun: 1.7, hemi: 1.15 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 600); table(scene, 0, 0); const ck = cake(scene); ck.position.set(-2.5, 3.4, 0);
  const pb = pizzaBox(scene); pb.scale.setScalar(1.4); const sp = sparkles(scene, 40); const kids = [-6, 6].map(x => { const c = kid('shock'); c.g.position.set(x, 0, 4); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    ck.userData.flick(T); const f = seg(T, 51.9, 52.4); pb.position.set(lerp(-14, 2.8, f), lerp(9, 3.6, easeIn(f)), 0); pb.rotation.y = f < 1 ? T * 14 : 0; sp(T, 2.8, 3.6, 0, T > 52.4 ? easeOut(seg(T, 52.4, 52.8)) * 1.3 : 0);
    kids.forEach((c, i) => { if (T > 52.5) { cheerPose(c, T + i); c.setFace('grin'); } else shockPose(c, T); });
    look(camera, 2, 7, 13, 1, 3.8, 0, shake(T, 52.4, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 52.0, 'BULLSEYE!', '#3dd16b', .13, true), punch: T > 52.4 ? 52.4 : 51.92 };
  } };
});
// 28 the kids cheer – confetti; Pia climbs out of the river
S(53.1, 54.1, () => {
  const sh = makeShell({ sky: 0x5a5aa0, fog: [80, 300], shadowSize: 22, sun: 1.7, hemi: 1.15 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 600); table(scene, 0, -2); const ck = cake(scene); ck.position.set(-2.5, 3.4, -2); const pb = pizzaBox(scene); pb.scale.setScalar(1.4); pb.position.set(2.8, 3.6, -2);
  const ks = []; for (let i = 0; i < 6; i++) { const c = kid('grin'); c.g.position.set(-10 + i * 4, 0, 4 + (i % 2) * 2); scene.add(c.g); ks.push(c); } const cf = confettiSystem(scene, 70, new THREE.Vector3(0, 8, 2));
  return { ...sh, update(T) {
    ck.userData.flick(T); ks.forEach((c, i) => cheerPose(c, T + i)); cf(T - 53.1); const k = ease(seg(T, 53.1, 54.1)); look(camera, lerp(-6, 6, k), 7, 22, 0, 4.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 53.11, 'HOORAY!', '#ffd23a', .13, true), punch: 53.12 };
  } };
});
// 29 whisper – soaking-wet Pia sees the birthday boy...
S(54.1, 56.3, () => {
  const sh = makeShell({ sky: 0x2e2f66, fog: [60, 220], shadowSize: 20, sun: 1.1, hemi: .85 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x5a9a50, 600); table(scene, 6, -6); stars(scene);
  const p = pia('shock', false); p.g.position.set(-4, 0, 6); p.g.rotation.y = .35; scene.add(p.g); const drips = []; for (let i = 0; i < 8; i++) drips.push(box(scene, .2, .4, .2, M(0x9fe0ff, { transparent: true, opacity: .8 }), 0, 0, 0, .05));
  const b = boyC('grin'); b.g.position.set(4, 0, -2); b.g.rotation.y = -.3; scene.add(b.g); const rm = remote(b.armR, 0); rm.position.set(0, -2.6, .6); rm.rotation.x = .6; rm.scale.setScalar(.9); rm.visible = false;
  return { ...sh, update(T) {
    idlePose(p, T, .2); liftUp(p); p.head.rotation.y = .6; p.armL.rotation.z = -.5; p.armR.rotation.z = .5; drips.forEach((d, i) => { const a = (T * 1.6 + i * .13) % 1; d.position.set(-4 + Math.sin(i * 2) * 1.2, 7 - a * 7, 6 + Math.cos(i * 2) * .6); });
    idlePose(b, T, .2); b.armR.rotation.x = -.3; rm.visible = T > 55.6;
    const sw = T > 55.15; const k = ease(seg(T, sw ? 55.15 : 54.1, sw ? 56.3 : 55.15));
    if (!sw) look(camera, lerp(3, 2, k), 6.5, lerp(15, 13, k), -4, 5.2, 6, 0, T); else look(camera, lerp(-3, -1, k), 6, lerp(10, 8, k), 4, 5, -2, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 54.14, 'BUT THEN...', '#ffffff', .13, true, 1.0).concat(P(T, 55.18, 'THE BIRTHDAY BOY...', '#ff5fa2', .13, true)), punch: sw ? 55.15 : 54.12, vignette: .5 };
  } };
});
// 30 holding a giant remote control
S(56.3, 58.0, () => {
  const sh = makeShell({ sky: 0x141a3a, fog: [30, 120], sun: .6, hemi: .6, shadowSize: 16 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x22263a);
  const b = boyC('grin'); scene.add(b.g); const rm = remote(scene, 1.5); rm.scale.setScalar(2.2); const sl = new THREE.SpotLight(0xff4060, 400, 40, .4, .6); sl.position.set(0, 14, 10); sl.target = b.g; scene.add(sl);
  return { ...sh, update(T) {
    idlePose(b, T, .2); b.armR.rotation.x = -1.3; b.armL.rotation.x = -1.3; rm.position.set(2.6, 3.4, 2.2); rm.rotation.x = -.15; rm.rotation.z = Math.sin(T * 2) * .05;
    const k = easeOut(seg(T, 56.3, 57.2)); look(camera, 0, 6, lerp(20, 13, k), 0, 5, 0, shake(T, 56.86, .25), T); sh.focus(0, 0, 0);
    return { popups: P(T, 56.86, 'GIANT REMOTE?!', '#ff2d55', .13, true), punch: 56.84, vignette: .55 };
  } };
});
// 31 he controls the streets – presses a button, the roads behind him go wild
S(58.0, 59.7, () => {
  const { sh, scene } = town({ seed: 31, backZ: -30, front: false }); const camera = sh.camera; stars(scene); const rs = [road(scene, -4, 9), road(scene, -16, 9)];
  const b = boyC('grin'); b.g.position.set(0, 0, 8); scene.add(b.g); const rm = remote(b.armR, 1); rm.position.set(0, -2.6, .6); rm.rotation.x = .6; rm.scale.setScalar(.9);
  const cars = [0, 1, 2].map(i => { const v = vehicle(scene, COLS[i + 2]); v.position.z = i % 2 ? -16 : -4; return v; });
  return { ...sh, update(T) {
    const s = Math.sin(T * 3); rs[0](T, 40 * s); rs[1](T, -40 * s); cars.forEach((v, i) => { v.position.x = (i % 2 ? -1 : 1) * s * 14 + (i - 1) * 14; v.rotation.y = Math.sin(T * 4 + i) * .4; });
    idlePose(b, T, .2); b.armR.rotation.x = -.6; b.armL.rotation.x = -1.3; b.armL.rotation.z = .5 + Math.sin(T * 16) * .1; b.g.rotation.y = .15;
    look(camera, 3, 7, 22, 0, 5, -2, .06, T); sh.focus(0, 0, 0);
    return { popups: P(T, 58.43, 'HE CONTROLS THE STREETS!', '#ffd23a', .13, true), punch: 58.42, speed: .3 };
  } };
});
// 32 flashback – he flips the road the wrong way on purpose while Pia skates
S(59.7, 61.4, () => {
  const { sh, scene } = town({ seed: 32, backZ: -14 }); const camera = sh.camera; stars(scene); const r1 = road(scene, 0, 12);
  const p = pia('shock'); p.g.rotation.y = Math.PI / 2; scene.add(p.g); const b = boyC('grin'); b.g.position.set(-5, 0, 10); scene.add(b.g); const rm = remote(b.armR, 1); rm.position.set(0, -2.6, .6); rm.rotation.x = .6; rm.scale.setScalar(.9);
  return { ...sh, update(T) {
    r1(T, 40); wobblePose(p, T); idlePose(b, T, .2); b.armR.rotation.x = -.6; b.armL.rotation.x = -1.3; b.armL.rotation.z = .5 + Math.sin(T * 16) * .1; b.g.rotation.y = .6;
    const k = ease(seg(T, 59.7, 61.4)); look(camera, lerp(-12, -9, k), 6, lerp(22, 20, k), -1, 4, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 59.86, 'ON PURPOSE!', '#ff2d55', .13, true), punch: 59.72, vignette: .35 };
  } };
});
// 33 just to see if a pizza can fly – boy grins, slice flies past
S(61.4, 63.6, () => {
  const sh = makeShell({ sky: 0x5a5aa0, fog: [80, 300], shadowSize: 18, sun: 1.7, hemi: 1.15 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 600); stars(scene);
  const b = boyC('grin'); scene.add(b.g); const rm = remote(b.armR, 1); rm.position.set(0, -2.6, .6); rm.rotation.x = .6; rm.scale.setScalar(.9); const pb = pizzaBox(scene); pb.scale.setScalar(1.2);
  return { ...sh, update(T) {
    idlePose(b, T, .2); b.armR.rotation.x = -.6; if (T > 62.4) { b.armL.rotation.z = 2.6 + Math.sin(T * 10) * .2; } else b.armL.rotation.x = -1.3;
    const u = seg(T, 62.0, 63.4); pb.position.set(lerp(-12, 12, u), 8 + Math.sin(u * Math.PI) * 2, -2); pb.rotation.y = T * 14; pb.visible = u > 0 && u < 1;
    const k = ease(seg(T, 61.4, 63.6)); look(camera, lerp(2, -2, k), 6.2, lerp(11, 9, k), 0, 6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 61.5, 'JUST TO SEE...', '#ffffff', .13, true, 1.0).concat(P(T, 62.45, 'CAN A PIZZA FLY?', '#ffd23a', .13, true)), punch: T > 62.43 ? 62.43 : 61.42 };
  } };
});
// 34 end – party at night, Pia and the boy high-five, streets rolling behind
S(63.6, 68.0, () => {
  const { sh, scene } = town({ seed: 34, backZ: -20, front: false }); const camera = sh.camera; stars(scene); const r1 = road(scene, -8, 10); table(scene, 6, 0); const ck = cake(scene); ck.position.set(6, 3.4, 0);
  const p = pia('grin', false); p.g.position.set(-3, 0, 5); scene.add(p.g); const b = boyC('grin'); b.g.position.set(2, 0, 5); scene.add(b.g); const sp = sparkles(scene, 30); const cf = confettiSystem(scene, 60, new THREE.Vector3(0, 10, 4));
  return { ...sh, update(T) {
    r1(T, 25); ck.userData.flick(T); cheerPose(p, T); liftUp(p); cheerPose(b, T + .5); sp(T, 0, 2, 5, 1.1); cf(T - 63.7);
    const u = ease(seg(T, 63.6, 68)); look(camera, lerp(-12, 10, u), lerp(7, 9, u), lerp(22, 20, u), 0, 5, 3, 0, T); sh.focus(0, 0, 3);
    return { endcard: T - 64.1, popups: P(T, 63.64, 'WHAT WOULD YOU DO?', '#ffd23a', .3, false, 4.4), punch: 63.62 };
  } };
});
