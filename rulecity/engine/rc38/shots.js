// RC38 – In a town where every wish makes you one year younger (greedy banker Mr. Coin, 50, wishes for gold again and again until he is a baby; the gold bursts out of the bank as a golden waterfall, floods the street, baby Coin surfs the gold wave toward the river bridge, his last wish STOP freezes it – twist: his grandma wished all week, is 20 again and now owns the bank). Timed to rc38/words.json (voice atempo 1.2)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, dustSystem, room, picture, checkerTex } from '../kit.js';

export const TOTAL = 68.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- gold ----------
const GOLD = M(0xffc531, { metalness: .5, roughness: .32, emissive: 0x7a5200, emissiveIntensity: .35 });
const GOLD2 = M(0xffd95a, { metalness: .4, roughness: .3, emissive: 0x8a6400, emissiveIntensity: .45 });
const coinGeo = new THREE.CylinderGeometry(.7, .7, .18, 16);
function coin(parent, mat = GOLD) { const m = new THREE.Mesh(coinGeo, mat); m.castShadow = true; parent.add(m); return m; }
function goldBar(parent, s = 1) { const g = new THREE.Group(); parent.add(g); box(g, 2.2 * s, .8 * s, 1.1 * s, GOLD, 0, .4 * s, 0, .1 * s); box(g, 1.7 * s, .12 * s, .7 * s, GOLD2, 0, .82 * s, 0, .05 * s); return g; }
function coinRain(scene, n, cx, cz, w, top = 30, seed = 3, d = null) {
  const r = rng(seed); const cs = []; for (let i = 0; i < n; i++) { const m = coin(scene, i % 3 ? GOLD : GOLD2); cs.push({ m, x: cx + (r() - .5) * w, z: cz + (r() - .5) * (d ?? w * .6), ph: r(), sp: 14 + r() * 8, rs: 2 + r() * 8 }); }
  return (T, floor = 0) => cs.forEach(c => { const per = (top - floor) / c.sp; const u = ((T / per) + c.ph) % 1; c.m.position.set(c.x, top - (top - floor) * u, c.z); c.m.rotation.set(T * c.rs, T * 2, c.rs); });
}
function barRain(scene, n, cx, cz, w, top = 26, seed = 5) {
  const r = rng(seed); const bs = []; for (let i = 0; i < n; i++) { const b = goldBar(scene, .8); bs.push({ b, x: cx + (r() - .5) * w, z: cz + (r() - .5) * w * .5, ph: r(), sp: 12 + r() * 6, rs: 1 + r() * 4 }); }
  return (T, on = true) => bs.forEach(c => { c.b.visible = on; const per = top / c.sp; const u = ((T / per) + c.ph) % 1; c.b.position.set(c.x, top * (1 - u), c.z); c.b.rotation.set(T * c.rs, c.rs, T * c.rs * .5); });
}
function goldSea(scene, o = {}) {
  const g = new THREE.Group(); scene.add(g); const w = o.w ?? 200, d = o.d ?? 60;
  const pl = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), GOLD); pl.position.y = -.5; pl.receiveShadow = true; g.add(pl);
  const r = rng(o.seed ?? 4); const cs = []; for (let i = 0; i < (o.n ?? 140); i++) { const m = coin(g, i % 3 ? GOLD : GOLD2); cs.push({ m, x: (r() - .5) * w * .95, z: (r() - .5) * d * .95, a: r() * 6 }); }
  g.userData.up = (T) => cs.forEach(c => { c.m.position.set(c.x, .12 + Math.sin(T * 3 + c.a) * .15, c.z); c.m.rotation.set(.4 * Math.sin(T * 2 + c.a), c.a, .3 * Math.cos(T * 2 + c.a)); });
  return g;
}
// rolling gold wave: crest along z, moving toward +x
function goldWave(scene, o = {}) {
  const g = new THREE.Group(); scene.add(g); const len = o.len ?? 70, R = o.r ?? 8;
  const hump = new THREE.Mesh(new THREE.CylinderGeometry(R, R, len, 28), GOLD); hump.rotation.x = HALF; hump.castShadow = true; g.add(hump);
  const back = new THREE.Mesh(new THREE.BoxGeometry(80, R * 1.0, len), GOLD); back.position.set(-40, -R * .5 + R * .5, 0); back.receiveShadow = true; g.add(back);
  const r = rng(o.seed ?? 8); const sp = []; for (let i = 0; i < (o.n ?? 60); i++) { const m = coin(g, i % 2 ? GOLD2 : GOLD); sp.push({ m, z: (r() - .5) * len * .9, ph: r(), vx: 3 + r() * 6, vy: 6 + r() * 8, rs: 3 + r() * 8 }); }
  g.userData.up = (T) => { hump.rotation.y = T * 2; sp.forEach(c => { const t = ((T * .9) + c.ph) % 1.2; c.m.position.set(R * .3 + c.vx * t, R * .9 + c.vy * t - 14 * t * t, c.z); c.m.rotation.set(T * c.rs, c.rs, T); c.m.visible = c.m.position.y > 0; }); };
  return g;
}

// ---------- characters ----------
function coinMan(age = 50, f = 'grin') {
  const hc = age >= 45 ? 0xbbbbbb : age >= 35 ? 0x6b5a4a : 0x3a2a1c;
  const c = makeChar({ skin: SKINS.light, shirt: 0x1d2b4f, sleeve: 0x1d2b4f, pants: 0x1d2b4f, tie: 0xffc531, hair: age >= 8 ? 'side' : 'bald', hairColor: hc, mustache: age >= 45, face: f, shoes: 0x111111 });
  box(c.hips, .9, .45, .1, 0xffffff, 0, 1.78, .52, .03);
  const mono = new THREE.Mesh(new THREE.TorusGeometry(.24, .06, 8, 18), GOLD); mono.position.set(.32, .82, .72); c.head.add(mono);
  if (age < 8) box(c.head, .3, .35, .3, 0x8a5a35, 0, 1.45, .25, .12);
  return c;
}
function babyCoin(f = 'grin') { const c = coinMan(1, f); c.g.scale.setScalar(.45); const pac = new THREE.Mesh(new THREE.TorusGeometry(.18, .06, 8, 16), M(0xff8fab)); pac.position.set(0, .42, .72); c.head.add(pac); pac.visible = false; c.pac = pac; return c; }
function baker(young = false, f = 'happy') {
  const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, sleeve: 0xffffff, pants: 0x3b3b3b, hair: young ? 'side' : 'bald', hairColor: 0x5a3825, mustache: !young, face: f });
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(.75, .65, 1.2, 16), M(0xffffff)); hat.position.set(0, 1.95, 0); c.head.add(hat); const top = new THREE.Mesh(new THREE.SphereGeometry(.85, 14, 10), M(0xffffff)); top.position.set(0, 2.6, 0); c.head.add(top);
  box(c.hips, 1.6, 1.6, .1, 0xffd6a5, 0, .7, .53, .05); return c;
}
function grandpa(f = 'happy') { const c = makeChar({ skin: SKINS.brown, shirt: 0x8e6c4a, sleeve: 0x8e6c4a, pants: 0x5d6d7e, hair: 'default', hairColor: 0xdddddd, glasses: true, mustache: true, face: f, shoes: 0x6d4c41 }); return c; }
function grandma(young = false, f = 'grin') {
  const c = makeChar({ skin: SKINS.pale, shirt: 0xcdb4db, sleeve: 0xcdb4db, pants: 0x8e44ad, dress: 0x8e44ad, hair: 'bun', hairColor: young ? 0x8a4b20 : 0xdddddd, glasses: true, shoes: 0x6d4c41, face: f });
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .28; const p = new THREE.Mesh(new THREE.SphereGeometry(.11, 8, 6), M(0xffffff, { roughness: .2 })); p.position.set(Math.sin(a) * .7, 1.95 - Math.cos(a) * .25, .55); c.hips.add(p); }
  return c;
}
function sit(c, T = 0) { resetPose(c); c.hips.position.y = 2.0; c.legL.rotation.x = -1.45; c.legR.rotation.x = -1.45; c.head.rotation.y = Math.sin(T * .8) * .1; }
function surfPose(c, T) { resetPose(c); c.legL.rotation.x = .25; c.legR.rotation.x = -.25; c.hips.position.y = 1.85; c.armL.rotation.z = -1.4 + Math.sin(T * 6) * .2; c.armR.rotation.z = 1.4 - Math.sin(T * 6 + 1) * .2; c.hips.rotation.z = Math.sin(T * 3) * .1; }
function shoutPose(c, T) { idlePose(c, T, .3); c.armL.rotation.z = -2.7; c.armR.rotation.z = 2.7; c.head.rotation.x = -.25; }

// ---------- props / sets ----------
function signsSet(parent, texts, w, h, bg, fg) { return texts.map(t => { const s = sign(t, w, h, bg, fg); parent.add(s); s.visible = false; return s; }); }
function sparks(scene, n = 40, col = [0xfff3a0, 0xffd23a, 0xffffff], g = 14) {
  const r = rng(n + 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.28, .28, .28), new THREE.MeshStandardMaterial({ color: col[i % col.length], emissive: col[i % col.length], emissiveIntensity: 1.2 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 14, 3 + r() * 9, (r() - .5) * 14) }); }
  return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.4; if (!m.visible) return; m.position.set(o.x + v.x * t, o.y + v.y * t - g * t * t, o.z + v.z * t); });
}
function burst(scene, col = 0xffd23a) {
  const g = new THREE.Group(); scene.add(g); const rays = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.35, 1.8, .2), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.2 })); g.add(m); rays.push({ m, a: i / 12 * Math.PI * 2 }); }
  return (t, pos, cam, size = 1) => { g.visible = t > 0 && t < .7; if (!g.visible) return; g.position.copy(pos); g.quaternion.copy(cam.quaternion); const k = easeOut(t / .7); rays.forEach(({ m, a }) => { const d = (1 + k * 4) * size; m.position.set(Math.cos(a) * d, Math.sin(a) * d, 0); m.rotation.z = a - HALF; m.scale.setScalar(size * (1 - k * .6)); }); };
}
function puff(scene, col = 0xffffff) { const r = rng(21); const ps = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 0), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .6, transparent: true, opacity: .9, flatShading: true })); m.visible = false; scene.add(m); ps.push({ m, d: V(r() - .5, r() * .8, r() - .5).normalize(), s: 4 + r() * 5 }); } return (t, o) => ps.forEach(p => { p.m.visible = t > 0 && t < 1; if (!p.m.visible) return; const k = easeOut(t); p.m.position.set(o.x + p.d.x * p.s * k, o.y + p.d.y * p.s * k, o.z + p.d.z * p.s * k); p.m.scale.setScalar(.5 + k * .8); p.m.material.opacity = .75 * (1 - t) * (1 - t); }); }
function piggy(parent) { const g = new THREE.Group(); parent.add(g); const b = new THREE.Mesh(new THREE.SphereGeometry(1.2, 18, 14), GOLD); b.scale.set(1.25, 1, 1); g.add(b); const sn = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .35, 14), GOLD2); sn.rotation.z = HALF; sn.position.set(1.55, .05, 0); g.add(sn); [[-.7, .6], [.7, .6], [-.7, -.6], [.7, -.6]].forEach(([x, z]) => box(g, .35, .6, .35, GOLD, x, -1.0, z, .1)); box(g, .3, .4, .15, GOLD, 1.0, 1.0, .45, .05); box(g, .3, .4, .15, GOLD, 1.0, 1.0, -.45, .05); box(g, .8, .08, .25, 0x222222, 0, 1.18, 0, .03); return g; }
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x8fd3ff, fog: [140, 460], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.4, hemi: o.hemi ?? 1.2 }); const { scene } = sh;
  ground(scene, 0x5bbf4a, 1400); if (o.road !== false) { patch(scene, 0, 0, 1400, 15, 0x4a4f5a); for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04); }
  patch(scene, 0, -10, 1400, 5, 0xd8d2c4, .03); patch(scene, 0, 10, 1400, 5, 0xd8d2c4, .03);
  const seed = o.seed ?? 0;
  for (let i = 0; i < 44; i++) { const x = -270 + i * 12.5; if (o.gap && Math.abs(x - (o.gapX ?? 0)) < (o.gapW ?? 14)) continue; building(scene, x, -19, 11.5, 11 + ((i * 7 + seed) % 14), 10, COLS[(i + seed) % COLS.length]); }
  for (let x = -180; x < 180; x += 24) { if (o.gap && Math.abs(x + 6 - (o.gapX ?? 0)) < (o.gapW ?? 14)) continue; tree(scene, x + 6, -12.5, 0x3f9f4a, .8); lamp(scene, x + 18, -11); }
  let crowd = () => {};
  if (o.crowd) { const r = rng(seed + 9); const cs = []; for (let i = 0; i < o.crowd; i++) { const c = randomChar(pick(['happy', 'grin', 'shock'])); c.g.position.set((o.cx0 ?? -30) + i * ((o.cx1 ?? 30) - (o.cx0 ?? -30)) / o.crowd + r() * 2, 0, (o.cz ?? -9.5) - r() * 2); c.g.rotation.y = (o.cry ?? 0) + r() * .4 - .2; scene.add(c.g); cs.push({ c, ph: r() * 6 }); }
    crowd = (T, mode = 0) => cs.forEach(({ c, ph }) => { if (mode === 2) { idlePose(c, T + ph, .3); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.setFace('shock'); } else if (mode === 1) { cheerPose(c, T + ph); c.setFace('grin'); } else if (mode === 3) { runPose(c, T * 10 + ph, .5); } else idlePose(c, T + ph, .5); }); }
  return { sh, scene, crowd };
}
function bankExt(scene, x = 0, z = -26) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, 36, 18, 16, 0xf3e6c4, 0, 9, 0, .2); box(g, 40, 2, 18, 0xe2d2a8, 0, 18.5, 0, .2);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1, 21, 6, 4, 1), M(0xe2d2a8)); ped.rotation.y = Math.PI / 4; ped.scale.set(1, 1, .45); ped.position.set(0, 22.5, 0); ped.castShadow = true; g.add(ped);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1, 15, 14), M(0xffffff)); c.position.set(-15 + i * 6, 9, 9); c.castShadow = true; g.add(c); }
  for (let i = 0; i < 3; i++) box(g, 38 - i * 2, .6, 3, 0xd8d2c4, 0, .3 + i * .6, 10.5 + 2.4 - i * 1.2, .05);
  box(g, 6, 9, .4, 0x6d4c41, 0, 4.5, 8.1, .05);
  const s = sign('COIN BANK', 16, 3, '#1d2b4f', '#ffc531', { border: '#ffc531' }); s.position.set(0, 15.5, 9.4); g.add(s);
  const em = coin(g, GOLD2); em.scale.setScalar(3); em.rotation.x = HALF; em.position.set(0, 23.5, 3.5);
  g.userData.sign = s; return g;
}
function office(o = {}) {
  const sh = makeShell({ sky: 0x2a2f45, fog: null, sun: 1.5, hemi: 1.1, shadowSize: 30 }); const { scene } = sh;
  const fl = new THREE.MeshStandardMaterial({ map: checkerTex('#7a4a2a', '#5e3820', 8), roughness: .8 }); fl.map.repeat.set(6, 6);
  room(scene, 60, 40, 22, 0x2c4a7a, fl);
  for (let i = 0; i < 5; i++) box(scene, 1.2, 22, 1.2, 0xffc531, -24 + i * 12, 11, -19.4, .1);
  picture(scene, -10, 12, -19.6, 7, 8, (c, w, h) => { c.fillStyle = '#1d2b4f'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffc531'; c.font = `700 ${w * .7}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', w / 2, h / 2); });
  const desk = new THREE.Group(); scene.add(desk); desk.position.set(o.dx ?? 0, 0, o.dz ?? -6); box(desk, 12, 3.4, 5, 0x6d3f22, 0, 1.7, 0, .15); box(desk, 12.4, .4, 5.4, 0x8a5a35, 0, 3.5, 0, .1);
  const r = rng(7); for (let i = 0; i < 6; i++) { const st = new THREE.Group(); scene.add(st); st.position.set(-22 + i * 2.6 + (i > 2 ? 28 : 0), 0, -15); for (let j = 0; j < 4 + (i % 3); j++) { const b = goldBar(st, 1); b.position.y = j * .8; b.rotation.y = (r() - .5) * .3; } }
  const lt = new THREE.PointLight(0xfff0d0, 280, 70); lt.position.set(0, 19, 4); scene.add(lt);
  return { sh, scene, desk };
}
function goldChair(parent) { const g = new THREE.Group(); parent.add(g); box(g, 4, .8, 3.6, GOLD, 0, 2.2, 0, .2); box(g, 4, 6, .8, GOLD, 0, 5, -1.5, .3); box(g, .6, 2, 3.4, GOLD, -2.1, 3, 0, .15); box(g, .6, 2, 3.4, GOLD, 2.1, 3, 0, .15); const cr = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .2, 5), GOLD2); cr.position.set(0, 8.3, -1.5); cr.rotation.x = HALF; g.add(cr); box(g, .4, 2.2, .4, 0x333333, 0, 1, 0, .05); return g; }
function bridgeSet(scene, x = 60) {
  const river = new THREE.Mesh(new THREE.PlaneGeometry(40, 600), M(0x3ec6ff, { roughness: .15 })); river.rotation.x = -HALF; river.position.set(x + 20, .03, 0); scene.add(river);
  box(scene, 44, 1.4, 16, 0xb5a48a, x + 20, 2.2, 0, .1); box(scene, 44, 1.6, .6, 0xe94b3c, x + 20, 3.6, 7.6, .05); box(scene, 44, 1.6, .6, 0xe94b3c, x + 20, 3.6, -7.6, .05);
  for (let i = 0; i < 4; i++) box(scene, 2, 2.2, 14, 0x8d7f6a, x + 4 + i * 12, 1, 0, .1);
}

// ======================= SHOTS =======================
// 1 HOOK – flash-forward: baby Coin surfs a golden wave down the flooded street, a car floats by
S(0, 2.30, () => {
  const { sh, scene } = town({ seed: 1, road: false }); const sea = goldSea(scene, { w: 400, d: 30, n: 160 }); sea.position.y = 1.5; const wv = goldWave(scene, { len: 30, r: 6 }); wv.position.set(0, 1.5, 0);
  const b = babyCoin('grin'); scene.add(b.g); const bd = goldBar(scene, 1.4); const car = vehicle(scene, 0xe94b3c, 9);
  return { ...sh, update(T) {
    sea.userData.up(T); const x = T * 14; wv.position.x = x; wv.userData.up(T);
    bd.position.set(x + 5, 1.5 + 6.2, 0); bd.rotation.set(0, HALF + Math.sin(T * 4) * .15, Math.sin(T * 3) * .12); b.g.position.set(x + 5, 7.9 + 1.5 + .2, 0); b.g.rotation.y = HALF * .6; surfPose(b, T);
    car.position.set(x + 14 - T * 3, 1.2 + Math.sin(T * 3) * .4, 7); car.rotation.set(Math.sin(T * 2) * .15, -.4 + T * .4, Math.sin(T * 2.6) * .2);
    const k = easeOut(seg(T, 0, 2.3)); look(sh.camera, x + lerp(14, 11, k), lerp(11, 12, k), lerp(16, 12, k), x + 5, 9.2, 0, shake(T, 0, .5, 1.2), T); sh.focus(x, 0, 0);
    return { popups: P(T, .07, 'RICHEST MAN?!', '#ffd23a', .13, true), punch: 0, speed: .5 };
  } };
});
// 2 …and he can't even walk! – baby wobbles on a gold pile and plops down
S(2.30, 3.59, () => {
  const { sh, scene } = office(); const b = babyCoin('shock'); scene.add(b.g); const pile = new THREE.Group(); scene.add(pile); const r = rng(3); for (let i = 0; i < 26; i++) { const g = goldBar(pile, 1); g.position.set((r() - .5) * 7, Math.floor(i / 9) * .8, (r() - .5) * 4); g.rotation.y = r() * 3; }
  return { ...sh, update(T) {
    const u = T - 2.3; b.g.position.set(0, 2.4, 2); resetPose(b); if (T < 3.1) { runPose(b, T * 9, .35); b.g.rotation.z = Math.sin(T * 9) * .25; b.setFace('grin'); } else { sit(b, T); b.g.rotation.z = 0; b.g.position.y = 2.4 - .6 * easeOut(seg(T, 3.1, 3.25)); b.setFace('shock'); }
    const k = ease(seg(T, 2.3, 3.59)); look(sh.camera, lerp(-3, 2, k), 5.5, lerp(13, 10, k), 0, 3.6, 2, shake(T, 3.15, .25, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 2.32, "CAN'T EVEN WALK!", '#ffffff', .13, true), punch: T > 3.1 ? 3.12 : 2.32 };
  } };
});
// 3 In a town where every wish… – shooting star over the sunny town square, a girl wishes
S(3.59, 5.20, () => {
  const { sh, scene, crowd } = town({ seed: 3, crowd: 7, cx0: -16, cx1: 16, cz: 6, cry: 0 }); const st = new THREE.Mesh(new THREE.OctahedronGeometry(1.4), new THREE.MeshStandardMaterial({ color: 0xfff3a0, emissive: 0xffd23a, emissiveIntensity: 1.5 })); scene.add(st); const trail = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.6 - i * .05), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe680, emissiveIntensity: 1.2 })); scene.add(m); trail.push(m); }
  return { ...sh, update(T) {
    crowd(T, 0); const sp = (t) => V(lerp(-40, 40, seg(t, 3.59, 5.2)), lerp(40, 24, seg(t, 3.59, 5.2)), -10); st.position.copy(sp(T)); st.rotation.set(T * 4, T * 3, 0); trail.forEach((m, i) => m.position.copy(sp(T - (i + 1) * .04)));
    const k = ease(seg(T, 3.59, 5.2)); look(sh.camera, lerp(-6, 4, k), 5, 30, 0, lerp(12, 18, k), -6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 3.6, 'IN A TOWN WHERE...', '#ffffff', .13, true, .93).concat(P(T, 4.53, 'EVERY WISH...', '#ffd23a', .13, true)), punch: T > 4.5 ? 4.53 : 3.6 };
  } };
});
// 4 …makes you one year younger! – a man gets a little smaller, "-1 YEAR" sign pops
S(5.20, 6.30, () => {
  const { sh, scene } = town({ seed: 4 }); const m = randomChar('shock'); scene.add(m.g); m.g.position.set(3, 0, 2); const s = sign('-1 YEAR', 7, 2.4, '#ff2d55', '#ffffff'); scene.add(s); const pf = puff(scene, 0xfff3a0); const bu = burst(scene);
  return { ...sh, update(T) {
    idlePose(m, T); m.armL.rotation.z = -2.5; m.armR.rotation.z = 2.5; const k = easeOut(seg(T, 5.25, 5.6)); m.g.scale.setScalar(1 - .12 * k); m.setFace(T > 5.6 ? 'grin' : 'shock');
    s.position.set(3, lerp(4, 8.8, easeOut(seg(T, 5.25, 5.7))), 2); s.scale.setScalar(Math.max(.01, easeOut(seg(T, 5.25, 5.5)))); pf(T - 5.25, V(3, 3, 1)); bu(T - 5.25, V(3, 5, 2), sh.camera, 1.2);
    look(sh.camera, lerp(8, 5, seg(T, 5.2, 6.3)), 6, 18, 3, 5.4, 2, shake(T, 5.25, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.22, '1 YEAR YOUNGER!', '#4fe0d0', .13, true), punch: 5.22 };
  } };
});
// 5 The baker wished for a bigger oven? – bakery, the oven grows huge
S(6.30, 7.77, () => {
  const sh = makeShell({ sky: 0xffe9c7, fog: null, sun: 1.6, hemi: 1.2, shadowSize: 30 }); const { scene } = sh; room(scene, 50, 30, 20, 0xffe0b0, M(0xd9a77c));
  const ov = new THREE.Group(); scene.add(ov); ov.position.set(6, 0, -9); box(ov, 6, 6, 5, 0x9aa0a8, 0, 3, 0, .3); box(ov, 4, 2.6, .3, 0x222222, 0, 3, 2.6, .1); const fire = box(ov, 3, .8, .2, M(0xff7a1a, { emissive: 0xff5a00, emissiveIntensity: 1.5 }), 0, 2.2, 2.75, .05);
  const bk = baker(false, 'happy'); bk.g.position.set(-3, 0, -1); bk.g.rotation.y = .5; scene.add(bk.g); for (let i = 0; i < 4; i++) { const br = new THREE.Mesh(new THREE.CapsuleGeometry(.5, 1.6, 4, 8), M(0xd08a3a)); br.rotation.z = HALF; br.position.set(-14 + i * 2.2, 4.3, -13); scene.add(br); } box(scene, 10, 4, 3, 0x8a5a35, -11, 2, -13, .1);
  return { ...sh, update(T) {
    idlePose(bk, T); bk.armR.rotation.z = 2.4; const k = easeOut(seg(T, 6.9, 7.5)); ov.scale.setScalar(1 + k * .9); fire.material.emissiveIntensity = 1.2 + Math.sin(T * 20) * .4; bk.setFace(T > 7 ? 'grin' : 'happy');
    look(sh.camera, lerp(-6, 0, ease(seg(T, 6.3, 7.77))), 7, 20, 1, 5, -6, shake(T, 6.95, .2, .5), T); sh.focus(0, 0, -5);
    return { popups: P(T, 6.32, 'THE BAKER?', '#ffffff', .13, true, .62).concat(P(T, 6.95, 'BIGGER OVEN!', '#ff8fab', .13, true)), punch: T > 6.9 ? 6.95 : 6.32 };
  } };
});
// 6 Poof, he's twenty again – puff, the old baker becomes young
S(7.77, 9.30, () => {
  const sh = makeShell({ sky: 0xffe9c7, fog: null, sun: 1.6, hemi: 1.2, shadowSize: 30 }); const { scene } = sh; room(scene, 50, 30, 20, 0xffe0b0, M(0xd9a77c));
  const old = baker(false, 'shock'), yng = baker(true, 'grin'); [old, yng].forEach(c => { c.g.position.set(0, 0, 0); scene.add(c.g); }); const pf = puff(scene, 0xffffff); const bu = burst(scene, 0xff8fe0); const s = sign('AGE 20!', 6, 2.2, '#2fbf5a', '#ffffff'); scene.add(s);
  return { ...sh, update(T) {
    const on = T > 7.9; old.g.visible = !on; yng.g.visible = on; idlePose(old, T); cheerPose(yng, T); pf(T - 7.8, V(0, 3, 0)); bu(T - 7.8, V(0, 4, 1), sh.camera, 1.4);
    s.position.set(2.8, 8.2 + Math.sin(T * 5) * .2, 1); s.visible = T > 8.4; s.rotation.z = -.1;
    const k = easeOut(seg(T, 7.77, 9.3)); look(sh.camera, 2, lerp(7, 5.5, k), lerp(16, 12, k), 0, 4.5, 0, shake(T, 7.8, .3, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 7.79, 'POOF!', '#ffffff', .13, true, .6).concat(P(T, 8.43, 'TWENTY AGAIN!', '#2fbf5a', .13, true)), punch: T > 8.4 ? 8.43 : 7.79 };
  } };
});
// 7 Grandpa wished for a new hip? – grandpa with a cane in the park, sparkles around his hip
S(9.30, 10.47, () => {
  const { sh, scene } = town({ seed: 7 }); bench(scene, -4, -4, 0); const gp = grandpa('tired'); gp.g.position.set(0, 0, 0); scene.add(gp.g); const cane = box(gp.armR, .2, 2.6, .2, 0x6d4c41, 0, -2.3, 0, .05); const sp = sparks(scene, 30, [0xfff3a0, 0xffffff, 0x8ecae6], 4);
  return { ...sh, update(T) {
    idlePose(gp, T, .3); gp.hips.rotation.x = .25; gp.hips.position.y = 1.85; gp.setFace(T > 9.9 ? 'shock' : 'tired'); sp(((T - 9.5) % 1.2), V(0, 2, 0));
    const k = ease(seg(T, 9.3, 10.47)); look(sh.camera, lerp(8, 5, k), 4, lerp(12, 10, k), 0, 2.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 9.32, 'GRANDPA?', '#ffffff', .13, true, .76).concat(P(T, 10.1, 'NEW HIP!', '#8ecae6', .13, true)), punch: T > 10.05 ? 10.1 : 9.32 };
  } };
});
// 8 Now he's doing backflips! – grandpa flips over the bench, cane flying
S(10.47, 11.97, () => {
  const { sh, scene, crowd } = town({ seed: 8, crowd: 5, cx0: -14, cx1: 10, cz: -6 }); bench(scene, 0, -1, 0); const gp = grandpa('grin'); scene.add(gp.g); const cane = box(scene, .2, 2.6, .2, 0x6d4c41, 0, 0, 0, .05);
  return { ...sh, update(T) {
    crowd(T, 2); const u = ((T - 10.47) / .75) % 1; resetPose(gp); gp.g.position.set(lerp(-4, 4, (T - 10.47) / 1.5), Math.sin(u * Math.PI) * 6, 2); gp.g.rotation.x = 0; gp.g.rotation.z = -u * Math.PI * 2; gp.legL.rotation.x = -1.2; gp.legR.rotation.x = -1.2; gp.armL.rotation.z = -2.5; gp.armR.rotation.z = 2.5;
    const ct = T - 10.47; cane.position.set(-2 - ct * 4, Math.max(1, 3 + ct * 9 - 9 * ct * ct), 1); cane.rotation.z = ct * 12;
    look(sh.camera, lerp(-2, 3, seg(T, 10.47, 11.97)), 5, 20, 0, 4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 10.9, 'BACKFLIPS!', '#ffd23a', .13, true), punch: 10.9, speed: .3 };
  } };
});
// 9 But nobody wishes more than once a day… – town hall rule board
S(11.97, 13.93, () => {
  const { sh, scene, crowd } = town({ seed: 9, crowd: 8, cx0: -12, cx1: 12, cz: 4, cry: Math.PI, gap: true, gapW: 20 }); building(scene, 0, -22, 26, 20, 12, 0xffffff, { trim: 0x2f7bd8 });
  const rb = sign('TOWN RULE:\n1 WISH PER DAY!', 16, 7, '#2f7bd8', '#ffffff'); rb.position.set(0, 8, -15.7); scene.add(rb);
  return { ...sh, update(T) {
    crowd(T, 0); const k = ease(seg(T, 11.97, 13.93)); look(sh.camera, lerp(-6, 0, k), lerp(9, 8, k), lerp(28, 18, k), 0, 7.5, -12, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 12.13, 'ONLY ONCE A DAY!', '#ffffff', .13, true), punch: 12.13 };
  } };
});
// 10 …except Mr. Coin. – push-in on the COIN BANK, Mr. Coin on the steps
S(13.93, 15.57, () => {
  const { sh, scene } = town({ seed: 10, gap: true, gapW: 26 }); bankExt(scene, 0, -26); const c = coinMan(50, 'grin'); c.g.position.set(0, 1.8, -13); scene.add(c.g);
  return { ...sh, update(T) {
    idlePose(c, T, .3); c.armR.rotation.x = -.6; const k = easeOut(seg(T, 13.93, 15.57)); look(sh.camera, lerp(0, 3, k), lerp(14, 6, k), lerp(30, -1, k), 0, lerp(12, 5.5, k), -14, 0, T); sh.focus(0, 0, -14);
    return { popups: P(T, 13.95, 'EXCEPT...', '#ffffff', .13, true, .5).concat(P(T, 14.47, 'MR. COIN!', '#ffd23a', .13, true)), punch: T > 14.45 ? 14.47 : 13.95, vignette: .2 };
  } };
});
// 11 Mr. Coin is the greediest banker in town – counting gold at his desk
S(15.57, 18.20, () => {
  const { sh, scene, desk } = office(); const c = coinMan(50, 'grin'); c.g.position.set(0, 0, -9.5); scene.add(c.g); const st = []; for (let i = 0; i < 5; i++) { const b = goldBar(scene, .8); b.position.set(-3 + i * 1.5, 3.7, -5); st.push(b); } const cr = coinRain(scene, 18, 0, -13, 8, 14, 2, 3);
  return { ...sh, update(T) {
    idlePose(c, T, .3); c.armL.rotation.x = -1.3 - Math.abs(Math.sin(T * 8)) * .4; c.armR.rotation.x = -1.3 - Math.abs(Math.sin(T * 8 + 1.5)) * .4; cr(T, 3.8);
    st.forEach((b, i) => b.position.y = 3.7 + (Math.sin(T * 8 + i) > .7 ? .3 : 0));
    const k = ease(seg(T, 15.57, 18.2)); const sw = T > 16.97; look(sh.camera, sw ? lerp(5, 3, k) : lerp(-6, -3, k), sw ? 9 : 11, sw ? 3 : 7, 0, 5.2, -9, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 15.59, 'GREEDIEST', '#ffd23a', .13, true, 1.37).concat(P(T, 16.97, 'BANKER!', '#ffffff', .13, true)), punch: T > 16.95 ? 16.97 : 15.59 };
  } };
});
// 12 …and he is fifty years old. – age tag floats
S(18.20, 19.40, () => {
  const { sh, scene } = office(); const c = coinMan(50, 'happy'); c.g.position.set(0, 0, 0); scene.add(c.g); const s = sign('AGE: 50', 6, 2.2, '#1d2b4f', '#ffc531', { border: '#ffc531' }); scene.add(s);
  return { ...sh, update(T) {
    idlePose(c, T); c.armR.rotation.z = .3; c.armR.rotation.x = -.9; s.position.set(2.4, 8.0 + Math.sin(T * 4) * .15, 1); s.scale.setScalar(.6 * easeOut(seg(T, 18.2, 18.45)) + .001);
    const k = easeOut(seg(T, 18.2, 19.4)); look(sh.camera, lerp(4, 2, k), 6, lerp(15, 13, k), 1, 6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 18.22, '50 YEARS OLD', '#ffffff', .13, true), punch: 18.22 };
  } };
});
// 13 This morning he grabs his golden piggy bank – lifts it high
S(19.40, 21.73, () => {
  const { sh, scene, desk } = office({ dz: -14 }); const c = coinMan(50, 'grin'); c.g.position.set(0, 0, -9.5); scene.add(c.g); const pg = piggy(scene); const sp = sparks(scene, 24, [0xffd23a, 0xffffff], 3);
  return { ...sh, update(T) {
    idlePose(c, T, .3); const l = easeOut(seg(T, 20.0, 20.8)); c.armL.rotation.x = -lerp(1.2, 2.9, l); c.armR.rotation.x = -lerp(1.2, 2.9, l); c.armL.rotation.z = .25; c.armR.rotation.z = -.25;
    pg.position.set(0, lerp(4.2, 11.2, l), lerp(-7.8, -9, l)); pg.rotation.y = -HALF + Math.sin(T * 2) * .2; sp(((T - 20.6) % 1.1), V(0, pg.position.y + 1, pg.position.z));
    const k = ease(seg(T, 19.4, 21.73)); look(sh.camera, lerp(-6, 5, k), lerp(5, 7, k), 6, 0, lerp(5, 8.5, k), -8, 0, T); sh.focus(0, 0, -7);
    return { popups: P(T, 19.42, 'THIS MORNING...', '#ffffff', .13, true, 1.1).concat(P(T, 20.53, 'GOLDEN PIGGY BANK!', '#ffd23a', .13, true)), punch: T > 20.5 ? 20.53 : 19.42 };
  } };
});
// 14 …and shouts: I wish for gold! Ding! – burst, a gold bar drops onto the desk
S(21.73, 23.53, () => {
  const { sh, scene } = office({ dz: -14 }); const c = coinMan(50, 'grin'); c.g.position.set(0, 0, -9.5); scene.add(c.g); const pg = piggy(scene); pg.position.set(-4, 4.8, -14); const bar = goldBar(scene, 1.3); const bu = burst(scene); const sp = sparks(scene, 36);
  return { ...sh, update(T) {
    shoutPose(c, T); c.setFace(T > 22.97 ? 'love' : 'grin'); const u = seg(T, 22.97, 23.25); bar.position.set(-2.5, lerp(16, 0, easeIn(u)), -6.5); bar.visible = T > 22.97; bar.rotation.y = T * 2;
    bu(T - 22.97, V(0, 10, -6), sh.camera, 1.5); sp(T - 23.25, V(-2.5, 1, -6.5));
    const sw = T > 22.97; look(sh.camera, sw ? 3 : -1, sw ? 9 : 6, sw ? 8 : 4, 0, sw ? 5 : 6.5, -8, shake(T, 23.25, .3, .4), T); sh.focus(0, 0, -7);
    return { popups: P(T, 21.75, 'I WISH FOR GOLD!', '#ffd23a', .13, true, 1.2).concat(P(T, 22.97, 'DING!', '#ffffff', .13, true)), punch: T > 22.95 ? 22.97 : 21.75, flash: T > 22.97 && T < 23.1 ? .4 : 0, flashColor: '255,220,100' };
  } };
});
// 15 A gold bar. – macro of the spinning gold bar
S(23.53, 24.47, () => {
  const sh = makeShell({ sky: 0x1d2b4f, fog: null, sun: 2, hemi: 1.2 }); const { scene } = sh; box(scene, 30, 1, 30, 0x6d3f22, 0, -.5, 0, .05); const bar = goldBar(scene, 2.2); const sp = sparks(scene, 30, [0xffffff, 0xfff3a0], 2);
  return { ...sh, update(T) { bar.rotation.y = T * 1.6; sp(((T - 23.53) % .9), V(0, 2, 0)); const k = easeOut(seg(T, 23.53, 24.47)); look(sh.camera, 0, lerp(5, 3.5, k), lerp(9, 7, k), 0, 1.2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 23.55, 'A GOLD BAR!', '#ffd23a', .13, true), punch: 23.55 }; } };
});
// 16 Forty-nine years old. – age tag flips 50 → 49, he looks a bit younger
S(24.47, 25.80, () => {
  const { sh, scene } = office(); const c = coinMan(44, 'grin'); scene.add(c.g); const ss = signsSet(scene, ['AGE: 50', 'AGE: 49'], 6, 2.2, '#1d2b4f', '#ffc531'); const pf = puff(scene, 0xfff3a0);
  return { ...sh, update(T) {
    idlePose(c, T); c.armL.rotation.x = -2.0; c.armL.rotation.z = -.4; ss.forEach((s, i) => { s.visible = (T > 24.9) === (i === 1); s.position.set(-2.3, 7.6, 1); s.scale.setScalar(.7); s.rotation.y = i === 1 ? (1 - easeOut(seg(T, 24.9, 25.2))) * Math.PI : 0; }); pf(T - 24.9, V(0, 4, -2));
    look(sh.camera, lerp(-3, -1, seg(T, 24.47, 25.8)), 5.8, 11, -.8, 5.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 24.49, '49 YEARS OLD!', '#4fe0d0', .13, true), punch: 24.49 };
  } };
});
// 17 I wish for MORE gold! – greedy shout, fast push-in
S(25.80, 27.13, () => {
  const { sh, scene } = office(); const c = coinMan(44, 'angry'); c.g.position.set(0, 0, -2); scene.add(c.g); for (let i = 0; i < 3; i++) { const b = goldBar(scene, 1.1); b.position.set(-2.5 + i * 2.5, 3.7, -6); }
  return { ...sh, update(T) {
    shoutPose(c, T); c.setFace(T > 26.4 ? 'love' : 'angry'); const k = easeOut(seg(T, 26.35, 26.7)); look(sh.camera, 0, lerp(6, 6.6, k), lerp(14, 6.5, k), 0, 6.4, -2, shake(T, 26.4, .35, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, 25.82, 'I WISH FOR...', '#ffffff', .13, true, .58).concat(P(T, 26.4, 'MORE GOLD!!', '#ffd23a', .13, true)), punch: T > 26.35 ? 26.4 : 25.82, vignette: .25 };
  } };
});
// 18 Ding, ding, ding! – gold bars rain into the office
S(27.13, 28.29, () => {
  const { sh, scene } = office(); const c = coinMan(38, 'love'); c.g.position.set(0, 0, -2); scene.add(c.g); const br = barRain(scene, 22, 0, -2, 18, 24); const bu = burst(scene);
  return { ...sh, update(T) {
    cheerPose(c, T); br(T); bu((T - 27.13) % .4, V(0, 12, -3), sh.camera, 1.6);
    look(sh.camera, lerp(-4, 4, seg(T, 27.13, 28.29)), 9, 20, 0, 7, -2, .12, T); sh.focus(0, 0, 0);
    return { popups: P(T, 27.15, 'DING!', '#ffd23a', .13, true, .12).concat(P(T, 27.29, 'DING!', '#ffffff', .13, true, .33)).concat(P(T, 27.62, 'DING DING DING!', '#ffd23a', .13, true)), punch: T > 27.6 ? 27.62 : T > 27.27 ? 27.29 : 27.15, flash: Math.sin(T * 25) > .85 ? .25 : 0, flashColor: '255,220,100' };
  } };
});
// 19 CTA 1 – Coin (now ~35) points at the viewer: Comment "GOLD"
S(28.29, 30.33, () => {
  const { sh, scene } = office(); const c = coinMan(34, 'grin'); c.g.position.set(0, 0, 2); scene.add(c.g); const pile = new THREE.Group(); scene.add(pile); const r = rng(9); for (let i = 0; i < 40; i++) { const g = goldBar(pile, 1); g.position.set((r() - .5) * 26, Math.floor(i / 14) * .8, -6 + (r() - .5) * 8); g.rotation.y = r() * 3; } const cr = coinRain(scene, 24, 0, -4, 22, 20, 4);
  return { ...sh, update(T) {
    idlePose(c, T, .3); c.armR.rotation.x = -1.65; c.armR.rotation.z = .2; cr(T, 0);
    const k = ease(seg(T, 28.29, 30.33)); look(sh.camera, lerp(-3, -1, k), 5.8, lerp(12, 10, k), 0, 5.4, 2, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 28.31, text: 'COMMENT "GOLD"', sub: 'would you wish too?' }, popups: P(T, 28.31, 'COMMENT "GOLD"!', '#ffd23a', .13, true), punch: 28.31 };
  } };
});
// 20 Forty… thirty… twenty… – he shrinks, the age tag counts down
S(30.33, 32.27, () => {
  const { sh, scene } = office(); const cs = [coinMan(40, 'shock'), coinMan(30, 'shock'), coinMan(20, 'shock')]; cs.forEach(c => scene.add(c.g)); const ss = signsSet(scene, ['AGE: 40', 'AGE: 30', 'AGE: 20'], 6, 2.2, '#ff2d55', '#ffffff'); const pf = puff(scene, 0xfff3a0); const br = barRain(scene, 10, 0, -6, 20, 24, 9);
  const TS = [30.33, 31.0, 31.6];
  return { ...sh, update(T) {
    br(T); const i = T > TS[2] ? 2 : T > TS[1] ? 1 : 0; cs.forEach((c, j) => { c.g.visible = j === i; idlePose(c, T, .4); c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; c.g.scale.setScalar([1, .93, .86][j]); });
    ss.forEach((s, j) => { s.visible = j === i; s.position.set(1.7, 8.3, 0); s.scale.setScalar(.45 + .3 * easeOut(seg(T, TS[j], TS[j] + .2))); }); pf(T - TS[i], V(0, 4, -2));
    look(sh.camera, Math.sin(T * 2) * 2, 6, lerp(16, 13, seg(T, 30.33, 32.27)), 0, 5.8, 0, shake(T, TS[i], .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 30.35, 'FORTY...', '#ffffff', .13, true, .65).concat(P(T, 31.0, 'THIRTY...', '#ffd23a', .13, true, .6)).concat(P(T, 31.6, 'TWENTY...', '#ff2d55', .13, true)), punch: TS[i] + .02 };
  } };
});
// 21 …his suit gets bigger and bigger! – a kid swimming in a giant suit jacket
S(32.27, 33.87, () => {
  const { sh, scene } = office(); const c = coinMan(9, 'shock'); scene.add(c.g); const jk = new THREE.Group(); scene.add(jk); jk.position.z = -2.2; box(jk, 3.2, 3.4, 1.8, 0x1d2b4f, 0, 2.2, 0, .3); box(jk, 1.2, 3.2, 1.2, 0x1d2b4f, -2.2, 2.2, 0, .2); box(jk, 1.2, 3.2, 1.2, 0x1d2b4f, 2.2, 2.2, 0, .2); box(jk, .5, 2.4, .1, 0xffc531, 0, 2.5, .92, .05);
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 32.27, 33.6)); c.g.scale.setScalar(lerp(.8, .5, k)); idlePose(c, T, .5); c.armL.rotation.z = -.4; c.armR.rotation.z = .4; jk.scale.setScalar(1.0); jk.position.y = lerp(0, -.6, k); c.g.position.z = 1; jk.rotation.z = Math.sin(T * 5) * .05;
    look(sh.camera, lerp(3, -2, seg(T, 32.27, 33.87)), 3, lerp(9, 11, k), 0, 2.4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 32.67, 'BIGGER...', '#ffffff', .13, true, .6).concat(P(T, 33.3, 'AND BIGGER!', '#ffd23a', .13, true)), punch: T > 33.28 ? 33.3 : 32.67 };
  } };
});
// 22 The gold bursts through the bank wall – exterior, wall explodes in gold
S(33.87, 35.62, () => {
  const { sh, scene, crowd } = town({ seed: 22, gap: true, gapW: 26, crowd: 6, cx0: -20, cx1: 20, cz: 10, cry: Math.PI }); const bk = bankExt(scene, 0, -26); const r = rng(5); const ch = []; for (let i = 0; i < 36; i++) { const m = i % 2 ? goldBar(scene, 1.2) : box(scene, 2.4, 2, 1.2, 0xf3e6c4, 0, 0, 0, .1); ch.push({ m, v: V((r() - .5) * 26, 4 + r() * 12, 10 + r() * 18), s: V(r() * 8, r() * 8, r() * 8), o: V((r() - .5) * 20, 4 + r() * 10, -17) }); } const bu = burst(scene, 0xffd23a);
  const flood = new THREE.Mesh(new THREE.BoxGeometry(30, 8, 10), GOLD); scene.add(flood);
  return { ...sh, update(T) {
    crowd(T, T > 34.4 ? 2 : 0); const t = T - 34.33; ch.forEach(c => { c.m.visible = t > 0; if (t <= 0) return; c.m.position.set(c.o.x + c.v.x * t, Math.max(.5, c.o.y + c.v.y * t - 14 * t * t), c.o.z + c.v.z * t); c.m.rotation.set(c.s.x * t, c.s.y * t, c.s.z * t); });
    flood.visible = t > 0; const fk = easeOut(clamp(t / 1.2)); flood.scale.set(1, Math.max(.01, fk), 1); flood.position.set(0, 4 * fk, -14 + fk * 6); bu(t, V(0, 9, -14), sh.camera, 3);
    const k = ease(seg(T, 33.87, 35.62)); look(sh.camera, lerp(-14, 10, k), lerp(8, 12, k), 34, 0, 9, -16, shake(T, 34.33, .7, 1), T); sh.focus(0, 0, -10);
    return { popups: P(T, 33.89, 'THE GOLD...', '#ffffff', .13, true, .44).concat(P(T, 34.33, 'BURSTS OUT!', '#ffd23a', .13, true)), punch: T > 34.3 ? 34.33 : 33.89 };
  } };
});
// 23 …like a golden wa– waterfall! – gold pours from the bank windows
S(35.62, 37.33, () => {
  const { sh, scene } = town({ seed: 23, gap: true, gapW: 26 }); const bk = bankExt(scene, 0, -26); const sea = goldSea(scene, { w: 120, d: 40, n: 90 }); const r = rng(13);
  const falls = []; for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(5, 1, 3), GOLD2); f.position.set(-13.5 + i * 9, 0, -16.5); scene.add(f); falls.push(f); }
  const cs = []; for (let i = 0; i < 60; i++) { const m = coin(scene); cs.push({ m, x: -13.5 + (i % 4) * 9 + (r() - .5) * 4, ph: r(), z: -15 + r() * 2 }); }
  return { ...sh, update(T) {
    const lv = lerp(.5, 3, seg(T, 35.62, 37.33)); sea.position.y = lv; sea.userData.up(T); falls.forEach((f, i) => { f.scale.y = 15; f.position.y = 8 + lv / 2; f.position.z = -16.5 + Math.sin(T * 3 + i) * .2; });
    cs.forEach(c => { const u = (T * 1.3 + c.ph) % 1; c.m.position.set(c.x, 16 - u * (16 - lv), c.z + u * 4); c.m.rotation.set(T * 6, c.ph * 6, 0); });
    const k = ease(seg(T, 35.62, 37.33)); look(sh.camera, lerp(16, 8, k), lerp(4, 7, k), lerp(22, 30, k), 0, 10, -16, .06, T); sh.focus(0, 0, -10);
    return { popups: P(T, 35.64, 'GOLDEN...', '#ffffff', .13, true, .9).concat(P(T, 36.57, 'WATERFALL!', '#ffd23a', .13, true)), punch: T > 36.55 ? 36.57 : 35.64 };
  } };
});
// 24 Coins flood the street – low camera, gold rising between houses, people climbing lamps
S(37.33, 38.53, () => {
  const { sh, scene, crowd } = town({ seed: 24, crowd: 6, cx0: -20, cx1: 20, cz: -13 }); const sea = goldSea(scene, { w: 300, d: 30, n: 160 }); const cr = coinRain(scene, 30, 0, 0, 40, 18, 6);
  return { ...sh, update(T) {
    crowd(T, 2); const lv = lerp(.2, 2.2, seg(T, 37.33, 38.53)); sea.position.y = lv; sea.userData.up(T); cr(T, lv);
    look(sh.camera, lerp(-12, -4, seg(T, 37.33, 38.53)), 3.5, 18, 6, 3, -4, .05, T); sh.focus(0, 0, 0);
    return { popups: P(T, 37.35, 'COIN FLOOD!', '#ffd23a', .13, true), punch: 37.35, speed: .25 };
  } };
});
// 25 …cars float away – cars bobbing and drifting on the gold
S(38.53, 39.44, () => {
  const { sh, scene } = town({ seed: 25 }); const sea = goldSea(scene, { w: 300, d: 40, n: 120 }); sea.position.y = 2.2; const cars = [0xe94b3c, 0x2f7bd8, 0x3dd16b].map((c, i) => { const v = vehicle(scene, c, 8 + i); return v; });
  return { ...sh, update(T) {
    sea.userData.up(T); cars.forEach((v, i) => { v.position.set(-10 + i * 10 + (T - 38.53) * (4 + i * 2), 1.5 + Math.sin(T * 3 + i) * .5, -2 + i * 3); v.rotation.set(Math.sin(T * 2 + i) * .2, .3 * i + T * .3, Math.sin(T * 2.4 + i) * .25); });
    look(sh.camera, lerp(-4, 4, seg(T, 38.53, 39.44)), 7, 22, 2, 2.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 38.55, 'CARS FLOAT AWAY!', '#ffffff', .13, true), punch: 38.55 };
  } };
});
// 26 …and a tiny baby surfs on top of the gold! – baby Coin on a gold-bar board, crowd on the roofs
S(39.44, 41.73, () => {
  const { sh, scene } = town({ seed: 26, road: false }); const sea = goldSea(scene, { w: 400, d: 30, n: 160 }); sea.position.y = 2; const wv = goldWave(scene, { len: 30, r: 6 }); const b = babyCoin('grin'); scene.add(b.g); const bd = goldBar(scene, 1.4); const bu = burst(scene, 0xffffff);
  return { ...sh, update(T) {
    sea.userData.up(T); const x = (T - 39.44) * 14; wv.position.set(x, 2, 0); wv.userData.up(T); bd.position.set(x + 5, 8.6, 0); bd.rotation.set(0, HALF, Math.sin(T * 3) * .12); b.g.position.set(x + 5, 9.9, 0); b.g.rotation.y = HALF * .5; surfPose(b, T);
    bu(T - 40.0, V(x + 5, 11, 0), sh.camera, .8);
    const near = T > 40.4; look(sh.camera, x + (near ? 9 : 16), near ? 11 : 14, near ? 6 : 22, x + 5, 10.4, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 39.46, 'A TINY BABY...', '#ffffff', .13, true, .94).concat(P(T, 40.4, 'SURFING!', '#4fc3ff', .13, true)), punch: T > 40.38 ? 40.4 : 39.46, speed: .35 };
  } };
});
// 27 The gold wave is heading straight for the river bridge! – wide, people on the bridge
S(41.73, 44.00, () => {
  const sh = makeShell({ sky: 0x8fd3ff, fog: [160, 500], sun: 2.4, hemi: 1.2 }); const { scene } = sh; ground(scene, 0x5bbf4a, 1400); bridgeSet(scene, 60);
  for (let i = 0; i < 8; i++) building(scene, -60 + i * 13, -26, 11, 12 + (i * 5) % 12, 10, COLS[i]); const sea = goldSea(scene, { w: 140, d: 40, n: 100 }); sea.position.set(-20, 1.5, 0); const wv = goldWave(scene, { len: 40, r: 8 });
  const ppl = []; for (let i = 0; i < 6; i++) { const c = randomChar('shock'); c.g.position.set(68 + i * 4, 2.9, (i % 2 ? 3 : -3)); c.g.rotation.y = -HALF; scene.add(c.g); ppl.push(c); } const b = babyCoin('shock'); scene.add(b.g); const bd = goldBar(scene, 1.4);
  return { ...sh, update(T) {
    sea.userData.up(T); const x = lerp(10, 36, seg(T, 41.73, 44.0)); wv.position.set(x, 1.5, 0); wv.userData.up(T); bd.position.set(x + 4, 10.4, 0); bd.rotation.y = HALF; b.g.position.set(x + 4, 11.7, 0); b.g.rotation.y = HALF; surfPose(b, T); b.setFace(T > 42.9 ? 'shock' : 'grin');
    ppl.forEach((c, i) => { idlePose(c, T + i); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; });
    const k = ease(seg(T, 41.73, 44.0)); look(sh.camera, lerp(98, 88, k), lerp(17, 14, k), lerp(36, 26, k), lerp(32, 42, k), 7, 0, 0, T); sh.focus(50, 0, 0);
    return { popups: P(T, 41.75, 'THE GOLD WAVE...', '#ffd23a', .13, true, 1.45).concat(P(T, 43.2, 'THE BRIDGE!', '#ff2d55', .13, true)), punch: T > 43.15 ? 43.2 : 41.75 };
  } };
});
// 28 CTA 2 – baby Coin surfs right at the camera: Follow now!
S(44.00, 46.40, () => {
  const { sh, scene } = town({ seed: 28, road: false }); const sea = goldSea(scene, { w: 400, d: 30, n: 160 }); sea.position.y = 2; const wv = goldWave(scene, { len: 30, r: 6 }); const b = babyCoin('grin'); scene.add(b.g); const bd = goldBar(scene, 1.4);
  return { ...sh, update(T) {
    sea.userData.up(T); const x = (T - 44) * 12; wv.position.set(x, 2, 0); wv.userData.up(T); bd.position.set(x + 5, 8.6, 0); bd.rotation.set(0, HALF, Math.sin(T * 3) * .1); b.g.position.set(x + 5, 9.9, 0); b.g.rotation.y = 1.2; surfPose(b, T); if (T > 44.3) { b.armR.rotation.x = -1.6; b.armR.rotation.z = .2; }
    const k = ease(seg(T, 44, 46.4)); look(sh.camera, x + lerp(14, 11, k), 11.5, lerp(4, 2, k), x + 5, 10.6, 0, .03, T); sh.focus(x, 0, 0);
    return { cta: { kind: 'follow', t0: 44.02, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, popups: P(T, 44.02, 'FOLLOW NOW!', '#ff2d55', .13, true), punch: 44.02, speed: .3 };
  } };
});
// 29 Baby Coin is one year old. He has ONE wish left. – close-up, tag "AGE: 1"
S(46.40, 48.80, () => {
  const sh = makeShell({ sky: 0x8fd3ff, fog: null, sun: 2.2, hemi: 1.2 }); const { scene } = sh; const sea = goldSea(scene, { w: 80, d: 80, n: 80 }); const bd = goldBar(scene, 1.4); bd.position.y = .1; const b = babyCoin('determined'); scene.add(b.g); b.pac.visible = true;
  const s = sign('AGE: 1', 2.4, 1, '#ff2d55', '#ffffff'); scene.add(s);
  return { ...sh, update(T) {
    sea.userData.up(T); b.g.position.set(0, 1.25, 0); b.g.rotation.y = 0; surfPose(b, T); bd.rotation.set(0, 0, Math.sin(T * 3) * .05);
    s.position.set(-1.7, 3.6, 0); s.visible = T > 46.5; s.scale.setScalar(easeOut(seg(T, 46.5, 46.7)) + .001);
    const k = easeOut(seg(T, 46.4, 48.8)); look(sh.camera, lerp(-2, 1, k), 3.4, lerp(10, 7.5, k), 0, 2.8, 0, T > 48.33 ? .04 : 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 46.42, '1 YEAR OLD!', '#ffffff', .13, true, 1.9).concat(P(T, 48.33, 'ONE WISH LEFT!', '#ffd23a', .13, true)), punch: T > 48.3 ? 48.33 : 46.42, vignette: .25 };
  } };
});
// 30 STOP! – baby throws up his hand, white flash, everything freezes
S(48.80, 50.16, () => {
  const sh = makeShell({ sky: 0x8fd3ff, fog: [160, 500], sun: 2.4, hemi: 1.2 }); const { scene } = sh; ground(scene, 0x5bbf4a, 1400); bridgeSet(scene, 30); const sea = goldSea(scene, { w: 100, d: 40, n: 80 }); sea.position.set(-30, 1.5, 0); const wv = goldWave(scene, { len: 40, r: 8 }); wv.position.set(14, 1.5, 0);
  const b = babyCoin('angry'); scene.add(b.g); const bd = goldBar(scene, 1.4); bd.position.set(18, 10.4, 0); bd.rotation.y = HALF; const bu = burst(scene, 0xffffff);
  return { ...sh, update(T) {
    const fr = T > 49.47; wv.userData.up(fr ? 49.47 : T); sea.userData.up(fr ? 49.47 : T); b.g.position.set(18, 11.7, 0); b.g.rotation.y = 1.0; resetPose(b); b.hips.position.y = 1.85; b.armR.rotation.x = fr ? -2.9 : -1; b.armL.rotation.z = -.6;
    bu(T - 49.47, V(18, 15, 0), sh.camera, 2);
    const k = easeOut(seg(T, 49.4, 49.7)); look(sh.camera, lerp(34, 25, k), lerp(14, 13.5, k), lerp(14, 6, k), 18, 13, 0, shake(T, 49.47, .5, .5), T); sh.focus(18, 0, 0);
    return { popups: P(T, 49.47, 'STOP!!!', '#ff2d55', .13, true), punch: 49.47, flash: T > 49.47 && T < 49.6 ? .6 : 0, vignette: fr ? .35 : 0 };
  } };
});
// 31 The wave freezes, right at the edge of the bridge! – frozen crest over the bridge, people stunned
S(50.16, 52.22, () => {
  const sh = makeShell({ sky: 0x8fd3ff, fog: [160, 500], sun: 2.4, hemi: 1.2 }); const { scene } = sh; ground(scene, 0x5bbf4a, 1400); bridgeSet(scene, 30); const sea = goldSea(scene, { w: 100, d: 40, n: 80 }); sea.position.set(-30, 1.5, 0); const wv = goldWave(scene, { len: 40, r: 8 }); wv.position.set(26, 1.5, 0); wv.userData.up(49.47); sea.userData.up(49.47);
  const ppl = []; for (let i = 0; i < 6; i++) { const c = randomChar('shock'); c.g.position.set(38 + i * 4, 2.9, (i % 2 ? 3 : -3)); c.g.rotation.y = -HALF; scene.add(c.g); ppl.push(c); } const b = babyCoin('grin'); scene.add(b.g); b.g.position.set(30, 11.7, 0); b.g.rotation.y = HALF; const bd = goldBar(scene, 1.4); bd.position.set(30, 10.4, 0); bd.rotation.y = HALF;
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { idlePose(c, T + i, .2); c.armL.rotation.z = -2.2; c.armR.rotation.z = 2.2; c.setFace(T > 51.4 ? 'grin' : 'shock'); }); resetPose(b); b.hips.position.y = 1.85; b.armL.rotation.z = -2.6; b.armR.rotation.z = 2.6;
    const k = ease(seg(T, 50.16, 52.22)); look(sh.camera, lerp(74, 70, k), lerp(7, 10, k), lerp(-22, 24, k), 36, 7, 0, 0, T); sh.focus(36, 0, 0);
    return { popups: P(T, 50.18, 'FROZEN!', '#4fc3ff', .13, true, 1.6).concat(P(T, 51.87, 'AT THE EDGE!', '#ffd23a', .13, true)), punch: T > 51.85 ? 51.87 : 50.18 };
  } };
});
// 32 The whole town cheers! – crowd on the bridge, confetti
S(52.22, 53.67, () => {
  const { sh, scene, crowd } = town({ seed: 32, crowd: 14, cx0: -20, cx1: 20, cz: 4, cry: 0 }); const cf = confettiSystem(scene, 60, V(0, 12, 0)); const sea = goldSea(scene, { w: 300, d: 14, n: 60 }); sea.position.set(0, .6, -2);
  return { ...sh, update(T) {
    crowd(T, 1); sea.userData.up(49.47); cf((T - 52.25) % 2); const k = ease(seg(T, 52.22, 53.67)); look(sh.camera, lerp(-8, 8, k), 8, 26, 0, 4, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 52.33, 'THE TOWN CHEERS!', '#ffd23a', .13, true), punch: 52.33 };
  } };
});
// 33 But wait… who is sitting in his golden chair? – dark office, chair turned away, slow push
S(53.67, 56.33, () => {
  const { sh, scene } = office(); const ch = goldChair(scene); ch.position.set(0, 0, -10); ch.rotation.y = Math.PI; const gm = grandma(true, 'grin'); sit(gm); ch.add(gm.g); gm.g.position.set(0, .2, .2);
  return { ...sh, update(T) {
    sit(gm, T); const k = ease(seg(T, 53.67, 56.33)); look(sh.camera, lerp(-6, 0, k), lerp(9, 7, k), lerp(16, 0, k), 0, 6, -10, 0, T); sh.focus(0, 0, -8);
    return { popups: P(T, 53.69, 'BUT WAIT...', '#ffffff', .13, true, 1.1).concat(P(T, 54.8, 'WHO IS THAT?!', '#ff2d55', .13, true)), punch: T > 54.75 ? 54.8 : 53.69, vignette: .45 };
  } };
});
// 34 A young woman with grandma's glasses – the chair spins around
S(56.33, 58.52, () => {
  const { sh, scene } = office(); const ch = goldChair(scene); ch.position.set(0, 0, -10); const gm = grandma(true, 'grin'); ch.add(gm.g); gm.g.position.set(0, .2, .2); const sp = sparks(scene, 30, [0xffd23a, 0xffffff], 3);
  return { ...sh, update(T) {
    ch.rotation.y = lerp(Math.PI, 0, easeOut(seg(T, 56.33, 56.9))); sit(gm, T); gm.armR.rotation.x = -1.6; gm.armR.rotation.z = -.3; sp(T - 56.9, V(0, 8, -9));
    const zoom = T > 57.4; const k = easeOut(seg(T, 57.4, 57.8)); look(sh.camera, 0, lerp(7, 6.6, k), lerp(4, -1, k), 0, 6.4, -10, 0, T); sh.focus(0, 0, -8);
    return { popups: P(T, 56.35, 'A YOUNG WOMAN?', '#ffffff', .13, true, 1.05).concat(P(T, 57.4, "GRANDMA'S GLASSES!", '#ffd23a', .13, true)), punch: T > 57.38 ? 57.4 : 56.35, vignette: .2 };
  } };
});
// 35 It's his grandma! – side by side: old photo vs. young grandma
S(58.52, 59.67, () => {
  const { sh, scene } = office(); const gm = grandma(true, 'grin'); gm.g.position.set(2.2, 0, 0); scene.add(gm.g); const old = grandma(false, 'happy'); old.g.position.set(-3.2, 2.5, -3); old.g.scale.setScalar(.7); scene.add(old.g); box(scene, 4, 5, .3, 0xc8963e, -3.2, 4.4, -3.4, .1); const bu = burst(scene, 0xff8fe0);
  return { ...sh, update(T) {
    cheerPose(gm, T); idlePose(old, T); bu(T - 58.55, V(2.2, 6, 0), sh.camera, 1.4); const k = easeOut(seg(T, 58.52, 59.67)); look(sh.camera, lerp(2, 0, k), 5.5, lerp(14, 12, k), 0, 4.8, 0, shake(T, 58.55, .25, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 58.93, "IT'S GRANDMA!", '#ff8fe0', .13, true), punch: 58.93 };
  } };
});
// 36 She wished all week, she's twenty again – wish calendar with 7 checks, poof poof
S(59.67, 61.60, () => {
  const sh = makeShell({ sky: 0xffe0f0, fog: null, sun: 1.6, hemi: 1.2 }); const { scene } = sh; box(scene, 60, 40, 1, 0xffd6e8, 0, 10, -3, .05);
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']; const ds = days.map((d, i) => { const s = sign(d, 2.6, 2.6, '#ffffff', '#8e44ad', { border: '#8e44ad' }); s.position.set(-7.8 + i * 2.6, 11, -2.3); scene.add(s); const ck = sign('✔', 2, 2, '#2fbf5a', '#ffffff'); ck.position.set(-7.8 + i * 2.6, 11, -2.0); ck.visible = false; scene.add(ck); return ck; });
  const gm = grandma(true, 'grin'); scene.add(gm.g); const s20 = sign('AGE: 20', 6, 2, '#ff2d55', '#ffffff'); s20.position.set(0, 14.5, -2.3); scene.add(s20); const pf = puff(scene, 0xffffff);
  return { ...sh, update(T) {
    ds.forEach((c, i) => { c.visible = T > 59.75 + i * .15; c.scale.setScalar(easeOut(seg(T, 59.75 + i * .15, 59.9 + i * .15)) + .001); }); cheerPose(gm, T); s20.visible = T > 60.93; s20.scale.setScalar(easeOut(seg(T, 60.93, 61.15)) + .001); pf(T - 60.93, V(0, 4, 0));
    const k = ease(seg(T, 59.67, 61.6)); look(sh.camera, 0, lerp(9, 8, k), lerp(22, 20, k), 0, lerp(10, 8, k), -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 59.82, 'WISHED ALL WEEK!', '#ffffff', .13, true, 1.1).concat(P(T, 60.93, 'TWENTY AGAIN!', '#ff8fe0', .13, true)), punch: T > 60.9 ? 60.93 : 59.82 };
  } };
});
// 37 …and now the bank is hers! – the COIN BANK sign flips to GRANDMA BANK, baby Coin in a stroller
S(61.60, 63.13, () => {
  const { sh, scene } = town({ seed: 37, gap: true, gapW: 26 }); const bk = bankExt(scene, 0, -26); const ns = sign('GRANDMA BANK', 16, 3, '#8e44ad', '#ffffff', { border: '#ffc531' }); ns.position.set(0, 15.5, -16.4); scene.add(ns);
  const gm = grandma(true, 'grin'); gm.g.position.set(-3, 1.8, -13); scene.add(gm.g); const st = new THREE.Group(); scene.add(st); st.position.set(4, 0, -6); box(st, 3, 1.8, 2, 0x8ecae6, 0, 1.8, 0, .3); const hood = new THREE.Mesh(new THREE.SphereGeometry(1.3, 14, 8, 0, Math.PI), M(0x5aa0ff)); hood.rotation.y = -HALF; hood.position.set(-1, 2.6, 0); st.add(hood); [[-1, .8], [1, .8], [-1, -.8], [1, -.8]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .2, 12), M(0x222222)); w.rotation.x = HALF; w.position.set(x, .45, z * 1.1); st.add(w); });
  const b = babyCoin('angry'); b.g.position.set(.3, 1.6, 0); b.g.rotation.y = .4; st.add(b.g);
  return { ...sh, update(T) {
    const f = easeOut(seg(T, 62.1, 62.5)); bk.userData.sign.visible = f < .5; ns.visible = f >= .5; ns.rotation.x = (1 - f) * Math.PI; cheerPose(gm, T); sit(b, T); b.armL.rotation.z = -2.2 - Math.sin(T * 14) * .3; b.armR.rotation.z = 2.2 + Math.sin(T * 14) * .3;
    const k = ease(seg(T, 61.6, 63.13)); look(sh.camera, lerp(10, 4, k), lerp(8, 10, k), lerp(14, 18, k), 0, 9, -14, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 62.47, 'THE BANK IS HERS!', '#ff8fe0', .13, true), punch: 62.47 };
  } };
});
// 38 Should Grandma give the bank back? – grandma laughing on a gold pile, baby Coin pouting with his pacifier
S(63.13, 65.40, () => {
  const { sh, scene } = office(); const gm = grandma(true, 'grin'); gm.g.position.set(-2.5, 0, 0); scene.add(gm.g); const b = babyCoin('angry'); b.pac.visible = true; b.g.position.set(2.2, 0, 1); b.g.rotation.y = -.4; scene.add(b.g); const cr = coinRain(scene, 20, -2.5, 0, 8, 16, 8);
  return { ...sh, update(T) {
    cheerPose(gm, T); idlePose(b, T, .3); b.armL.rotation.z = -.8; b.armR.rotation.z = .8; b.armL.rotation.x = -1; b.armR.rotation.x = -1; cr(T, 0);
    const k = ease(seg(T, 63.13, 65.4)); look(sh.camera, lerp(-3, 2, k), 5, lerp(13, 11, k), 0, 3.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 63.15, 'GIVE IT BACK?', '#ffd23a', .13, true), punch: 63.15 };
  } };
});
// 39 end – bank exterior, gold sea, crowd cheering, grandma throws coins, end card
S(65.40, 68.0, () => {
  const { sh, scene, crowd } = town({ seed: 39, gap: true, gapW: 26, crowd: 12, cx0: -22, cx1: 22, cz: 6, cry: Math.PI }); bankExt(scene, 0, -26); const gm = grandma(true, 'grin'); gm.g.position.set(0, 1.8, -13); scene.add(gm.g); const cf = confettiSystem(scene, 50, V(0, 14, -8)); const cr = coinRain(scene, 30, 0, -4, 30, 22, 12);
  return { ...sh, update(T) {
    cheerPose(gm, T); crowd(T, 1); cf((T - 65.4) % 2.2); cr(T, 0); const k = ease(seg(T, 65.4, 68.0)); look(sh.camera, lerp(-10, 10, k), lerp(10, 13, k), 34, 0, 9, -12, 0, T); sh.focus(0, 0, -8);
    return { endcard: T - 65.6, popups: P(T, 65.42, 'FOLLOW FOR PART 2!', '#ffd23a', .3, false, 1.0), punch: 65.42 };
  } };
});
