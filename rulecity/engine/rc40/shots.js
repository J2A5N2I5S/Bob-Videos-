// RC40 – In a town where every sneeze teleports you somewhere random (chef Rosa carries the royal wedding cake; pepper in her flour makes her sneeze into a volcano, a shark tank and onto the Moon; a last sneeze crashes her through the castle window onto the wedding table – twist: jealous rival Chef Gustav swapped the flour, sniffed his own pepper and is now stuck on the Moon). Timed to rc40/words.json (voice atempo 1.2)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, checkerTex } from '../kit.js';

export const TOTAL = 65.6;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- characters ----------
function chefHat(c, col = 0xffffff, tall = 1) {
  box(c.head, 1.42, .35, 1.42, col, 0, 1.45, 0, .1);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.8, .68, 1.0 * tall, 14), M(col)); t.position.y = 1.6 + .5 * tall; t.castShadow = true; c.head.add(t);
  const p = new THREE.Mesh(new THREE.SphereGeometry(.92, 14, 10), M(col)); p.position.y = 1.75 + tall; p.scale.y = .65; p.castShadow = true; c.head.add(p);
}
function rosa(f = 'happy') {
  const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, sleeve: 0xffffff, pants: 0x2b2b2b, hair: 'long', hairColor: 0x3a2212, face: f, shoes: 0x111111 });
  chefHat(c); box(c.hips, 1.8, 1.7, .15, 0xff5fa2, 0, .75, .55, .05); box(c.hips, .9, .3, .12, 0xe94b3c, 0, 1.85, .55, .03); return c;
}
function gustav(f = 'grin') {
  const c = makeChar({ skin: SKINS.pale, shirt: 0x5b2a86, sleeve: 0x5b2a86, pants: 0x111111, hair: 'bald', face: f, mustache: true, shoes: 0x111111 });
  chefHat(c, 0x1d1d24, 1.5); box(c.hips, 1.8, 1.7, .15, 0x111111, 0, .75, .55, .05); return c;
}
function grandpa(f = 'happy') { return makeChar({ skin: SKINS.pale, shirt: 0x95d5b2, sleeve: 0x95d5b2, pants: 0x6d4c41, hair: 'bald', mustache: true, glasses: true, face: f, shoes: 0x6d4c41 }); }
function mailman(f = 'happy') { const c = makeChar({ skin: SKINS.brown, shirt: 0x8ecae6, sleeve: 0x8ecae6, pants: 0x2b3a67, hair: 'cap', capColor: 0x2b3a67, face: f, mustache: true }); box(c.hips, .6, 1.4, 1.2, 0x6d4c41, -1.2, .5, 0, .1); return c; }
function baby(f = 'happy') { const c = makeChar({ skin: SKINS.light, shirt: 0x90e0ef, sleeve: 0x90e0ef, pants: 0x90e0ef, hair: 'bald', face: f, shoes: 0xffffff }); c.g.scale.setScalar(.5); box(c.head, .3, .3, .3, 0xf2c26b, 0, 1.45, 0, .1); return c; }
function queen(f = 'grin') {
  const c = makeChar({ skin: SKINS.light, shirt: 0x8e44ad, sleeve: 0x8e44ad, pants: 0x8e44ad, dress: 0x8e44ad, hair: 'long', hairColor: 0xe8e8e8, face: f, shoes: 0xffd23a });
  box(c.head, 1.2, .4, 1.2, M(0xffd23a, { metalness: .6, roughness: .3 }), 0, 1.7, 0, .05);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const k = new THREE.Mesh(new THREE.ConeGeometry(.16, .45, 6), M(0xffd23a, { metalness: .6, roughness: .3 })); k.position.set(Math.cos(a) * .5, 2.1, Math.sin(a) * .5); c.head.add(k); }
  const j = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), M(0xe94b3c, { emissive: 0x800000 })); j.position.set(0, 1.75, .62); c.head.add(j);
  box(c.hips, 2.3, .4, 1.3, 0xffffff, 0, 2.0, 0, .15); return c;
}
function holdPose(c, T, k = .3) { idlePose(c, T, k); c.armL.rotation.x = -1.25; c.armR.rotation.x = -1.25; c.armL.rotation.z = .15; c.armR.rotation.z = -.15; }
function floatPose(c, T, k = 1) { holdPose(c, T, .2); c.legL.rotation.x = Math.sin(T * 5) * .4 * k; c.legR.rotation.x = -Math.sin(T * 5) * .4 * k; c.hips.rotation.z = Math.sin(T * 2) * .08; }
// u in 0..1: ah (head back) then ACHOO (snap forward)
function sneezePose(c, u) { const back = u < .7 ? easeOut(u / .7) : 1 - easeOut((u - .7) / .3) * 1.8; c.head.rotation.x = -.45 * back; c.hips.rotation.x = -.15 * back; }

// ---------- props ----------
function cake(s = 1, tiers = 7) {
  const g = new THREE.Group(); g.scale.setScalar(s); const cols = [0xffffff, 0xffd6e8]; let y = .1;
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, .14, 24), M(0xffd23a, { metalness: .5, roughness: .35 })); pl.position.y = .05; g.add(pl);
  const gold = M(0xffd23a, { metalness: .6, roughness: .3, emissive: 0x664400, emissiveIntensity: .35 });
  for (let i = 0; i < tiers; i++) {
    const r = 1.5 - i * .17, h = .46; const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 22), M(cols[i % 2], { roughness: .55 })); m.position.y = y + h / 2; m.castShadow = true; m.receiveShadow = true; g.add(m);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + i * .6; const ro = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), gold); ro.position.set(Math.cos(a) * r, y + h * .75, Math.sin(a) * r); g.add(ro); }
    y += h;
  }
  const top = new THREE.Mesh(new THREE.SphereGeometry(.3, 12, 8), gold); top.position.y = y + .2; g.add(top); return g;
}
function holdCake(c, s = .5) { const k = cake(s); k.position.set(0, .55, 1.75); c.hips.add(k); return k; }
function shaker(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 1.6, 14), M(0xeeeeee, { roughness: .3 })); b.position.y = .8; g.add(b); const tp = new THREE.Mesh(new THREE.SphereGeometry(.5, 14, 8, 0, Math.PI * 2, 0, HALF), M(0x222222, { metalness: .5 })); tp.position.y = 1.6; g.add(tp); const pp = new THREE.Mesh(new THREE.CylinderGeometry(.42, .5, .9, 14), M(0x2a2a2a)); pp.position.y = .55; g.add(pp); return g; }
function flourSack(parent, x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); box(g, 2.4, 3, 1.6, 0xf1e6c8, 0, 1.5, 0, .5); box(g, 1.2, .5, .9, 0xe8dab4, 0, 3.1, 0, .2); const sg = sign('FLOUR', 1.8, .7, '#f1e6c8', '#8a5a35', { border: '#8a5a35' }); sg.position.set(0, 1.6, .82); g.add(sg); return g; }
function puff(scene, col = 0xffffff, n = 16) { const r = rng(21); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 0), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .9, flatShading: true })); m.visible = false; scene.add(m); ps.push({ m, d: V(r() - .5, r() * .9, r() - .5).normalize(), s: 3 + r() * 4 }); } return (t, o, sc = 1) => ps.forEach(p => { p.m.visible = t > 0 && t < 1; if (!p.m.visible) return; const k = easeOut(t); p.m.position.set(o.x + p.d.x * p.s * k * sc, o.y + p.d.y * p.s * k * sc, o.z + p.d.z * p.s * k * sc); p.m.scale.setScalar((.6 + k * .9) * sc); p.m.material.opacity = .9 * (1 - t) * (1 - t); }); }
function sparks(scene, n = 40, col = [0xfff3a0, 0xffd23a, 0xffffff], g = 10) {
  const r = rng(n + 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.25, .25, .25), new THREE.MeshStandardMaterial({ color: col[i % col.length], emissive: col[i % col.length], emissiveIntensity: 1.1 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 12, 2 + r() * 9, (r() - .5) * 12) }); }
  return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.4; if (!m.visible) return; m.position.set(o.x + v.x * t, o.y + v.y * t - g * t * t, o.z + v.z * t); m.rotation.set(t * 5, t * 7, 0); });
}
// teleport: puff + spark ring, char hidden after t0
function teleport(scene) { const pf = puff(scene, 0xffffff, 18); const sp = sparks(scene, 30, [0xff5fa2, 0x4fc3ff, 0xffd23a, 0xffffff], 4); return (T, t0, pos, sc = 1) => { pf(T - t0, pos, sc); sp((T - t0) * 1.2, pos); }; }
function stars(scene, n = 500, R = 250) { const r = rng(8); const pos = []; for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, b = r() * Math.PI * .5; pos.push(Math.cos(a) * Math.cos(b) * R, Math.sin(b) * R + 5, Math.sin(a) * Math.cos(b) * R); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false })); scene.add(p); return p; }
function earth(scene, x, y, z, r = 14) { const t = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#2f7bd8'; c.fillRect(0, 0, w, h); c.fillStyle = '#3dd16b'; const q = rng(4); for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(q() * w, h * .2 + q() * h * .6, 20 + q() * 50, 14 + q() * 30, q() * 3, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); for (let i = 0; i < 10; i++) { c.beginPath(); c.ellipse(q() * w, q() * h, 30 + q() * 40, 6, 0, 0, 7); c.fill(); } }); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), new THREE.MeshStandardMaterial({ map: t, emissive: 0x112244, emissiveIntensity: .5 })); m.position.set(x, y, z); scene.add(m); return m; }
function moonShell(o = {}) {
  const sh = makeShell({ sky: 0x05060f, fog: null, sun: 2.8, hemi: .75, shadowSize: 30 }); const { scene } = sh; ground(scene, 0xa7a7b0, 900); const r = rng(o.seed ?? 3);
  for (let i = 0; i < 26; i++) { const rad = 1.5 + r() * 5; const cr = new THREE.Mesh(new THREE.TorusGeometry(rad, rad * .25, 6, 18), M(0x8d8d96, { flatShading: true })); cr.rotation.x = HALF; cr.scale.z = .5; cr.position.set((r() - .5) * 120, .1, -r() * 100 + 20); scene.add(cr); patch(scene, cr.position.x, cr.position.z, rad * 1.5, rad * 1.5, 0x7d7d86, .03); }
  for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6 + r() * 1.4, 0), M(0x9a9aa3, { flatShading: true })); m.position.set((r() - .5) * 80, .3, -r() * 70 + 15); m.castShadow = true; scene.add(m); }
  stars(scene); const e = earth(scene, o.ex ?? -40, o.ey ?? 55, o.ez ?? -160, 18); return { sh, scene, e };
}
function moonDust(scene) { return puff(scene, 0xc9c9d2, 12); }
function street(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [80, 320], sun: o.sun ?? 2.4, hemi: o.hemi ?? 1.25, shadowSize: o.shadow ?? 40 }); const { scene } = sh;
  ground(scene, 0x5bbf4a, 1400); patch(scene, 0, 0, 1400, 15, 0x3e434d); for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04);
  patch(scene, 0, -10, 1400, 5, 0xd8d2c4, .03); patch(scene, 0, 10, 1400, 5, 0xd8d2c4, .03);
  const seed = o.seed ?? 0; for (let i = 0; i < 40; i++) { const x = -250 + i * 12.5; if (o.gap && Math.abs(x - (o.gapX ?? 0)) < (o.gapW ?? 14)) continue; building(scene, x, -19, 11.5, 11 + ((i * 7 + seed) % 14), 10, COLS[(i + seed) % COLS.length]); }
  for (let x = -180; x < 180; x += 24) { if (o.gap && Math.abs(x + 6 - (o.gapX ?? 0)) < (o.gapW ?? 14)) continue; tree(scene, x + 6, -12.5, 0x3f9f4a, .8); lamp(scene, x + 18, -11); }
  return { sh, scene };
}
function kitchen(o = {}) {
  const sh = makeShell({ sky: 0xfff1e0, fog: null, sun: 1.6, hemi: 1.5, shadowSize: 22 }); const { scene } = sh;
  room(scene, 40, 34, 16, o.wall ?? 0xffe3b8, new THREE.MeshStandardMaterial({ map: (() => { const t = checkerTex('#ffffff', '#e94b3c', 10); t.repeat.set(4, 4); return t; })(), roughness: .7 }));
  for (let i = 0; i < 4; i++) { box(scene, 5, 3.2, 3, 0xf4f4f4, -15 + i * 5.2, 1.6, -15, .1); box(scene, 5.1, .3, 3.2, 0x8a5a35, -15 + i * 5.2, 3.35, -15, .05); }
  box(scene, 5, 5, 3, 0x2b2f36, 7, 2.5, -15, .15); box(scene, 3.6, 2.4, .2, M(0xff7f1a, { emissive: 0xff5a00, emissiveIntensity: .8 }), 7, 2.3, -13.45, .05);
  for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.8, .7, 1, 14), M([0xb0b4bb, 0xe94b3c, 0xb0b4bb, 0x2f7bd8, 0xb0b4bb][i], { metalness: .5, roughness: .3 })); p.position.set(-16 + i * 4.2, 9, -16.2); p.rotation.x = HALF; scene.add(p); }
  const sg = sign("ROSA'S BAKERY", 12, 2.6, '#ff5fa2', '#ffffff'); sg.position.set(-4, 12, -16.8); scene.add(sg);
  return { sh, scene };
}
function castleExt(scene, x = 0, z = -40, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); const wall = 0xe9e1d0;
  box(g, 30, 16, 10, wall, 0, 8, 0, .2); for (let i = 0; i < 8; i++) box(g, 2.2, 2, 10.4, wall, -13.2 + i * 3.8, 17, 0, .1);
  [-16, 16].forEach(tx => { const t = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 26, 18), M(wall)); t.position.set(tx, 13, 0); t.castShadow = true; g.add(t); const r = new THREE.Mesh(new THREE.ConeGeometry(5, 8, 18), M(0x2f7bd8)); r.position.set(tx, 30, 0); g.add(r); box(g, .2, 3, .2, 0x333333, tx, 35.5, 0, .05); box(g, 2, 1.2, .1, 0xe94b3c, tx + 1, 36.4, 0, .05); });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 30, 16), M(wall)); c.position.set(0, 15, -2); g.add(c); const cr = new THREE.Mesh(new THREE.ConeGeometry(4, 9, 16), M(0x8e44ad)); cr.position.set(0, 34.5, -2); g.add(cr);
  box(g, 6, 8, .5, 0x6d4c41, 0, 4, 5.1, .3); for (let i = 0; i < 4; i++) box(g, 2.4, 3.6, .3, M(0x9fd2ff, { roughness: .1, emissive: 0x335577, emissiveIntensity: .3 }), -10 + i * 6.6 + (i > 1 ? 0 : 0), 11, 5.15, .1);
  return g;
}
function hall(o = {}) {
  const sh = makeShell({ sky: 0xfff3e0, fog: null, sun: 1.8, hemi: 1.45, shadowSize: 26 }); const { scene } = sh;
  room(scene, 50, 44, 22, 0xf2d9b0, new THREE.MeshStandardMaterial({ map: (() => { const t = checkerTex('#ffffff', '#2b2f36', 8); t.repeat.set(6, 6); return t; })(), roughness: .5 }));
  [-14, 0, 14].forEach(x => { box(scene, 4, 9, .3, M(0x9fd2ff, { roughness: .1, emissive: 0x6699bb, emissiveIntensity: .5 }), x, 12, -21.8, .1); box(scene, 3, 16, .4, 0xd6332f, x - 3.6, 10, -21.7, .05); box(scene, 3, 16, .4, 0xd6332f, x + 3.6, 10, -21.7, .05); });
  box(scene, 22, 2.7, 6, 0xffffff, 0, 1.35, -6, .1); box(scene, 22.4, .25, 6.4, 0xffd6e8, 0, 2.8, -6, .05);
  for (let i = 0; i < 6; i++) { const ca = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 1.6, 8), M(0xfff6d0, { emissive: 0xffcc66, emissiveIntensity: .4 })); ca.position.set(-9 + i * 3.6, 3.7, -7.8); scene.add(ca); }
  const bn = sign('ROYAL WEDDING', 16, 3, '#8e44ad', '#ffd23a', { border: '#ffd23a' }); bn.position.set(0, 18.5, -21.6); scene.add(bn);
  return { sh, scene };
}

// ======================= SHOTS =======================
// 1 HOOK – flash-forward: Rosa floats on the Moon holding the giant cake, Earth behind
S(0, 1.67, () => {
  const { sh, scene } = moonShell({ ex: 14, ey: 22, ez: -70 }); const r = rosa('shock'); holdCake(r); scene.add(r.g); const tp = teleport(scene);
  return { ...sh, update(T) {
    r.g.position.set(0, 3 + Math.sin(T * 2) * .4, 0); r.g.rotation.set(0, -.3, Math.sin(T * 3) * .06); floatPose(r, T); tp(T, 0, V(3, 5, -3), .9);
    const k = easeOut(seg(T, 0, 1.67)); look(sh.camera, lerp(4, 2, k), lerp(7, 8, k), lerp(17, 13, k), 0, lerp(7.5, 8, k), -4, shake(T, 0, .4, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, .07, 'THIS CHEF SNEEZED...', '#ffffff', .13, true), punch: .02, flash: T < .1 ? .6 : 0 };
  } };
});
// 2 …and landed on the Moon! – wide, she bounces in slow motion, dust puffs
S(1.67, 3.06, () => {
  const { sh, scene } = moonShell({ seed: 4, ex: -18, ey: 30, ez: -110 }); const r = rosa('shock'); holdCake(r); scene.add(r.g); const d = moonDust(scene);
  return { ...sh, update(T) {
    const u = (T - 1.67); const y = Math.max(0, 6 * Math.sin(Math.min(Math.PI, u * 2.3))); r.g.position.set(u * 3, y, 0); r.g.rotation.y = .5; floatPose(r, T, 1.4); d(u, V(0, .5, 0));
    const k = ease(seg(T, 1.67, 3.06)); look(sh.camera, lerp(-14, -8, k), lerp(3, 5, k), lerp(20, 22, k), u * 3, lerp(8, 6, k), -6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 2.07, 'ON THE MOON?!', '#ffd23a', .13, true), punch: 2.07 };
  } };
});
// 3 In a town where every sneeze… – sunny street, people sneeze and vanish in puffs
S(3.06, 4.93, () => {
  const { sh, scene } = street({ seed: 3 }); const ppl = []; for (let i = 0; i < 6; i++) { const c = randomChar(pick(['happy', 'grin', 'tired'])); c.g.position.set(-7.5 + i * 3, 0, (i % 2) * 3 - 3); scene.add(c.g); ppl.push({ c, t0: 3.6 + i * .2, tp: teleport(scene) }); }
  return { ...sh, update(T) {
    ppl.forEach(({ c, t0, tp }, i) => { idlePose(c, T + i); if (T > t0 - .5 && T < t0) sneezePose(c, (T - t0 + .5) / .5); c.g.visible = T < t0; tp(T, t0, V(c.g.position.x, 4, c.g.position.z)); });
    const k = ease(seg(T, 3.06, 4.93)); look(sh.camera, lerp(-8, 6, k), lerp(6, 8, k), 24, 0, 4.5, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 3.08, 'IN A TOWN WHERE...', '#ffffff', .13, true, .9).concat(P(T, 4.0, 'EVERY SNEEZE...', '#4fc3ff', .13, true)), punch: T > 3.98 ? 4.0 : 3.08 };
  } };
});
// 4 …teleports you somewhere random! – a man sneezes, POOF, whip to him on a rooftop / in a fountain
S(4.93, 6.0, () => {
  const { sh, scene } = street({ seed: 4 }); const c = randomChar('shock', { shirt: 0xff7f50 }); scene.add(c.g); const tp = teleport(scene); const tp2 = teleport(scene);
  building(scene, 40, 0, 12, 14, 12, 0x8ecae6);
  return { ...sh, update(T) {
    const sw = T > 5.4; idlePose(c, T); if (!sw) { c.g.position.set(0, 0, 3); sneezePose(c, seg(T, 4.93, 5.38)); } else { c.g.position.set(40, 15.2, 0); c.setFace('shock'); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; }
    tp(T, 5.38, V(0, 4, 3)); tp2(T, 5.42, V(40, 19, 0));
    if (!sw) look(sh.camera, 3, 5, 15, 0, 4.5, 3, 0, T); else { const k = easeOut(seg(T, 5.4, 6)); look(sh.camera, lerp(26, 32, k), lerp(22, 21, k), lerp(20, 16, k), 40, 18, 0, shake(T, 5.4, .4, .4), T); }
    sh.focus(sw ? 40 : 0, 0, 0);
    return { popups: P(T, 4.95, 'TELEPORTS YOU!', '#ff5fa2', .13, true), punch: T > 5.38 ? 5.4 : 4.95, speed: sw ? .5 : 0 };
  } };
});
// 5 Grandpa sneezes and lands in his neighbor's bathtub
S(6.0, 8.6, () => {
  const { sh, scene } = street({ seed: 5 }); const g = grandpa('tired'); g.g.position.set(0, 0, 3); scene.add(g.g); const tp = teleport(scene);
  // bathroom set far away
  const B = new THREE.Group(); B.position.set(200, 0, 0); scene.add(B);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), M(0xbfe3f0)); fl.rotation.x = -HALF; fl.position.y = .05; B.add(fl); box(B, 30, 16, .5, 0xe6f4f8, 0, 8, -6, .05); box(B, .5, 16, 30, 0xd8eef5, -10, 8, 0, .05);
  for (let i = 0; i < 6; i++) box(B, 30, .1, .2, 0xaacfdc, 0, 2 + i * 2.4, -5.7, .02);
  const tub = new THREE.Group(); B.add(tub); box(tub, 9, 3, 5, 0xffffff, 0, 1.5, 0, .8); const wat = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), M(0x7fd0ff, { transparent: true, opacity: .85 })); wat.rotation.x = -HALF; wat.position.y = 2.7; tub.add(wat);
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.4 + (i % 3) * .2, 10, 8), M(0xffffff)); b.position.set(-3.5 + (i * .7), 2.9, -1.5 + (i % 4)); tub.add(b); }
  const n = randomChar('shock', { hair: 'curly', shirt: 0xff8fab }); n.g.position.set(-2.2, -1.2, 0); n.g.rotation.y = .3; B.add(n.g); const duck = box(B, .7, .6, .6, 0xffd23a, 2.5, 3.1, 1, .25);
  const sp = sparks(scene, 30, [0x7fd0ff, 0xffffff, 0xbfe9ff], 12);
  return { ...sh, update(T) {
    const sw = T > 7.2; idlePose(g, T); idlePose(n, T); n.armL.rotation.z = -2.5; n.armR.rotation.z = 2.5;
    if (!sw) { sneezePose(g, seg(T, 6.3, 7.05)); g.g.visible = T < 7.05; tp(T, 7.05, V(0, 4, 3)); const k = ease(seg(T, 6, 7.2)); look(sh.camera, lerp(4, 2, k), 5, lerp(17, 14, k), 0, 4.4, 3, 0, T); sh.focus(0, 0, 0); }
    else { g.g.visible = true; const u = seg(T, 7.2, 7.8); g.g.position.set(202, lerp(14, 0.4, easeIn(u)), 0); g.g.rotation.set(0, -.4, 0); g.setFace(u < 1 ? 'shock' : 'grin'); g.armL.rotation.z = -2.4; g.armR.rotation.z = 2.4; sp(T - 7.8, V(202, 3, 0)); duck.position.y = 3.1 + (T > 7.8 ? Math.max(0, Math.sin((T - 7.8) * 8)) * 2 * Math.exp(-(T - 7.8) * 2) : 0);
      const k = ease(seg(T, 7.2, 8.6)); look(sh.camera, lerp(208, 206, k), 8, lerp(16, 13, k), 200.5, 3.4, 0, shake(T, 7.8, .35, .5), T); sh.focus(200, 0, 0); }
    return { popups: P(T, 6.02, 'GRANDPA!', '#95d5b2', .13, true, 1.6).concat(P(T, 7.8, 'BATHTUB!', '#4fc3ff', .13, true)), punch: T > 7.78 ? 7.8 : T > 7.03 ? 7.05 : 6.02 };
  } };
});
// 6 A baby sneezes and pops up on top of the bus
S(8.6, 11.07, () => {
  const { sh, scene } = street({ seed: 6 }); const b = baby('happy'); scene.add(b.g); const st = new THREE.Group(); scene.add(st); st.position.set(-4, 0, 6); box(st, 2.6, 1.6, 1.6, 0x3dd16b, 0, 2, 0, .3); const hood = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 8, 0, Math.PI, 0, Math.PI / 2), M(0x2f9f4a, { side: THREE.DoubleSide })); hood.position.set(-.8, 2.6, 0); hood.rotation.z = HALF; st.add(hood); [-.9, .9].forEach(x => [-.8, .8].forEach(z => { const w = new THREE.Mesh(new THREE.TorusGeometry(.45, .1, 6, 14), M(0x111111)); w.position.set(x, .55, z); st.add(w); })); box(st, .15, 1.8, .15, 0x333333, 1.4, 3, 0, .03);
  const bus = vehicle(scene, 0xf2c230, 16, true); bus.position.set(-30, 0, -3); const tp = teleport(scene); const tp2 = teleport(scene);
  return { ...sh, update(T) {
    const bx = -30 + (T - 8.6) * 12; bus.position.x = bx; idlePose(b, T, .3);
    const sw = T > 9.55; if (!sw) { b.g.position.set(-4, 2.2, 6); b.g.rotation.y = .3; sneezePose(b, seg(T, 8.8, 9.5)); b.g.visible = T < 9.5; tp(T, 9.5, V(-4, 3.5, 6), .6); }
    else { b.g.visible = true; b.g.position.set(bx, 5.7, -3); b.g.rotation.y = .5; cheerPose(b, T); tp2(T, 9.57, V(bx, 7, -3), .6); }
    if (!sw) { const k = ease(seg(T, 8.6, 9.55)); look(sh.camera, lerp(-1, -2, k), 4.4, lerp(13, 11, k), -4, 3.2, 6, 0, T); sh.focus(-4, 0, 6); }
    else { const k = ease(seg(T, 9.55, 11.07)); look(sh.camera, bx + lerp(10, 6, k), 9, 14, bx, 6.5, -3, shake(T, 9.57, .3, .4), T); sh.focus(bx, 0, 0); }
    return { popups: P(T, 8.62, 'A BABY...', '#90e0ef', .13, true, .98).concat(P(T, 9.6, 'ON TOP OF THE BUS!', '#ffd23a', .13, true)), punch: T > 9.58 ? 9.6 : 8.62, speed: sw ? .3 : 0 };
  } };
});
// 7 The mailman sneezes straight into the zoo! – lands on an elephant
function elephant(parent) { const g = new THREE.Group(); parent.add(g); const c = 0x9aa0a8; box(g, 6, 4, 3.6, c, 0, 4.4, 0, .6); box(g, 2.8, 2.8, 2.8, c, 3.6, 5.6, 0, .6); [[-2, 1.2], [-2, -1.2], [2, 1.2], [2, -1.2]].forEach(([x, z]) => box(g, 1.2, 2.8, 1.2, c, x, 1.4, z, .3)); const tr = new THREE.Group(); tr.position.set(5, 5, 0); g.add(tr); box(tr, .8, 3, .8, c, 0, -1.5, 0, .3); [1.5, -1.5].forEach(z => box(g, .3, 2.2, 1.8, 0xc4a0a8, 3.4, 5.8, z, .3)); box(g, .2, .3, .3, 0x111111, 5.0, 6.3, .8, .05); box(g, .2, .3, .3, 0x111111, 5.0, 6.3, -.8, .05); g.userData.tr = tr; return g; }
S(11.07, 13.3, () => {
  const { sh, scene } = street({ seed: 7 }); const m = mailman('tired'); m.g.position.set(0, 0, 3); scene.add(m.g); const tp = teleport(scene);
  const Z = new THREE.Group(); Z.position.set(-200, 0, 0); scene.add(Z); patch(scene, -200, 0, 60, 40, 0xc9a86a, .06); for (let i = 0; i < 12; i++) box(Z, .4, 4, .4, 0x6d4c41, -15 + i * 2.8, 2, -9, .05); box(Z, 32, .4, .3, 0x6d4c41, 0, 3.6, -9, .05); const zs = sign('ZOO', 6, 2.2, '#3dd16b', '#ffffff'); zs.position.set(0, 7, -9); Z.add(zs);
  const el = elephant(Z); el.rotation.y = -.3; tree(Z, -10, -14, 0x3f9f4a, 1.1); tree(Z, 12, -14, 0x3f9f4a, 1.2);
  return { ...sh, update(T) {
    const sw = T > 12.0; idlePose(m, T);
    if (!sw) { sneezePose(m, seg(T, 11.3, 11.95)); m.g.visible = T < 11.95; tp(T, 11.95, V(0, 4, 3)); const k = ease(seg(T, 11.07, 12)); look(sh.camera, lerp(-3, -2, k), 5, lerp(13, 11, k), 0, 4.6, 3, 0, T); sh.focus(0, 0, 0); }
    else { m.g.visible = true; const u = seg(T, 12.0, 12.6); m.g.position.set(-200, lerp(16, 6.4, easeIn(u)), 0); m.g.rotation.y = .3; m.setFace(u < 1 ? 'shock' : 'grin'); m.armL.rotation.z = -2.5; m.armR.rotation.z = 2.5; m.legL.rotation.x = -1.3; m.legR.rotation.x = -1.3; m.legL.rotation.z = -.4; m.legR.rotation.z = .4;
      el.userData.tr.rotation.z = T > 12.6 ? -1.6 - Math.sin(T * 6) * .3 : 0; const k = ease(seg(T, 12.0, 13.3)); look(sh.camera, lerp(-186, -188, k), 9, lerp(18, 15, k), -199, 6, 0, shake(T, 12.6, .3, .4), T); sh.focus(-200, 0, 0); }
    return { popups: P(T, 11.09, 'THE MAILMAN...', '#8ecae6', .13, true, .95).concat(P(T, 12.05, 'INTO THE ZOO!', '#3dd16b', .13, true)), punch: T > 12.6 ? 12.6 : T > 12.03 ? 12.05 : 11.09 };
  } };
});
// 8 That's why nobody in town ever eats pepper – giant NO PEPPER sign with a red X over a pepper shaker
S(13.3, 15.67, () => {
  const { sh, scene } = street({ seed: 8, gap: true, gapW: 16 }); const bd = sign('TOWN RULE:\nNO PEPPER!', 14, 6, '#d6332f', '#ffffff'); bd.position.set(0, 9, -12); scene.add(bd); [-6, 6].forEach(x => box(scene, .5, 6, .5, 0x555555, x, 3, -12.3, .05));
  const sk = shaker(scene, 2.2); sk.position.set(0, 0, -2); const xm = new THREE.Group(); scene.add(xm); const xmat = M(0xff2d2d, { emissive: 0xff0000, emissiveIntensity: .6 }); const a = box(xm, 7, 1, .4, xmat, 0, 0, 0, .2); a.rotation.z = .78; const b = box(xm, 7, 1, .4, xmat, 0, 0, 0, .2); b.rotation.z = -.78;
  const ppl = []; for (let i = 0; i < 4; i++) { const c = randomChar('angry'); c.g.position.set([-9, -5, 5, 9][i], 0, 2); c.g.rotation.y = [.6, .3, -.3, -.6][i]; scene.add(c.g); ppl.push(c); }
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { idlePose(c, T + i); c.armR.rotation.x = -1.5 - Math.sin(T * 8 + i) * .2; }); sk.rotation.y = T * 1.5; xm.position.set(0, 2, 0); xm.visible = T > 14.9; xm.scale.setScalar(easeOut(seg(T, 14.9, 15.1)) + .01); xm.quaternion.copy(sh.camera.quaternion);
    const k = ease(seg(T, 13.3, 15.67)); look(sh.camera, lerp(-8, 3, k), lerp(7, 6, k), lerp(22, 16, k), 0, lerp(6, 4.5, k), -4, shake(T, 14.9, .3, .4), T); sh.focus(0, 0, -4);
    return { popups: P(T, 13.32, 'NOBODY EATS...', '#ffffff', .13, true, 1.56).concat(P(T, 14.9, 'PEPPER!', '#ff2d55', .13, true)), punch: T > 14.88 ? 14.9 : 13.32 };
  } };
});
// 9 Rosa is the best chef in town – kitchen, she flips a pancake, spins, trophy shelf
S(15.67, 18.0, () => {
  const { sh, scene } = kitchen(); const r = rosa('grin'); r.g.position.set(0, 0, 0); scene.add(r.g); const pan = new THREE.Group(); r.armR.add(pan); pan.position.set(0, -1.9, .6); const pn = new THREE.Mesh(new THREE.CylinderGeometry(.9, .8, .2, 16), M(0x222222)); pan.add(pn); box(pan, .25, .2, 1.6, 0x6d4c41, 0, 0, -1.2, .05);
  const pc = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .18, 16), M(0xe8b35a)); scene.add(pc); const tr = new THREE.Group(); scene.add(tr); tr.position.set(-9, 3.5, -15); const cup = new THREE.Mesh(new THREE.CylinderGeometry(.9, .4, 1.6, 12), M(0xffd23a, { metalness: .6, roughness: .3 })); cup.position.y = 1.6; tr.add(cup); box(tr, .3, .8, .3, 0xffd23a, 0, .4, 0, .05);
  return { ...sh, update(T) {
    idlePose(r, T, .5); r.armR.rotation.x = -1.0; r.g.rotation.y = T > 17.0 ? (T - 17) * 6 : 0; const u = ((T - 15.67) % 1.0); const pw = r.armR.getWorldPosition(V(0, 0, 0)); pc.position.set(1.6, 2.7 + Math.sin(u * Math.PI) * 3.5, 2.0); pc.rotation.x = u * Math.PI * 2;
    const k = ease(seg(T, 15.67, 18)); look(sh.camera, lerp(5, -3, k), lerp(5, 6, k), lerp(13, 12, k), 0, 4.3, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 15.69, 'ROSA', '#ff5fa2', .13, true, .74).concat(P(T, 16.43, 'BEST CHEF IN TOWN!', '#ffd23a', .13, true)), punch: T > 16.4 ? 16.43 : 15.69 };
  } };
});
// 10 …today she has to deliver the royal wedding cake – reveal of the giant cake with sparkles
S(18.0, 19.87, () => {
  const { sh, scene } = kitchen(); const k7 = cake(1.6); k7.position.set(0, 3.3, 0); scene.add(k7); box(scene, 7, 3.2, 5, 0x8a5a35, 0, 1.6, 0, .1); const r = rosa('love'); r.g.position.set(-5.5, 0, 1); r.g.rotation.y = .5; scene.add(r.g); const sp = sparks(scene, 40, [0xffd23a, 0xffffff, 0xff8fab], 3);
  return { ...sh, update(T) {
    idlePose(r, T); r.armR.rotation.z = 2.2 + Math.sin(T * 6) * .2; k7.rotation.y = T * .8; sp(((T - 18.9) % 1.4), V(0, 6, 0));
    const k = ease(seg(T, 18, 19.87)); look(sh.camera, lerp(0, 2, k), lerp(4, 8, k), lerp(20, 15, k), -1, lerp(5, 6.5, k), 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 18.02, 'TODAY...', '#ffffff', .13, true, .7).concat(P(T, 18.73, 'ROYAL WEDDING CAKE!', '#ff8fab', .13, true)), punch: T > 18.7 ? 18.73 : 18.02 };
  } };
});
// 11 Seven layers. Golden roses. – tilt up the cake close, then macro on a golden rose
S(19.87, 21.8, () => {
  const { sh, scene } = kitchen(); const k7 = cake(1.6); k7.position.set(0, 3.3, 0); scene.add(k7); box(scene, 7, 3.2, 5, 0x8a5a35, 0, 1.6, 0, .1); const sp = sparks(scene, 30, [0xffd23a, 0xffffff], 2);
  return { ...sh, update(T) {
    k7.rotation.y = T * .5; sp(((T - 20.6) % 1.2), V(0, 8, 2));
    if (T < 20.83) { const k = ease(seg(T, 19.87, 20.83)); look(sh.camera, 3, lerp(3.8, 8.6, k), 8, 0, lerp(3.8, 8.0, k), 0, 0, T); }
    else { const k = ease(seg(T, 20.83, 21.8)); look(sh.camera, lerp(2.6, 1.8, k), lerp(6.5, 6.2, k), lerp(4.6, 3.8, k), 0, 5.6, 0, 0, T); }
    sh.focus(0, 0, 0);
    return { popups: P(T, 19.89, '7 LAYERS!', '#ffffff', .13, true, .94).concat(P(T, 20.85, 'GOLDEN ROSES!', '#ffd23a', .13, true)), punch: T > 20.83 ? 20.85 : 19.89 };
  } };
});
// 12 The queen is waiting – castle hall, queen taps her foot, checks a pocket watch
S(21.8, 23.1, () => {
  const { sh, scene } = hall(); const q = queen('angry'); q.g.position.set(0, 0, 2); scene.add(q.g);
  return { ...sh, update(T) {
    idlePose(q, T); q.armL.rotation.x = -1.3; q.legR.rotation.x = -Math.abs(Math.sin(T * 9)) * .4; q.armR.rotation.z = .3;
    const k = ease(seg(T, 21.8, 23.1)); look(sh.camera, lerp(-4, -2, k), lerp(5.5, 5.2, k), lerp(15, 11.5, k), 0, 4.8, 2, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 21.82, 'THE QUEEN IS WAITING!', '#cdb4db', .13, true), punch: 21.82 };
  } };
});
// 13 But somebody put pepper in her flour – night kitchen, a purple sleeve pours pepper into the flour sack
S(23.1, 25.23, () => {
  const { sh, scene } = kitchen({ wall: 0x6a5a7a }); sh.sun.intensity = .6; sh.hemi.intensity = .55; scene.background = new THREE.Color(0x1d1b2a); const fs = flourSack(scene, 0, 0, 1.3);
  const arm = new THREE.Group(); scene.add(arm); box(arm, .95, 3.5, .95, 0x5b2a86, 0, 1.75, 0, .12); box(arm, .9, .8, .9, SKINS.pale, 0, -.2, 0, .14); const sk = shaker(arm, .8); sk.position.set(0, -1.6, 0); sk.rotation.z = Math.PI;
  const r = rng(5); const ps = []; for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .12), M(0x1a1a1a)); scene.add(m); ps.push({ m, ph: r(), x: (r() - .5) * .6 }); }
  const lt = new THREE.PointLight(0xb070ff, 60, 30); lt.position.set(3, 8, 5); scene.add(lt);
  return { ...sh, update(T) {
    const k = ease(seg(T, 23.1, 23.8)); arm.position.set(lerp(6, 1, k), 7.8, 0.4); arm.rotation.z = lerp(-.4, .5, k) + Math.sin(T * 14) * .08 * (T > 23.8 ? 1 : 0);
    ps.forEach(p => { const u = ((T * 1.4) + p.ph) % 1; p.m.visible = T > 23.8; p.m.position.set(arm.position.x - .9 + p.x, 5.6 - u * 1.6, .4 + p.x); });
    const c = ease(seg(T, 23.1, 25.23)); look(sh.camera, lerp(5, 3, c), lerp(6, 6.2, c), lerp(13, 9.5, c), 0, 4.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 23.12, 'BUT SOMEBODY...', '#ffffff', .13, true, .74).concat(P(T, 23.87, 'PUT PEPPER IN HER FLOUR!', '#b070ff', .13, true)), punch: T > 23.85 ? 23.87 : 23.12, vignette: .55 };
  } };
});
// 14 Ah… ah… – Rosa carries the cake out of the door, nose twitches, push-in close-up
S(25.23, 26.57, () => {
  const { sh, scene } = street({ seed: 14 }); const r = rosa('tired'); holdCake(r); r.g.position.set(0, 0, 3); scene.add(r.g); const fl = puff(scene, 0xf1e6c8, 12);
  return { ...sh, update(T) {
    holdPose(r, T); sneezePose(r, seg(T, 25.23, 26.57) * .68); fl((T - 25.23) * .8, V(0, 5.6, 4.2), .4);
    const k = ease(seg(T, 25.23, 26.57)); look(sh.camera, lerp(1.5, .4, k), lerp(5, 5.6, k), lerp(11, 6.5, k), 0, 5.0, 3, 0, T); sh.focus(0, 0, 3);
    return { popups: P(T, 25.25, 'AH...', '#ffffff', .13, true, .65).concat(P(T, 25.9, 'AH...!', '#ffd23a', .13, true)), punch: T > 25.88 ? 25.9 : 25.25, vignette: .3 };
  } };
});
// 15 ACHOO! – big sneeze, puff, she vanishes with the cake
S(26.57, 27.33, () => {
  const { sh, scene } = street({ seed: 14 }); const r = rosa('shock'); holdCake(r); r.g.position.set(0, 0, 3); scene.add(r.g); const tp = teleport(scene);
  return { ...sh, update(T) {
    holdPose(r, T); sneezePose(r, .7 + seg(T, 26.57, 26.75) * .3); r.g.visible = T < 26.8; tp(T, 26.8, V(0, 4.5, 3), 1.3);
    look(sh.camera, .5, 5, 13, 0, 4.6, 3, shake(T, 26.6, .5, .5), T); sh.focus(0, 0, 3);
    return { popups: P(T, 26.59, 'ACHOO!', '#ff5fa2', .13, true), punch: 26.59, flash: T > 26.8 && T < 26.9 ? .5 : 0, speed: .6 };
  } };
});
// 16 CTA 1 – Rosa tumbles through a rainbow teleport tunnel and points at the viewer
function tunnel(scene) { const g = new THREE.Group(); scene.add(g); const cs = [0xff5fa2, 0x4fc3ff, 0xffd23a, 0x8e44ad, 0x3dd16b]; const rs = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(9, .55, 8, 28), new THREE.MeshStandardMaterial({ color: cs[i % 5], emissive: cs[i % 5], emissiveIntensity: .8 })); g.add(m); rs.push(m); } return (T) => rs.forEach((m, i) => { m.position.z = -((i * 6 + T * 30) % 156) + 20; m.rotation.z = T + i * .3; }); }
S(27.33, 29.53, () => {
  const sh = makeShell({ sky: 0x1b0f33, fog: [20, 140], sun: 1.6, hemi: 1.3 }); const { scene } = sh; sh.scene.fog.color.set(0x1b0f33); const tu = tunnel(scene); const r = rosa('grin'); holdCake(r); scene.add(r.g);
  return { ...sh, update(T) {
    tu(T); r.g.position.set(0, 0, 0); r.g.rotation.set(0, 0, Math.sin(T * 2) * .15); holdPose(r, T); r.armR.rotation.x = -1.6; r.armR.rotation.z = -.1; r.armL.rotation.x = -1.2; r.legL.rotation.x = Math.sin(T * 4) * .3;
    const k = ease(seg(T, 27.33, 29.53)); look(sh.camera, lerp(-2, -.5, k), lerp(4.6, 4.4, k), lerp(13, 11, k), 0, 4.0, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 27.35, text: 'COMMENT "ACHOO"', sub: 'would you carry the cake?' }, popups: P(T, 27.35, 'COMMENT "ACHOO"!', '#ffd23a', .13, true), punch: 27.35, speed: .4 };
  } };
});
// 17 Rosa lands inside a bubbling volcano! – inside the crater, she drops onto a rock pillar in the lava
function volcano(o = {}) {
  const sh = makeShell({ sky: 0x6a2a1a, fog: [40, 160], sun: 1.6, hemi: .9, shadowSize: 30 }); const { scene } = sh; sh.scene.fog.color.set(0x6a2a1a);
  const lava = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0xff6a00, emissive: 0xff4a00, emissiveIntensity: 1.1, roughness: .6 })); lava.rotation.x = -HALF; scene.add(lava);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(34, 26, 40, 20, 1, true), M(0x3a2a24, { side: THREE.BackSide, flatShading: true })); wall.position.y = 14; scene.add(wall);
  const r = rng(9); for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5 + r() * 3, 0), M(0x2a1e1a, { flatShading: true })); const a = r() * Math.PI * 2; m.position.set(Math.cos(a) * (22 + r() * 6), r() * 20, Math.sin(a) * (22 + r() * 6)); scene.add(m); }
  const pil = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.2, 10, 8), M(0x2a1e1a, { flatShading: true })); pil.position.y = 0; pil.castShadow = true; scene.add(pil);
  const lt = new THREE.PointLight(0xff6a1a, 120, 60); lt.position.set(0, 4, 6); scene.add(lt);
  const bub = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffa21a, emissive: 0xff7a00, emissiveIntensity: 1.2 })); scene.add(m); bub.push({ m, x: (r() - .5) * 30, z: (r() - .5) * 20 - 4, ph: r() }); }
  const up = (T, ly) => { lava.position.y = ly; bub.forEach(b => { const u = (T * .8 + b.ph) % 1; b.m.position.set(b.x, ly + u * .5, b.z); b.m.scale.setScalar(u < .8 ? u * 1.4 : (1 - u) * 5); }); };
  return { sh, scene, up, pil };
}
S(29.53, 31.8, () => {
  const { sh, scene, up, pil } = volcano(); const r = rosa('shock'); holdCake(r); scene.add(r.g); const tp = teleport(scene); const d = puff(scene, 0x555555, 10);
  return { ...sh, update(T) {
    up(T, 1); pil.position.y = 1; const u = seg(T, 29.55, 30.2); r.g.position.set(0, lerp(18, 6, easeIn(u)), 0); r.g.rotation.y = .3; holdPose(r, T); if (u < 1) { r.legL.rotation.x = -.6; r.legR.rotation.x = .4; } tp(T, 29.55, V(0, 21, 0)); d(T - 30.2, V(0, 6.2, 0));
    if (T > 30.95) { r.armL.rotation.z = .5; } const k = ease(seg(T, 29.53, 31.8)); look(sh.camera, lerp(-10, 6, k), lerp(14, 11, k), lerp(18, 16, k), 0, lerp(10, 8.5, k), 0, shake(T, 30.2, .4, .5), T); sh.focus(0, 6, 0);
    return { popups: P(T, 29.55, 'ROSA LANDS...', '#ffffff', .13, true, 1.4).concat(P(T, 30.97, 'IN A VOLCANO!', '#ff6a00', .13, true)), punch: T > 30.95 ? 30.97 : 29.55 };
  } };
});
// 18 The lava rises, she sneezes again – lava climbs the pillar, she sneezes, POOF
S(31.8, 33.67, () => {
  const { sh, scene, up, pil } = volcano(); const r = rosa('shock'); holdCake(r); scene.add(r.g); const tp = teleport(scene);
  return { ...sh, update(T) {
    const ly = lerp(1, 4.4, ease(seg(T, 31.8, 33.2))); up(T, ly); pil.position.y = 1; r.g.position.set(0, 6, 0); r.g.rotation.y = -.2; holdPose(r, T, .6); r.g.position.x = Math.sin(T * 20) * .08;
    if (T > 32.7) sneezePose(r, seg(T, 32.7, 33.25)); r.g.visible = T < 33.25; tp(T, 33.25, V(0, 10, 0), 1.2); r.setFace(T > 32.7 ? 'tired' : 'shock');
    const sw = T > 32.75; if (!sw) { const k = ease(seg(T, 31.8, 32.75)); look(sh.camera, 4, lerp(4, 6, k), 20, 0, lerp(3, 5, k), 0, 0, T); } else look(sh.camera, 1.2, 10, 8, 0, 10, 0, shake(T, 33.25, .4, .4), T);
    sh.focus(0, 6, 0);
    return { popups: P(T, 31.82, 'THE LAVA RISES!', '#ffa21a', .13, true, .95).concat(P(T, 32.87, 'ACHOO!', '#ff5fa2', .13, true)), punch: T > 32.85 ? 32.87 : 31.82, flash: T > 33.25 && T < 33.35 ? .45 : 0, flashColor: '255,200,150', vignette: .3 };
  } };
});
// 19 …and drops into a giant shark tank! – underwater, she sinks with the cake, sharks circle
function shark(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const c = 0x6f8aa3; box(g, 7, 2.6, 2.4, c, 0, 0, 0, .9); box(g, 6.6, 1.2, 2.2, 0xe8eef2, .2, -.9, 0, .5); const fin = new THREE.Mesh(new THREE.ConeGeometry(.9, 2.4, 4), M(c)); fin.position.set(-.5, 2, 0); fin.scale.z = .3; g.add(fin); const tail = new THREE.Group(); tail.position.set(-3.5, 0, 0); g.add(tail); const tf = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.6, 4), M(c)); tf.rotation.z = HALF; tf.position.x = -1.2; tf.scale.z = .3; tail.add(tf);
  const jaw = new THREE.Group(); jaw.position.set(2.2, -.6, 0); g.add(jaw); box(jaw, 2.6, .5, 2.1, 0xe8eef2, .9, -.2, 0, .2); for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.16, .45, 4), M(0xffffff)); t.position.set(.4 + i * .45, .2, .95); jaw.add(t); const t2 = t.clone(); t2.position.z = -.95; jaw.add(t2); }
  for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.16, .45, 4), M(0xffffff)); t.rotation.z = Math.PI; t.position.set(2.6 + i * .45, -.4, 1.0); g.add(t); }
  box(g, .2, .4, .4, 0x111111, 2.8, .5, 1.15, .05); box(g, .2, .4, .4, 0x111111, 2.8, .5, -1.15, .05);
  g.userData.up = (T, open = 0) => { tail.rotation.y = Math.sin(T * 6) * .4; jaw.rotation.z = -open * .7; }; return g; }
function tank() {
  const sh = makeShell({ sky: 0x0b5a8a, fog: [8, 70], sun: 1.6, hemi: 1.4, shadowSize: 30 }); const { scene } = sh; sh.scene.fog.color.set(0x0b5a8a); ground(scene, 0xd8c690, 400);
  const r = rng(12); for (let i = 0; i < 16; i++) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(1 + r() * 2, 0), M(0x6d7a85, { flatShading: true })); k.position.set((r() - .5) * 50, .5, -r() * 30); scene.add(k); }
  for (let i = 0; i < 14; i++) { const w = box(scene, .5, 4 + r() * 6, .5, 0x2fbf5a, (r() - .5) * 40, 3, -5 - r() * 20, .2); w.rotation.z = (r() - .5) * .3; }
  box(scene, 70, 40, .6, M(0xbfe9ff, { transparent: true, opacity: .15 }), 0, 20, 14, .05);
  const bub = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.18 + r() * .2, 8, 6), M(0xdff6ff, { transparent: true, opacity: .7 })); scene.add(m); bub.push({ m, x: (r() - .5) * 30, z: (r() - .5) * 16, ph: r() }); }
  const up = (T) => bub.forEach(b => { const u = (T * .3 + b.ph) % 1; b.m.position.set(b.x + Math.sin(T * 2 + b.ph * 9) * .4, u * 30, b.z); });
  const sg = sign('SHARK TANK', 10, 2.4, '#e94b3c', '#ffffff'); sg.position.set(0, 22, -24); scene.add(sg);
  return { sh, scene, up };
}
S(33.67, 36.07, () => {
  const { sh, scene, up } = tank(); const r = rosa('shock'); holdCake(r); scene.add(r.g); const tp = teleport(scene); const sh1 = shark(scene, 1.2), sh2 = shark(scene, 1);
  return { ...sh, update(T) {
    up(T); const u = seg(T, 33.7, 35.2); r.g.position.set(0, lerp(20, 8, ease(u)), 0); r.g.rotation.set(0, .3, Math.sin(T * 2) * .1); floatPose(r, T, .8); tp(T, 33.7, V(0, 23, 0));
    const a = T * .8; sh1.position.set(Math.cos(a) * 12, 6 + Math.sin(T) * 1, Math.sin(a) * 12 - 2); sh1.rotation.y = -a - HALF; sh1.userData.up(T); const b = -T * .6 + 2; sh2.position.set(Math.cos(b) * 16, 12, Math.sin(b) * 10 - 6); sh2.rotation.y = -b + HALF; sh2.userData.up(T + 1);
    const k = ease(seg(T, 33.67, 36.07)); look(sh.camera, lerp(8, -6, k), lerp(16, 10, k), lerp(22, 20, k), 0, lerp(14, 9, k), 0, 0, T); sh.focus(0, 6, 0);
    return { popups: P(T, 33.69, 'A GIANT...', '#ffffff', .13, true, 1.1).concat(P(T, 34.8, 'SHARK TANK!', '#4fc3ff', .13, true)), punch: T > 35.18 ? 35.2 : T > 34.78 ? 34.8 : 33.69 };
  } };
});
// 20 A shark opens its mouth… – shark swims straight at her, jaws opening, close
S(36.07, 37.56, () => {
  const { sh, scene, up } = tank(); const r = rosa('shock'); holdCake(r); scene.add(r.g); const s = shark(scene, 1.6);
  return { ...sh, update(T) {
    up(T); r.g.position.set(0, 7, 0); r.g.rotation.y = HALF; floatPose(r, T, 1.5); r.setFace(T > 37.1 ? 'tired' : 'shock'); if (T > 37.1) sneezePose(r, seg(T, 37.1, 37.56) * .7);
    const u = ease(seg(T, 36.07, 36.8)); s.position.set(lerp(30, 8.5, u), 9.5, 0); s.rotation.y = Math.PI; s.userData.up(T, seg(T, 36.6, 37.0));
    const k = ease(seg(T, 36.07, 37.56)); look(sh.camera, lerp(2.5, 2, k), 10, lerp(21, 18, k), 2.2, 9.5, 0, 0, T); sh.focus(0, 6, 0);
    return { popups: P(T, 36.09, 'IT OPENS ITS MOUTH...', '#ffffff', .13, true), punch: 36.09, vignette: .45 };
  } };
});
// 21 ACHOO! – jaws snap shut on nothing, POOF bubbles
S(37.56, 38.27, () => {
  const { sh, scene, up } = tank(); const r = rosa('tired'); holdCake(r); scene.add(r.g); const s = shark(scene, 1.6); const tp = teleport(scene);
  return { ...sh, update(T) {
    up(T); r.g.position.set(0, 7, 0); r.g.rotation.y = HALF; holdPose(r, T); sneezePose(r, .7 + seg(T, 37.56, 37.7) * .3); r.g.visible = T < 37.72; tp(T, 37.72, V(0, 11, 0), 1.2);
    s.position.set(lerp(9, 4, seg(T, 37.56, 38.0)), 9.5, 0); s.rotation.y = Math.PI; s.userData.up(T, T < 37.85 ? 1 : 0); s.children.forEach(() => {}); if (T > 37.85) s.rotation.z = Math.sin(T * 20) * .05;
    look(sh.camera, 1, 10, 17, 2, 9.5, 0, shake(T, 37.58, .5, .5), T); sh.focus(0, 6, 0);
    return { popups: P(T, 37.58, 'ACHOO!', '#ff5fa2', .13, true), punch: 37.58, speed: .6 };
  } };
});
// 22 Now she is floating on the Moon, holding the cake with both hands!
S(38.27, 41.33, () => {
  const { sh, scene } = moonShell({ seed: 22, ex: 20, ey: 26, ez: -90 }); const r = rosa('shock'); holdCake(r); scene.add(r.g); const tp = teleport(scene); const d = moonDust(scene);
  return { ...sh, update(T) {
    const sw = T > 39.67; tp(T, 38.29, V(0, 9, 0)); r.g.position.set(0, 4 + Math.sin(T * 1.6) * 1.2, 0); r.g.rotation.set(0, sw ? -.2 : .5, Math.sin(T * 1.2) * .2); floatPose(r, T, .6); if (sw) r.setFace('grin');
    if (!sw) { const k = ease(seg(T, 38.27, 39.67)); look(sh.camera, lerp(-16, -12, k), lerp(4, 6, k), lerp(24, 20, k), 0, lerp(10, 8, k), -8, 0, T); }
    else { const k = ease(seg(T, 39.67, 41.33)); look(sh.camera, lerp(1, 2.5, k), lerp(7, 7.5, k), lerp(11, 9.5, k), 0, 7.4, 0, 0, T); }
    sh.focus(0, 0, 0);
    return { popups: P(T, 38.29, 'ON THE MOON!', '#ffd23a', .13, true, 1.38).concat(P(T, 39.69, 'CAKE STILL PERFECT!', '#ffffff', .13, true)), punch: T > 39.67 ? 39.69 : 38.29 };
  } };
});
// 23 CTA 2 – Follow now, part two is even crazier! – Rosa waves at the viewer on the Moon, Earth rises
S(41.33, 43.87, () => {
  const { sh, scene } = moonShell({ seed: 23, ex: -10, ey: 18, ez: -70 }); const r = rosa('grin'); const kc = holdCake(r); scene.add(r.g);
  return { ...sh, update(T) {
    r.g.position.set(0, 2.5 + Math.sin(T * 2) * .5, 0); floatPose(r, T, .4); r.armR.rotation.x = 0; r.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; kc.position.x = -.4;
    const k = ease(seg(T, 41.33, 43.87)); look(sh.camera, lerp(-3, 1, k), lerp(6, 6.8, k), lerp(15, 13, k), 0, lerp(7, 6.8, k), -2, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'follow', t0: 41.35, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, popups: P(T, 41.35, 'FOLLOW NOW!', '#ff2d55', .13, true), punch: 41.35 };
  } };
});
// 24 Rosa needs one last sneeze, to the castle – she looks at Earth, castle thought bubble zoom
S(43.87, 46.47, () => {
  const { sh, scene } = moonShell({ seed: 24, ex: 0, ey: 22, ez: -60 }); const r = rosa('determined'); holdCake(r); scene.add(r.g);
  const bub = new THREE.Group(); scene.add(bub); const bb = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), M(0xffffff, { transparent: true, opacity: .92 })); bb.scale.z = .3; bub.add(bb); const cst = castleExt(bub, 0, 0, .14); cst.position.set(0, -2.2, 1.6);
  [[1.4, -4.2, .9], [2.0, -5.8, .55]].forEach(([x, y, s]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 12, 8), M(0xffffff)); m.position.set(x, y, 0); bub.add(m); });
  return { ...sh, update(T) {
    r.g.position.set(0, 0, 0); holdPose(r, T); r.g.rotation.y = .2; const bs = easeOut(seg(T, 45.5, 45.8)); bub.visible = T > 45.5; bub.position.set(-4.5, 13, 0); bub.scale.setScalar(bs * .9 + .01);
    if (T < 45.5) { const k = ease(seg(T, 43.87, 45.5)); look(sh.camera, lerp(5, 3, k), 5.2, lerp(10, 8, k), 0, 4.9, 0, 0, T); } else { const k = ease(seg(T, 45.5, 46.47)); look(sh.camera, lerp(4, 3, k), 8, lerp(20, 18, k), -2, 8.5, 0, 0, T); }
    bub.quaternion.copy(sh.camera.quaternion); sh.focus(0, 0, 0);
    return { popups: P(T, 43.89, 'ONE LAST SNEEZE...', '#ffffff', .13, true, 1.64).concat(P(T, 45.53, 'TO THE CASTLE!', '#cdb4db', .13, true)), punch: T > 45.5 ? 45.53 : 43.89 };
  } };
});
// 25 She sniffs the pepper… – extreme close-up, pepper shaker under her nose
S(46.47, 47.69, () => {
  const { sh, scene } = moonShell({ seed: 25, ex: -8, ey: 10, ez: -40 }); const r = rosa('determined'); scene.add(r.g); const sk = shaker(r.hips, .6); sk.position.set(1.1, 1.9, 1.5); sk.rotation.x = -.8; sk.rotation.z = .3; const pp = puff(scene, 0x333333, 12);
  return { ...sh, update(T) {
    r.g.position.set(0, 0, 0); idlePose(r, T); r.armR.rotation.x = -2.2; sneezePose(r, seg(T, 46.9, 47.69) * .68); r.setFace(T > 46.9 ? 'tired' : 'determined'); pp(((T - 46.6) % .8) * 1.2, V(.5, 5.0, 1.8), .25);
    const k = ease(seg(T, 46.47, 47.69)); look(sh.camera, lerp(-3.5, -2.5, k), 5.4, lerp(8, 6, k), 0, 4.9, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 46.49, 'SHE SNIFFS THE PEPPER...', '#ffffff', .13, true), punch: 46.49, vignette: .35 };
  } };
});
// 26 ACHOO! – the moon sneeze, giant puff, Earth behind
S(47.69, 48.43, () => {
  const { sh, scene } = moonShell({ seed: 26, ex: 6, ey: 16, ez: -50 }); const r = rosa('tired'); holdCake(r); scene.add(r.g); const tp = teleport(scene);
  return { ...sh, update(T) {
    holdPose(r, T); sneezePose(r, .7 + seg(T, 47.69, 47.85) * .3); r.g.visible = T < 47.9; tp(T, 47.9, V(0, 4, 0), 1.6);
    look(sh.camera, 3, 5, 14, 0, 5.5, 0, shake(T, 47.7, .6, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 47.71, 'ACHOO!!!', '#ff5fa2', .13, true), punch: 47.71, flash: T > 47.9 && T < 48.0 ? .5 : 0, speed: .8 };
  } };
});
// 27 She crashes through the castle window – exterior, she bursts through the glass with the cake
S(48.43, 50.03, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [90, 360], sun: 2.4, hemi: 1.25, shadowSize: 40 }); const { scene } = sh; ground(scene, 0x5bbf4a, 1400); castleExt(scene, 0, -10, 1); const r = rosa('shock'); holdCake(r); scene.add(r.g); const tp = teleport(scene);
  const gl = []; const q = rng(27); for (let i = 0; i < 24; i++) { const m = box(scene, .5 + q() * .6, .6 + q() * .7, .08, M(0x9fd2ff, { roughness: .1, transparent: true, opacity: .8 }), 0, 0, 0, .02); gl.push({ m, v: V((q() - .5) * 8, (q() - .5) * 6, -2 - q() * 5) }); }
  return { ...sh, update(T) {
    tp(T, 48.45, V(-24, 20, 18)); const u = seg(T, 48.45, 49.65); r.g.position.set(lerp(-24, -3.4, ease(u)), lerp(18, 8, ease(u)), lerp(18, -5, u)); r.g.rotation.set(-.3, .7, 0); holdPose(r, T); r.legL.rotation.x = .6; r.legR.rotation.x = -.3; r.g.visible = T < 49.72;
    const gt = T - 49.6; gl.forEach(({ m, v }) => { m.visible = gt > 0; m.position.set(-3.4 + v.x * gt, 11 + v.y * gt - 6 * gt * gt, -4.6 + v.z * gt * .4); m.rotation.set(gt * 6, gt * 5, gt * 4); });
    const k = ease(seg(T, 48.43, 50.03)); look(sh.camera, lerp(-20, -12, k), lerp(14, 12, k), lerp(34, 26, k), lerp(-12, -3, k), lerp(14, 11, k), -6, shake(T, 49.6, .5, .5), T); sh.focus(0, 0, -6);
    return { popups: P(T, 48.45, 'CRASH!', '#ffffff', .13, true, .7).concat(P(T, 49.25, 'THROUGH THE WINDOW!', '#4fc3ff', .13, true)), punch: T > 49.23 ? 49.25 : 48.45 };
  } };
});
// 28 …and lands the cake perfectly on the wedding table! – hall, she slides along the table, cake stops in the centre
S(50.03, 51.82, () => {
  const { sh, scene } = hall(); const r = rosa('grin'); scene.add(r.g); const kc = cake(.9); scene.add(kc); const br = randomChar('love', { hair: 'veil', shirt: 0xffffff, dress: 0xffffff, skin: SKINS.light }); br.g.position.set(-3, 0, -10.5); scene.add(br.g); const gr = randomChar('love', { shirt: 0x111111, pants: 0x111111, tie: 0xffffff, hair: 'side' }); gr.g.position.set(3, 0, -10.5); scene.add(gr.g);
  const gl = []; const q = rng(28); for (let i = 0; i < 16; i++) { const m = box(scene, .5, .6, .08, M(0x9fd2ff, { transparent: true, opacity: .8 }), 0, 0, 0, .02); gl.push({ m, v: V((q() - .5) * 10, 3 + q() * 4, 6 + q() * 6) }); }
  return { ...sh, update(T) {
    const u = ease(seg(T, 50.03, 50.9)); kc.position.set(lerp(-12, 0, u), 2.95, -6); kc.rotation.y = (1 - u) * 6; r.g.position.set(lerp(-18, -11.5, u), u < 1 ? lerp(8, 0, u) : 0, -2); r.g.rotation.y = HALF * .6; holdPose(r, T); if (T > 50.9) { cheerPose(r, T); }
    idlePose(br, T); idlePose(gr, T); if (T > 50.9) { br.setFace('shock'); gr.setFace('shock'); } if (T > 51.3) { br.setFace('love'); gr.setFace('grin'); cheerPose(gr, T); }
    const gt = T - 50.03; gl.forEach(({ m, v }) => { m.visible = gt < 1.4; m.position.set(-20 + v.z * gt, 12 + v.y * gt - 9 * gt * gt, -16 + v.x * gt * .3); m.rotation.set(gt * 6, gt * 5, 0); });
    const sw = T > 50.9; if (!sw) look(sh.camera, -4, 8, 12, -5, 4, -6, 0, T); else { const k = ease(seg(T, 50.9, 51.82)); look(sh.camera, lerp(2.5, 1.5, k), lerp(5.5, 5, k), lerp(4, 3, k), 0, 3.9, -6, shake(T, 50.92, .25, .3), T); }
    sh.focus(0, 0, -6);
    return { popups: P(T, 50.05, 'THE CAKE...', '#ffffff', .13, true, .85).concat(P(T, 50.92, 'PERFECT!', '#3dd16b', .13, true)), punch: T > 50.9 ? 50.92 : 50.05 };
  } };
});
// 29 The queen claps! – queen claps, confetti, guests cheer
S(51.82, 53.05, () => {
  const { sh, scene } = hall(); const q = queen('grin'); q.g.position.set(0, 0, 1); scene.add(q.g); const cf = confettiSystem(scene, 60, V(0, 9, 0)); const gs = []; for (let i = 0; i < 4; i++) { const c = randomChar('grin'); c.g.position.set([-7, -4, 4, 7][i], 0, -2); scene.add(c.g); gs.push(c); }
  return { ...sh, update(T) {
    idlePose(q, T); const cl = Math.abs(Math.sin(T * 12)); q.armL.rotation.x = -1.3; q.armR.rotation.x = -1.3; q.armL.rotation.z = .6 * cl; q.armR.rotation.z = -.6 * cl; gs.forEach((c, i) => cheerPose(c, T + i)); cf(T - 52.0);
    const k = ease(seg(T, 51.82, 53.05)); look(sh.camera, lerp(-3, 2, k), 5.4, lerp(14, 12, k), 0, 4.9, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 51.84, 'THE QUEEN CLAPS!', '#ffd23a', .13, true), punch: 51.84 };
  } };
});
// 30 But wait… who swapped the flour? – dark kitchen, slow push on the flour sack, pepper spilling out
S(53.05, 55.13, () => {
  const { sh, scene } = kitchen({ wall: 0x5a4a6a }); sh.sun.intensity = .5; sh.hemi.intensity = .5; scene.background = new THREE.Color(0x1b1827); const fs = flourSack(scene, 0, 0, 1.3); fs.rotation.z = .25;
  const r = rng(30); for (let i = 0; i < 80; i++) box(scene, .14, .14, .14, 0x1a1a1a, 2 + r() * 3, .1, 1 + (r() - .5) * 3, .02);
  const lt = new THREE.PointLight(0xb070ff, 50, 30); lt.position.set(-3, 8, 6); scene.add(lt); const sk = shaker(scene, 1); sk.position.set(4, 0, 2); sk.rotation.z = HALF * .9;
  return { ...sh, update(T) {
    const k = ease(seg(T, 53.05, 55.13)); look(sh.camera, lerp(7, 4, k), lerp(4, 3.6, k), lerp(14, 8, k), 1.5, 2.4, 0, 0, T); sh.focus(0, 0, 0); lt.intensity = 40 + Math.sin(T * 20) * 8;
    return { popups: P(T, 53.07, 'BUT WAIT...', '#ffffff', .13, true, .7).concat(P(T, 53.79, 'WHO SWAPPED THE FLOUR?', '#b070ff', .13, true)), punch: T > 53.77 ? 53.79 : 53.07, vignette: .6 };
  } };
});
// 31 Chef Gustav, her jealous cake rival – reveal from the shadows, evil grin, rubs hands, rival cake behind
S(55.13, 57.7, () => {
  const { sh, scene } = kitchen({ wall: 0x4a3a5a }); sh.sun.intensity = .7; sh.hemi.intensity = .6; scene.background = new THREE.Color(0x1b1827); const g = gustav('grin'); g.g.position.set(0, 0, 0); scene.add(g.g); const sk = shaker(g.armR, .55); sk.position.set(0, -2.3, .3);
  const lt = new THREE.PointLight(0xb070ff, 90, 30); lt.position.set(2, 6, 7); scene.add(lt); const ugly = cake(.9, 3); ugly.position.set(-5, 3.3, -3); scene.add(ugly); box(scene, 4, 3.2, 3, 0x6d4c41, -5, 1.6, -3, .1); const lb = sign('GUSTAV', 3.6, 1, '#5b2a86', '#ffffff'); lb.position.set(-5, 2.2, -1.4); scene.add(lb);
  return { ...sh, update(T) {
    idlePose(g, T); const rub = Math.sin(T * 14) * .2; g.armL.rotation.x = -1.2; g.armR.rotation.x = -1.2; g.armL.rotation.z = .45 + rub; g.armR.rotation.z = -.45 - rub;
    const sw = T > 56.17; if (!sw) { const k = ease(seg(T, 55.13, 56.17)); look(sh.camera, lerp(2, 1, k), lerp(5, 5.4, k), lerp(9, 7, k), 0, 5.1, 0, 0, T); lt.intensity = lerp(10, 90, k); }
    else { const k = ease(seg(T, 56.17, 57.7)); look(sh.camera, lerp(-6, -3, k), lerp(6, 5.5, k), lerp(14, 11, k), -1.5, 4.4, -1, 0, T); }
    sh.focus(0, 0, 0);
    return { popups: P(T, 55.15, 'CHEF GUSTAV!', '#b070ff', .13, true, 1.02).concat(P(T, 56.19, 'JEALOUS CAKE ENEMY!', '#ff5f5f', .13, true)), punch: T > 56.17 ? 56.19 : 55.15, vignette: .45 };
  } };
});
// 32 He sniffed his own pepper, and now he is stuck on the Moon! – Gustav sneezes, POOF, alone on the Moon, angry
S(57.7, 60.47, () => {
  const { sh, scene } = kitchen({ wall: 0x4a3a5a }); sh.sun.intensity = .7; sh.hemi.intensity = .6; scene.background = new THREE.Color(0x1b1827); const g = gustav('grin'); scene.add(g.g); const sk = shaker(g.armR, .55); sk.position.set(0, -2.3, .3); const tp = teleport(scene);
  const MN = new THREE.Group(); MN.position.set(400, 0, 0); scene.add(MN);
  const mg = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), M(0xa7a7b0)); mg.rotation.x = -HALF; mg.receiveShadow = true; MN.add(mg); const r = rng(5); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6 + r() * 1.4, 0), M(0x8d8d96, { flatShading: true })); m.position.set((r() - .5) * 40, .3, -r() * 30); MN.add(m); }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(140, 24, 12), new THREE.MeshBasicMaterial({ color: 0x05060f, side: THREE.BackSide, fog: false })); sky.position.set(400, 0, 0); scene.add(sky); const e = earth(scene, 380, 30, -90, 16); e.material.fog = false;
  const g2 = gustav('angry'); g2.g.position.set(400, 0, 0); scene.add(g2.g); const tp2 = teleport(scene);
  return { ...sh, update(T) {
    const sw = T > 59.1; idlePose(g, T); g.armR.rotation.x = -2.2; if (!sw) { sneezePose(g, seg(T, 58.3, 59.0)); g.setFace(T > 58.3 ? 'tired' : 'grin'); g.g.visible = T < 59.0; tp(T, 59.0, V(0, 5, 0), 1.2); }
    idlePose(g2, T); g2.armL.rotation.z = -2.4 - Math.sin(T * 10) * .3; g2.armR.rotation.z = 2.4 + Math.sin(T * 10) * .3; g2.g.position.y = Math.abs(Math.sin(T * 3)) * 1.2; tp2(T, 59.12, V(400, 5, 0), 1.2); sh.scene.fog = null;
    if (!sw) { const k = ease(seg(T, 57.7, 59.1)); look(sh.camera, lerp(3, 1.5, k), 5.4, lerp(10, 7, k), 0, 5, 0, 0, T); sh.focus(0, 0, 0); }
    else { const k = ease(seg(T, 59.1, 60.47)); look(sh.camera, 400 + lerp(-4, 3, k), lerp(5, 6.5, k), lerp(16, 13, k), 400, 5.5, -4, shake(T, 59.12, .3, .4), T); sh.focus(400, 0, 0); scene.background = new THREE.Color(0x05060f); sh.hemi.intensity = 1.1; sh.sun.intensity = 2.2; }
    return { popups: P(T, 57.72, 'HE SNIFFED HIS OWN PEPPER!', '#ffffff', .13, true, 1.38).concat(P(T, 59.12, 'STUCK ON THE MOON!', '#ffd23a', .13, true)), punch: T > 59.1 ? 59.12 : 57.72, vignette: sw ? .2 : .4 };
  } };
});
// 33 Should Rosa bring him back? – Rosa next to the cake in the hall, looks at the viewer, shrugs
S(60.47, 61.84, () => {
  const { sh, scene } = hall(); const r = rosa('determined'); r.g.position.set(-2.5, 0, 0); scene.add(r.g); const kc = cake(.9); kc.position.set(1.5, 2.95, -6); scene.add(kc); const sk = shaker(r.armR, .5); sk.position.set(0, -2.2, .3);
  return { ...sh, update(T) {
    idlePose(r, T); r.armR.rotation.x = -1.4; r.armL.rotation.z = -.8 - Math.sin(T * 4) * .1; r.head.rotation.z = Math.sin(T * 2) * .12;
    const k = ease(seg(T, 60.47, 61.84)); look(sh.camera, lerp(0, -1, k), 5.6, lerp(12, 10, k), -1.5, 4.6, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 60.49, 'SHOULD ROSA', '#ffffff', .13, true, .6).concat(P(T, 61.09, 'BRING HIM BACK?', '#ffd23a', .13, true)), punch: T > 61.07 ? 61.09 : 60.49 };
  } };
});
// 34 end – Moon: Gustav jumps angrily, Rosa's cake slice floats past; end card
S(61.84, 65.6, () => {
  const { sh, scene } = moonShell({ seed: 34, ex: -6, ey: 26, ez: -80 }); const g = gustav('angry'); scene.add(g.g); const kc = cake(.4, 3); scene.add(kc); const cf = confettiSystem(scene, 40, V(0, 10, -6));
  return { ...sh, update(T) {
    idlePose(g, T); g.g.position.set(0, Math.abs(Math.sin(T * 3)) * 2, 0); g.armL.rotation.z = -2.5 - Math.sin(T * 10) * .3; g.armR.rotation.z = 2.5 + Math.sin(T * 10) * .3; kc.position.set(6 - (T - 61.84) * 3, 10.5 + Math.sin(T * 2) * .5, 2); kc.rotation.set(T, T * .7, 0); cf((T - 61.9) % 2.2);
    const k = ease(seg(T, 61.84, 65.6)); look(sh.camera, lerp(-5, 5, k), 7, 22, 0, 6.5, -4, 0, T); sh.focus(0, 0, 0);
    return { endcard: T - 62.0, punch: 61.86 };
  } };
});
