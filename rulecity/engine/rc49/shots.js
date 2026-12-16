// =====================================================================
// RC49 – In a town where the floor turns into lava every Monday at nine (mailman on stilts, grandma on the fridge, dogs on the ceiling fan; schoolboy Omar oversleeps at 8:59 and crosses town: bed, sofa, window, trash can, bus roof surfing over the lava, pizza box, trampoline, balloon over the fountain, pop, giant rubber duck, school gate at 9:00 – twist: the principal is stuck on the lamp post in his pajamas, even later than Omar; desk bridge). Timed to rc49/words.json (voice atempo 1.15)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem, room } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const arc = (a, b, h, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(Math.PI * clamp(u)) * h, lerp(a.z, b.z, u));

// ---------- characters ----------
function omar(f = 'determined') {
  const c = makeChar({ skin: SKINS.brown, shirt: 0x7ec8ff, sleeve: 0x7ec8ff, pants: 0x5aa0e0, hair: 'curly', hairColor: 0x111111, face: f, shoes: 0xffffff });
  [[-.5, 1.5], [.45, .7], [-.2, .4]].forEach(([x, y]) => box(c.hips, .3, .3, .06, 0xffe135, x, y, .52, .05));
  box(c.hips, 1.6, 1.8, .7, 0xe94b3c, 0, 1.1, -.85, .2); box(c.hips, 1.2, .6, .2, 0xc0392b, 0, .6, -1.25, .1);
  c.g.scale.setScalar(.8); return c;
}
function principal(f = 'shock') {
  const c = makeChar({ skin: SKINS.light, shirt: 0xfff1d6, sleeve: 0xfff1d6, tie: 0xe94b3c, pants: 0x9b6bd6, hair: 'nightcap', face: f, mustache: true, shoes: 0x8a5a35 });
  [0.4, 1.0, 1.6].forEach(y => box(c.hips, 2.04, .18, 1.04, 0x9b6bd6, 0, y, 0, .02));
  return c;
}
function mailman(f = 'grin') { const c = makeChar({ skin: SKINS.tan, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, mustache: true }); box(c.hips, .5, 1.4, 1.2, 0x8a5a35, -1.35, .4, 0, .15); [c.legL, c.legR].forEach(l => box(l, .4, 7, .4, 0xb5452f, 0, -5.4, 0, .05)); return c; }
function grandma(f = 'happy') { const c = makeChar({ skin: SKINS.pale, shirt: 0xff8fab, sleeve: 0xff8fab, dress: 0x9b6bd6, pants: 0x9b6bd6, hair: 'bun', hairColor: 0xdddddd, face: f, shoes: 0x6d4c41 }); return c; }
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % COLS.length], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function kid(f = 'grin', i = 0) { const c = townie(f, i + 2); c.g.scale.setScalar(.7); return c; }
function dog(parent, col = 0xc8894a) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 1.6, 1.2, 3, col, 0, 1.2, 0, .3); const h = new THREE.Group(); h.position.set(0, 1.9, 1.7); g.add(h); box(h, 1.3, 1.2, 1.3, col, 0, 0, 0, .3); box(h, .7, .5, .6, 0xf3d2b0, 0, -.2, .8, .15); box(h, .3, .25, .2, 0x111111, 0, 0, 1.12, .05);
  [-.35, .35].forEach(x => { box(h, .2, .2, .1, 0x111111, x, .25, .66, .03); box(h, .35, .9, .3, 0x6d4c41, x * 2, .3, -.1, .1); });
  [[-.5, 1], [.5, 1], [-.5, -1], [.5, -1]].forEach(([x, z]) => box(g, .4, .8, .4, col, x, .4, z, .1));
  const tail = box(g, .25, .25, 1.1, col, 0, 1.6, -1.8, .1); tail.rotation.x = .6;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData = { h, tail }; return g;
}

// ---------- poses ----------
function surfPose(c, T) { resetPose(c); c.armL.rotation.z = -1.4 + Math.sin(T * 5) * .15; c.armR.rotation.z = 1.4 - Math.sin(T * 5) * .15; c.legL.rotation.z = -.3; c.legR.rotation.z = .3; c.hips.position.y = 1.85 + Math.sin(T * 7) * .06; c.hips.rotation.z = Math.sin(T * 3) * .12; }
function jumpPose(c, k = 1) { resetPose(c); c.legL.rotation.x = -1.3 * k; c.legR.rotation.x = -.5 * k; c.armL.rotation.z = -2.5 * k; c.armR.rotation.z = 2.5 * k; c.head.rotation.x = -.2; }
function flailPose(c, T) { resetPose(c); c.armL.rotation.z = -2.3 - Math.sin(T * 20) * .5; c.armR.rotation.z = 2.3 + Math.sin(T * 20) * .5; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }
function hangPose(c, T) { resetPose(c); c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; c.legL.rotation.x = Math.sin(T * 6) * .5; c.legR.rotation.x = -Math.sin(T * 6) * .5; }
function hugPose(c, T) { resetPose(c); c.armL.rotation.x = -1.7; c.armR.rotation.x = -1.7; c.armL.rotation.z = .35; c.armR.rotation.z = -.35; c.legL.rotation.x = -.9 + Math.sin(T * 9) * .25; c.legR.rotation.x = -.3 - Math.sin(T * 9) * .25; }
function sitPose(c) { resetPose(c); c.legL.rotation.x = -HALF; c.legR.rotation.x = -HALF; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55; c.armR.rotation.z = -.1 + Math.sin(T * 8) * .05; }
function paddlePose(c, T) { sitPose(c); const s = Math.sin(T * 8); c.armL.rotation.x = -1.2 + s * .8; c.armR.rotation.x = -1.2 - s * .8; }

// ---------- props ----------
function lavaTex() {
  const t = canvasTex(256, 256, g => {
    const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#ff5a00'); gr.addColorStop(.5, '#ff8a00'); gr.addColorStop(1, '#ff4000'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    const r = rng(21); for (let i = 0; i < 26; i++) { g.fillStyle = r() < .5 ? 'rgba(255,230,80,.85)' : 'rgba(255,170,30,.8)'; g.beginPath(); g.ellipse(r() * 256, r() * 256, 8 + r() * 26, 5 + r() * 14, r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(120,20,0,.55)'; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 22, 4 + r() * 9, r() * 3, 0, 7); g.fill(); }
  }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function lavaPlane(scene, w = 1600, d = 1600, y = .05, rep = 90) {
  const t = lavaTex(); t.repeat.set(rep, rep * d / w);
  const mat = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .75, roughness: .6 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -HALF; m.position.y = y; m.receiveShadow = true; scene.add(m);
  return { m, mat, tick(T, k = 1) { t.offset.set(T * .03, Math.sin(T * .7) * .02); mat.emissiveIntensity = (.6 + Math.sin(T * 3) * .12) * k; } };
}
function bubbles(scene, n, cx, cz, spread = 30, s = 1) {
  const r = rng(n + 3); const bs = [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.6 * s, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffb020, emissive: 0xff6a00, emissiveIntensity: 1.2 })); scene.add(m); return { m, x: cx + (r() - .5) * spread * 2, z: cz + (r() - .5) * spread, p: r() * 3, sp: 1.2 + r() }; });
  return (T) => bs.forEach(b => { const u = ((T * b.sp + b.p) % 1.6) / 1.6; b.m.position.set(b.x, .1, b.z); b.m.scale.setScalar(u < .85 ? .3 + u * 1.2 : (1 - u) * 6); });
}
function lampPost(scene, x, z, h = 12) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, h, 10), M(0x222831)); p.position.y = h / 2; p.castShadow = true; g.add(p);
  box(g, 2.6, .25, .25, 0x222831, 1.1, h - .2, 0, .05); const l = new THREE.Mesh(new THREE.SphereGeometry(.7, 14, 10), M(0xffffff, { emissive: 0xfff2cc, emissiveIntensity: .6 })); l.position.set(2.3, h - .7, 0); g.add(l);
  box(g, .9, .5, .9, 0x222831, 0, .25, 0, .05); return g;
}
function trashCan(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const c = new THREE.Mesh(new THREE.CylinderGeometry(1.1, .95, 3, 14), M(0x7f8c8d)); c.position.y = 1.5; c.castShadow = true; g.add(c); const l = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, .25, 14), M(0x95a5a6)); l.position.y = 3.1; g.add(l); box(g, .6, .25, .25, 0x555555, 0, 3.35, 0, .05); return g; }
function trampoline(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const mat = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, .2, 24), M(0x111111)); mat.position.y = 2.2; g.add(mat); const ring = new THREE.Mesh(new THREE.TorusGeometry(3.6, .3, 8, 24), M(0x2f7bd8)); ring.rotation.x = HALF; ring.position.y = 2.25; g.add(ring); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; box(g, .25, 2.2, .25, 0x888888, Math.cos(a) * 3.4, 1.1, Math.sin(a) * 3.4, .04); } g.userData.mat = mat; return g; }
function fountain(parent, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.4, 1.8, 24), M(0xbfc4cc)); b.position.y = .9; b.castShadow = true; g.add(b); const w = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, .2, 24), M(0x4fc3ff, { emissive: 0x1a6aa0, emissiveIntensity: .3 })); w.position.y = 1.75; g.add(w); const col = new THREE.Mesh(new THREE.CylinderGeometry(.5, .8, 5, 12), M(0xbfc4cc)); col.position.y = 3; g.add(col); const sp = new THREE.Mesh(new THREE.ConeGeometry(2.2, 4, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0x9fe0ff, transparent: true, opacity: .6 })); sp.position.y = 6.5; sp.rotation.x = Math.PI; g.add(sp); g.userData.sp = sp; return g; }
function balloon(parent, col = 0xe8322c) { const g = new THREE.Group(); parent.add(g); const b = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 16), M(col, { roughness: .25 })); b.scale.y = 1.15; b.position.y = 6; b.castShadow = true; g.add(b); box(g, .4, .4, .4, col, 0, 3.4, 0, .1); box(g, .06, 3.4, .06, 0xffffff, 0, 1.7, 0, .01); g.userData.b = b; return g; }
function duck(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const Y = 0xffd71a; box(g, 4, 2.4, 6, Y, 0, 1.2, 0, .9); box(g, 2, 1.3, 2, Y, 0, 2.6, -2.6, .6); box(g, 2.8, 2.6, 2.6, Y, 0, 3.6, 2.2, .9); box(g, 1.6, .6, 1.4, 0xff8c1a, 0, 3.2, 3.9, .25); [-.8, .8].forEach(x => { box(g, .55, .55, .2, 0xffffff, x, 4.3, 3.5, .1); box(g, .3, .3, .1, 0x111111, x, 4.3, 3.62, .05); }); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
function pizzaBox(parent) { const g = new THREE.Group(); parent.add(g); box(g, 3, .4, 3, 0xd9b98a, 0, .2, 0, .03); const l = sign('PIZZA', 2.6, 2.6, '#d9b98a', '#c0392b', { border: '#c0392b' }); l.rotation.x = -HALF; l.position.y = .42; g.add(l); return g; }
function desk(parent, col = 0xc8894a) { const g = new THREE.Group(); parent.add(g); box(g, 4, .35, 2.6, col, 0, 2.1, 0, .05); [[-1.7, -1.1], [1.7, -1.1], [-1.7, 1.1], [1.7, 1.1]].forEach(([x, z]) => box(g, .25, 2, .25, 0x555555, x, 1, z, .03)); return g; }
function digital(text) { return sign(text, 3.2, 1.5, '#111111', '#ff3a3a', { border: '#333333' }); }
function clockFace() { return canvasTex(256, 256, g => { g.fillStyle = '#fff8dc'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#3a2a1a'; g.stroke(); g.fillStyle = '#3a2a1a'; g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(String(i), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); } }); }
function wallClock(parent, x, y, z, r = 3) {
  const fc = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshStandardMaterial({ map: clockFace(), emissive: 0xfff2b0, emissiveIntensity: .35 })); fc.position.set(x, y, z); parent.add(fc);
  const hh = new THREE.Group(); hh.position.set(x, y, z + .1); parent.add(hh); box(hh, r * .1, r * .55, .12, 0x1a1a1a, 0, r * .25, 0, .04);
  const mh = new THREE.Group(); mh.position.set(x, y, z + .2); parent.add(mh); box(mh, r * .07, r * .85, .12, 0x1a1a1a, 0, r * .4, 0, .04);
  return { set(min) { mh.rotation.z = -min / 60 * Math.PI * 2; hh.rotation.z = -(8 + min / 60) / 12 * Math.PI * 2; } };
}
function school(scene, x = 0, z = -26) {
  building(scene, x, z, 34, 16, 14, 0xe2725b, { trim: 0xffffff });
  const sg = sign('SCHOOL', 12, 3, '#ffd23a', '#c0392b', { border: '#c0392b' }); sg.position.set(x, 13.2, z + 7.15); scene.add(sg);
  const ck = wallClock(scene, x, 18.5, z + 2, 2.6); box(scene, 7, 7, 4, 0xe2725b, x, 18.5, z, .1); box(scene, 5.4, 1, 1, 0xffffff, x, 22, z, .05);
  box(scene, 14, 1.2, 6, 0xbfc4cc, x, .6, z + 10, .05); box(scene, 14, 1.2, 3, 0xbfc4cc, x, 1.8, z + 8.5, .05);
  [-6, 6].forEach(a => box(scene, .9, 7, .9, 0x2b2b2b, x + a, 3.5, z + 12.6, .05)); box(scene, 13, .6, .6, 0x2b2b2b, x, 7, z + 12.6, .05);
  for (let i = -5; i <= 5; i++) if (Math.abs(i) > 1) box(scene, .2, 5, .2, 0x2b2b2b, x + i * 1.1, 3.7, z + 12.6, .02);
  box(scene, 6, 5.2, .4, 0xb5452f, x, 4.2, z + 7.2, .05);
  return ck;
}

// ---------- sets ----------
function lavaTown(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xffc9a0, fog: o.fog ?? [120, 420], shadowSize: o.ss ?? 50, sun: 2.4, hemi: 1.25 }); const { scene } = sh;
  sh.camera.far = 900; sh.camera.updateProjectionMatrix();
  const lv = lavaPlane(scene); const r = rng(o.seed ?? 2);
  for (let i = -9; i <= 9; i++) { const x = i * 19; if (o.gap && Math.abs(x - o.gap) < 22) continue; building(scene, x, -34, 15, 12 + r() * 18, 14, COLS[(i + 18) % 8]); }
  if (o.near !== false) for (let i = -9; i <= 9; i++) building(scene, i * 19 + 8, o.nearZ ?? 40, 15, 10 + r() * 14, 14, COLS[(i + 21) % 8]);
  for (let i = -6; i <= 6; i++) lamp(scene, i * 16 + 5, -20);
  const bb = bubbles(scene, o.nb ?? 40, o.bx ?? 0, o.bz ?? 0, o.bs ?? 40);
  return { sh, scene, tick(T) { lv.tick(T); bb(T); } };
}
function indoor(o = {}) {
  const sh = makeShell({ sky: 0x2a2030, fog: null, shadowSize: 30, sun: 1.6, hemi: 1.3 }); const { scene } = sh;
  const fm = M(o.floor ?? 0x9a6b40, { roughness: .9 }); room(scene, 40, 34, o.h ?? 16, o.wall ?? 0xbfe3ff, fm);
  const lv = lavaPlane(scene, 40, 34, .08, 4); lv.m.visible = o.lava !== false;
  const win = box(scene, 8, 6, .3, 0x9fd6f7, o.winX ?? 10, 8, -16.9, .05); box(scene, 8.6, .5, .5, 0xffffff, o.winX ?? 10, 4.8, -16.8, .05);
  const pl = new THREE.PointLight(0xffa060, 0, 60); pl.position.set(0, 2, 0); scene.add(pl);
  const bb = bubbles(scene, 10, 0, 0, 14, .7);
  return { sh, scene, lv, pl, tick(T, k = 1) { lv.tick(T, k); lv.mat.opacity = 1; pl.intensity = 60 * k; if (lv.m.visible) bb(T); } };
}
function bedroom(o = {}) {
  const s = indoor({ wall: 0xbfe3ff, ...o }); const { scene } = s;
  box(scene, 5, 1.6, 8, 0x8a5a35, -6, .8, -9, .1); box(scene, 4.6, .6, 7.6, 0xffffff, -6, 1.9, -9, .2); box(scene, 4.6, .7, 5, 0x4f7fd9, -6, 2.35, -7.6, .2); box(scene, 3, .6, 1.6, 0xffffff, -6, 2.5, -12, .25); box(scene, 5, 4, .6, 0x8a5a35, -6, 2, -13.2, .1);
  box(scene, 2.4, 2.4, 2.4, 0x6d4c41, -10.5, 1.2, -12, .1); const dg = digital(o.time ?? '8:59'); dg.position.set(-10.5, 3.2, -11.2); dg.scale.setScalar(.7); scene.add(dg);
  box(scene, 9, 1.8, 3.6, 0x3fae6a, 4, .9, -4, .2); box(scene, 9, 2.6, 1, 0x3fae6a, 4, 2.2, -5.6, .2); [-.2, 8.2].forEach(x => box(scene, .9, 2.4, 3.6, 0x2f8f50, x, 1.6, -4, .2));
  const pz = sign('MONDAY', 6, 2, '#ffffff', '#e94b3c'); pz.position.set(-4, 10, -16.8); scene.add(pz);
  return s;
}

// ======================= SHOTS =======================
export const TOTAL = 65.2;
const BUSLEN = 13, ROOF = 5.6;
function bus(scene, col = 0xf2c230) { const b = vehicle(scene, col, BUSLEN, true); const sg = sign('SCHOOL BUS', 6, 1.2, '#f2c230', '#111111', { border: '#111' }); sg.position.set(0, 3.2, 1.86); b.add(sg); return b; }

// 1 HOOK – flash-forward: Omar surfing on a bus roof over a glowing river of lava
S(0, 1.74, () => {
  const { sh, scene, tick } = lavaTown({ ss: 40 }); const b = bus(scene); const c = omar('grin'); c.g.position.y = ROOF; c.g.rotation.y = 0; b.add(c.g);
  return { ...sh, update(T) {
    tick(T); const x = T * 14 - 10; b.position.set(x, 0, 0); b.rotation.z = Math.sin(T * 4) * .02; surfPose(c, T);
    const u = easeOut(seg(T, 0, 1.74)); look(sh.camera, x + lerp(14, 7, u), lerp(11, 9, u), lerp(20, 15, u), x, 5, 0, shake(T, 0, .6, .6), T); sh.focus(x, 0, 0);
    return { popups: P(T, .05, 'LAVA SURFING?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .6 };
  } };
});
// 2 This boy is surfing on a bus roof over a river of lava – side tracking shot, bubbles popping under the bus
S(1.74, 3.62, () => {
  const { sh, scene, tick } = lavaTown({ seed: 3, ss: 40, bx: 20 }); const b = bus(scene); const c = omar('grin'); c.g.position.y = ROOF; b.add(c.g);
  return { ...sh, update(T) {
    tick(T); const x = (T - 1.74) * 12; b.position.set(x, 0, 0); surfPose(c, T);
    const u = ease(seg(T, 1.74, 3.62)); look(sh.camera, x - 8 + u * 10, lerp(12, 9, u), 22, x, 6, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 1.76, 'BUS ROOF...', '#ffffff', .13, true, 1.1).concat(P(T, 2.89, 'OVER LAVA!', '#ff7a1a', .13, true)), punch: T > 2.85 ? 2.89 : 1.76, speed: .4 };
  } };
});
// 3 …and wait till you see who is stuck on that lamp post! – mystery legs dangling from a lamp post, face out of frame
S(3.62, 5.97, () => {
  const { sh, scene, tick } = lavaTown({ seed: 4, ss: 30, near: false }); lampPost(scene, 0, 0); const p = principal('shock'); p.g.position.set(0, 7.2, .95); p.g.rotation.y = Math.PI; scene.add(p.g);
  return { ...sh, update(T) {
    tick(T); hugPose(p, T); p.g.position.y = 7.2 - Math.max(0, Math.sin(T * 3)) * .3;
    const u = ease(seg(T, 3.62, 5.97)); look(sh.camera, lerp(-3, 2, u), 2.5, lerp(9, 7.5, u), 0, lerp(7.5, 8.6, u), 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 3.65, 'WAIT...', '#ffffff', .13, true, .95).concat(P(T, 4.59, 'WHO IS STUCK?!', '#ffd23a', .13, true)), punch: T > 4.55 ? 4.59 : 3.65, vignette: .45 };
  } };
});
// 4 In a town where… – aerial over the town, streets glowing
S(5.97, 7.41, () => {
  const { sh, scene, tick } = lavaTown({ seed: 5, ss: 90, nb: 60, bs: 60 }); const b = bus(scene);
  return { ...sh, update(T) {
    tick(T); b.position.set((T - 6) * 10 - 10, 0, 0);
    const u = ease(seg(T, 5.97, 7.41)); look(sh.camera, lerp(-70, -40, u), lerp(80, 55, u), lerp(90, 70, u), 0, 4, -6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.99, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 5.99 };
  } };
});
// 5 …the floor turns into lava every Monday at nine! – clock strikes 9 and a normal street melts into lava
S(7.41, 9.18, () => {
  const { sh, scene, tick } = lavaTown({ seed: 6, ss: 50, near: false }); const ck = school(scene, 0, -30);
  const st = patch(scene, 0, 0, 600, 600, 0x5a606b, .12); const ppl = [0, 1, 2, 3, 4].map(i => { const c = townie('shock', i); c.g.position.set(-10 + i * 5, 0, 6 - (i % 2) * 3); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    tick(T); const k = seg(T, 8.1, 8.6); st.visible = k < 1; st.material.opacity = 1 - k; st.material.transparent = true; ck.set(lerp(59.4, 60, seg(T, 7.5, 8.07)));
    ppl.forEach((c, i) => { if (T < 8.2) idlePose(c, T + i); else { jumpPose(c, 1); c.g.position.y = Math.abs(Math.sin((T + i * .2) * 6)) * 2.2; } });
    const u = ease(seg(T, 7.41, 9.18)); look(sh.camera, lerp(4, -3, u), lerp(14, 8, u), lerp(34, 28, u), 0, lerp(12, 5, u), -8, shake(T, 8.1, .35, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 7.41, 'FLOOR = LAVA!', '#ff7a1a', .13, true, .66).concat(P(T, 8.07, 'EVERY MONDAY 9:00!', '#ffd23a', .13, true)), punch: T > 8.05 ? 8.07 : 7.41 };
  } };
});
// 6 The mailman delivers letters on stilts – tall stilts walking through the lava
S(9.18, 11.30, () => {
  const { sh, scene, tick } = lavaTown({ seed: 7, ss: 30, near: false }); building(scene, 4, -8, 12, 16, 6, 0x4f7fd9); const box1 = box(scene, 1.6, 1.2, .6, 0xc0392b, -1.2, 9.5, -4.6, .1);
  const m = mailman('grin'); m.g.position.set(-2, 7, 0); scene.add(m.g); const env = box(m.armR, .9, .1, .6, 0xffffff, 0, -1.95, .2, .02);
  return { ...sh, update(T) {
    tick(T); const w = Math.sin(T * 5); m.legL.rotation.x = w * .25; m.legR.rotation.x = -w * .25; m.hips.rotation.z = w * .05; m.armR.rotation.x = -lerp(.2, 1.8, ease(seg(T, 9.6, 10.6))); m.g.position.x = -4 + (T - 9.18) * 1.2; m.g.rotation.y = -.5;
    const u = ease(seg(T, 9.18, 11.3)); look(sh.camera, lerp(10, 4, u), lerp(4, 9, u), lerp(26, 22, u), -1, lerp(7, 9, u), -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 9.36, 'THE MAILMAN...', '#ffffff', .13, true, 1.14).concat(P(T, 10.5, 'ON STILTS!', '#4fc3ff', .13, true)), punch: T > 10.45 ? 10.5 : 9.36 };
  } };
});
// 7 Grandma drinks her coffee on top of the fridge – kitchen with lava floor
S(11.30, 13.43, () => {
  const s = indoor({ wall: 0xfff1c8, h: 16 }); const { sh, scene } = s;
  box(scene, 4.2, 9, 3.6, 0xf4f4f4, 0, 4.5, -12, .25); box(scene, .2, 2.5, .3, 0x999999, 1.6, 6, -10.1, .05); box(scene, 12, 4, 3, 0xd9b98a, -9, 2, -14, .1);
  const g = grandma('happy'); g.g.position.set(0, 9 - 1.5 + .3, -12.5); scene.add(g.g); const mug = box(g.armR, .55, .65, .55, 0xffffff, 0, -1.95, .25, .1); const steam = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .7 })); scene.add(m); return m; });
  return { ...sh, update(T) {
    s.tick(T); sitPose(g); g.armR.rotation.x = -lerp(1.0, 2.1, (Math.sin(T * 2.4) + 1) / 2); g.armL.rotation.z = -.2; g.legL.rotation.x += Math.sin(T * 4) * .15; g.legR.rotation.x -= Math.sin(T * 4) * .15;
    g.g.updateMatrixWorld(true); const mp = g.armR.localToWorld(V(0, -1.9, .3)); steam.forEach((m, i) => { const a = (T * .8 + i / 3) % 1; m.position.set(mp.x + Math.sin(T * 3 + i) * .2, mp.y + .5 + a * 1.6, mp.z); m.material.opacity = .7 * (1 - a); });
    const u = ease(seg(T, 11.3, 13.43)); look(sh.camera, lerp(-6, 4, u), lerp(9, 11, u), lerp(6, 3, u), 0, 10.5, -12, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 11.32, 'GRANDMA...', '#ffffff', .13, true, 1.38).concat(P(T, 12.7, 'ON THE FRIDGE!', '#ff8fab', .13, true)), punch: T > 12.65 ? 12.7 : 11.32 };
  } };
});
// 8 Even the dogs sleep on the ceiling fan – two dogs spinning slowly on the fan
S(13.43, 15.40, () => {
  const s = indoor({ wall: 0x6fc4e8, h: 16 }); const { sh, scene } = s; box(scene, .3, 4.6, .3, 0x555555, 0, 13.7, -4, .05);
  const fan = new THREE.Group(); fan.position.set(0, 11.4, -4); scene.add(fan); box(fan, 1.6, .6, 1.6, 0xffffff, 0, 0, 0, .2); for (let i = 0; i < 4; i++) { const bl = box(fan, 7, .18, 1.6, 0x8a5a35, 3.8, 0, 0, .05); const gg = new THREE.Group(); gg.rotation.y = i * HALF; fan.add(gg); gg.add(bl); }
  const d1 = dog(fan, 0xc8894a); d1.position.set(4.2, .1, 0); d1.rotation.y = 0; d1.scale.setScalar(.85); const d2 = dog(fan, 0xf2f2f2); d2.position.set(-4.2, .1, 0); d2.rotation.y = 0; const fl = new THREE.PointLight(0xffe0b0, 160, 40); fl.position.set(2, 15, 6); scene.add(fl); d2.scale.setScalar(.85);
  const zs = [0, 1].map(() => { const z = sign('Z', 1, 1, '#ffffff', '#4f7fd9', { border: '#ffffff' }); scene.add(z); return z; });
  return { ...sh, update(T) {
    s.tick(T); fan.rotation.y = -.25 + Math.sin(T * 1.2) * .35; [d1, d2].forEach((d, i) => { d.userData.h.position.y = 1.5 + Math.sin(T * 2 + i) * .05; d.userData.tail.rotation.y = Math.sin(T * 6 + i) * .4; });
    fan.updateMatrixWorld(true); [d1, d2].forEach((d, i) => { const p = d.localToWorld(V(0, 3, 1.5)); const a = (T * .7 + i * .5) % 1; zs[i].position.set(p.x, p.y + a * 2, p.z); zs[i].lookAt(sh.camera.position); });
    const u = ease(seg(T, 13.43, 15.4)); look(sh.camera, lerp(-4, 4, u), 13.6, lerp(10, 8, u), 0, 11.4, -4, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 13.45, 'EVEN THE DOGS...', '#ffffff', .13, true, 1.05).concat(P(T, 14.5, 'ON THE FAN!', '#3dd16b', .13, true)), punch: T > 14.45 ? 14.5 : 13.45 };
  } };
});
// 9 But Omar overslept! – Omar snoring in bed, alarm blinking
S(15.40, 16.66, () => {
  const s = bedroom({ lava: false }); const { sh, scene } = s; const c = omar('sleep'); c.g.rotation.x = -HALF; c.g.position.set(-6, 2.9, -6.2); scene.add(c.g);
  return { ...sh, update(T) {
    s.tick(T, 0); resetPose(c); c.hips.position.y = 2 + Math.sin(T * 3) * .05;
    const u = ease(seg(T, 15.4, 16.66)); look(sh.camera, lerp(2, -1, u), lerp(9, 7.5, u), lerp(4, 1.5, u), -6, 2.6, -9.5, 0, T); sh.focus(-6, 0, -9);
    return { popups: P(T, 15.51, 'OMAR OVERSLEPT!', '#ffd23a', .13, true), punch: 15.51, vignette: .3 };
  } };
});
// 10 It's eight fifty-nine – close on the alarm clock, Omar sits up in shock
S(16.66, 18.20, () => {
  const s = bedroom({ lava: false }); const { sh, scene } = s; const c = omar('shock'); c.g.position.set(-6, 1.6, -11.0); scene.add(c.g);
  return { ...sh, update(T) {
    s.tick(T, 0); sitPose(c); c.armL.rotation.z = -1.1; c.armR.rotation.z = 1.1 + Math.sin(T * 20) * .2; c.hips.position.y = 2 + Math.abs(Math.sin(T * 10)) * .2;
    const u = ease(seg(T, 16.66, 18.2)); look(sh.camera, lerp(-9.6, -8.8, u), lerp(3.8, 4.6, u), lerp(-5.5, -1.5, u), lerp(-10.3, -8.5, u), lerp(3.2, 3.8, u), -11.2, shake(T, 16.9, .2, .5), T); sh.focus(-6, 0, -9);
    return { popups: P(T, 16.9, '8:59!!', '#ff3a3a', .13, true), punch: 16.9 };
  } };
});
// 11 …and his school is on the other side of town! – long aerial from the house to the far school
S(18.20, 19.69, () => {
  const { sh, scene, tick } = lavaTown({ seed: 11, ss: 120, gap: 140, nb: 70, bs: 100 }); school(scene, 140, -30); building(scene, -40, -10, 12, 9, 10, 0x9fd6f7);
  return { ...sh, update(T) {
    tick(T); const u = ease(seg(T, 18.2, 19.69)); look(sh.camera, lerp(-60, 60, u), lerp(40, 46, u), 80, lerp(-40, 140, u), 8, -20, 0, T); sh.focus(lerp(-40, 140, u), 0, 0);
    return { popups: P(T, 18.47, 'OTHER SIDE OF TOWN!', '#ffffff', .13, true), punch: 18.47 };
  } };
});
// 12 The floor starts to glow – bedroom floor turns into lava, Omar jumps onto the bed
S(19.69, 21.52, () => {
  const s = bedroom({}); const { sh, scene } = s; const c = omar('shock'); c.g.position.set(-6, 2.2, -9); scene.add(c.g);
  return { ...sh, update(T) {
    const k = seg(T, 19.8, 20.6); s.tick(T, k); s.lv.mat.transparent = true; s.lv.mat.opacity = k; s.lv.m.visible = k > 0;
    flailPose(c, T); c.g.position.y = 2.2 + Math.abs(Math.sin(T * 6)) * 1.2;
    const u = ease(seg(T, 19.69, 21.52)); look(sh.camera, lerp(6, 3, u), lerp(12, 9, u), lerp(10, 6, u), -5, lerp(1, 4, u), -8, shake(T, 20.59, .25, .5), T); sh.focus(-6, 0, -9);
    return { popups: P(T, 19.83, 'THE FLOOR...', '#ffffff', .13, true, .76).concat(P(T, 20.59, 'GLOWS!', '#ff7a1a', .13, true)), punch: T > 20.55 ? 20.59 : 19.83 };
  } };
});
// 13 CTA 1 – Comment "LAVA" if you would stay in bed! – Omar on the bed points at the viewer, lava bubbling below
S(21.52, 23.58, () => {
  const s = bedroom({}); const { sh, scene } = s; const c = omar('grin'); c.g.position.set(-6, 2.2, -8.5); c.g.rotation.y = .35; scene.add(c.g);
  return { ...sh, update(T) {
    s.tick(T); pointPose(c, T); c.g.position.y = 2.2 + Math.abs(Math.sin(T * 4)) * .3;
    const u = ease(seg(T, 21.52, 23.58)); look(sh.camera, lerp(-3, -4.5, u), 5.2, lerp(4, 2, u), -6, 4.6, -8.5, 0, T); sh.focus(-6, 0, -9);
    return { cta: { kind: 'comment', t0: 21.55, text: 'COMMENT "LAVA"', sub: 'would you stay in bed?' }, popups: P(T, 21.7, 'LAVA!', '#ff7a1a', .13, true), punch: 21.55 };
  } };
});
// 14 Omar jumps from his bed onto the sofa – big jump over the lava floor
S(23.58, 25.53, () => {
  const s = bedroom({}); const { sh, scene } = s; const c = omar('determined'); scene.add(c.g);
  const A = V(-6, 2.2, -8), B = V(4, 1.8, -3.6);
  return { ...sh, update(T) {
    s.tick(T); const u = ease(seg(T, 23.95, 24.95)); const p = arc(A, B, 5, u); c.g.position.copy(p); c.g.rotation.y = HALF * .6;
    if (u > 0 && u < 1) jumpPose(c); else if (u >= 1) { cheerPose(c, T); c.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .3; } else idlePose(c, T);
    const cu = ease(seg(T, 23.58, 25.53)); look(sh.camera, lerp(-8, 8, cu), 9, 18, lerp(-4, 3, cu), 5.5, -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 23.93, 'JUMP!', '#ffffff', .13, true, 1.1).concat(P(T, 25.04, 'SOFA!', '#3dd16b', .13, true)), punch: T > 25 ? 25.04 : 23.93, speed: u > 0 && u < 1 ? .5 : 0 };
  } };
});
// 15 …out the window, and onto a trash can – Omar flies out of the house onto a trash can in the lava street
S(25.53, 27.51, () => {
  const { sh, scene, tick } = lavaTown({ seed: 15, ss: 30, near: false }); building(scene, -6, -8, 14, 12, 8, 0x9fd6f7); box(scene, 4, 3.6, .4, 0x2a3040, -6, 7, -3.9, .05); const tc = trashCan(scene, 2, 4);
  const c = omar('determined'); scene.add(c.g); const A = V(-6, 6, -4), B = V(2, 3.25, 4);
  return { ...sh, update(T) {
    tick(T); const u = seg(T, 25.6, 26.7); const p = arc(A, B, 3.5, ease(u)); c.g.position.copy(p); c.g.rotation.y = .7;
    if (u < 1) jumpPose(c); else { surfPose(c, T); tc.rotation.z = Math.sin(T * 12) * .06 * Math.max(0, 1 - (T - 26.7)); }
    const cu = ease(seg(T, 25.53, 27.51)); look(sh.camera, lerp(14, 10, cu), lerp(5, 7, cu), lerp(22, 18, cu), lerp(-3, 1, cu), 5, 0, shake(T, 26.7, .25, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 25.88, 'WINDOW!', '#ffffff', .13, true, .76).concat(P(T, 26.64, 'TRASH CAN!', '#ffd23a', .13, true)), punch: T > 26.6 ? 26.64 : 25.88 };
  } };
});
// 16 He leaps onto the roof of the morning bus – bus arrives, Omar leaps from the trash can onto its roof
S(27.51, 29.43, () => {
  const { sh, scene, tick } = lavaTown({ seed: 16, ss: 40, near: false }); const tc = trashCan(scene, 0, 7); const b = bus(scene); const c = omar('determined'); scene.add(c.g);
  return { ...sh, update(T) {
    tick(T); const bx = lerp(-30, 6, ease(seg(T, 27.51, 28.7))) + Math.max(0, T - 28.7) * 6; b.position.set(bx, 0, 0);
    const u = seg(T, 27.7, 28.6); if (u <= 0) { idlePose(c, T); c.g.position.set(0, 3.35, 7); } else if (u < 1) { jumpPose(c); c.g.position.copy(arc(V(0, 3.35, 7), V(bx, ROOF, 0), 4, ease(u))); } else { surfPose(c, T); c.g.position.set(bx, ROOF, 0); }
    const cu = ease(seg(T, 27.51, 29.43)); look(sh.camera, lerp(-6, 8, cu), lerp(4, 9, cu), lerp(24, 22, cu), lerp(-4, 4, cu), 5, 2, shake(T, 28.6, .3, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 27.69, 'LEAP!', '#ffffff', .13, true, 1.25).concat(P(T, 28.94, 'BUS ROOF!', '#ffd23a', .13, true)), punch: T > 28.9 ? 28.94 : 27.69, speed: u > 0 && u < 1 ? .5 : 0 };
  } };
});
// 17 The bus drives right over the bubbling street! – low front tracking, lava splashing at the wheels
S(29.43, 31.79, () => {
  const { sh, scene, tick } = lavaTown({ seed: 17, ss: 40, nb: 80, bs: 60 }); const b = bus(scene); const c = omar('grin'); c.g.position.y = ROOF; b.add(c.g);
  const spl = [...Array(10)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.35, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffb020, emissive: 0xff6a00, emissiveIntensity: 1.2 })); scene.add(m); return m; });
  return { ...sh, update(T) {
    tick(T); const x = (T - 29.43) * 13; b.position.set(x, 0, 0); b.rotation.x = Math.sin(T * 9) * .015; surfPose(c, T);
    spl.forEach((m, i) => { const a = (T * 2 + i / 10) % 1; const wx = x + (i % 2 ? 4.9 : -4.9), wz = i % 4 < 2 ? 2.2 : -2.2; m.position.set(wx - a * 3, .3 + Math.sin(a * Math.PI) * 2, wz + (wz > 0 ? a : -a)); m.scale.setScalar(1 - a * .6); });
    const cu = ease(seg(T, 29.43, 31.79)); look(sh.camera, x + lerp(20, 12, cu), lerp(2, 3.5, cu), lerp(8, 12, cu), x, lerp(4, 7, cu), 0, .05, T); sh.focus(x, 0, 0);
    return { popups: P(T, 29.77, 'BUS SURFING!', '#ffffff', .13, true, 1.3).concat(P(T, 31.1, 'BUBBLING!', '#ff7a1a', .13, true)), punch: T > 31.05 ? 31.1 : 29.77, speed: .45 };
  } };
});
// 18 A car honks, a pizza box floats by – a car on lava honks, a pizza box drifts past Omar's feet
S(31.79, 33.90, () => {
  const { sh, scene, tick } = lavaTown({ seed: 18, ss: 40 }); const b = bus(scene); const c = omar('shock'); c.g.position.y = ROOF; b.add(c.g); const car = vehicle(scene, 0x2f7bd8, 8); const pz = pizzaBox(scene);
  return { ...sh, update(T) {
    tick(T); const x = (T - 31.79) * 12; b.position.set(x, 0, 0); surfPose(c, T); car.position.set(x + 6 + Math.max(0, T - 32.1) * 2, 0, 8); car.scale.y = 1 + (T > 32.14 && T < 32.6 ? Math.sin((T - 32.14) * 40) * .05 : 0);
    pz.position.set(x + 18 - (T - 31.79) * 8, .3, 4); pz.rotation.y = T;
    const cu = ease(seg(T, 31.79, 33.9)); look(sh.camera, x + lerp(4, 16, cu), lerp(10, 6, cu), lerp(26, 20, cu), x + lerp(5, 10, cu), lerp(3, 1, cu), 5, shake(T, 32.14, .15, .4), T); sh.focus(x + 6, 0, 4);
    return { popups: P(T, 32.14, 'HONK!', '#4fc3ff', .13, true, .83).concat(P(T, 32.97, 'PIZZA BOX!', '#ffd23a', .13, true)), punch: T > 32.9 ? 32.97 : 32.14 };
  } };
});
// 19 …and Omar jumps onto a trampo– – Omar launches off the bus toward the park
S(33.90, 35.69, () => {
  const { sh, scene, tick } = lavaTown({ seed: 19, ss: 40, near: false }); const b = bus(scene); const tr = trampoline(scene, 36, 14); tree(scene, 44, 8, 0x5bbf4a, 1.4); tree(scene, 28, 22, 0x5bbf4a, 1.3);
  const c = omar('determined'); scene.add(c.g);
  return { ...sh, update(T) {
    tick(T); const x = (T - 33.9) * 12 + 6; b.position.set(x, 0, 0);
    const u = seg(T, 34.3, 35.69); if (u <= 0) { surfPose(c, T); c.g.position.set(x, ROOF, 0); } else { jumpPose(c); c.g.position.copy(arc(V(10.8, ROOF, 0), V(36, 2.3 + 6 * (1 - u), 14), 9, ease(u) * .8)); c.g.rotation.y = HALF * .5; }
    const cu = ease(seg(T, 33.9, 35.69)); look(sh.camera, lerp(0, 18, cu), lerp(8, 12, cu), lerp(28, 34, cu), lerp(8, 28, cu), lerp(6, 9, cu), 6, 0, T); sh.focus(20, 0, 6);
    return { popups: P(T, 34.37, 'JUMP!', '#ffffff', .13, true), punch: 34.37, speed: u > 0 ? .6 : 0 };
  } };
});
// 20 …trampoline in the park – Omar lands on the trampoline, it sinks
S(35.69, 37.22, () => {
  const { sh, scene, tick } = lavaTown({ seed: 20, ss: 30, near: false }); const tr = trampoline(scene, 0, 0); tree(scene, 8, -6, 0x5bbf4a, 1.4); tree(scene, -9, -4, 0x5bbf4a, 1.3); fountain(scene, -2, -26);
  const c = omar('shock'); scene.add(c.g);
  return { ...sh, update(T) {
    tick(T); const u = seg(T, 35.69, 36.3); const y = lerp(9, 2.3, easeIn(u)); const dip = T > 36.3 ? Math.sin(seg(T, 36.3, 37.2) * Math.PI) * 1.3 : 0; c.g.position.set(0, y - dip, 0); tr.userData.mat.position.y = 2.2 - dip; tr.userData.mat.scale.y = 1;
    if (u < 1) jumpPose(c); else { resetPose(c); c.legL.rotation.x = -.5 * dip; c.legR.rotation.x = -.5 * dip; c.armL.rotation.z = -1; c.armR.rotation.z = 1; }
    const cu = ease(seg(T, 35.69, 37.22)); look(sh.camera, lerp(10, 7, cu), lerp(4, 3, cu), lerp(14, 11, cu), 0, 3.5, 0, shake(T, 36.3, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 35.71, 'TRAMPOLINE!', '#4fc3ff', .13, true), punch: 35.71 };
  } };
});
// 21 Boing! – Omar is launched sky-high, freeze-flash
S(37.22, 38.09, () => {
  const { sh, scene, tick } = lavaTown({ seed: 21, ss: 40, near: false }); const tr = trampoline(scene, 0, 0); fountain(scene, 0, -26); const c = omar('grin'); scene.add(c.g);
  return { ...sh, update(T) {
    tick(T); const u = easeOut(seg(T, 37.22, 38.09)); c.g.position.set(0, 2.3 + u * 22, 0); cheerPose(c, T); c.g.rotation.y = u * 6;
    look(sh.camera, 6, 1.5, 14, 0, lerp(4, 18, u), 0, shake(T, 37.22, .4, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 37.24, 'BOING!!', '#ff2d55', .13, true), punch: 37.24, speed: .8 };
  } };
});
// 22 He flies over the fountain… – high wide: Omar arcs over the fountain, steam rising off the lava
S(38.09, 39.44, () => {
  const { sh, scene, tick } = lavaTown({ seed: 22, ss: 50, near: false }); const f = fountain(scene, 0, -26); trampoline(scene, 0, 0); const c = omar('grin'); scene.add(c.g); const bl = balloon(scene); bl.position.set(0, 14, -52);
  return { ...sh, update(T) {
    tick(T); const u = seg(T, 38.09, 39.44); c.g.position.copy(arc(V(0, 24, -6), V(0, 20, -46), 6, u)); jumpPose(c); c.g.rotation.y = Math.PI; f.userData.sp.rotation.y = T * 3; bl.position.y = 14 + Math.sin(T * 2) * .5;
    const cu = ease(u); look(sh.camera, lerp(-46, -42, cu), lerp(12, 16, cu), lerp(-6, -24, cu), 0, 16, lerp(-20, -34, cu), 0, T); sh.focus(0, 0, -26);
    return { popups: P(T, 38.54, 'OVER THE FOUNTAIN!', '#4fc3ff', .13, true), punch: 38.54, speed: .5 };
  } };
});
// 23 …and grabs a big red balloon! – Omar catches the balloon string and swings under it
S(39.44, 40.84, () => {
  const { sh, scene, tick } = lavaTown({ seed: 23, ss: 40, near: false }); const bl = balloon(scene); const c = omar('grin'); scene.add(c.g);
  return { ...sh, update(T) {
    tick(T); const k = seg(T, 39.44, 39.9); const by = 18 + (T - 39.44) * .8; bl.position.set(0, by, 0);
    if (k < 1) { jumpPose(c); c.g.position.set(lerp(-6, 0, k), by - lerp(-1, 4.4, k), 0); } else { hangPose(c, T); c.g.position.set(Math.sin(T * 3) * .4, by - 4.4 + .0, 0); c.g.rotation.z = Math.sin(T * 3) * .08; }
    const cu = ease(seg(T, 39.44, 40.84)); look(sh.camera, lerp(8, 5, cu), by + lerp(-2, 0, cu), lerp(18, 15, cu), 0, by - 1, 0, shake(T, 39.9, .2, .3), T); sh.focus(0, by, 0);
    return { popups: P(T, 39.76, 'BIG RED BALLOON!', '#ff2d55', .13, true), punch: 39.76 };
  } };
});
// 24 CTA 2 – Follow now, part two is even crazier! – Omar dangles from the balloon high over the lava town
S(40.84, 43.11, () => {
  const { sh, scene, tick } = lavaTown({ seed: 24, ss: 60, nb: 60, bs: 60 }); const bl = balloon(scene); const c = omar('grin'); scene.add(c.g);
  return { ...sh, update(T) {
    tick(T); const by = 26 + (T - 40.84) * .6; bl.position.set((T - 40.84) * 2, by, 0); hangPose(c, T); c.g.position.set(bl.position.x, by - 4.4, 0); c.g.rotation.y = .3;
    const cu = ease(seg(T, 40.84, 43.11)); look(sh.camera, bl.position.x + lerp(-6, 4, cu), by + lerp(-6, -3, cu), lerp(16, 18, cu), bl.position.x, by - 1, 0, 0, T); sh.focus(bl.position.x, 0, 0);
    return { cta: { kind: 'follow', t0: 40.86, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 40.86 };
  } };
});
// 25 The balloon pops! – BANG, red pieces fly
S(43.11, 44.24, () => {
  const { sh, scene, tick } = lavaTown({ seed: 25, ss: 40, near: false }); const bl = balloon(scene); const c = omar('shock'); scene.add(c.g); bl.position.set(0, 26, 0);
  const bird = new THREE.Group(); scene.add(bird); box(bird, 1.2, .8, .8, 0x2b2b2b, 0, 0, 0, .2); box(bird, .5, .2, .4, 0xffa500, .8, 0, 0, .05); const wing = box(bird, .3, .1, 2, 0x444444, 0, .3, 0, .05);
  const bits = [...Array(10)].map((_, i) => { const m = box(scene, .6, .6, .1, 0xe8322c, 0, 0, 0, .05); return { m, v: V(Math.cos(i) * 6, 3 + Math.sin(i * 3) * 4, Math.sin(i) * 6) }; });
  return { ...sh, update(T) {
    tick(T); const popped = T > 43.55; bl.userData.b.visible = !popped; bird.position.set(lerp(-10, 0, seg(T, 43.11, 43.55)) + Math.max(0, T - 43.55) * 8, 32, 0); wing.rotation.x = Math.sin(T * 30) * .6;
    bits.forEach(b => { const a = T - 43.55; b.m.visible = popped; if (popped) { b.m.position.set(b.v.x * a, 32 + b.v.y * a - 6 * a * a, b.v.z * a); b.m.rotation.set(a * 9, a * 7, 0); } });
    const fy = popped ? -6 * (T - 43.55) ** 2 : 0; bl.position.y = 26 + fy; c.g.position.set(0, 21.6 + fy, 0); if (popped) flailPose(c, T); else hangPose(c, T);
    look(sh.camera, 5, 26 + fy * .5, 16, 0, 25 + fy * .6, 0, shake(T, 43.55, .6, .5), T); sh.focus(0, 20, 0);
    return { popups: P(T, 43.55, 'POP!!', '#ff2d55', .13, true), punch: 43.55, flash: T > 43.55 && T < 43.65 ? .5 : 0 };
  } };
});
// 26 Omar falls toward the lava… – top-down fall shot, lava rushing up
S(44.24, 45.77, () => {
  const { sh, scene, tick } = lavaTown({ seed: 26, ss: 40, near: false, nb: 50, bs: 20 }); const c = omar('shock'); scene.add(c.g);
  return { ...sh, update(T) {
    tick(T); const u = seg(T, 44.24, 45.77); const y = lerp(22, 6, easeIn(u)); c.g.position.set(0, y, 0); flailPose(c, T); c.g.rotation.x = -.6;
    look(sh.camera, 5, y + 5, 9, 0, y - 1, 0, .1, T); sh.focus(0, 0, 0);
    return { popups: P(T, 44.59, 'FALLING!', '#ff7a1a', .13, true), punch: 44.59, speed: .9, vignette: .4 };
  } };
});
// 27 …and lands on a giant rubber duck! – SPLASH on a giant duck floating in the lava
S(45.77, 47.79, () => {
  const { sh, scene, tick } = lavaTown({ seed: 27, ss: 40, near: false }); const d = duck(scene, 2.2); const c = omar('grin'); scene.add(c.g);
  return { ...sh, update(T) {
    tick(T); const bob = Math.sin(T * 3) * .25; const land = seg(T, 45.77, 46.2); d.position.set(0, -1.2 + bob - (T > 46.2 ? Math.sin(seg(T, 46.2, 46.9) * Math.PI) * .9 : 0), 0); d.rotation.z = Math.sin(T * 2) * .04;
    c.g.position.set(0, lerp(14, d.position.y + 5.3, easeIn(land)), -1); if (land < 1) flailPose(c, T); else { cheerPose(c, T); c.g.position.y = d.position.y + 5.3; }
    const cu = ease(seg(T, 45.77, 47.79)); look(sh.camera, lerp(18, 13, cu), lerp(9, 11, cu), lerp(-10, -14, cu), 0, 5, 0, shake(T, 46.2, .4, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 46.47, 'GIANT RUBBER DUCK!', '#ffd23a', .13, true), punch: 46.47 };
  } };
});
// 28 He paddles to the school gate – Omar paddles the duck toward the school
S(47.79, 49.18, () => {
  const { sh, scene, tick } = lavaTown({ seed: 28, ss: 50, near: false, bz: -6 }); school(scene, 0, -40); const d = duck(scene, 2.2); const c = omar('determined'); scene.add(c.g);
  return { ...sh, update(T) {
    tick(T); const z = lerp(14, 4, seg(T, 47.79, 49.18)); d.position.set(0, -1.2 + Math.sin(T * 3) * .25, z); d.rotation.y = Math.PI; c.g.position.set(0, d.position.y + 5.3 - 2 + .5, z + .5); c.g.rotation.y = Math.PI; paddlePose(c, T);
    const cu = ease(seg(T, 47.79, 49.18)); look(sh.camera, lerp(8, 4, cu), 13, z + 20, 0, 4, z - 14, 0, T); sh.focus(0, 0, z - 6);
    return { popups: P(T, 47.93, 'PADDLE!', '#ffffff', .13, true), punch: 47.93 };
  } };
});
// 29 Nine o'clock, he made it! – clock hits 9:00, Omar leaps onto the school steps and cheers
S(49.18, 51.06, () => {
  const { sh, scene, tick } = lavaTown({ seed: 29, ss: 40, near: false }); const ck = school(scene, 0, -26); const d = duck(scene, 2.2); d.position.set(10, -1.2, -7); const c = omar('grin'); scene.add(c.g);
  const cf = confettiSystem(scene, 50, V(0, 6, -16));
  return { ...sh, update(T) {
    tick(T); ck.set(lerp(59.5, 60, seg(T, 49.18, 49.4))); const u = seg(T, 49.3, 49.9); c.g.position.copy(arc(V(10, 4.1, -7), V(0, 2.4, -17), 4, ease(u))); if (u < 1) jumpPose(c); else cheerPose(c, T); c.g.rotation.y = 0; cf(T - 50.0);
    const cu = ease(seg(T, 49.18, 51.06)); look(sh.camera, lerp(-3, 1, cu), lerp(14, 5, cu), lerp(4, -3, cu), 0, lerp(16, 5, cu), -18, 0, T); sh.focus(0, 0, -18);
    return { popups: P(T, 49.2, '9:00!', '#ffd23a', .13, true, .8).concat(P(T, 50.02, 'MADE IT!', '#3dd16b', .13, true)), punch: T > 50 ? 50.02 : 49.2 };
  } };
});
// 30 But… where is the principal? – dramatic: Omar looks around the empty school door
S(51.06, 52.52, () => {
  const { sh, scene, tick } = lavaTown({ seed: 30, ss: 30, near: false }); school(scene, 0, -26); const c = omar('shock'); c.g.position.set(0, 2.4, -17); scene.add(c.g);
  return { ...sh, update(T) {
    tick(T); idlePose(c, T); c.head.rotation.y = Math.sin(T * 2.5) * .8; c.armR.rotation.z = .4;
    const cu = ease(seg(T, 51.06, 52.52)); look(sh.camera, lerp(3, 1.5, cu), 5.4, lerp(-5, -8.5, cu), 0, 5, -17, 0, T); sh.focus(0, 0, -18);
    return { popups: P(T, 51.06, 'BUT...', '#ffffff', .13, true, .8).concat(P(T, 51.86, 'THE PRINCIPAL?', '#ffd23a', .13, true)), punch: T > 51.8 ? 51.86 : 51.06, vignette: .55 };
  } };
});
// 31 He's stuck on the lamp post across the street – reveal: principal in pajamas hugging the lamp post
S(52.52, 54.96, () => {
  const { sh, scene, tick } = lavaTown({ seed: 31, ss: 30, near: false }); lampPost(scene, 0, 0); const p = principal('shock'); p.g.position.set(0, 7.2, .95); p.g.rotation.y = Math.PI; scene.add(p.g);
  return { ...sh, update(T) {
    tick(T); hugPose(p, T); p.head.rotation.y = Math.PI * .85 + Math.sin(T * 3) * .1;
    const cu = ease(seg(T, 52.52, 54.96)); look(sh.camera, lerp(-6, -9, cu), lerp(3, 11, cu), lerp(10, 5, cu), 0, lerp(8.5, 11, cu), 0, shake(T, 52.8, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 52.8, 'STUCK!', '#ff2d55', .13, true, .52).concat(P(T, 53.32, 'ON THE LAMP POST!', '#ffd23a', .13, true)), punch: T > 53.3 ? 53.32 : 52.8 };
  } };
});
// 32 He was even later than Omar! – close on the principal in pajamas and nightcap, sweating
S(54.96, 56.70, () => {
  const { sh, scene, tick } = lavaTown({ seed: 32, ss: 30, near: false }); lampPost(scene, 0, 0); const p = principal('shock'); p.g.position.set(0, 7.2, -.95); scene.add(p.g);
  return { ...sh, update(T) {
    tick(T); resetPose(p); p.armL.rotation.x = -1.7; p.armR.rotation.x = -1.2; p.armR.rotation.z = -.3; p.legL.rotation.x = -1.0 + Math.sin(T * 9) * .3; p.legR.rotation.x = -.4; p.head.rotation.y = 1.0;
    const cu = ease(seg(T, 54.96, 56.7)); look(sh.camera, lerp(11, 8.5, cu), 12.4, lerp(-4, -2.5, cu), 0, 11.8, -.95, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 55.1, 'EVEN LATER!', '#ffffff', .13, true, .88).concat(P(T, 55.98, 'IN PAJAMAS!', '#9b6bd6', .13, true)), punch: T > 55.95 ? 55.98 : 55.1 };
  } };
});
// 33 Now Omar has to save him with a bridge made of school desks – kids slide desks into a bridge across the lava
S(56.70, 59.64, () => {
  const { sh, scene, tick } = lavaTown({ seed: 33, ss: 50, near: false, bz: 0 }); school(scene, 0, -26); const lp = lampPost(scene, 8, 14); const p = principal('shock'); p.g.position.set(8, 7.2, 13.05); scene.add(p.g);
  const c = omar('determined'); scene.add(c.g); const ks = [0, 1, 2].map(i => { const k = kid('grin', i); k.g.position.set(-3 + i * 2.5, 2.4, -17); scene.add(k.g); return k; });
  const A = V(0, 0, -12), B = V(8, 0, 12); const ds = [...Array(6)].map((_, i) => { const d = desk(scene, COLS[i % 8]); d.position.copy(A.clone().lerp(B, (i + .5) / 6)); d.position.y = -.3; d.rotation.y = Math.atan2(B.x - A.x, B.z - A.z) + HALF; return d; });
  return { ...sh, update(T) {
    tick(T); hugPose(p, T); p.g.rotation.y = Math.PI; ks.forEach((k, i) => cheerPose(k, T + i * .3));
    ds.forEach((d, i) => { const k = easeOut(seg(T, 57.0 + i * .3, 57.35 + i * .3)); d.visible = k > 0; d.position.y = lerp(10, -.3, k); });
    const ou = seg(T, 58.6, 59.6); c.g.position.copy(A.clone().lerp(B, ou * .75)); c.g.position.y = 1.85 + Math.abs(Math.sin(T * 10)) * .2; c.g.rotation.y = Math.atan2(B.x - A.x, B.z - A.z); if (ou > 0) runPose(c, T * 14); else cheerPose(c, T);
    const cu = ease(seg(T, 56.7, 59.64)); look(sh.camera, lerp(-26, -22, cu), lerp(16, 12, cu), lerp(10, 18, cu), lerp(2, 6, cu), lerp(3, 5, cu), lerp(-2, 8, cu), 0, T); sh.focus(4, 0, 0);
    return { popups: P(T, 57.53, 'SAVE HIM!', '#ffffff', .13, true, .74).concat(P(T, 58.27, 'DESK BRIDGE!', '#ffd23a', .13, true)), punch: T > 58.2 ? 58.27 : 57.53 };
  } };
});
// 34 Would you jump or stay in bed? – Omar on the desk bridge turns to the viewer, shrugging
S(59.64, 61.25, () => {
  const { sh, scene, tick } = lavaTown({ seed: 34, ss: 30, near: false }); const d1 = desk(scene, 0xe8503f); d1.position.set(0, -.3, 0); const d2 = desk(scene, 0x4f7fd9); d2.position.set(0, -.3, -3); const c = omar('grin'); c.g.position.set(0, 1.85, 0); scene.add(c.g); lampPost(scene, 6, -14);
  return { ...sh, update(T) {
    tick(T); idlePose(c, T); c.armL.rotation.z = -1.0; c.armR.rotation.z = 1.0; c.armL.rotation.x = -.6; c.armR.rotation.x = -.6; c.head.rotation.z = Math.sin(T * 3) * .15;
    const cu = ease(seg(T, 59.64, 61.25)); look(sh.camera, lerp(3, 1, cu), 5.2, lerp(12, 9.5, cu), 0, 4.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 59.9, 'JUMP...', '#ff7a1a', .13, true, .48).concat(P(T, 60.38, 'OR STAY IN BED?', '#ffd23a', .13, true)), punch: T > 60.35 ? 60.38 : 59.9 };
  } };
});
// 35 Follow for part two! – wide: Omar leads the pajama principal over the desk bridge to school, confetti, end card
S(61.25, 65.2, () => {
  const { sh, scene, tick } = lavaTown({ seed: 35, ss: 60, near: false }); school(scene, 0, -26); const A = V(0, 0, -12), B = V(8, 0, 12);
  [...Array(6)].forEach((_, i) => { const d = desk(scene, COLS[i % 8]); d.position.copy(A.clone().lerp(B, (i + .5) / 6)); d.position.y = -.3; d.rotation.y = Math.atan2(B.x - A.x, B.z - A.z) + HALF; });
  lampPost(scene, 8, 14); const c = omar('grin'); scene.add(c.g); const p = principal('grin'); scene.add(p.g); const cf = confettiSystem(scene, 60, V(0, 8, -14));
  return { ...sh, update(T) {
    tick(T); const u = seg(T, 61.25, 64.5); const dir = Math.atan2(A.x - B.x, A.z - B.z);
    c.g.position.copy(B.clone().lerp(A, .25 + u * .6)); c.g.position.y = 1.85; c.g.rotation.y = dir; runPose(c, T * 10, .7);
    p.g.position.copy(B.clone().lerp(A, .12 + u * .6)); p.g.position.y = 1.85; p.g.rotation.y = dir; runPose(p, T * 10 + 1, .7); cf((T - 61.3) % 2.6);
    const cu = seg(T, 61.25, 65.2); look(sh.camera, lerp(-30, -24, cu), lerp(20, 26, cu), lerp(26, 34, cu), 3, 3, -2, 0, T); sh.focus(3, 0, 0);
    return { popups: P(T, 61.27, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.1), endcard: T - 62.3, punch: 61.27 };
  } };
});
