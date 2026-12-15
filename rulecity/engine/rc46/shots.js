// =====================================================================
// RC46 – In a town where you swap bodies with anyone you look at for 3 seconds (bus driver Gloria looks up at a low jet, swaps with the pilot, must land the jet: dive, alarms, honks the yoke, skims a mountain by one inch, lands on the highway and stops at a red light – twist: the pilot drives her bus perfectly and never wants to fly again). Timed to rc46/words.json (voice atempo 1.15)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem, dustSystem, room } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- characters ----------
function gloria(f = 'determined') { const c = makeChar({ skin: SKINS.dark, shirt: 0x8ecae6, vest: 0x1f3a8a, tie: 0xf2c230, pants: 0x23314d, hair: 'cap', capColor: 0x1f6fb2, face: f, shoes: 0x111111 }); box(c.head, .7, 1.0, .5, 0x111111, 0, .85, -.85, .2); return c; }
function pilot(f = 'happy') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, tie: 0x1b2440, pants: 0x1b2440, hair: 'cap', capColor: 0x1b2440, face: f, mustache: true }); [-1.5, 1.5].forEach(x => box(c.hips, .95, .16, .95, 0xffd23a, x, 1.98, 0, .04)); box(c.hips, .6, .25, .1, 0xffd23a, .5, 1.6, .53, .03); return c; }
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % COLS.length], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function baker(f = 'happy') { const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, pants: 0x2b2b2b, hair: 'bald', face: f, mustache: true }); box(c.head, 1.3, .9, 1.3, 0xffffff, 0, 1.75, 0, .3); box(c.head, 1.7, .5, 1.7, 0xffffff, 0, 2.3, 0, .25); box(c.hips, 1.9, 1.6, .1, 0xf2f2f2, 0, .9, .53, .04); return c; }
function grandma(f = 'happy') { return makeChar({ skin: SKINS.pale, shirt: 0xcdb4db, dress: 0xff8fab, pants: 0xff8fab, hair: 'bun', hairColor: 0xdedede, face: f }); }
function shades(c) { box(c.head, .5, .34, .1, 0x111111, -.3, .82, .7, .05); box(c.head, .5, .34, .1, 0x111111, .3, .82, .7, .05); box(c.head, .2, .08, .08, 0x111111, 0, .88, .7, .02); }
function sitPose(c, T, k = .3) { resetPose(c); c.hips.position.y = 2.3; c.legL.rotation.x = c.legR.rotation.x = -HALF; c.head.rotation.y = Math.sin(T * .8) * .1 * k; }
function holdPose(c, T, k = .3) { idlePose(c, T, k); c.armL.rotation.x = -1.25; c.armR.rotation.x = -1.25; c.armL.rotation.z = .15; c.armR.rotation.z = -.15; }
function flailPose(c, T) { resetPose(c); c.armL.rotation.z = -2.3 - Math.sin(T * 20) * .5; c.armR.rotation.z = 2.3 + Math.sin(T * 20) * .5; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }
function crawlPose(c, T) { resetPose(c); c.hips.position.y = 2.0; c.hips.rotation.x = 1.25; const s = Math.sin(T * 14); c.armL.rotation.x = -1.25 + s * .6; c.armR.rotation.x = -1.25 - s * .6; c.legL.rotation.x = -1.25 - s * .5; c.legR.rotation.x = -1.25 + s * .5; c.head.rotation.x = -1.0; }

// ---------- props ----------
const GLASS = () => M(0x9fd2ff, { transparent: true, opacity: .28, roughness: .1 });
function busB(parent, col = 0xf2c230) {
  const g = new THREE.Group(); parent.add(g); const L = 13, Wd = 4.2;
  box(g, L, 2.4, Wd, col, 0, 2.0, 0, .3); box(g, L, .6, Wd, col, 0, 7.9, 0, .2); box(g, .4, 1.2, Wd, col, -L / 2 + .2, 3.7, 0, .1); const rw = box(g, .08, 3.4, Wd - .4, GLASS(), -L / 2 + .1, 6.0, 0, .02); rw.castShadow = false; box(g, .2, .6, .8, 0xff3030, -L / 2 - .02, 2.4, 1.4, .05); box(g, .2, .6, .8, 0xff3030, -L / 2 - .02, 2.4, -1.4, .05);
  [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) box(g, .3, 4.6, .3, col, -L / 2 + .4 + i * 2.45, 5.4, s * (Wd / 2 - .1), .05); box(g, .3, 4.6, .3, col, L / 2 - .15, 5.4, s * (Wd / 2 - .15), .05); });
  box(g, L - .3, .35, .12, 0x2b2b2b, 0, 2.6, Wd / 2 + .02, .03); box(g, L - .3, .35, .12, 0x2b2b2b, 0, 2.6, -Wd / 2 - .02, .03);
  const gl = GLASS(); [-1, 1].forEach(s => { const p = box(g, L - .6, 4.4, .08, gl, 0, 5.4, s * (Wd / 2 - .1), .02); p.castShadow = false; }); const fr = box(g, .08, 4.4, Wd - .4, gl, L / 2 - .1, 5.4, 0, .02); fr.castShadow = false;
  const ds = sign('LINE 7', 3.2, .7, '#111111', '#ffb020'); ds.rotation.y = HALF; ds.position.set(L / 2 + .02, 7.3, 0); g.add(ds);
  [[L / 2 - 2.2, 1], [-L / 2 + 2.2, 1]].forEach(([x]) => [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .7, 16), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(x, 1.1, s * (Wd / 2 - .2)); w.castShadow = true; g.add(w); }));
  box(g, .2, .6, .8, 0xfff6b0, L / 2 + .02, 2.4, 1.4, .05); box(g, .2, .6, .8, 0xfff6b0, L / 2 + .02, 2.4, -1.4, .05);
  box(g, 1.6, .9, 2.2, 0x333333, L / 2 - .9, 3.65, -1.0, .1); const col2 = box(g, .25, 1.4, .25, 0x333333, L / 2 - 1.2, 4.2, -1.0, .05); col2.rotation.z = .5;
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(.7, .12, 8, 20), M(0x222222)); wheel.rotation.y = HALF; wheel.rotation.x = 0; wheel.position.set(L / 2 - 1.15, 5.1, -1.0); wheel.rotateX(-.45); g.add(wheel);
  box(g, 2.2, .5, 2.2, 0x6d4c41, 3.6, 3.45, -1.0, .1); box(g, .5, 2.6, 2.2, 0x6d4c41, 2.5, 4.7, -1.0, .1);
  for (let i = 0; i < 4; i++) [-1, 1].forEach(s => { box(g, 1.6, .5, 1.5, 0x3b5bdb, -3.8 + i * 2.2, 3.45, s * 1.2, .08); box(g, .3, 1.8, 1.5, 0x3b5bdb, -4.5 + i * 2.2, 4.2, s * 1.2, .05); });
  return { g, wheel, seat(c, sc = .8) { c.g.position.set(3.75, 2.36, -1.0); c.g.rotation.y = HALF; c.g.scale.setScalar(sc); g.add(c.g); } };
}
function driverPose(c, T, turn = 0) { sitPose(c, T, .2); c.armL.rotation.x = -1.2 + turn * .4; c.armR.rotation.x = -1.2 - turn * .4; c.armL.rotation.z = .2; c.armR.rotation.z = -.2; }
function jet(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const wh = 0xf6f7fb, bl = 0x2f6fd8;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 36, 22), M(wh)); body.rotation.z = HALF; g.add(body);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(2.6, 22, 14), M(wh)); nose.scale.set(1.7, 1, 1); nose.position.x = 18; g.add(nose);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(2.6, 8, 22), M(wh)); tail.rotation.z = HALF; tail.position.x = -22; g.add(tail);
  box(g, 1.4, .9, 3.6, 0x1b2a3a, 20.6, 1.1, 0, .2); box(g, 30, .55, 5.3, 0x1b2a3a, -1, .9, 0, .2); box(g, 34, .45, 5.25, bl, -1, -.2, 0, .1);
  const wing = box(g, 8, .55, 36, 0xdfe4ec, 1, -1.4, 0, .2); const wt = box(g, 2, 2.2, .4, bl, -2.5, -.4, 18, .1); const wt2 = box(g, 2, 2.2, .4, bl, -2.5, -.4, -18, .1);
  [-8, 8].forEach(z => { const e = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.0, 4.4, 16), M(0xb8c0cc)); e.rotation.z = HALF; e.position.set(3, -2.8, z); g.add(e); const ei = new THREE.Mesh(new THREE.CircleGeometry(1.0, 16), M(0x222222)); ei.rotation.y = HALF; ei.position.set(5.25, -2.8, z); g.add(ei); });
  const fin = box(g, 6, 8, .5, bl, -21, 5, 0, .2); fin.rotation.z = -.3; box(g, 4.5, .45, 13, 0xdfe4ec, -22, 1, 0, .15);
  const gear = new THREE.Group(); g.add(gear);
  [[14, 0], [-1, 3], [-1, -3]].forEach(([x, z]) => { box(gear, .5, 4, .5, 0x777777, x, -4.2, z, .05); [-.5, .5].forEach(dz => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .6, 14), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(x, -6.1, z + dz); gear.add(w); }); });
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return { g, gear };
}
function cloud(parent, x, y, z, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); const m = M(0xffffff, { flatShading: true, roughness: 1 }); [[0, 0, 0, 3], [2.6, -.4, .5, 2.2], [-2.6, -.5, -.3, 2.3], [1, 1.4, -.4, 2], [-1, 1.1, .6, 1.8]].forEach(([a, b, c, r]) => { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); k.position.set(a, b, c); g.add(k); }); return g; }
function cloudField(scene, n, box3, seed = 4, sc = [1.5, 3]) { const r = rng(seed); const cs = []; for (let i = 0; i < n; i++) { const c = cloud(scene, lerp(box3[0], box3[1], r()), lerp(box3[2], box3[3], r()), lerp(box3[4], box3[5], r()), lerp(sc[0], sc[1], r())); cs.push({ c, x: c.position.x, z: c.position.z }); } return cs; }
function streamX(cs, T, sp, x0, x1) { const L = x1 - x0; cs.forEach(o => { o.c.position.x = x0 + (((o.x - T * sp - x0) % L) + L) % L; }); }
function streamZ(cs, T, sp, z0, z1) { const L = z1 - z0; cs.forEach(o => { o.c.position.z = z0 + (((o.z - T * sp - z0) % L) + L) % L; }); }
function fieldTex() { const t = canvasTex(256, 256, g => { const c = ['#6fbf5a', '#5aa84a', '#8fcf6a', '#c9b45a', '#4f9a44']; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = c[(i * 3 + j * 7) % 5]; g.fillRect(i * 32, j * 32, 32, 32); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); return t; }
function mountain(parent, x, y, z, r = 50, h = 70, col = 0x7a8a99) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), M(col, { flatShading: true })); m.position.y = h / 2; m.castShadow = true; m.receiveShadow = true; g.add(m); const sn = new THREE.Mesh(new THREE.ConeGeometry(r * .3, h * .3, 9), M(0xffffff, { flatShading: true })); sn.position.y = h * .85 + .2; g.add(sn); return g; }
function tlight(parent, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); box(g, .5, 10, .5, 0x333333, 0, 5, 0, .05); box(g, 1.8, 4.4, 1.3, 0x222222, 0, 11.5, 0, .2);
  const L = [0xff2020, 0xffc020, 0x20ff60].map((c, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.55, 14, 10), M(0x333333)); s.position.set(0, 12.9 - i * 1.4, .6); g.add(s); const s2 = new THREE.Mesh(s.geometry, s.material); s2.position.set(0, 12.9 - i * 1.4, -.6); g.add(s2); return { s, s2, c }; });
  const pl = new THREE.PointLight(0xff2020, 0, 25); pl.position.set(0, 12.9, 2); g.add(pl);
  g.userData.set = (i) => { L.forEach((l, k) => l.s.material = l.s2.material = k === i ? M(l.c, { emissive: l.c, emissiveIntensity: 2 }) : M(0x333333)); pl.color.setHex(L[i].c); pl.intensity = 60; };
  g.userData.set(2); return g;
}
function cat(parent, col = 0xf0a030) { const g = new THREE.Group(); parent.add(g); box(g, 1.0, .9, 1.9, col, 0, 1.0, 0, .3); box(g, 1.1, 1.0, 1.0, col, 0, 1.7, 1.1, .3); [-.35, .35].forEach(x => { const e = new THREE.Mesh(new THREE.ConeGeometry(.22, .5, 4), M(col)); e.position.set(x, 2.35, 1.1); g.add(e); box(g, .18, .22, .05, 0x111111, x * .8, 1.82, 1.62, .03); }); box(g, .2, .14, .06, 0xff8fab, 0, 1.6, 1.63, .03); const tl = box(g, .25, .25, 1.6, col, 0, 1.6, -1.4, .1); tl.rotation.x = .9; [[-.35, .7], [.35, .7], [-.35, -.7], [.35, -.7]].forEach(([x, z]) => box(g, .3, .7, .3, col, x, .35, z, .1)); return g; }
function mouse(parent) { const g = new THREE.Group(); parent.add(g); box(g, .5, .4, .9, 0x9a9a9a, 0, .25, 0, .18); [-.18, .18].forEach(x => box(g, .25, .25, .06, 0xff8fab, x, .55, .3, .1)); const t = box(g, .08, .08, .9, 0xff8fab, 0, .25, -.8, .02); return g; }
function duck(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); box(g, .9, .7, 1.1, 0xffffff, 0, .55, 0, .3); box(g, .6, .6, .6, 0xffffff, 0, 1.1, .35, .25); box(g, .3, .15, .35, 0xff8a00, 0, 1.05, .75, .05); [-.2, .2].forEach(x => box(g, .2, .2, .3, 0xff8a00, x, .1, .1, .05)); return g; }
function icecream(parent) { const g = new THREE.Group(); parent.add(g); const c = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.3, 10), M(0xd9a05b)); c.rotation.x = Math.PI; g.add(c); const s = new THREE.Mesh(new THREE.SphereGeometry(.55, 12, 8), M([0xff8fab, 0xfff3c4, 0x8b5a2b, 0x7dff6a][Math.floor(Math.random() * 4)])); s.position.y = .75; g.add(s); return g; }
function bolt(scene, n = 9, col = 0xfff36a) { const segs = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 1, 6), new THREE.MeshBasicMaterial({ color: col })); scene.add(m); segs.push(m); } const r = rng(17); const off = Array.from({ length: n + 1 }, (_, i) => i === 0 || i === n ? V(0, 0, 0) : V((r() - .5) * 6, (r() - .5) * 2, (r() - .5) * 6)); const up = V(0, 1, 0);
  return (a, b, vis, jit = 0) => { segs.forEach((m, i) => { m.visible = vis; if (!vis) return; const p0 = a.clone().lerp(b, i / n).add(off[i].clone().multiplyScalar(1 + jit)), p1 = a.clone().lerp(b, (i + 1) / n).add(off[i + 1].clone().multiplyScalar(1 + jit)); const d = p1.clone().sub(p0); m.position.copy(p0).addScaledVector(d, .5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(up, d.normalize()); }); }; }
function sparks(scene, n = 40, col = [0xfff3a0, 0xffd23a, 0xffffff], g = 10) {
  const r = rng(n + 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .3), new THREE.MeshStandardMaterial({ color: col[i % col.length], emissive: col[i % col.length], emissiveIntensity: 1.1 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 12, 2 + r() * 9, (r() - .5) * 12) }); }
  return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.4; if (!m.visible) return; m.position.set(o.x + v.x * t, o.y + v.y * t - g * t * t, o.z + v.z * t); m.rotation.set(t * 5, t * 7, 0); });
}

// ---------- sets ----------
function town(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 420], shadowSize: o.ss ?? 50 }); const { scene } = sh;
  ground(scene, 0x6fbf5a, 1400); patch(scene, 0, 0, 1400, 14, 0x5a606b); patch(scene, 0, 0, 14, 1400, 0x5a606b, .03);
  patch(scene, 0, 8.5, 1400, 3, 0xcfc6b8, .025); patch(scene, 0, -8.5, 1400, 3, 0xcfc6b8, .025);
  for (let i = -40; i < 40; i++) patch(scene, i * 8, 0, 3.5, .5, 0xffffff, .04);
  const r = rng(o.seed ?? 2); for (let i = 0; i < 40; i++) { const gx = (i % 8) - 3.5, gz = Math.floor(i / 8) - 2.5; const x = gx * 22 + (gx > 0 ? 6 : -6), z = gz * 24 + (gz > 0 ? 6 : -6); const h = 14 + r() * 36; building(scene, x, z, 14, h, 14, COLS[i % COLS.length]); }
  for (let i = -6; i < 6; i++) { tree(scene, i * 22 + 11, -12.5, 0x3fae6a, .7); }
  return { sh, scene };
}
function sky(o = {}) {
  const sh = makeShell({ sky: 0x7cc4f5, fog: [180, 700], shadowSize: 50, sun: 2.6 }); const { scene } = sh;
  const ft = fieldTex(); const gr = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: ft, roughness: 1 })); gr.rotation.x = -HALF; gr.position.y = o.gy ?? -160; scene.add(gr);
  const cs = cloudField(scene, o.n ?? 26, [-160, 160, -40, 40, -120, 60], o.seed ?? 4);
  return { sh, scene, cs, ft };
}
function cockpit(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x7cc4f5, fog: [60, 300], shadowSize: 20, sun: 1.8, hemi: 1.4 }); const { scene } = sh; const wall = 0xd6dbe3;
  box(scene, 13, .4, 10, 0x4a4f58, 0, .2, 0, .05); box(scene, 13, 9, .5, wall, 0, 4.5, -3.6, .05); box(scene, 2.4, 6, .2, 0x8a919c, 0, 3.4, -3.3, .1);
  box(scene, .5, 9, 10, wall, -6.5, 4.5, 0, .05); box(scene, .5, 9, 10, wall, 6.5, 4.5, 0, .05); box(scene, 13.5, .5, 10, wall, 0, 9, 0, .05);
  box(scene, 13.5, .6, .8, wall, 0, 8.5, 4.6, .1); box(scene, 13.5, .6, .8, wall, 0, 3.8, 4.6, .1); [-6, -3, 3, 6].forEach(x => box(scene, .5, 5, .5, wall, x, 6.1, 4.6, .08));
  box(scene, 13.5, 3.6, 3, 0xf6f7fb, 0, 1.8, 5.8, .3);
  box(scene, 11, 1.4, 1.6, 0x2b2f36, 0, 3.0, 3.6, .1);
  const scr = []; for (let i = 0; i < 5; i++) { const s = box(scene, 1.5, 1.0, .1, M(0x3dff8a, { emissive: 0x20c060, emissiveIntensity: .8 }), -4 + i * 2, 3.9, 3.0, .03); s.rotation.x = -.35; scr.push(s); }
  box(scene, 2.4, .6, 2.4, 0x6d4c41, 0, 1.75, 0, .1); box(scene, 2.4, 3.4, .5, 0x6d4c41, 0, 3.6, -1.3, .1);
  const yoke = new THREE.Group(); yoke.position.set(0, 3.55, 1.6); scene.add(yoke); box(scene, .35, .35, 1.6, 0x333333, 0, 3.4, 2.6, .05);
  box(yoke, 2.4, .3, .3, 0x333333, 0, 0, 0, .08); box(yoke, .35, 1.0, .35, 0x333333, -1.2, .3, 0, .08); box(yoke, .35, 1.0, .35, 0x333333, 1.2, .3, 0, .08);
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .2, 14), M(0xff3b3b)); horn.rotation.x = HALF; horn.position.set(0, 0, -.2); yoke.add(horn);
  const light = new THREE.PointLight(0xfff2d0, 40, 20, 2); light.position.set(0, 7.5, 1); scene.add(light);
  const cs = cloudField(scene, 22, [-60, 60, -25, 30, 8, 260], o.seed ?? 6, [1.2, 2.6]); cs.forEach(o2 => { if (Math.abs(o2.c.position.x) < 9 && Math.abs(o2.c.position.y - 5) < 8 && o2.c.position.z < 30) o2.c.position.x += 25; o2.x = o2.c.position.x; });
  return { sh, scene, yoke, horn, light, scr, cs, alarm(k, T) { light.color.setRGB(1, lerp(.95, .15, k), lerp(.82, .12, k)); light.intensity = k ? 60 + Math.sin(T * 22) * 40 : 40; scr.forEach((s, i) => s.material = k && Math.sin(T * 22 + i) > 0 ? M(0xff2020, { emissive: 0xff2020, emissiveIntensity: 1.2 }) : M(0x3dff8a, { emissive: 0x20c060, emissiveIntensity: .8 })); } };
}
function cabin() {
  const sh = makeShell({ sky: 0xe9edf2, fog: null, shadowSize: 30, sun: 1.4, hemi: 1.5 }); const { scene } = sh;
  box(scene, 14, .4, 60, 0x5a6275, 0, .2, -20, .05); box(scene, 14, .4, 60, 0xe8ecf2, 0, 9.5, -20, .05); box(scene, 2.2, .1, 60, 0xc0392b, 0, .45, -20, .02);
  const wt = canvasTex(128, 128, g => { g.fillStyle = '#e8ecf2'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#bcd9f2'; g.beginPath(); g.ellipse(64, 60, 26, 34, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(48, 34, 30, 8); }); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(12, 1);
  [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.PlaneGeometry(60, 9), new THREE.MeshStandardMaterial({ map: wt })); w.position.set(s * 7, 4.8, -20); w.rotation.y = -s * HALF; scene.add(w); box(scene, 3, 1.5, 60, 0xd6dbe3, s * 5.5, 8.4, -20, .1); });
  const pax = []; for (let row = 0; row < 6; row++) for (const x of [-4.6, -2.5, 2.5, 4.6]) { const z = 2 - row * 4.2; box(scene, 1.9, .6, 1.9, 0x2f6fd8, x, 1.8, z, .1); box(scene, 1.9, 3.4, .5, 0x2f6fd8, x, 3.4, z - 1.1, .1); const c = townie('shock', row * 4 + Math.round(x + 5)); c.g.position.set(x, 0, z + .1); c.g.scale.setScalar(.8); scene.add(c.g); pax.push(c); }
  return { sh, scene, pax };
}
function highway(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: o.fog ?? [160, 600], shadowSize: o.ss ?? 60 }); const { scene } = sh;
  ground(scene, 0x6fbf5a, 3000); patch(scene, 0, 0, 3000, 40, 0x50565f); patch(scene, 0, 20.5, 3000, 1, 0xffffff, .03); patch(scene, 0, -20.5, 3000, 1, 0xffffff, .03);
  for (let i = -150; i < 150; i++) [-7, 7].forEach(z => patch(scene, i * 10, z, 4.5, .5, 0xffffff, .04));
  for (let i = 0; i < 9; i++) mountain(scene, -500 + i * 140, 0, -320 - (i % 3) * 60, 70 + (i % 3) * 20, 90 + (i % 2) * 50, [0x7a8a99, 0x6d7d8c, 0x8899a8][i % 3]);
  const r = rng(o.seed ?? 3); for (let i = 0; i < 40; i++) { const x = -400 + i * 20 + r() * 8; tree(scene, x, (i % 2 ? 1 : -1) * (30 + r() * 30), 0x3fae6a, 1 + r()); }
  return { sh, scene };
}
function airport(scene, x, z) { patch(scene, x, z, 260, 30, 0x3a3f48, .05); for (let i = 0; i < 12; i++) patch(scene, x - 120 + i * 22, z, 10, 1.2, 0xffffff, .06); const t = new THREE.Group(); t.position.set(x + 40, 0, z - 40); scene.add(t); box(t, 4, 30, 4, 0xdfe4ec, 0, 15, 0, .2); box(t, 9, 5, 9, 0x5c87b8, 0, 32, 0, .4); building(scene, x - 40, z - 50, 60, 12, 20, 0xdfe4ec); }

// ======================= SHOTS =======================
export const TOTAL = 65.4;

// 1 HOOK – flash-forward: the jet touches down on the highway between cars, sparks, straight at the camera
S(0, 1.55, () => {
  const { sh, scene } = highway({ seed: 3 }); const j = jet(scene, 1); const sp = sparks(scene, 40); const cars = [0, 1, 2, 3].map(i => { const v = vehicle(scene, COLS[i * 2], 9); v.position.set(-10 + i * 14, 0, i % 2 ? 13 : -13); return v; });
  return { ...sh, update(T) {
    const u = seg(T, 0, 1.55); const x = lerp(-55, -12, u); j.g.position.set(x, 7 + Math.max(0, .6 - u) * 9, 0); j.g.rotation.z = Math.max(0, .5 - u) * .25; cars.forEach((c, i) => c.position.x = -10 + i * 14 + T * 6);
    sp(T % .5, V(x + 14, .5, 0)); look(sh.camera, 22, 3, 4, x + 10, 6.5, 0, .25, T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'BUS LADY?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .7 };
  } };
});
// 2 …landing a giant jet – Gloria in the cockpit, screaming, gripping the yoke
S(1.55, 2.75, () => {
  const c = cockpit(); const { sh, scene } = c; const gl = gloria('shock'); scene.add(gl.g);
  return { ...sh, update(T) {
    holdPose(gl, T); sitPose(gl, T); gl.armL.rotation.x = gl.armR.rotation.x = -1.25; gl.g.position.x = Math.sin(T * 30) * .06; c.yoke.rotation.z = Math.sin(T * 9) * .3; streamZ(c.cs, T, 120, 8, 260);
    const k = ease(seg(T, 1.55, 2.75)); look(sh.camera, lerp(1.5, 0, k), 7.2, lerp(11, 8.5, k), 0, 5.0, 0, .15, T); sh.focus(0, 0, 0);
    return { popups: P(T, 1.6, 'GIANT JET!', '#4fc3ff', .13, true), punch: 1.6, speed: .4 };
  } };
});
// 3 …and wait till you see who is driving her bus! – her yellow bus rolls on alone, the driver seat is a mystery
S(2.75, 4.95, () => {
  const { sh, scene } = town({ seed: 5 }); const b = busB(scene); const sil = makeChar({ skin: 0x111111, shirt: 0x111111, pants: 0x111111, hair: 'cap', capColor: 0x111111, face: 'neutral' }); b.seat(sil);
  return { ...sh, update(T) {
    const u = seg(T, 2.75, 4.95); b.g.position.set(lerp(-30, 0, u), 0, -3.5); driverPose(sil, T, Math.sin(T * 3) * .3);
    const k = ease(u); look(sh.camera, b.g.position.x + lerp(22, 15, k), 6.5, lerp(8, 4, k), b.g.position.x + 4, 5.5, -3.5, 0, T); sh.focus(b.g.position.x, 0, -3);
    return { popups: P(T, 2.85, 'AND HER BUS...', '#ffffff', .13, true, .8).concat(P(T, 3.69, 'WHO IS AT THE WHEEL?!', '#ff2d55', .13, true)), punch: T > 3.65 ? 3.69 : 2.8, vignette: .35 };
  } };
});
// 4 In a town where… – aerial over the town
S(4.95, 6.45, () => {
  const { sh, scene } = town({ seed: 2, ss: 80 }); const b = busB(scene); b.g.position.set(0, 0, -3.5);
  return { ...sh, update(T) {
    b.g.position.x = (T - 4.95) * 10; const k = ease(seg(T, 4.95, 6.45)); look(sh.camera, lerp(-60, -30, k), lerp(110, 75, k), lerp(90, 60, k), 0, 10, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.0, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 5.0 };
  } };
});
// 5 …you swap bodies with anyone you look at for three seconds – two townies stare, beam, their heads swap!
S(6.45, 8.5, () => {
  const { sh, scene } = town({ seed: 7 }); const a = townie('shock', 2); const b = townie('shock', 3, { hair: 'spiky' }); a.g.position.set(-3, 0, 6); a.g.rotation.y = HALF; b.g.position.set(3, 0, 6); b.g.rotation.y = -HALF; scene.add(a.g, b.g);
  const bl = bolt(scene, 6, 0xff5fa2); const ha = a.head, hb = b.head; let swapped = false;
  return { ...sh, update(T) {
    idlePose(a, T); idlePose(b, T + 1); if (T > 7.93 && !swapped) { a.hips.remove(ha); b.hips.remove(hb); a.hips.add(hb); b.hips.add(ha); a.head = hb; b.head = ha; swapped = true; }
    if (T > 7.93) { flailPose(a, T); flailPose(b, T + .3); }
    const pa = V(-3, 5.6, 6), pb = V(3, 5.6, 6); bl(pa, pb, T > 6.6 && T < 7.95, Math.sin(T * 30) * .2);
    const k = ease(seg(T, 6.45, 8.5)); look(sh.camera, 0, 5.5, lerp(28, 23, k), 0, 4.4, 6, shake(T, 7.93, .3, .4), T); sh.focus(0, 0, 6);
    return { popups: P(T, 6.54, 'LOOK 3 SECONDS...', '#ffffff', .13, true, 1.35).concat(P(T, 7.93, 'BODY SWAP!', '#ff5fa2', .13, true)), punch: T > 7.9 ? 7.93 : 6.5, flash: T > 7.93 && T < 8.03 ? .7 : 0, flashColor: '255,120,200' };
  } };
});
// 6 The baker stared at a cat, and now he chases mice – bakery, baker crawls after a mouse, the cat wears his chef hat
S(8.5, 11.2, () => {
  const sh = makeShell({ sky: 0xfff3e0, fog: null, shadowSize: 25, sun: 1.6, hemi: 1.5 }); const { scene } = sh; room(scene, 40, 30, 14, 0xffd9b3, M(0xc8955a, { roughness: .8 }));
  box(scene, 26, 3.2, 3, 0x8a5a35, 0, 1.6, -9, .1); for (let i = 0; i < 9; i++) { const br = box(scene, 1.8, .9, .9, 0xd99a4e, -11 + i * 2.7, 3.6, -9, .4); br.rotation.y = i * .3; }
  const sg = sign('BAKERY', 8, 2, '#d6332f', '#ffffff'); sg.position.set(0, 10, -14.7); scene.add(sg);
  const bk = baker('grin'); scene.add(bk.g); const ct = cat(scene); ct.position.set(4, 3.2, -8.6); box(ct, .9, .7, .9, 0xffffff, 0, 2.55, 1.1, .2); const ms = mouse(scene);
  return { ...sh, update(T) {
    const chase = T > 10.0; const u = seg(T, 10.0, 11.2);
    if (!chase) { idlePose(bk, T); bk.g.position.set(-2, 0, 1); bk.g.rotation.y = .5; bk.head.rotation.x = -.15; ms.position.set(-8, 0, 4); } else { crawlPose(bk, T); bk.g.position.set(lerp(6, -6, u), 0, 3); bk.g.rotation.y = -HALF; ms.position.set(lerp(1, -11, u), 0, 3); ms.rotation.y = -HALF; }
    ct.rotation.y = -.4 + Math.sin(T * 2) * .1;
    const k = ease(seg(T, 8.5, 11.2)); look(sh.camera, chase ? lerp(4, -3, u) : lerp(2, 0, k), chase ? 4 : 6, chase ? 15 : lerp(18, 15, k), chase ? lerp(2, -5, u) : 1, 3, chase ? 3 : -3, shake(T, 10.19, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 8.66, 'BAKER + CAT...', '#ffd23a', .13, true, 1.5).concat(P(T, 10.19, 'CHASES MICE!', '#ff8fab', .13, true)), punch: T > 10.15 ? 10.19 : 8.6 };
  } };
});
// 7 A kid stared at the mayor and made ice cream free forever – tiny mayor at the podium, ice cream rains, crowd cheers
S(11.2, 14.2, () => {
  const { sh, scene } = town({ seed: 9 }); const kid = makeChar({ skin: SKINS.tan, shirt: 0x2b2b2b, vest: 0x2b2b2b, tie: 0xe94b3c, pants: 0x2b2b2b, hair: 'tophat', face: 'grin' }); kid.g.scale.setScalar(.6); kid.g.position.set(0, 2.4, 0); scene.add(kid.g); box(kid.hips, 2.1, .3, 1.1, 0xffd23a, 0, 1.4, 0, .05).rotation.z = .6;
  box(scene, 8, 2.4, 4, 0xf2f2f2, 0, 1.2, 0, .1); const pd = box(scene, 2.2, 2.4, 1.4, 0x8a5a35, 0, 3.6, 1.6, .1); const ms = sign('MAYOR', 2.6, .8, '#1f3a8a', '#ffffff'); ms.position.set(0, 4.2, 2.35); scene.add(ms);
  const crowd = []; for (let i = 0; i < 6; i++) { const c = townie('love', i + 4); const sd = i < 3 ? -1 : 1; c.g.position.set(sd * (7 + (i % 3) * 3.2), 0, 3 + (i % 3) * 1.5); c.g.rotation.y = -sd * HALF * .8; scene.add(c.g); crowd.push(c); }
  const ics = []; const r = rng(31); for (let i = 0; i < 26; i++) { const ic = icecream(scene); ics.push({ ic, x: (r() - .5) * 26, z: -4 + r() * 16, ph: r(), sp: 6 + r() * 4 }); }
  return { ...sh, update(T) {
    cheerPose(kid, T * .7); crowd.forEach((c, i) => cheerPose(c, T + i * .3));
    const on = T > 12.59; ics.forEach(o => { o.ic.visible = on; const y = 26 - ((T - 12.59) * o.sp + o.ph * 26) % 26; o.ic.position.set(o.x, y, o.z); o.ic.rotation.z = T * 2 + o.ph * 6; });
    const kk = ease(seg(T, 11.2, 14.2)); look(sh.camera, lerp(-4, 4, kk), lerp(5, 8, kk), -lerp(-18, -24, kk), 0, 4.5, 2, shake(T, 12.59, .2, .3), T); sh.focus(0, 0, 2);
    return { popups: P(T, 11.44, 'KID = MAYOR', '#ffffff', .13, true, 1.1).concat(P(T, 12.59, 'FREE ICE CREAM!', '#ff8fab', .13, true)), punch: T > 12.55 ? 12.59 : 11.44 };
  } };
});
// 8 That's why everyone here wears sunglasses – the whole street walks by in shades
S(14.2, 16.2, () => {
  const { sh, scene } = town({ seed: 11 }); const ppl = []; for (let i = 0; i < 7; i++) { const c = townie('determined', i + 7); shades(c); c.g.position.set(-14 + i * 4.5, 0, 6 + (i % 2) * 3); scene.add(c.g); ppl.push(c); }
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { runPose(c, T * 7 + i, .45); c.g.position.z = 6 + (i % 2) * 3 + (T - 14.2) * 2.2; c.head.rotation.y = Math.sin(T * 2 + i) * .1; });
    const k = ease(seg(T, 14.2, 16.2)); look(sh.camera, lerp(-6, 4, k), 5.2, 24, 0, 4.6, 7, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 15.3, 'SUNGLASSES!', '#4fc3ff', .13, true).concat(P(T, 14.3, 'THAT\'S WHY...', '#ffffff', .13, true, 1.0)), punch: T > 15.25 ? 15.3 : 14.3 };
  } };
});
// 9 Bus driver Gloria has one rule – her yellow bus, tracking side shot, she waves
S(16.2, 18.25, () => {
  const { sh, scene } = town({ seed: 13 }); const b = busB(scene); const gl = gloria('happy'); b.seat(gl);
  return { ...sh, update(T) {
    const u = seg(T, 16.2, 18.25); b.g.position.set(lerp(-20, 6, u), 0, -3.5); driverPose(gl, T); if (T < 17.2) { gl.armL.rotation.x = -2.6 + Math.sin(T * 12) * .3; }
    look(sh.camera, b.g.position.x + 4, 6, -17, b.g.position.x + 3, 5.2, -3.5, 0, T); sh.focus(b.g.position.x, 0, -3);
    return { popups: P(T, 16.77, 'GLORIA', '#ffd23a', .13, true, .65).concat(P(T, 17.46, 'ONE RULE:', '#ffffff', .13, true)), punch: T > 17.4 ? 17.46 : 16.77 };
  } };
});
// 10 never look up – close through the windshield, she shakes her head, stern
S(18.25, 19.4, () => {
  const { sh, scene } = town({ seed: 13 }); const b = busB(scene); b.g.position.set(0, 0, -3.5); const gl = gloria('determined'); b.seat(gl);
  return { ...sh, update(T) {
    driverPose(gl, T); gl.head.rotation.y = Math.sin(T * 10) * .35 * (T < 19 ? 1 : 0); gl.head.rotation.x = .15;
    const k = ease(seg(T, 18.25, 19.4)); look(sh.camera, lerp(14, 11, k), 6, -3.5 + lerp(-2.5, -1.4, k), 4.4, 6.3, -4.6, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 18.3, 'NEVER LOOK UP!', '#ff2d55', .13, true), punch: 18.3, vignette: .3 };
  } };
});
// 11 But today, a jet flies low over her bus – low street angle, the jet roars over the bus
S(19.4, 21.95, () => {
  const { sh, scene } = town({ seed: 15, ss: 70 }); const b = busB(scene); const j = jet(scene, 1.2); j.gear.visible = false;
  return { ...sh, update(T) {
    b.g.position.set(lerp(-6, 6, seg(T, 19.4, 21.95)), 0, -3.5); const u = seg(T, 19.6, 21.9); j.g.position.set(lerp(-160, 120, u), 34 - u * 4, -8); j.g.rotation.x = Math.sin(T * 2) * .03;
    look(sh.camera, 18, 2.2, 14, lerp(-6, 8, seg(T, 19.4, 21.95)), lerp(8, 22, seg(T, 19.4, 21.95)), -5, shake(T, 20.6, .35, 1.0), T); sh.focus(0, 0, 0);
    return { popups: P(T, 20.17, 'A JET!', '#4fc3ff', .13, true, .6).concat(P(T, 20.8, 'SO LOW!', '#ff2d55', .13, true)), punch: T > 20.75 ? 20.8 : 20.17, speed: T > 20.5 ? .4 : 0 };
  } };
});
// 12 She looks up. – through the windshield, her head slowly tilts up
S(21.95, 23.0, () => {
  const { sh, scene } = town({ seed: 13 }); const b = busB(scene); b.g.position.set(0, 0, -3.5); const gl = gloria('shock'); b.seat(gl);
  return { ...sh, update(T) {
    driverPose(gl, T); gl.head.rotation.x = -.6 * easeOut(seg(T, 22.2, 22.6));
    const k = ease(seg(T, 21.95, 23)); look(sh.camera, lerp(13, 11, k), lerp(5.2, 5.6, k), -4.4, 4.3, 6.4, -4.6, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 22.05, 'SHE LOOKS UP...', '#ffffff', .13, true), vignette: .4 };
  } };
});
// 13a ONE – Gloria close, staring up
S(23.0, 23.75, () => {
  const { sh, scene } = town({ seed: 13 }); const b = busB(scene); b.g.position.set(0, 0, -3.5); const gl = gloria('shock'); b.seat(gl);
  return { ...sh, update(T) {
    driverPose(gl, T); gl.head.rotation.x = -.6; look(sh.camera, lerp(9.5, 9, seg(T, 23, 23.75)), 5.6, -4.6, 4.3, 6.6, -4.6, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 23.03, '1', '#ffd23a', .13, true), punch: 23.03, vignette: .45 };
  } };
});
// 13b TWO – the pilot in the jet window stares down
S(23.75, 24.3, () => {
  const c = cockpit(); const { sh, scene } = c; const pl = pilot('shock'); scene.add(pl.g);
  return { ...sh, update(T) {
    sitPose(pl, T); pl.armL.rotation.x = pl.armR.rotation.x = -1.25; pl.head.rotation.x = .35; streamZ(c.cs, T, 60, 8, 260);
    look(sh.camera, 0, 7.4, lerp(8.5, 7.5, seg(T, 23.75, 24.3)), 0, 5.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 23.79, '2', '#ffd23a', .13, true), punch: 23.79, vignette: .45 };
  } };
});
// 13c THREE – Gloria's eyes, even closer
S(24.3, 24.95, () => {
  const { sh, scene } = town({ seed: 13 }); const b = busB(scene); b.g.position.set(0, 0, -3.5); const gl = gloria('shock'); b.seat(gl);
  return { ...sh, update(T) {
    driverPose(gl, T); gl.head.rotation.x = -.6; look(sh.camera, lerp(8.6, 8.0, seg(T, 24.3, 24.95)), 6.6, -4.6, 4.3, 6.8, -4.6, .05, T); sh.focus(0, 0, -3);
    return { popups: P(T, 24.35, '3', '#ff2d55', .13, true), punch: 24.35, vignette: .55 };
  } };
});
// 14 Zap! – a lightning beam between the jet and the bus, white flash
S(24.95, 25.65, () => {
  const { sh, scene } = town({ seed: 15, ss: 70 }); const b = busB(scene); b.g.position.set(0, 0, -3.5); const j = jet(scene, 1.2); j.gear.visible = false; j.g.position.set(-6, 30, -8); const bl = bolt(scene, 10, 0xfff36a); const bl2 = bolt(scene, 10, 0xff5fa2);
  return { ...sh, update(T) {
    j.g.position.x = -6 + (T - 24.95) * 30; const a = V(j.g.position.x + 24, 31, -8), bb = V(4.4, 6.5, -4.6); bl(a, bb, true, Math.sin(T * 50) * .4); bl2(a, bb, true, Math.cos(T * 43) * .6);
    look(sh.camera, 34, 4, 5, 2, 15, -6, .45, T); sh.focus(0, 0, 0);
    return { popups: P(T, 25.01, 'ZAP!', '#fff36a', .13, true), punch: 24.97, flash: T < 25.1 ? .8 : 0, speed: .6 };
  } };
});
// 15 Gloria is in the cockpit! – she looks at her hands, at the yoke, screams
S(25.65, 27.45, () => {
  const c = cockpit(); const { sh, scene } = c; const gl = gloria('shock'); scene.add(gl.g);
  return { ...sh, update(T) {
    sitPose(gl, T); streamZ(c.cs, T, 80, 8, 260); const lk = T < 26.4; gl.armL.rotation.x = gl.armR.rotation.x = lk ? -1.6 : -1.25; gl.head.rotation.x = lk ? .4 : 0; gl.head.rotation.y = lk ? 0 : Math.sin(T * 12) * .4;
    const k = ease(seg(T, 25.65, 27.45)); look(sh.camera, lerp(-3, 1.5, k), lerp(8.5, 7.2, k), lerp(13, 9, k), 0, 5, 0, shake(T, 26.5, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 26.5, 'THE COCKPIT?!', '#4fc3ff', .13, true), punch: T > 26.45 ? 26.5 : 25.67, flash: T < 25.75 ? .5 : 0 };
  } };
});
// 16 …with three hundred passengers behind her! – down the aisle, everyone screams
S(27.45, 29.2, () => {
  const c = cabin(); const { sh, scene, pax } = c;
  return { ...sh, update(T) {
    pax.forEach((p, i) => { sitPose(p, T); p.armL.rotation.z = -2.4 - Math.sin(T * 16 + i) * .4; p.armR.rotation.z = 2.4 + Math.sin(T * 16 + i) * .4; });
    const k = ease(seg(T, 27.45, 29.2)); look(sh.camera, 0, 8.6, lerp(9, 6.5, k), 0, 3, -16, .08, T); sh.focus(0, 0, -6);
    return { popups: P(T, 27.58, '300 PASSENGERS!', '#ffd23a', .13, true), punch: 27.58, vignette: .3 };
  } };
});
// 17 CTA 1 – Gloria turns to the camera and points: Comment "JET"
S(29.2, 31.1, () => {
  const c = cockpit(); const { sh, scene } = c; const gl = gloria('grin'); scene.add(gl.g);
  return { ...sh, update(T) {
    sitPose(gl, T); gl.armL.rotation.x = -1.25; gl.armR.rotation.x = -1.65; gl.armR.rotation.z = -.15 + Math.sin(T * 9) * .06; streamZ(c.cs, T, 70, 8, 260); c.yoke.rotation.z = Math.sin(T * 2) * .1;
    const kk = ease(seg(T, 29.2, 31.1)); look(sh.camera, lerp(-1.5, 0, kk), 7.4, lerp(10.5, 8.8, kk), 0, 4.6, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 29.25, text: 'COMMENT "JET"', sub: 'could you land it?' }, punch: 29.22 };
  } };
});
// 18 The jet dives – side view, nose down, clouds rush up
S(31.1, 32.1, () => {
  const s = sky({ seed: 5 }); const { sh, scene } = s; const j = jet(scene, 1); j.gear.visible = false;
  return { ...sh, update(T) {
    const u = seg(T, 31.1, 32.1); j.g.rotation.z = -lerp(.1, .55, easeOut(u)); j.g.position.set(0, -u * 6, 0); s.cs.forEach((o, i) => { o.c.position.y = ((o.c.position.y + 40 + .9) % 80) - 40; }); streamX(s.cs, T, 60, -160, 160);
    look(sh.camera, 6, 4, 52, 0, -2, 0, .3, T); sh.focus(0, 0, 0);
    return { popups: P(T, 31.41, 'NOSE DOWN!', '#ff2d55', .13, true), punch: 31.41, speed: .8 };
  } };
});
// 19 Alarms scream – red lights, Gloria screams
S(32.1, 33.35, () => {
  const c = cockpit({ sky: 0x5a9fd6 }); const { sh, scene } = c; const gl = gloria('shock'); scene.add(gl.g);
  return { ...sh, update(T) {
    sitPose(gl, T); gl.armL.rotation.z = -2.4 - Math.sin(T * 20) * .4; gl.armR.rotation.z = 2.4 + Math.sin(T * 20) * .4; c.alarm(1, T); streamZ(c.cs, T, 140, 8, 260); c.cs.forEach(o => o.c.position.y = ((o.c.position.y + 25 + .5) % 55) - 25);
    look(sh.camera, 0, 7.3, 9.5, 0, 5, 0, .2, T); sh.focus(0, 0, 0);
    return { popups: P(T, 32.17, 'ALARMS!', '#ff2d55', .13, true), punch: 32.17, vignette: .55, flash: Math.sin(T * 22) > .6 ? .18 : 0, flashColor: '255,30,30' };
  } };
});
// 20 Gloria grabs the yoke like a steering wheel – she spins it like a bus wheel
S(33.35, 35.2, () => {
  const c = cockpit({ sky: 0x5a9fd6 }); const { sh, scene } = c; const gl = gloria('determined'); scene.add(gl.g);
  return { ...sh, update(T) {
    sitPose(gl, T); const turn = T > 34.3 ? Math.sin((T - 34.3) * 9) : 0; c.yoke.rotation.z = turn * .9; gl.armL.rotation.x = -1.25 + turn * .45; gl.armR.rotation.x = -1.25 - turn * .45; c.alarm(1, T); streamZ(c.cs, T, 120, 8, 260);
    const kk = ease(seg(T, 33.35, 35.2)); look(sh.camera, lerp(4, 2.5, kk), lerp(7.5, 6.5, kk), lerp(9, 7.5, kk), 0, 4.2, 1.2, .08, T); sh.focus(0, 0, 0);
    return { popups: P(T, 33.74, 'GRAB!', '#ffd23a', .13, true, .8).concat(P(T, 34.57, 'LIKE A BUS!', '#ffd23a', .13, true)), punch: T > 34.5 ? 34.57 : 33.74, vignette: .45 };
  } };
});
// 21 …and honks the horn. Nothing happens! – she slams the red horn button, a tiny squeak, deadpan passengers
S(35.2, 37.45, () => {
  const c = cockpit({ sky: 0x5a9fd6 }); const { sh, scene } = c; const gl = gloria('angry'); scene.add(gl.g);
  return { ...sh, update(T) {
    sitPose(gl, T); c.alarm(1, T); streamZ(c.cs, T, 120, 8, 260); const hit = (T > 35.3 && T < 35.5) || (T > 36.0 && T < 36.25); gl.armR.rotation.x = hit ? -1.0 : -1.5; gl.armR.rotation.z = .3; gl.armL.rotation.x = -1.25; c.horn.scale.y = hit ? .4 : 1;
    if (T > 36.6) { gl.setFace('tired'); gl.armR.rotation.x = -1.25; gl.armR.rotation.z = -.15; }
    const close = T < 36.6; look(sh.camera, close ? 1.8 : 0, close ? 6.6 : 7.3, close ? 6.6 : 9.5, close ? 0 : 0, close ? 3.6 : 5, close ? 1.5 : 0, shake(T, 36.0, .15, .2), T); sh.focus(0, 0, 0);
    return { popups: P(T, 35.3, 'HONK!', '#ffd23a', .13, true, 1.3).concat(P(T, 36.66, 'NOTHING!', '#ffffff', .13, true)), punch: T > 36.6 ? 36.66 : 35.3, vignette: .45 };
  } };
});
// 22 A mountain! – view over Gloria's shoulder: a snowy peak fills the windshield
S(37.45, 38.35, () => {
  const c = cockpit({ sky: 0x7cc4f5 }); const { sh, scene } = c; const gl = gloria('shock'); scene.add(gl.g); const mt = mountain(scene, 0, -70, 200, 60, 90);
  return { ...sh, update(T) {
    sitPose(gl, T); gl.armL.rotation.x = gl.armR.rotation.x = -1.25; const u = seg(T, 37.45, 38.35); mt.position.z = lerp(240, 110, u); c.alarm(1, T);
    look(sh.camera, 2.2, 7.2, -2.6, .5, 6, 30, .15, T); sh.focus(0, 0, 0);
    return { popups: P(T, 37.67, 'MOUNTAIN!', '#ff2d55', .13, true), punch: 37.67, vignette: .4 };
  } };
});
// 23 She pulls up and misses it by one inch! – side view, the jet skims the snowy peak
S(38.35, 40.6, () => {
  const s = sky({ seed: 9, gy: -90, n: 12 }); const { sh, scene } = s; const mt = mountain(scene, 0, -90, 0, 55, 88); const mts = [mountain(scene, -90, -90, -60, 50, 60, 0x6d7d8c), mountain(scene, 80, -90, -50, 45, 55, 0x8899a8)];
  const j = jet(scene, 1); j.gear.visible = false; const pf = sparks(scene, 30, [0xffffff, 0xe0f0ff]);
  return { ...sh, update(T) {
    const u = seg(T, 38.35, 40.6); const x = lerp(-70, 40, u); const pitch = .3 * Math.sin(seg(T, 38.5, 40.4) * Math.PI); j.g.position.set(x, 1.5 + 4.2 * Math.max(0, Math.cos(x / 30)) * .0 + (x < 0 ? -x * .02 : 0) + 3.4, 0); j.g.rotation.z = pitch;
    pf((T - 39.95) * 1.2, V(0, -1, 0));
    const close = T > 39.6; look(sh.camera, close ? lerp(-6, 2, seg(T, 39.6, 40.6)) : x + 14, close ? 2 : 6, close ? 22 : 60, close ? 0 : x, close ? 1.5 : 3, 0, shake(T, 40.0, .3, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 38.47, 'PULL UP!', '#ffd23a', .13, true, 1.2).concat(P(T, 40.0, 'ONE INCH!', '#ff2d55', .13, true)), punch: T > 39.95 ? 40.0 : 38.47, speed: .5 };
  } };
});
// 24 The airport is too far, but there's a highway! – high above: the airport far away, then the camera tips down to the highway
S(40.6, 42.95, () => {
  const { sh, scene } = highway({ seed: 4, ss: 90, fog: [300, 1000] }); airport(scene, 420, -110); const j = jet(scene, 1); j.gear.visible = false; const cars = []; for (let i = 0; i < 10; i++) { const v = vehicle(scene, COLS[i % COLS.length], 9); v.position.set(-80 + i * 22, 0, i % 2 ? 13 : -13); cars.push(v); }
  return { ...sh, update(T) {
    const u = seg(T, 40.6, 42.95); j.g.position.set(-40 + u * 40, 70, 0); cars.forEach((c, i) => c.position.x = -80 + i * 22 + T * 8);
    const down = ease(seg(T, 41.9, 42.5)); look(sh.camera, j.g.position.x - 34, 84, 14, lerp(420, j.g.position.x + 20, down), lerp(10, 0, down), lerp(-110, 0, down), 0, T); sh.focus(j.g.position.x, 0, 0);
    return { popups: P(T, 40.84, 'AIRPORT: TOO FAR', '#ffffff', .13, true, 1.35).concat(P(T, 42.23, 'HIGHWAY!', '#7dff6a', .13, true)), punch: T > 42.2 ? 42.23 : 40.84 };
  } };
});
// 25 CTA 2 – Gloria points at the camera: FOLLOW NOW
S(42.95, 45.25, () => {
  const c = cockpit(); const { sh, scene } = c; const gl = gloria('determined'); scene.add(gl.g);
  return { ...sh, update(T) {
    sitPose(gl, T); gl.armL.rotation.x = -1.25; gl.armR.rotation.x = -1.65 + Math.sin(T * 8) * .1; streamZ(c.cs, T, 60, 8, 260);
    const kk = ease(seg(T, 42.95, 45.25)); look(sh.camera, lerp(1.5, 0, kk), 7.4, lerp(10.5, 8.8, kk), 0, 4.6, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'follow', t0: 43.0, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 42.97 };
  } };
});
// 26 Gloria lands the jet on the highway – roadside view, the jet comes down over the cars, gear out
S(45.25, 47.4, () => {
  const { sh, scene } = highway({ seed: 5 }); const j = jet(scene, 1); const cars = []; for (let i = 0; i < 7; i++) { const v = vehicle(scene, COLS[(i * 3) % COLS.length], 9); v.position.set(-60 + i * 18, 0, i % 2 ? 13 : -13); cars.push(v); } const sp = sparks(scene, 40);
  return { ...sh, update(T) {
    const u = seg(T, 45.25, 47.4); const x = lerp(-110, 0, u); const y = lerp(40, 7, easeOut(seg(T, 45.25, 46.6))); j.g.position.set(x, y, 0); j.g.rotation.z = y > 8 ? .12 : 0; cars.forEach((c, i) => c.position.x = -60 + i * 18 + (T - 45.25) * 18);
    sp((T - 46.6) % .6, V(x + 14, .5, 0));
    look(sh.camera, x + 40, 5, 34, x, y - 2, 0, shake(T, 46.6, .35, .5), T); sh.focus(x, 0, 0);
    return { popups: P(T, 45.7, 'LANDING!', '#ffd23a', .13, true, .9).concat(P(T, 46.61, 'ON THE HIGHWAY!', '#7dff6a', .13, true)), punch: T > 46.55 ? 46.61 : 45.7, speed: .5 };
  } };
});
// 27 …between the cars, and stops it at a red light! – front view, wings over the cars, the jet brakes at the traffic light
S(47.4, 49.5, () => {
  const { sh, scene } = highway({ seed: 6 }); const j = jet(scene, 1); const tl = tlight(scene, 61, -8, HALF); const tl2 = tlight(scene, 62, 22, Math.PI); const cars = [0, 1, 2, 3].map(i => { const v = vehicle(scene, COLS[i * 2 + 1], 9); v.position.set(40 - (i >> 1) * 12, 0, i % 2 ? 13 : -13); return v; }); const sp = sparks(scene, 40);
  return { ...sh, update(T) {
    const u = seg(T, 47.4, 48.9); const x = 34 - 70 * Math.pow(1 - u, 2); j.g.position.set(x, 7, 0); j.g.rotation.z = T > 48.9 && T < 49.2 ? -.04 * Math.sin((T - 48.9) * 20) : 0; tl.userData.set(T > 48.1 ? 0 : T > 47.7 ? 1 : 2); tl2.userData.set(T > 48.1 ? 0 : T > 47.7 ? 1 : 2);
    if (T < 48.9) sp((T - 47.4) % .5, V(x + 14, .5, 0));
    const cl = T > 48.6; if (cl) look(sh.camera, 80, 7, 9, 56, 8.5, -4, shake(T, 48.9, .2, .3), T); else look(sh.camera, 95, 6, 16, x + 5, 7, 0, 0, T); sh.focus(50, 0, 0);
    return { popups: P(T, 47.44, 'BETWEEN THE CARS!', '#ffffff', .13, true, 1.25).concat(P(T, 48.7, 'RED LIGHT!', '#ff2d55', .13, true)), punch: T > 48.65 ? 48.7 : 47.44 };
  } };
});
// 28 Everyone claps! – the cabin cheers, confetti
S(49.5, 50.85, () => {
  const c = cabin(); const { sh, scene, pax } = c; pax.forEach(p => p.setFace('grin')); const cf = confettiSystem(scene, 50, V(0, 8, -6));
  return { ...sh, update(T) {
    pax.forEach((p, i) => { sitPose(p, T); p.armL.rotation.x = p.armR.rotation.x = -1.4; const cl = Math.abs(Math.sin(T * 14 + i)) * .5; p.armL.rotation.z = -.1 + cl; p.armR.rotation.z = .1 - cl; }); cf(T - 49.55);
    look(sh.camera, 0, 8.6, lerp(8.5, 6.5, seg(T, 49.5, 50.85)), 0, 3, -16, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 49.81, 'CLAP CLAP!', '#ffd23a', .13, true), punch: 49.81 };
  } };
});
// 29 But... who is driving her bus? – dramatic: behind her bus in town, slow push-in
S(50.85, 52.95, () => {
  const { sh, scene } = town({ seed: 17 }); const b = busB(scene);
  return { ...sh, update(T) {
    const u = seg(T, 50.85, 52.95); b.g.position.set(u * 8, 0, -3.5); look(sh.camera, b.g.position.x - lerp(26, 16, ease(u)), 6, -1, b.g.position.x, 4.5, -3.5, 0, T); sh.focus(b.g.position.x, 0, -3);
    return { popups: P(T, 50.91, 'BUT...', '#ffffff', .13, true, .65).concat(P(T, 51.62, 'WHO IS IN HER BUS?', '#ffd23a', .13, true)), punch: T > 51.58 ? 51.62 : 50.91, vignette: .5 };
  } };
});
// 30 The pilot. – through the windshield: the pilot at the bus wheel
S(52.95, 53.95, () => {
  const { sh, scene } = town({ seed: 17 }); const b = busB(scene); b.g.position.set(0, 0, -3.5); const pl = pilot('calm'); b.seat(pl);
  return { ...sh, update(T) {
    driverPose(pl, T); const k = ease(seg(T, 52.95, 53.95)); look(sh.camera, lerp(16, 11, k), 6, -4.4, 4.3, 6.3, -4.6, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 53.08, 'THE PILOT!', '#4fc3ff', .13, true), punch: 53.08, vignette: .35 };
  } };
});
// 31 And he's driving it perfectly! – smooth tracking shot, the pilot grins at the wheel
S(53.95, 55.5, () => {
  const { sh, scene } = town({ seed: 19 }); const b = busB(scene); const pl = pilot('grin'); b.seat(pl);
  return { ...sh, update(T) {
    const u = seg(T, 53.95, 55.5); b.g.position.set(lerp(-10, 6, u), 0, -3.5); driverPose(pl, T, Math.sin(T * 1.5) * .2);
    look(sh.camera, b.g.position.x + 7, 6.5, -18, b.g.position.x + 3.5, 5.5, -3.5, 0, T); sh.focus(b.g.position.x, 0, -3);
    return { popups: P(T, 54.68, 'PERFECTLY!', '#7dff6a', .13, true).concat(P(T, 54.0, '5 STARS', '#ffd23a', .3, false, .68)), punch: T > 54.6 ? 54.68 : 54.0 };
  } };
});
// 32 He stops for every duck – the bus waits, a line of ducks crosses
S(55.5, 56.75, () => {
  const { sh, scene } = town({ seed: 19 }); const b = busB(scene); b.g.position.set(-4, 0, -3.5); const pl = pilot('love'); b.seat(pl); const dk = []; for (let i = 0; i < 5; i++) { const d = duck(scene, i ? .9 : 1.3); dk.push(d); }
  return { ...sh, update(T) {
    driverPose(pl, T); dk.forEach((d, i) => { d.position.set(7, Math.abs(Math.sin(T * 10 + i)) * .2, lerp(-9, 8, seg(T, 55.5, 56.75)) - i * 2.2); d.rotation.y = 0; });
    look(sh.camera, 20, 3.5, 10, 4, 3, -3, 0, T); sh.focus(4, 0, -2);
    return { popups: P(T, 56.14, 'EVERY DUCK!', '#ffd23a', .13, true), punch: 56.14 };
  } };
});
// 33 …he waves at every grandma – grandma at the bus stop waves back
S(56.75, 58.0, () => {
  const { sh, scene } = town({ seed: 21 }); const b = busB(scene); b.g.position.set(0, 0, -3.5); const pl = pilot('happy'); b.seat(pl); const gm = grandma('love'); gm.g.position.set(5, 0, -10); scene.add(gm.g);
  const st = sign('BUS STOP', 3, 1, '#2f7bd8', '#ffffff'); st.position.set(8, 6, -10.5); st.rotation.y = Math.PI; scene.add(st); box(scene, .3, 6, .3, 0x666666, 8, 3, -10.7, .05);
  return { ...sh, update(T) {
    driverPose(pl, T); pl.armL.rotation.x = -.2; pl.armL.rotation.z = -2.5 - Math.sin(T * 12) * .35; idlePose(gm, T); gm.armR.rotation.z = 2.5 + Math.sin(T * 12) * .35; gm.g.rotation.y = Math.PI * .85;
    const k = ease(seg(T, 56.75, 58)); look(sh.camera, lerp(14, 11, k), 6.5, -22, 4, 5, -5, 0, T); sh.focus(4, 0, -6);
    return { popups: P(T, 57.25, 'EVERY GRANDMA!', '#ff8fab', .13, true), punch: 57.25 };
  } };
});
// 34 …and now he never wants to fly again! – the pilot hugs the bus wheel with heart eyes
S(58.0, 60.0, () => {
  const { sh, scene } = town({ seed: 21 }); const b = busB(scene); b.g.position.set(0, 0, -3.5); const pl = pilot('love'); b.seat(pl); const hs = []; for (let i = 0; i < 6; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), M(0xff3b6b, { emissive: 0xff2050, emissiveIntensity: .5 })); scene.add(h); hs.push(h); }
  return { ...sh, update(T) {
    driverPose(pl, T); pl.hips.rotation.x = .25; pl.armL.rotation.x = pl.armR.rotation.x = -1.0; pl.armL.rotation.z = .5; pl.armR.rotation.z = -.5; pl.head.rotation.z = Math.sin(T * 3) * .15;
    hs.forEach((h, i) => { const a = ((T * .6 + i / 6) % 1); h.position.set(4.6 + Math.sin(i * 2 + T * 2) * .8, 7 + a * 3, -4.6 + Math.cos(i) * .8); h.scale.setScalar(1 - a * .6); });
    const k = ease(seg(T, 58, 60)); look(sh.camera, lerp(12, 9.5, k), 6.6, -4.6 + lerp(-1.5, 0, k), 4.3, 5.7, -4.6, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 58.85, 'NO MORE FLYING!', '#ff2d55', .13, true).concat(P(T, 58.05, 'LOVE', '#ff8fab', .3, false, .75)), punch: T > 58.8 ? 58.85 : 58.05 };
  } };
});
// 35 Would you swap with a pilot? – Gloria next to the jet at the red light, scratching her head
S(60.0, 61.25, () => {
  const { sh, scene } = highway({ seed: 7 }); const j = jet(scene, 1); j.g.position.set(-14, 7, 0); const tl = tlight(scene, 18, -22, 0); tl.userData.set(0); const gl = gloria('neutral'); gl.g.position.set(8, 0, 6); gl.g.rotation.y = .4; scene.add(gl.g);
  return { ...sh, update(T) {
    idlePose(gl, T); gl.armR.rotation.z = 2.7; gl.armR.rotation.x = -.3 + Math.sin(T * 10) * .2; gl.head.rotation.z = .15;
    const k = ease(seg(T, 60, 61.25)); look(sh.camera, lerp(18, 15, k), 5.5, 22, 6, 3.6, 2, 0, T); sh.focus(4, 0, 2);
    return { popups: P(T, 60.04, 'WOULD YOU SWAP?', '#ffd23a', .13, true), punch: 60.04 };
  } };
});
// 36 Follow for part two! – the pilot drives the bus past the jet, waving; Gloria cheers on the highway; end card
S(61.25, 65.4, () => {
  const { sh, scene } = highway({ seed: 8 }); const j = jet(scene, 1); j.g.position.set(-24, 7, 0); const tl = tlight(scene, 18, -22, 0); tl.userData.set(2); const gl = gloria('grin'); gl.g.position.set(10, 0, 8); scene.add(gl.g);
  const b = busB(scene); const pl = pilot('grin'); b.seat(pl); const cf = confettiSystem(scene, 50, V(8, 10, 4));
  return { ...sh, update(T) {
    cheerPose(gl, T); const u = seg(T, 61.25, 65.4); b.g.position.set(lerp(-14, 22, u), 0, -12); driverPose(pl, T); pl.armL.rotation.x = -.2; pl.armL.rotation.z = -2.5 - Math.sin(T * 12) * .35; cf((T - 61.3) % 2.6);
    look(sh.camera, lerp(14, 18, u), 6.5, 30, lerp(6, 12, u), 4.4, 2, 0, T); sh.focus(8, 0, 4);
    return { popups: P(T, 61.29, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.2), endcard: T - 62.5, punch: 61.27 };
  } };
});
