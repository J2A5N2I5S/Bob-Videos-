// RC27 – In a town where you have to sing instead of talking (a robber sings his own escape plan). Timed to rc27/words.json (voice atempo 1.08)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, dustSystem, COP, picture } from '../kit.js';

export const TOTAL = 70.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 2.3;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
const NIGHTC = [0x5b5fa8, 0x7a5aa0, 0x4a7fa8, 0x8a5a7a, 0x4f8a7a, 0x6a6aa8];
const GOLD = () => M(0xffd23a, { metalness: .55, roughness: .3, emissive: 0x7a5200, emissiveIntensity: .35 });
const NOTEC = ['#ff4f9a', '#ffd23a', '#4fc3ff', '#7dff6a', '#b388ff', '#ffffff'];
const FELIX = { skin: SKINS.light, shirt: 0xffc83d, pants: 0x3b5bdb, hair: 'curly', hairColor: 0xc0392b, shoes: 0xffffff, face: 'happy' };

// ---------- characters ----------
function felix(f = 'happy') { const c = makeChar({ ...FELIX, face: f }); box(c.torso, .9, .9, .1, 0xff7f50, 0, .1, .53, .05); return c; }
function robber(f = 'grin', bag = true) {
  const c = makeChar({ skin: SKINS.pale, shirt: 0x222222, pants: 0x1b1b1b, hair: 'cap', capColor: 0x111111, shoes: 0x111111, face: f });
  for (let i = 0; i < 3; i++) box(c.torso, 2.04, .28, 1.04, 0xf2f2f2, 0, -.5 + i * .55, 0, .05);
  box(c.head, 1.36, .36, .08, 0x0d0d0d, 0, .84, .68, .04); [-.3, .3].forEach(x => box(c.head, .28, .2, .05, 0xffffff, x, .84, .73, .03));
  if (bag) { const b = new THREE.Group(); b.position.set(0, -2.1, .2); c.armR.add(b); const s = new THREE.Mesh(new THREE.SphereGeometry(.95, 16, 12), M(0xb08d57, { roughness: .95 })); s.scale.y = 1.15; s.position.y = -.7; s.castShadow = true; b.add(s); box(b, .5, .35, .5, 0x8a6a3a, 0, .4, 0, .1); const d = sign('$', 1, 1, '#b08d57', '#1e824c', { border: 'rgba(0,0,0,0)' }); d.position.set(0, -.6, .95); b.add(d); c.bag = b; }
  return c;
}
function grandma(f = 'angry') { return makeChar({ skin: pick([SKINS.light, SKINS.tan, SKINS.brown]), shirt: pick([0xb388ff, 0xff8fab, 0x90e0ef]), dress: pick([0xb388ff, 0xff8fab, 0x7dcfb6]), pants: 0x6d4c41, hair: 'bun', hairColor: 0xdddddd, glasses: true, face: f }); }
function bandMember(i = 0) { const c = makeChar({ skin: pick(Object.values(SKINS)), shirt: 0xd62839, pants: 0xffffff, hair: 'cap', capColor: 0xffffff, shoes: 0x111111, face: 'shock' }); box(c.torso, 2.06, .2, 1.06, 0xffd23a, 0, .4, 0, .04); box(c.torso, .2, 2, 1.06, 0xffd23a, .5, 1, 0, .04); if (i % 2) { const d = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1.2, 16), M(0xffffff)); d.rotation.x = Math.PI / 2; d.position.set(0, .2, 1.2); c.torso.add(d); } else { const t = tuba(c.torso, .35); t.position.set(.8, .5, .6); } return c; }
function doctor(f = 'shock') { const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, vest: 0xf4f4f4, pants: 0x4f7fd9, hair: 'side', hairColor: 0x2a1d14, glasses: true, face: f }); const cb = box(c.armL, .9, 1.2, .12, 0x8d6e63, 0, -1.9, .6, .05); box(cb, .7, .8, .05, 0xffffff, 0, -.05, .08, .02); return c; }
function cop(f = 'shock') { const c = COP(); c.setFace(f); return c; }

// ---------- props ----------
const noteTexCache = {};
function noteTex(col) { if (noteTexCache[col]) return noteTexCache[col]; const t = canvasTex(128, 128, g => { g.fillStyle = col; g.strokeStyle = '#1a1a2e'; g.lineWidth = 6; g.save(); g.translate(44, 96); g.rotate(-.4); g.beginPath(); g.ellipse(0, 0, 24, 17, 0, 0, 7); g.fill(); g.stroke(); g.restore(); g.fillRect(62, 16, 10, 80); g.strokeRect(62, 16, 10, 80); g.beginPath(); g.moveTo(66, 16); g.quadraticCurveTo(110, 30, 100, 70); g.quadraticCurveTo(96, 46, 70, 44); g.closePath(); g.fill(); g.stroke(); }); noteTexCache[col] = t; return t; }
function notes(scene, n = 14, sz = 1.4) {
  const r = rng(n * 3 + 1); const ns = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex(NOTEC[i % NOTEC.length]), transparent: true })); scene.add(s); ns.push({ s, o: r(), a: r() * 6.3, sp: .7 + r() * .6 }); }
  return (T, x, y, z, k = 1, spread = 4, rise = 6, on = true) => ns.forEach(p => { const u = (T * .8 * p.sp + p.o) % 1; p.s.visible = on; p.s.position.set(x + Math.cos(p.a) * spread * u + Math.sin(T * 4 + p.a) * .4, y + u * rise, z + Math.sin(p.a) * spread * .5 * u); p.s.scale.setScalar(sz * k * Math.sin(Math.min(1, u * 3) * Math.PI / 2) * (1 - u * .4)); p.s.material.rotation = Math.sin(T * 5 + p.a) * .3; });
}
function rings(scene, n = 5, col = 0xffffff) {
  const rs = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .12, 8, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .8 })); scene.add(m); rs.push(m); }
  return (T, x, y, z, ry = 0, on = true, speed = 1.6, maxR = 14) => rs.forEach((m, i) => { const u = ((T * speed) + i / n) % 1; m.visible = on; m.position.set(x, y, z); m.rotation.set(0, ry, 0); m.scale.setScalar(.6 + u * maxR); m.material.opacity = .85 * (1 - u); });
}
function shards(scene, n, origins, cols = [0xbfe9ff, 0xe6f7ff, 0x9fd6f7, 0xffffff]) {
  const r = rng(77); const ps = [];
  for (let i = 0; i < n; i++) { const o = origins[i % origins.length]; const m = new THREE.Mesh(new THREE.BoxGeometry(.5 + r() * .5, .5 + r() * .5, .06), M(cols[i % cols.length], { transparent: true, opacity: .85, roughness: .1, metalness: .2, emissive: 0x2a5070, emissiveIntensity: .3 })); m.visible = false; scene.add(m); ps.push({ m, o, v: new THREE.Vector3((r() - .5) * 10, 3 + r() * 8, 4 + r() * 10), s: new THREE.Vector3(r() * 9, r() * 9, r() * 9) }); }
  return (t) => ps.forEach(p => { if (t < 0) { p.m.visible = false; return; } p.m.visible = true; p.m.position.set(p.o.x + p.v.x * t, Math.max(.05, p.o.y + p.v.y * t - 9 * t * t), p.o.z + p.v.z * t); p.m.rotation.set(p.s.x * t, p.s.y * t, p.s.z * t); });
}
function tuba(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const gm = GOLD();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 5, 20), gm); body.position.y = 2.5; body.castShadow = true; g.add(body);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(1.6, .45, 12, 30), gm); loop.position.set(0, 2.6, 0); loop.rotation.y = Math.PI / 2; g.add(loop);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(3, 1.1, 3, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xffd23a, metalness: .55, roughness: .3, emissive: 0x7a5200, emissiveIntensity: .35, side: THREE.DoubleSide })); bell.position.y = 6.5; bell.castShadow = true; g.add(bell);
  const inside = new THREE.Mesh(new THREE.CircleGeometry(2.9, 28), M(0x1a1205)); inside.rotation.x = -Math.PI / 2; inside.position.y = 6.2; g.add(inside);
  [-.4, 0, .4].forEach(x => box(g, .25, .8, .25, 0xdddddd, x, 3.4, 1.1, .05));
  const mp = new THREE.Mesh(new THREE.CylinderGeometry(.18, .3, 2, 10), gm); mp.position.set(1.4, 4.2, .4); mp.rotation.z = -.9; g.add(mp);
  g.userData.bell = bell; return g;
}
function nightTown(o = {}) {
  const sky = o.sky ?? 0x1c2452;
  const sh = makeShell({ sky, fog: o.fog ?? [90, 320], shadowSize: o.shadow ?? 40, sun: o.sun ?? 1.0, hemi: o.hemi ?? .85 }); const { scene } = sh;
  sh.sun.color.setHex(0xb8c8ff); ground(scene, 0x3d4150, 1200); patch(scene, 0, 14, 1200, 9, 0x2a2d38, .02); for (let i = -40; i < 40; i++) patch(scene, i * 6, 14, 2.6, .35, 0xe8e2a0, .03);
  if (o.back !== false) for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, -4, 11.5, 12 + (i * 5) % 10, 10, NIGHTC[(i + (o.seed ?? 0)) % NIGHTC.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 48, 13, 12 + (i * 3) % 8, 10, NIGHTC[(i + 3) % NIGHTC.length]);
  if (o.lamps !== false) [-30, -10, 10, 30].forEach(x => { lamp(scene, x, 8.5); const pl = new THREE.PointLight(0xffe7a0, 60, 26); pl.position.set(x, 7, 9); scene.add(pl); });
  const moon = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); moon.position.set(-50, 70, -150); scene.add(moon);
  return { sh, scene };
}
function dayTown(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [140, 460], shadowSize: o.shadow ?? 40 }); const { scene } = sh;
  ground(scene, 0x8f98a3, 1200); patch(scene, 0, 14, 1200, 9, 0x5a5f6a, .02); for (let i = -40; i < 40; i++) patch(scene, i * 6, 14, 2.6, .35, 0xffffff, .03);
  if (o.back !== false) for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, -4, 11.5, 12 + (i * 5) % 10, 10, COLS[(i + (o.seed ?? 0)) % COLS.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 48, 13, 12 + (i * 3) % 8, 10, COLS[(i + 3) % COLS.length]);
  if (o.trees !== false) [-36, -11, 14, 39].forEach(x => tree(scene, x, 1.5, 0x4fbf5a, .8));
  return { sh, scene };
}
function bank(scene, x = 0, z = -6, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); const gm = GOLD();
  box(g, 22, 1, 12, 0xe8dcc0, 0, .5, 0, .1); box(g, 20, 12, 10, 0xf3ead2, 0, 7, -1, .1);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 11, 14), M(0xffffff)); c.position.set(-8.5 + i * 3.4, 6.5, 4.6); c.castShadow = true; g.add(c); }
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0, 13, 4, 4, 1), gm); roof.rotation.y = Math.PI / 4; roof.scale.z = .55; roof.position.set(0, 15, 1); roof.castShadow = true; g.add(roof);
  box(g, 22, 1.2, 11, gm, 0, 13, 0, .1);
  const sg = sign('GOLDEN BANK', 12, 2.2, '#1d1f26', '#ffd23a', { border: '#ffd23a' }); sg.position.set(0, 13.1, 5.6); g.add(sg);
  const door = box(g, 4, 6.5, .3, 0x6d3b1f, 0, 4.25, 4.05, .1);
  const alarms = [-9.6, 9.6].map(ax => { const a = new THREE.Mesh(new THREE.SphereGeometry(.8, 14, 10), new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: 0 })); a.position.set(ax, 12, 4.8); g.add(a); const l = new THREE.PointLight(0xff2020, 0, 40); l.position.set(ax, 12, 7); g.add(l); return { a, l }; });
  return { g, door, alarm(k) { alarms.forEach(o => { o.a.material.emissiveIntensity = k * 3; o.l.intensity = k * 200; }); } };
}
function glassStreet(scene, n = 6, z = -4, seed = 0) { // buildings with big glass windows that can shatter
  const hs = []; const origins = [];
  for (let i = 0; i < n; i++) { const x = -((n - 1) * 12.5) / 2 + i * 12.5; const h = 14 + (i * 5) % 8; building(scene, x, z, 11.5, h, 10, NIGHTC[(i + seed) % NIGHTC.length]);
    const ws = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const w = box(scene, 2.6, 2.4, .2, M(0xbfe9ff, { emissive: 0xffe9a0, emissiveIntensity: .7, roughness: .1 }), x - 3.4 + c * 3.4, 3 + r * 4, z + 5.1, .02); ws.push(w); origins.push(new THREE.Vector3(x - 3.4 + c * 3.4, 3 + r * 4, z + 5.4)); } hs.push(ws); }
  return { origins, break(on) { hs.flat().forEach(w => w.material.emissiveIntensity = on ? 0 : .7); hs.flat().forEach(w => w.material.color.setHex(on ? 0x1a1a2a : 0xbfe9ff)); } };
}
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
function flailPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 16); c.armL.rotation.z = -2.2 - s * .5 * k; c.armR.rotation.z = 2.2 + s * .5 * k; c.legL.rotation.x = s * .7 * k; c.legR.rotation.x = -s * .7 * k; }
function panicRun(c, T, sp = 17) { runPose(c, T * sp, 1.1); c.armL.rotation.z = -2.3 + Math.sin(T * 20) * .3; c.armR.rotation.z = 2.3 - Math.sin(T * 20) * .3; c.armL.rotation.x = c.armR.rotation.x = 0; }
function robberRun(c, T, sp = 17) { runPose(c, T * sp, 1.1); c.armR.rotation.x = -.3; c.armR.rotation.z = .2; }
function singPose(c, T, k = 1) { idlePose(c, T, .3); c.armL.rotation.z = -1.0 - Math.sin(T * 5) * .3 * k; c.armR.rotation.z = 1.0 + Math.sin(T * 5) * .3 * k; c.armL.rotation.x = c.armR.rotation.x = -.5; c.head.rotation.z = Math.sin(T * 4) * .15 * k; c.g.rotation.z = Math.sin(T * 4) * .05 * k; }
function bigSing(c, T) { resetPose(c); c.armL.rotation.z = -2.5; c.armR.rotation.z = 2.5; c.armL.rotation.x = c.armR.rotation.x = -.4; c.head.rotation.x = -.35; c.hips.rotation.x = -.12; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.armR.rotation.z = .15 + Math.sin(T * 8) * .05; }
function earsPose(c, T) { idlePose(c, T, .2); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.armL.rotation.x = c.armR.rotation.x = -.35; c.head.rotation.z = Math.sin(T * 9) * .1; }
function mouthPose(c, T) { idlePose(c, T, .2); c.armL.rotation.x = -2.5; c.armR.rotation.x = -2.5; c.armL.rotation.z = .55; c.armR.rotation.z = -.55; }
function begPose(c, T) { resetPose(c); c.legL.rotation.x = -1.5; c.legR.rotation.x = -1.5; c.hips.position.y = 1.0; c.armL.rotation.x = -2.0; c.armR.rotation.x = -2.0; c.armL.rotation.z = .4; c.armR.rotation.z = -.4; c.hips.rotation.x = Math.sin(T * 6) * .1; }
function sneakPose(c, T) { runPose(c, T * 6, .5); c.hips.rotation.x = .35; c.hips.position.y = 1.7; c.armL.rotation.x = -.9; c.armR.rotation.x = -.6; }

// ======================= SHOTS =======================
// 1 HOOK – masked robber sprints at the camera, the whole town chasing behind, music notes flying
S(0, 1.6, () => {
  const { sh, scene } = nightTown({ seed: 1 }); const camera = sh.camera; const r = robber('shock'); scene.add(r.g); r.g.rotation.y = Math.PI / 2; const ns = notes(scene, 16);
  const ch = [cop(), grandma(), cop(), bandMember(0), grandma()].map(c => { scene.add(c.g); c.g.rotation.y = Math.PI / 2; return c; }); const dust = dustSystem(scene, 14, 0x6a6e80);
  return { ...sh, update(T) {
    const x = -4 + T * 14; r.g.position.set(x, 0, 14); robberRun(r, T); ch.forEach((c, i) => { c.g.position.set(x - 8 - i * 2.6, 0, 11 + (i % 3) * 2.2); panicRun(c, T + i, 16); }); ns(T, x - 12, 6, 13, 1.2, 8, 7); dust(T % 1.2, x - 2, 14);
    look(camera, x + 8, 4, 26, x - 4, 5, 13, .15, T); sh.focus(x, 0, 14);
    return { popups: P(T, .05, 'RUN, ROBBER!', '#ff2d55', .13, true), punch: 0, speed: .9, vignette: .2 };
  } };
});
// 2 low angle – police, grandmas and a marching band stampede over the camera
S(1.6, 2.6, () => {
  const { sh, scene } = nightTown({ seed: 2 }); const camera = sh.camera; const ns = notes(scene, 12);
  const ch = []; for (let i = 0; i < 9; i++) { const c = i % 3 === 0 ? cop('angry') : i % 3 === 1 ? grandma('angry') : bandMember(i); scene.add(c.g); ch.push(c); }
  return { ...sh, update(T) {
    const z = 3 + (T - 1.6) * 12; ch.forEach((c, i) => { c.g.position.set(-6 + (i % 3) * 6, 0, z - Math.floor(i / 3) * 4 - (i % 2)); panicRun(c, T + i * .3, 16); }); ns(T, 0, 6, z - 4, 1.1, 9, 6);
    look(camera, 1, 1.0, 17, 0, 5.5, 0, .2, T); sh.focus(0, 0, 4);
    return { popups: P(T, 1.65, 'THE WHOLE TOWN!', '#ffd23a', .13, true), punch: 1.62, speed: .5 };
  } };
});
// 3 mystery – the robber hiding in an alley, little notes leaking out of his mouth
S(2.6, 4.6, () => {
  const sh = makeShell({ sky: 0x141a3a, fog: [30, 120], sun: .6, hemi: .7, shadowSize: 20 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x2d3040);
  building(scene, -9, -2, 8, 18, 16, 0x4a4f78); building(scene, 9, -2, 8, 18, 16, 0x5a4a78); const r = robber('neutral'); r.g.position.set(0, 0, 3); scene.add(r.g); const ns = notes(scene, 8, 1.0);
  const sl = new THREE.SpotLight(0xffe7a0, 300, 40, .5, .6); sl.position.set(0, 16, 10); sl.target = r.g; scene.add(sl);
  return { ...sh, update(T) {
    idlePose(r, T, .2); r.head.rotation.y = Math.sin(T * 3) * .5; r.setFace(T > 3.9 ? 'shock' : 'neutral'); ns(T, 0, 6.5, 3.8, .8, 2, 4, T > 3.3);
    const c = ease(seg(T, 2.6, 4.6)); look(camera, lerp(3, 1.5, c), lerp(4, 6.3, c), lerp(18, 12, c), 0, 5.5, 3, 0, T); sh.focus(0, 0, 3);
    return { popups: P(T, 3.3, 'WHAT GAVE HIM AWAY?', '#ff2d55', .13, true), punch: 2.62, vignette: .55 };
  } };
});
// 4 In a town where you have to sing instead of talking – crane over a singing town
S(4.6, 7.3, () => {
  const { sh, scene } = dayTown({ seed: 4 }); const camera = sh.camera; const ns = notes(scene, 26, 2.2);
  const ppl = [0, 1, 2, 3, 4].map(i => { const c = randomChar('shock'); c.g.position.set(-12 + i * 6, 0, 8 + (i % 2) * 3); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { singPose(c, T + i); }); ns(T, 0, 4, 6, 1.4, 16, 14);
    const sw = T > 6.0; const k = ease(seg(T, sw ? 6.0 : 4.6, sw ? 7.3 : 6.0));
    if (!sw) look(camera, 0, lerp(30, 12, k), lerp(46, 34, k), 0, 4, 6, 0, T); else look(camera, lerp(-8, -5, k), 4, lerp(20, 16, k), 0, 5.5, 8, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 4.7, 'IN A TOWN...', '#ffffff', .13, true, 1.0).concat(P(T, 5.7, 'SING, DON\'T TALK!', '#ff4f9a', .13, true)), punch: sw ? 6.0 : 4.62 };
  } };
});
// 5 the bus driver sings every stop
S(7.3, 9.3, () => {
  const { sh, scene } = dayTown({ seed: 5 }); const camera = sh.camera; const bus = new THREE.Group(); scene.add(bus); vehicle(bus, 0xf2c230, 14, true);
  const d = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, hair: 'cap', capColor: 0x1f3a8a, mustache: true, face: 'shock' }); d.g.position.set(.9, 1.6, 2.0); d.g.scale.setScalar(.8); d.legL.visible = d.legR.visible = false; bus.add(d.g); const ns = notes(scene, 12, 1.4);
  const st = sign('BUS STOP', 4, 1.2, '#2f7bd8', '#ffffff'); st.position.set(8, 5.5, 20); scene.add(st); box(scene, .25, 5, .25, 0x777777, 8, 2.5, 20, .05);
  return { ...sh, update(T) {
    const x = -10 + (T - 7.3) * 6; bus.position.set(x, Math.abs(Math.sin(T * 9)) * .08, 14); singPose(d, T); d.armR.rotation.z = 2.4; ns(T, x + 6.5, 5, 17, 1, 3, 6);
    const k = ease(seg(T, 7.3, 9.3)); look(camera, x + lerp(14, 10, k), 4, 32, x + 4, 4.5, 14, 0, T); sh.focus(x, 0, 14);
    return { popups: P(T, 7.5, 'NEXT STOOOP!', '#ffd23a', .13, true), punch: 7.32 };
  } };
});
// 6 the doctor sings your bad news
S(9.3, 11.0, () => {
  const sh = makeShell({ sky: 0xdff3ff, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 16 }); const { scene } = sh; const camera = sh.camera; room(scene, 26, 20, 14, 0xd8f0ea, M(0xbfe0e8));
  const d = doctor('shock'); d.g.position.set(-3, 0, 2); d.g.rotation.y = .5; scene.add(d.g); const p = randomChar('shock'); p.g.position.set(4, 1.6, 1); p.g.rotation.y = -.6; scene.add(p.g); box(scene, 7, 1.6, 3.5, 0xffffff, 4.5, .8, 0, .2);
  box(p.legR, 1.2, 1.8, 1.2, 0xffffff, 0, -.9, 0, .2); picture(scene, 0, 8, -9.9, 6, 4, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 171); g.strokeStyle = '#e53935'; g.lineWidth = 18; g.beginPath(); g.moveTo(128, 30); g.lineTo(128, 140); g.moveTo(73, 85); g.lineTo(183, 85); g.stroke(); });
  const ns = notes(scene, 10, 1.2);
  return { ...sh, update(T) {
    singPose(d, T); d.armR.rotation.z = 2.4; flailPose(p, T, .4); p.legL.rotation.x = p.legR.rotation.x = -1.4; ns(T, -3, 6.5, 3, 1, 3, 5);
    const k = ease(seg(T, 9.3, 11)); look(camera, lerp(-2, 2, k), 6, lerp(19, 16, k), 0, 4.5, 1, 0, T); sh.focus(0, 0, 1);
    return { popups: P(T, 9.5, 'DOCTOR', '#4fc3ff', .13, true, .75).concat(P(T, 10.2, 'BAD NEWS!', '#ff2d55', .13, true)), punch: 9.32 };
  } };
});
// 7 teachers sing the math test
S(11.0, 12.4, () => {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.6, hemi: 1.3, shadowSize: 16 }); const { scene } = sh; const camera = sh.camera; room(scene, 30, 22, 14, 0xffe3b3, M(0xc98d5a));
  picture(scene, 0, 8, -10.9, 14, 6, g => { g.fillStyle = '#1f4d3a'; g.fillRect(0, 0, 256, 110); g.fillStyle = '#fff'; g.font = `700 44px ${FONT}`; g.textAlign = 'center'; g.fillText('MATH TEST', 128, 45); g.fillText('7 x 8 = ?', 128, 92); });
  const t = makeChar({ skin: SKINS.light, shirt: 0x8e44ad, pants: 0x2b2b2b, hair: 'bun', hairColor: 0x5a3825, glasses: true, face: 'shock' }); t.g.position.set(-6, 0, -5); t.g.rotation.y = .4; scene.add(t.g);
  const kids = []; for (let i = 0; i < 6; i++) { const x = -6 + (i % 3) * 6, z = 2 + Math.floor(i / 3) * 5; box(scene, 3.5, 2.6, 2.2, 0xd9a05b, x, 1.3, z - 1.6, .1); const c = randomChar('tired'); c.g.position.set(x, 0, z); c.g.rotation.y = Math.PI; c.g.scale.setScalar(.75); scene.add(c.g); kids.push(c); }
  const ns = notes(scene, 10, 1.2);
  return { ...sh, update(T) {
    singPose(t, T); t.armR.rotation.z = 2.6; kids.forEach((c, i) => { idlePose(c, T + i, .3); c.head.rotation.z = Math.sin(T * 3 + i) * .2; }); ns(T, -6, 6.5, -4, 1, 3, 5);
    const k = ease(seg(T, 11, 12.4)); look(camera, lerp(4, 1, k), 7, lerp(20, 17, k), -2, 5, -3, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 11.2, 'MATH TEST!', '#ffd23a', .13, true), punch: 11.02 };
  } };
});
// 8 the police sing "you're under arrest" in perfect harmony
S(12.4, 15.8, () => {
  const { sh, scene } = dayTown({ seed: 8 }); const camera = sh.camera; const cops = [-4, 0, 4].map(x => { const c = cop('shock'); c.g.position.set(x, 0, 10); scene.add(c.g); return c; });
  const th = makeChar({ skin: SKINS.tan, shirt: 0x34495e, pants: 0x2b2b2b, hair: 'spiky', hairColor: 0x111111, face: 'tired' }); th.g.position.set(7.5, 0, 12); th.g.rotation.y = -.5; scene.add(th.g); const cuff = box(th.torso, 1.2, .3, .3, 0xbbbbbb, 0, -.9, -.7, .1);
  const ns = notes(scene, 16, 1.5); const car = new THREE.Group(); scene.add(car); vehicle(car, 0x2850b8, 10); car.position.set(-10, 0, 3); box(car, 1.5, .5, 1, 0xff2020, -.4, 4.6, 0, .1);
  return { ...sh, update(T) {
    cops.forEach((c, i) => { singPose(c, T); c.armL.rotation.z = -1.0 + Math.sin(T * 5 + i) * .2; c.g.rotation.z = Math.sin(T * 4) * .08; }); th.armL.rotation.x = th.armR.rotation.x = .3; th.armL.rotation.z = .3; th.armR.rotation.z = -.3; th.head.rotation.x = .2; ns(T, 0, 6.5, 10, 1.1, 7, 7);
    const sw = T > 14.2; const k = ease(seg(T, sw ? 14.2 : 12.4, sw ? 15.8 : 14.2));
    if (!sw) look(camera, lerp(-10, -6, k), 5, lerp(26, 24, k), 0, 4.5, 11, 0, T); else look(camera, lerp(2, 0, k), 4.5, lerp(26, 22, k), 0, 5.2, 10, 0, T); sh.focus(0, 0, 10);
    return { popups: P(T, 13.2, 'YOU\'RE UNDER ARREST', '#4fc3ff', .13, true, 1.3).concat(P(T, 14.6, 'IN HARMONY!', '#ff4f9a', .13, true)), punch: sw ? 14.2 : 12.42 };
  } };
});
// 9 CTA comment – a girl sings into a microphone and points at the viewer
S(15.8, 18.2, () => {
  const { sh, scene } = dayTown({ seed: 9 }); const camera = sh.camera; const gi = makeChar({ skin: SKINS.brown, shirt: 0xff5fa2, pants: 0x3b5bdb, hair: 'long', hairColor: 0x111111, face: 'shock' }); gi.g.position.set(0, 0, 8); scene.add(gi.g);
  const mic = new THREE.Group(); mic.position.set(0, -2.1, .4); gi.armL.add(mic); box(mic, .3, 1.3, .3, 0x222222, 0, -.2, 0, .1); const mh = new THREE.Mesh(new THREE.SphereGeometry(.4, 12, 10), M(0x999999, { metalness: .6 })); mh.position.y = .6; mic.add(mh);
  const ns = notes(scene, 14, 1.3);
  return { ...sh, update(T) {
    pointPose(gi, T); gi.armL.rotation.x = -1.7; gi.armL.rotation.z = .5; gi.g.rotation.z = Math.sin(T * 4) * .04; ns(T, 0, 6.5, 8.5, 1, 6, 6);
    const k = ease(seg(T, 15.8, 18.2)); look(camera, lerp(-3, 2, k), 6.2, lerp(21, 18, k), 0, 4.0, 8, 0, T); sh.focus(0, 0, 8);
    return { cta: { kind: 'comment', t0: 15.84, text: 'COMMENT "SING"', sub: 'would you love this town?' }, popups: P(T, 16.15, 'SING!', '#ff4f9a', .13, true), punch: 15.82 };
  } };
});
// 10 Felix – the worst singer in town
S(18.2, 20.6, () => {
  const { sh, scene } = dayTown({ seed: 10 }); const camera = sh.camera; const f = felix('happy'); f.g.position.set(0, 0, 8); scene.add(f.g); const ppl = [-6, 6].map(x => { const c = randomChar('neutral'); c.g.position.set(x, 0, 5); c.g.rotation.y = x > 0 ? -.6 : .6; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    idlePose(f, T, .4); f.armR.rotation.z = 2.5 + Math.sin(T * 10) * .2; f.setFace(T > 19.3 ? 'grin' : 'happy'); ppl.forEach((c, i) => { idlePose(c, T + i, .3); c.setFace(T > 19.3 ? 'shock' : 'neutral'); });
    const sw = T > 19.3; const k = ease(seg(T, sw ? 19.3 : 18.2, sw ? 20.6 : 19.3));
    if (!sw) look(camera, lerp(4, 2, k), 6, lerp(20, 16, k), 0, 4.5, 8, 0, T); else look(camera, lerp(-12, -9, k), 5, 24, 0, 5, 7, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 18.4, 'FELIX', '#ffc83d', .13, true, .9).concat(P(T, 19.3, 'WORST SINGER!', '#ff2d55', .13, true)), punch: sw ? 19.3 : 18.22 };
  } };
});
// 11 he opens his mouth – shockwave, windows crack
S(20.6, 23.2, () => {
  const { sh, scene } = dayTown({ seed: 11, back: false }); const camera = sh.camera; const gs = glassStreet(scene, 4, -4, 2); const f = felix('shock'); f.g.position.set(0, 0, 10); scene.add(f.g); const rg = rings(scene, 5); const sd = shards(scene, 50, gs.origins);
  return { ...sh, update(T) {
    const on = T > 21.3; if (on) bigSing(f, T); else idlePose(f, T, .3); f.setFace(on ? 'shock' : 'happy'); rg(T, 0, 6.6, 11, 0, on, 1.8, 18); gs.break(T > 22.3); sd(T > 22.3 ? T - 22.3 : -1);
    const sw = T > 22.2; const k = ease(seg(T, sw ? 22.2 : 20.6, sw ? 23.2 : 22.2));
    if (!sw) look(camera, lerp(3, 1.5, k), 6.2, lerp(18, 14, k), 0, 5.6, 10, on ? .12 : 0, T); else look(camera, 0, 9, 40, 0, 8, 0, shake(T, 22.3, .7), T); sh.focus(0, 0, 4);
    return { popups: P(T, 21.3, 'LAAAA!', '#ffd23a', .13, true, .9).concat(P(T, 22.3, 'CRACK!', '#4fc3ff', .13, true)), punch: sw ? 22.3 : 20.62 };
  } };
});
// 12 so he never says a word – hands over his mouth, sad
S(23.2, 25.0, () => {
  const { sh, scene } = dayTown({ seed: 12 }); const camera = sh.camera; const f = felix('tired'); f.g.position.set(0, 0, 8); scene.add(f.g); bench(scene, 0, 6.4);
  return { ...sh, update(T) {
    mouthPose(f, T); f.head.rotation.x = .15;
    const k = ease(seg(T, 23.2, 25)); look(camera, lerp(-2, 1, k), 5.8, lerp(15, 12.5, k), 0, 5.8, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 23.4, 'NOT ONE WORD...', '#ffffff', .13, true), punch: 23.22, vignette: .3 };
  } };
});
// 13 one night – a masked man sneaks into the Golden Bank
S(25.0, 28.3, () => {
  const { sh, scene } = nightTown({ seed: 13, back: false }); const camera = sh.camera; const bk = bank(scene, 0, -6); const r = robber('grin', false); scene.add(r.g);
  return { ...sh, update(T) {
    const u = seg(T, 25, 28.3); r.g.position.set(lerp(-16, -.5, u), 0, lerp(12, 1.5, u)); r.g.rotation.y = Math.atan2(15.5, -10.5) * 0 + 2.2; sneakPose(r, T); r.g.visible = u < .98;
    const sw = T > 26.6; const k = ease(seg(T, sw ? 26.6 : 25, sw ? 28.3 : 26.6));
    if (!sw) look(camera, lerp(-6, 2, k), lerp(28, 14, k), lerp(48, 40, k), 0, 6, -2, 0, T); else look(camera, lerp(-20, -16, k), 3, lerp(18, 16, k), -6, 4, 6, 0, T); sh.focus(-4, 0, 4);
    return { popups: P(T, 25.1, 'ONE NIGHT...', '#ffffff', .13, true, 1.5).concat(P(T, 26.8, 'BLACK MASK!', '#ff2d55', .13, true, 1.3)).concat(P(T, 28.15, 'GOLDEN BANK', '#ffd23a', .13, true)), punch: sw ? 26.6 : 25.02, vignette: .45 };
  } };
});
// 14 inside the vault – humming very quietly
S(28.3, 30.7, () => {
  const sh = makeShell({ sky: 0x141a2a, fog: null, sun: .7, hemi: .6, shadowSize: 16 }); const { scene } = sh; const camera = sh.camera; room(scene, 24, 20, 12, 0x5a5f6a, M(0x3d4150));
  const vd = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, .8, 32), M(0x9aa0a8, { metalness: .7, roughness: .3 })); vd.rotation.x = Math.PI / 2; vd.position.set(-7, 5, -9.4); scene.add(vd);
  const g = GOLD(); for (let i = 0; i < 24; i++) box(scene, 1.6, .7, .8, g, 2 + (i % 6) * 1.7, .35 + Math.floor(i / 6) * .7, -6 + (Math.floor(i / 6) % 2) * .4, .08);
  const r = robber('grin'); r.g.position.set(-1, 0, 2); r.g.rotation.y = .5; scene.add(r.g); const ns = notes(scene, 6, .7); const fl = new THREE.SpotLight(0xfff3c4, 250, 30, .35, .5); fl.position.set(-1, 12, 6); fl.target.position.set(3, 0, -5); scene.add(fl); scene.add(fl.target);
  return { ...sh, update(T) {
    sneakPose(r, T); r.g.position.x = -1 + (T - 28.3) * .8; r.head.rotation.z = Math.sin(T * 4) * .15; ns(T, r.g.position.x + .4, 6.8, 2.8, .7, 1.2, 2.5);
    const k = ease(seg(T, 28.3, 30.7)); look(camera, lerp(5, 3, k), 6.5, lerp(16, 12, k), 0, 5, 1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 29.0, 'HMM HMM HMM...', '#b388ff', .13, true), punch: 28.32, vignette: .5 };
  } };
});
// 15 Felix sees him – he has to warn everybody (deep breath)
S(30.7, 33.4, () => {
  const { sh, scene } = nightTown({ seed: 15, back: false }); const camera = sh.camera; const bk = bank(scene, 4, -8); const f = felix('shock'); f.g.position.set(-8, 0, 14); f.g.rotation.y = Math.PI - .5; scene.add(f.g); const r = robber('grin'); r.g.position.set(4, 0, 2); r.g.rotation.y = .3; scene.add(r.g);
  return { ...sh, update(T) {
    const br = ease(seg(T, 32.4, 33.3)); idlePose(f, T, .2); f.torso.scale.set(1 + br * .25, 1 + br * .15, 1 + br * .4); f.head.rotation.x = -br * .3; f.armL.rotation.z = -br * .8; f.armR.rotation.z = br * .8; sneakPose(r, T);
    const sw = T > 32.3; const k = ease(seg(T, sw ? 32.3 : 30.7, sw ? 33.4 : 32.3));
    if (!sw) look(camera, lerp(-12, -11, k), 7.5, lerp(22, 20, k), 2, 4, 2, 0, T); else look(camera, -6.5, 6.2, lerp(6, 4.5, k), -8, 6, 14, 0, T); sh.focus(-2, 0, 8);
    return { popups: P(T, 30.8, 'FELIX SEES HIM!', '#ffc83d', .13, true, 1.5).concat(P(T, 32.4, 'DEEP BREATH...', '#4fc3ff', .13, true)), punch: sw ? 32.3 : 30.72, vignette: .35 };
  } };
});
// 16 he sings – a giant shockwave blasts down the street
S(33.4, 36.2, () => {
  const { sh, scene } = nightTown({ seed: 16 }); const camera = sh.camera; const f = felix('shock'); f.g.position.set(0, 0, 14); scene.add(f.g); const rg = rings(scene, 6, 0xfff3a0); const ns = notes(scene, 22, 2.2);
  const ppl = [-10, -6, 7, 11].map(x => { const c = randomChar('shock'); c.g.position.set(x, 0, 18); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    bigSing(f, T); rg(T, 0, 6.6, 14.8, 0, true, 2.0, 22); ns(T, 0, 7, 15, 1.4, 14, 10); ppl.forEach((c, i) => { earsPose(c, T + i); c.g.position.x += (c.g.position.x > 0 ? 1 : -1) * .02; });
    const sw = T > 34.9; const k = ease(seg(T, sw ? 34.9 : 33.4, sw ? 36.2 : 34.9));
    if (!sw) look(camera, lerp(2, 1, k), 5, lerp(26, 22, k), 0, 6.5, 14, .25, T); else look(camera, 0, 2, -8, 0, 7, 14, .35, T); sh.focus(0, 0, 14);
    return { popups: P(T, 33.45, 'LA LA LAAAA!', '#ffd23a', .13, true, 1.4).concat(P(T, 34.9, 'SO LOUD!', '#ff4f9a', .13, true)), punch: sw ? 34.9 : 33.42, speed: .5 };
  } };
});
// 17 every window on the whole street explodes
S(36.2, 38.2, () => {
  const { sh, scene } = nightTown({ seed: 17, back: false, lamps: false }); const camera = sh.camera; const gs = glassStreet(scene, 7, -4, 1); const sd = shards(scene, 160, gs.origins);
  return { ...sh, update(T) {
    const t = T - 37.1; gs.break(t > 0); sd(t > 0 ? t : -1);
    const k = ease(seg(T, 36.2, 38.2)); look(camera, lerp(-20, 10, k), 7, 50, lerp(-10, 6, k), 8, -2, shake(T, 37.1, .9, .8), T); sh.focus(0, 0, 0);
    return { popups: P(T, 37.1, 'KABOOM!', '#4fc3ff', .13, true), punch: t > 0 ? 37.1 : 36.22, speed: t > 0 ? .5 : 0 };
  } };
});
// 18 the alarms go off
S(38.2, 39.4, () => {
  const { sh, scene } = nightTown({ seed: 18, back: false }); const camera = sh.camera; const bk = bank(scene, 0, -6);
  return { ...sh, update(T) {
    bk.alarm(Math.sin(T * 25) > 0 ? 1 : .1);
    const k = ease(seg(T, 38.2, 39.4)); look(camera, lerp(-6, 6, k), 6, 36, 0, 10, -2, .12, T); sh.focus(0, 0, 0);
    return { popups: P(T, 38.4, 'ALARM!!', '#ff2d55', .13, true), punch: 38.22, vignette: .3 };
  } };
});
// 19 the robber grabs the money and runs
S(39.4, 41.6, () => {
  const { sh, scene } = nightTown({ seed: 19, back: false }); const camera = sh.camera; const bk = bank(scene, 0, -8); const r = robber('shock'); scene.add(r.g);
  return { ...sh, update(T) {
    bk.alarm(Math.sin(T * 25) > 0 ? 1 : .1); const u = seg(T, 39.6, 41.6); r.g.position.set(lerp(0, 14, u), 0, lerp(-2, 12, u)); r.g.rotation.y = .8; robberRun(r, T);
    const sw = T > 40.6; const k = ease(seg(T, sw ? 40.6 : 39.4, sw ? 41.6 : 40.6));
    if (!sw) look(camera, lerp(4, 6, k), 4, 18, 2, 5, 0, .08, T); else look(camera, r.g.position.x + 6, 4, r.g.position.z + 12, r.g.position.x, 4.5, r.g.position.z, .1, T); sh.focus(4, 0, 4);
    return { popups: P(T, 40.2, 'THE MONEY!', '#7dff6a', .13, true), punch: sw ? 40.6 : 39.42, speed: .4 };
  } };
});
// 20 police cars, grandmas and a marching band chase him through town
S(41.6, 45.0, () => {
  const { sh, scene } = nightTown({ seed: 20 }); const camera = sh.camera; const r = robber('shock'); scene.add(r.g); r.g.rotation.y = Math.PI / 2;
  const car = new THREE.Group(); scene.add(car); vehicle(car, 0x2850b8, 10); const lb = box(car, 1.6, .5, 1.2, M(0xff2020, { emissive: 0xff0000, emissiveIntensity: 2 }), -.4, 4.6, 0, .1);
  const gms = [0, 1, 2].map(() => { const c = grandma('angry'); c.g.rotation.y = Math.PI / 2; scene.add(c.g); return c; }); const band = [0, 1, 2, 3].map(i => { const c = bandMember(i); c.g.rotation.y = Math.PI / 2; scene.add(c.g); return c; }); const ns = notes(scene, 16, 1.6);
  return { ...sh, update(T) {
    const x = (T - 41.6) * 13; r.g.position.set(x, 0, 14); robberRun(r, T); car.position.set(x - 10, 0, 14); lb.material.emissive.setHex(Math.sin(T * 20) > 0 ? 0xff0000 : 0x0040ff);
    gms.forEach((c, i) => { c.g.position.set(x - 17 - i * 3, 0, 10.5 + i * 1.2); panicRun(c, T + i, 18); }); band.forEach((c, i) => { c.g.position.set(x - 27 - i * 3, 0, 12 + (i % 2) * 2.5); runPose(c, T * 14 + i, .8); }); ns(T, x - 30, 6, 13, 1.1, 6, 7);
    let cam; if (T < 42.3) cam = [x + 10, 4, 26, x - 6, 4, 14]; else if (T < 43.3) cam = [x - 14, 3, 24, x - 18, 5, 12]; else cam = [x - 22, 5, 28, x - 25, 5, 13];
    look(camera, cam[0], cam[1], cam[2], cam[3], cam[4], cam[5], .12, T); sh.focus(x - 10, 0, 14);
    return { popups: P(T, 41.65, 'POLICE!', '#4fc3ff', .13, true, .7).concat(P(T, 42.37, 'GRANDMAS!', '#b388ff', .13, true, .7)).concat(P(T, 43.07, 'MARCHING BAND!', '#ff2d55', .13, true)), punch: T > 43.3 ? 43.3 : T > 42.3 ? 42.3 : 41.62, speed: .8 };
  } };
});
// 21 CTA follow – Felix runs toward the camera and points, the chase behind him
S(45.0, 47.5, () => {
  const { sh, scene } = nightTown({ seed: 21, back: false }); const camera = sh.camera; for (let i = 0; i < 10; i++) building(scene, -56 + i * 12.5, -50, 11.5, 14 + (i * 5) % 10, 10, NIGHTC[(i + 2) % NIGHTC.length]); const f = felix('grin'); scene.add(f.g);
  const ch = [cop(), grandma(), bandMember(0)].map(c => { scene.add(c.g); return c; }); const ns = notes(scene, 10, 1.3);
  return { ...sh, update(T) {
    const z = 2 + (T - 45) * 6; f.g.position.set(0, 0, z); runPose(f, T * 14, 1); f.armR.rotation.x = -1.6; f.armR.rotation.z = 0; ch.forEach((c, i) => { c.g.position.set(-5 + i * 5, 0, z - 12 - i); panicRun(c, T + i, 15); }); ns(T, 0, 6, z - 12, 1, 7, 6);
    look(camera, 2, 5.5, z + 15, 0, 5, z, .08, T); sh.focus(0, 0, z);
    return { cta: { kind: 'follow', t0: 45.1, text: 'FOLLOW NOW!', sub: 'part 2 is even louder' }, popups: P(T, 46.74, 'LOUDER!', '#ffd23a', .13, true), punch: 45.02, speed: .4 };
  } };
});
// music shop interior builder
function musicShop(scene) {
  room(scene, 30, 24, 14, 0x6b3f5a, M(0x8d5a3b)); const instr = {};
  const pn = new THREE.Group(); pn.position.set(-8, 0, -6); scene.add(pn); box(pn, 7, 3.6, 3, 0x111111, 0, 1.8, 0, .2); box(pn, 6.4, .3, 1.2, 0xffffff, 0, 3.7, 1.2, .05); for (let i = 0; i < 9; i++) box(pn, .3, .32, .7, 0x111111, -2.8 + i * .7, 3.9, .9, .03);
  for (let i = 0; i < 4; i++) { const gtr = new THREE.Group(); gtr.position.set(-2 + i * 2.4, 6, -11.6); scene.add(gtr); box(gtr, 1.6, 2.2, .3, [0xe94b3c, 0x2f7bd8, 0xf2c230, 0x3dd16b][i], 0, 0, 0, .4); box(gtr, .3, 3, .2, 0x6d4c41, 0, 2.5, 0, .05); }
  const dr = new THREE.Group(); dr.position.set(8, 0, -5); scene.add(dr); [[0, 1.4, 1.6], [-2.4, 2.2, .9], [2.4, 2.2, .9]].forEach(([x, y, r]) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.2, 20), M(0xffffff)); d.position.set(x, y, 0); d.castShadow = true; dr.add(d); const rim = new THREE.Mesh(new THREE.CylinderGeometry(r + .05, r + .05, .5, 20), M(0xd62839)); rim.position.set(x, y, 0); dr.add(rim); });
  const sg = sign('MUSIC', 7, 1.6, '#ffd23a', '#6b3f5a'); sg.position.set(0, 11.5, -11.8); scene.add(sg);
  const tb = tuba(scene, 1); tb.position.set(1, 0, 1); instr.tuba = tb; return instr;
}
// 22 he hides in the music shop – total silence
S(47.5, 50.8, () => {
  const { sh, scene } = nightTown({ seed: 22, back: false }); const camera = sh.camera; const shop = new THREE.Group(); shop.position.set(0, 0, -4); scene.add(shop); box(shop, 18, 14, 10, 0x8e44ad, 0, 7, 0, .2); box(shop, 4, 6.5, .3, 0x3a1f4a, 0, 3.25, 5.1, .1); box(shop, 4.5, 3.5, .2, M(0xffe9a0, { emissive: 0xffd27a, emissiveIntensity: .6 }), -5.5, 5, 5.1, .05); box(shop, 4.5, 3.5, .2, M(0xffe9a0, { emissive: 0xffd27a, emissiveIntensity: .6 }), 5.5, 5, 5.1, .05);
  const sg = sign('MUSIC SHOP', 12, 2.4, '#ffd23a', '#6b3f5a'); sg.position.set(0, 11, 5.2); shop.add(sg); const r = robber('shock'); scene.add(r.g);
  const tb = tuba(scene, .5); tb.position.set(-5.5, 3.3, 0.4); tb.visible = false;
  return { ...sh, update(T) {
    const u = seg(T, 47.5, 48.9); r.g.position.set(lerp(14, 0, u), 0, lerp(16, 1.6, u)); r.g.rotation.y = -2.4; robberRun(r, T); r.g.visible = u < .98;
    const sw = T > 49.4; const k = ease(seg(T, sw ? 49.4 : 47.5, sw ? 50.8 : 49.4));
    if (!sw) look(camera, lerp(14, 8, k), 5, 34, 2, 6, 2, 0, T); else look(camera, lerp(0, 0, k), 6, lerp(26, 20, k), 0, 6, 0, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 48.6, 'MUSIC SHOP', '#ffd23a', .13, true, .9).concat(P(T, 49.6, 'TOTAL SILENCE...', '#ffffff', .13, true)), punch: sw ? 49.4 : 47.52, vignette: sw ? .55 : .2 };
  } };
});
// 23 whispering – inside, the tuba trembles; police listen at the window
S(50.8, 53.9, () => {
  const sh = makeShell({ sky: 0x1a1020, fog: null, sun: .5, hemi: .55, shadowSize: 18 }); const { scene } = sh; const camera = sh.camera; const ins = musicShop(scene);
  const sl = new THREE.SpotLight(0xbfd0ff, 260, 40, .45, .6); sl.position.set(6, 14, 12); sl.target = ins.tuba; scene.add(sl);
  const cops = [-3, 3].map(x => { const c = cop('neutral'); c.g.position.set(x, 0, 11.6); c.g.rotation.y = Math.PI; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    ins.tuba.rotation.z = T > 52.0 ? Math.sin(T * 30) * .025 : 0; cops.forEach((c, i) => { idlePose(c, T + i, .2); c.armR.rotation.z = 2.5; c.head.rotation.z = (i ? -1 : 1) * .25; });
    const sw = T > 52.4; const k = ease(seg(T, sw ? 52.4 : 50.8, sw ? 53.9 : 52.4));
    if (!sw) look(camera, lerp(8, 4, k), 7, lerp(9, 7, k), 1, 4, 1, 0, T); else look(camera, lerp(3, 2, k), 9, lerp(11, 9, k), 1, 6, 1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 51.0, 'SHHH...', '#ffffff', .13, true, 1.3).concat(P(T, 52.4, 'NOBODY STAYS QUIET...', '#b388ff', .13, true)), punch: sw ? 52.4 : 50.82, vignette: .6 };
  } };
});
// 24 he starts singing his whole escape plan – notes burst out of the tuba
S(53.9, 56.4, () => {
  const sh = makeShell({ sky: 0x1a1020, fog: null, sun: .7, hemi: .7, shadowSize: 18 }); const { scene } = sh; const camera = sh.camera; const ins = musicShop(scene); const ns = notes(scene, 22, 1.8); const rg = rings(scene, 4, 0xffd23a);
  const r = robber('shock', false); r.g.scale.setScalar(.8); r.g.position.set(1, 3.5, 1); scene.add(r.g);
  return { ...sh, update(T) {
    const on = T > 54.0; ins.tuba.rotation.z = on ? Math.sin(T * 24) * .06 : 0; ins.tuba.position.y = on ? Math.abs(Math.sin(T * 12)) * .4 : 0; ns(T, 1, 7.5, 1, 1.3, 7, 8, on); rg(T, 1, 7, 1, Math.PI / 2 * 0, on, 1.5, 8); rg && null;
    r.g.position.y = 3.2 + ins.tuba.position.y; r.head.rotation.z = Math.sin(T * 6) * .2; bigSing(r, T); r.g.visible = T > 55.3;
    const k = easeOut(seg(T, 53.9, 54.6)); look(camera, lerp(0, 3, k), lerp(4, 9.5, k), lerp(24, 13, k), 1, 6.5, 1, shake(T, 54.0, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 54.3, 'HE\'S SINGING!', '#ff2d55', .13, true), punch: 53.92, vignette: .35 };
  } };
});
// 25 "I'll hide in the tuba and leave at three!" – the police hear every word
S(56.4, 59.2, () => {
  const { sh, scene } = nightTown({ seed: 25, back: false }); const camera = sh.camera; const shop = new THREE.Group(); shop.position.set(0, 0, -4); scene.add(shop); box(shop, 18, 14, 10, 0x8e44ad, 0, 7, 0, .2); const sg = sign('MUSIC SHOP', 12, 2.4, '#ffd23a', '#6b3f5a'); sg.position.set(0, 11, 5.2); shop.add(sg);
  box(shop, 4.5, 3.5, .2, M(0xffe9a0, { emissive: 0xffd27a, emissiveIntensity: .8 }), 0, 5, 5.1, .05); const ns = notes(scene, 18, 1.6);
  const cops = [-4.5, -1.5, 1.5, 4.5].map((x, i) => { const c = cop('shock'); c.g.position.set(x, 0, 4); c.g.rotation.y = i < 2 ? .4 : -.4; scene.add(c.g); return c; }); const gm = grandma('grin'); gm.g.position.set(8, 0, 6); gm.g.rotation.y = -.8; scene.add(gm.g);
  return { ...sh, update(T) {
    ns(T, 0, 5, 1.5, 1.2, 6, 8); cops.forEach((c, i) => { idlePose(c, T + i, .2); c.armR.rotation.z = 2.5; c.setFace(T > 58.3 ? 'grin' : 'shock'); }); idlePose(gm, T, .3); gm.armR.rotation.x = -1.4;
    const sw = T > 57.9; const k = ease(seg(T, sw ? 57.9 : 56.4, sw ? 59.2 : 57.9));
    if (!sw) look(camera, lerp(-6, -3, k), 6, lerp(24, 20, k), 0, 5.5, 3, 0, T); else look(camera, lerp(6, 4, k), 5, lerp(14, 12, k), -1, 5.5, 4, 0, T); sh.focus(0, 0, 3);
    return { popups: P(T, 56.5, '"I\'LL HIDE IN THE TUBA..."', '#ffd23a', .13, true, 1.4).concat(P(T, 57.95, '"...LEAVE AT THREE!"', '#ff4f9a', .13, true)), punch: sw ? 57.9 : 56.42 };
  } };
});
// 26 the police open the tuba... and there he is!
S(59.2, 61.9, () => {
  const sh = makeShell({ sky: 0x2a1a30, fog: null, sun: 1.2, hemi: .95, shadowSize: 18 }); const { scene } = sh; const camera = sh.camera; const ins = musicShop(scene);
  const r = robber('shock'); scene.add(r.g); const cops = [-4, 5].map(x => { const c = cop('angry'); c.g.position.set(x, 0, 3); c.g.rotation.y = x < 0 ? .9 : -.9; scene.add(c.g); return c; }); const cf = confettiSystem(scene, 30, new THREE.Vector3(1, 7, 1), [0xffd23a, 0xffffff, 0xff4f9a]);
  return { ...sh, update(T) {
    const pop = easeOut(seg(T, 60.85, 61.25)); r.g.position.set(1, 1.5 + pop * 4.5, 1); r.g.visible = T > 60.85; flailPose(r, T); cf(T > 60.85 ? T - 60.85 : -1);
    cops.forEach((c, i) => { idlePose(c, T, .2); c.armL.rotation.x = c.armR.rotation.x = -1.6; c.armL.rotation.z = .3; c.armR.rotation.z = -.3; c.setFace(T > 60.9 ? 'grin' : 'angry'); });
    const k = ease(seg(T, 59.2, 60.8)); look(camera, lerp(-4, 0, k), lerp(5, 8.5, k), lerp(20, 19, k), 1, lerp(6.5, 8, k), 1, shake(T, 60.85, .4), T); sh.focus(0, 0, 1);
    return { popups: P(T, 59.4, 'OPEN IT!', '#4fc3ff', .13, true, 1.45).concat(P(T, 60.85, 'GOTCHA!', '#ff2d55', .13, true)), punch: T > 60.85 ? 60.85 : 59.22 };
  } };
});
// 27 Felix is the town hero – carried on shoulders, confetti
S(61.9, 64.9, () => {
  const { sh, scene } = dayTown({ seed: 27, sky: 0xffc9a0 }); const camera = sh.camera; const f = felix('grin'); scene.add(f.g); const md = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .12, 16), GOLD()); md.rotation.x = Math.PI / 2; md.position.set(0, .6, .6); f.torso.add(md);
  const crowd = []; for (let i = 0; i < 8; i++) { const c = (i % 3 === 0 ? grandma : randomChar)(i % 3 === 0 ? 'grin' : 'grin'); c.g.position.set(-10 + (i % 4) * 6.5, 0, 4 + Math.floor(i / 4) * 4); scene.add(c.g); crowd.push(c); } const lifters = [-1.2, 1.2].map(x => { const c = cop('grin'); c.g.position.set(x, 0, 9); scene.add(c.g); return c; });
  const cf = confettiSystem(scene, 60, new THREE.Vector3(0, 10, 8));
  return { ...sh, update(T) {
    f.g.position.set(0, 5.6 + Math.abs(Math.sin(T * 6)) * .5, 9); cheerPose(f, T); lifters.forEach(c => { idlePose(c, T, .2); c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; }); crowd.forEach((c, i) => cheerPose(c, T + i)); cf(((T - 61.9) % 2.5));
    const sw = T > 63.4; const k = ease(seg(T, sw ? 63.4 : 61.9, sw ? 64.9 : 63.4));
    if (!sw) look(camera, lerp(-6, 0, k), 6, lerp(30, 26, k), 0, 9, 8, 0, T); else look(camera, lerp(4, 2, k), 11, lerp(18, 15, k), 0, 10.5, 9, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 62.8, 'TOWN HERO!', '#ffd23a', .13, true), punch: sw ? 63.4 : 61.92 };
  } };
});
// 28 everybody begs him: please, never sing again!
S(64.9, 66.8, () => {
  const { sh, scene } = dayTown({ seed: 28, sky: 0xffc9a0, back: false }); for (let i = 0; i < 12; i++) building(scene, -70 + i * 12.5, -40, 11.5, 14 + (i * 5) % 10, 10, COLS[i % COLS.length]); const camera = sh.camera; const f = felix('grin'); f.g.position.set(0, 0, 8); scene.add(f.g);
  const crowd = []; for (let i = 0; i < 7; i++) { const c = (i % 2 ? grandma : cop)('shock'); const a = Math.PI - 1.1 + i * .37; c.g.position.set(Math.sin(a) * 7, 0, 8 + Math.cos(a) * 7); c.g.rotation.y = a + Math.PI; scene.add(c.g); crowd.push(c); }
  return { ...sh, update(T) {
    idlePose(f, T, .3); f.armR.rotation.z = 2.3; f.setFace(T > 66.0 ? 'shock' : 'grin'); crowd.forEach((c, i) => begPose(c, T + i));
    const k = ease(seg(T, 64.9, 66.8)); look(camera, lerp(-3, 3, k), lerp(11, 9, k), lerp(28, 24, k), 0, 3.5, 5, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 65.05, 'PLEASE...', '#ffffff', .13, true, .5).concat(P(T, 65.5, 'NEVER SING AGAIN!', '#ff2d55', .13, true)), punch: 64.92 };
  } };
});
// 29 end – robber singing sadly in the back of a police car, Felix waves
S(66.8, 70.0, () => {
  const { sh, scene } = dayTown({ seed: 29, sky: 0xffc9a0 }); const camera = sh.camera; const car = new THREE.Group(); scene.add(car); vehicle(car, 0x2850b8, 10); car.position.set(2, 0, 4); box(car, 1.5, .5, 1, 0xff2020, -.4, 4.6, 0, .1);
  const r = robber('tired', false); r.g.scale.setScalar(.75); r.g.position.set(1, 1.2, 4.6); scene.add(r.g); const f = felix('grin'); f.g.position.set(-7, 0, 9); scene.add(f.g); const ns = notes(scene, 8, 1.2);
  return { ...sh, update(T) {
    singPose(r, T, .6); r.setFace('tired'); idlePose(f, T, .3); f.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; ns(T, 1.5, 6, 5, 1, 2, 5);
    const u = ease(seg(T, 66.8, 70)); look(camera, lerp(-8, 4, u), 7, lerp(28, 26, u), -2, 5, 5, 0, T); sh.focus(0, 0, 5);
    return { endcard: T - 66.9, popups: P(T, 66.85, 'SINGING TOWN?', '#ff4f9a', .3, false, 3.2), punch: 66.82 };
  } };
});
