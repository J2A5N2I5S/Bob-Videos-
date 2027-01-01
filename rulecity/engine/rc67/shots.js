// RC67 – In a town where every time you clap, the nearest building jumps one step to the left (the baker claps and his bakery lands on the football field, kids clap at a birthday party and the school hops into the lake, NO CLAPPING; nervous pianist Leo at the big city concert plays the last note and claps – CLAP CLAP CLAP – the concert hall jumps, the bank lands in the fountain, the hospital hops onto the train tracks, a train is coming; Leo runs, jumps over a hopping house, slides under a flying bus, pushes the hospital – it won't move; he runs to the other side so the hospital is the nearest building and claps one last time – it jumps off the tracks one second before the train – twist: the mayor has been clapping secretly for years to move his house next to the ice-cream shop). Timed to rc67/words.json (voice atempo 1.15)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, sign, ground, patch, vehicle, makeShell, look, confettiSystem, dustSystem, room } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
export const EVENTS = []; // extra sfx events collected for sfx.json
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const E = (k, t, g = .6, d) => EVENTS.push(d === undefined ? [k, t, g] : [k, t, g, d]);
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2, PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DOWN = V(0, -1, 0);

// ---------- characters ----------
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function kid(f = 'happy', i = 0, s = .65) { const c = townie(f, i + 2); c.g.scale.setScalar(s); return c; }
// Leo: nervous pianist – black tailcoat, white shirt, red bow tie, messy orange hair
function leo(f = 'shock') {
  const c = makeChar({ skin: SKINS.pale, shirt: 0xffffff, vest: 0x1d1f2a, sleeve: 0x1d1f2a, pants: 0x1d1f2a, hair: 'curly', hairColor: 0xd9622b, face: f, shoes: 0x111111 });
  box(c.hips, .9, .35, .15, 0xe8322c, 0, 1.78, .56, .06); box(c.hips, .3, .3, .18, 0xb01e1e, 0, 1.78, .6, .05);
  [-1, 1].forEach(s => { const t = box(c.hips, .7, 1.3, .25, 0x1d1f2a, s * .6, -.2, -.5, .06); t.rotation.x = .25; });
  return c;
}
function baker(f = 'shock') { const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, pants: 0x2b2b2b, hair: 'bald', face: f, mustache: true }); const t = new THREE.Mesh(new THREE.CylinderGeometry(.85, .65, 1.1, 14), M(0xffffff)); t.position.y = 2.05; c.head.add(t); box(c.hips, 1.9, 1.6, .1, 0xf0f0f0, 0, .6, .55, .04); return c; }
function mayor(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0x8e44ad, pants: 0x2b2b2b, hair: 'tophat', face: f, mustache: true, tie: 0xffd23a }); const sash = box(c.hips, .4, 2.4, 1.08, 0xffd23a, 0, 1.0, 0, .05); sash.rotation.z = .6; return c; }
// arms: point an arm group along a direction (character local space, +z = forward)
function aim(arm, x, y, z) { arm.quaternion.setFromUnitVectors(DOWN, V(x, y, z).normalize()); }
// clap closeness 0..1 around clap times
function clapK(T, times) { let k = 0; for (const t of times) { const d = T - t; if (d > -.2 && d < .28) k = Math.max(k, d < 0 ? 1 + d / .2 : 1 - d / .28); } return k; }
function clap(c, k, y = -.1) { const sx = lerp(.3, .82, k); aim(c.armL, sx, y, .7); aim(c.armR, -sx, y, .7); }
const loop = (T, per, off = 0) => { const a = []; for (let t = off; t < 80; t += per) a.push(t); return a; };
function shakeHands(c, T, k = 1) { aim(c.armL, .45 + Math.sin(T * 41) * .12 * k, -.3 + Math.sin(T * 37) * .1 * k, .8); aim(c.armR, -.45 + Math.sin(T * 43 + 1) * .12 * k, -.3 + Math.sin(T * 39) * .1 * k, .8); }
function backPush(c, T, f) { c.g.position.set(-9.4 + Math.sin(T * f) * .06, 0, 4); c.g.rotation.y = -HALF; resetPose(c); c.g.rotation.order = 'YXZ'; c.g.rotation.x = -.32; aim(c.armL, -.5, -.2, -.85); aim(c.armR, .5, -.2, -.85); c.legL.rotation.x = -.7; c.legR.rotation.x = -.2; c.head.rotation.x = -.15; }
function hedge(scene) { box(scene, 12, 5, 2.4, 0x3e8a3a, 0, 2.5, 0, .6); for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 0), M(0x4fae4a, { flatShading: true })); m.position.set(-5.4 + i * 1.8, 5, (i % 2) * .5); scene.add(m); } }
function sitPose(c) { resetPose(c); c.legL.rotation.x = c.legR.rotation.x = -HALF; c.hips.position.y = 2.2; }

// ---------- fx ----------
function ringFX(scene, col = 0xffe14d) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .22, 8, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .85, fog: false })); scene.add(m); m.visible = false; return (T, t0, p, cam, s = 1) => { const u = (T - t0) / .55; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.copy(p); m.lookAt(cam.position); m.scale.setScalar((.6 + u * 5) * s); m.material.opacity = .9 * (1 - u); }; }
function splashFX(scene, n = 40, col = 0x8fd8ff) { const r = rng(5); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.7, 0), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .85 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 18, 8 + r() * 14, (r() - .5) * 18) }); } return (t, o, s = 1) => ps.forEach(p => { p.m.visible = t > 0 && t < 1.5; if (!p.m.visible) return; p.m.position.set(o.x + p.v.x * t * s, Math.max(o.y - 1, o.y + (p.v.y * t - 14 * t * t) * s), o.z + p.v.z * t * s); }); }
function arrow(scene, col = 0xff2d55) { const g = new THREE.Group(); scene.add(g); box(g, 6, 1.4, .6, col, 1.5, 0, 0, .2); const h = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3, 4), M(col, { emissive: col, emissiveIntensity: .3 })); h.rotation.z = HALF; h.rotation.x = PI / 4; h.position.x = -2.9; g.add(h); g.traverse(m => m.material && (m.material.fog = false)); return g; }
function speedDust(scene) { return dustSystem(scene, 26, 0xd9cbb0); }

// ---------- buildings that hop ----------
// bld: building group with its base at the group origin, front at +z
function bld(scene, o) {
  const g = new THREE.Group(); g.position.set(o.x ?? 0, 0, o.z ?? 0); scene.add(g);
  building(g, 0, 0, o.w, o.h, o.d, o.col, { trim: o.trim });
  if (o.label) { const sh = Math.min(3.2, o.w * .2); const s = sign(o.label, o.w * .82, sh, o.bg ?? '#ffffff', o.fg ?? '#d6332f', { border: o.fg ?? '#d6332f' }); s.position.set(0, o.h - sh * .9, o.d / 2 + .2); g.add(s); }
  if (o.door !== false) box(g, Math.min(4, o.w * .25), Math.min(5, o.h * .3), .3, 0x6d4c41, 0, Math.min(5, o.h * .3) / 2, o.d / 2 + .1, .05);
  if (o.cross) { box(g, 1.2, 4, .4, 0xe8322c, 0, o.h + 3, 0, .05); box(g, 4, 1.2, .4, 0xe8322c, 0, o.h + 3, 0, .05); }
  if (o.cols) for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.7, .8, o.h * .55, 12), M(0xf4f0e6)); c.position.set(-o.w * .4 + i * o.w * .16, o.h * .275, o.d / 2 + 1.2); c.castShadow = true; g.add(c); }
  if (o.cone) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.2, 6, 16), M(0xd9a05b)); c.rotation.x = PI; c.position.set(0, o.h + 3.8, 0); g.add(c); [0xff8fab, 0xfff0c8, 0x8a5a35].forEach((col, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(2.1 - i * .3, 16, 12), M(col)); s.position.set(0, o.h + 7.3 + i * 2.2, 0); g.add(s); }); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  g.userData.x0 = g.position.x; g.userData.y0 = 0; return g;
}
// one hop of dx starting at t0 (squash before, stretch in air, squash on landing)
function hopK(T, t0, dur) { return seg(T, t0, t0 + dur); }
function hop(g, T, hops, o = {}) {
  const dur = o.dur ?? .55, h = o.h ?? 8, dx = o.dx ?? -16, y0 = g.userData.y0 ?? 0; let x = g.userData.x0, y = y0, sy = 1, tilt = 0, dz = 0;
  for (const t0 of hops) {
    const k = hopK(T, t0, dur); x += dx * ease(k) * (o.dxs ? 1 : 1); const air = T > t0 && T < t0 + dur;
    if (air) { y = y0 + Math.sin(PI * k) * h + (o.land !== undefined ? (o.land - y0) * k : 0); sy = 1.12; tilt = Math.sin(PI * k) * .16 * Math.sign(-dx); }
    else if (T >= t0 + dur && o.land !== undefined) y = o.land;
    if (T > t0 - .18 && T <= t0) sy = 1 - (T - (t0 - .18)) / .18 * .2;
    if (T >= t0 + dur && T < t0 + dur + .3) sy = .78 + (T - t0 - dur) / .3 * .22;
  }
  g.position.set(x, y, g.position.z); g.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)); g.rotation.z = tilt;
  return V(x, y, g.position.z);
}

// ---------- sets ----------
function sky(o = {}) { const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: o.fog ?? [150, 480], shadowSize: o.ss ?? 46, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); sh.camera.far = 900; sh.camera.updateProjectionMatrix();
  if (o.dusk) { sh.hemi.intensity = .9; sh.sun.intensity = 1.9; sh.sun.color.setHex(0xffb070); sh.hemi.color.setHex(0xffd0b0); }
  if (o.night) { sh.hemi.intensity = .55; sh.sun.intensity = .9; sh.sun.color.setHex(0x9fb4ff); sh.hemi.color.setHex(0x8090c0); }
  return sh; }
// street: road along x at z 0, hoppable building row at z -20
function street(o = {}) {
  const sh = sky(o); const { scene } = sh; ground(scene, o.grass ?? 0x6fc25a, 1400);
  patch(scene, 0, 0, 1400, 14, 0x5a5f6a, .03); for (let i = -90; i < 90; i++) patch(scene, i * 7, 0, 3, .35, 0xffffff, .04); patch(scene, 0, -9.5, 1400, 5, 0xd8d8d8, .035); patch(scene, 0, 9.5, 1400, 5, 0xd8d8d8, .035);
  const r = rng(o.seed ?? 3); const B = [];
  for (let i = -8; i <= 8; i++) { const x = i * 18; const spec = (o.named || {})[i]; if (spec === null) continue; B[i + 8] = bld(scene, { x, z: -20, w: 14, h: 10 + r() * 12, d: 12, col: COLS[(i + 16 + (o.seed ?? 3)) % 8], ...(spec || {}) }); }
  for (let i = -6; i <= 6; i++) lamp(scene, i * 24 + 9, -11.5);
  return { sh, scene, B, b: i => B[i + 8] };
}
// football field (the bakery lands in the middle)
function field() {
  const sh = sky({ ss: 50 }); const { scene } = sh; ground(scene, 0x6fc25a, 1400);
  for (let i = -6; i < 6; i++) patch(scene, i * 8 + 4, 0, 8, 60, i % 2 ? 0x4fae4a : 0x5cbf52, .02);
  patch(scene, 0, 0, .5, 60, 0xffffff, .03); patch(scene, 0, 29.8, 96, .5, 0xffffff, .03); patch(scene, 0, -29.8, 96, .5, 0xffffff, .03);
  const ci = new THREE.Mesh(new THREE.RingGeometry(7, 7.5, 40), M(0xffffff)); ci.rotation.x = -HALF; ci.position.y = .04; scene.add(ci);
  [-44, 44].forEach(x => { const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g); box(g, .5, 7, .5, 0xffffff, 0, 3.5, -7, .05); box(g, .5, 7, .5, 0xffffff, 0, 3.5, 7, .05); box(g, .5, .5, 14.5, 0xffffff, 0, 7, 0, .05); });
  for (let i = -10; i <= 10; i++) building(scene, i * 20, -70, 16, 10 + (i * 37 % 9), 12, COLS[(i + 20) % 8]);
  const pl = [0, 1, 2, 3, 4].map(i => { const c = townie('shock', i + 1, { shirt: i % 2 ? 0xe8322c : 0x2f7bd8 }); scene.add(c.g); c.g.position.set(-18 + i * 9, 0, 12 + (i % 2) * 4); c.g.rotation.y = PI + (i - 2) * .2; return c; });
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 1), M(0xffffff, { flatShading: true })); ball.position.set(6, .8, 8); ball.castShadow = true; scene.add(ball);
  return { sh, scene, pl, ball };
}
function lakeSet() {
  const sh = sky({ ss: 50 }); const { scene } = sh; ground(scene, 0x6fc25a, 1400);
  const lk = new THREE.Mesh(new THREE.CircleGeometry(30, 48), M(0x3aa0e0, { roughness: .2, metalness: .1 })); lk.rotation.x = -HALF; lk.position.set(0, .05, -10); scene.add(lk);
  const rim = new THREE.Mesh(new THREE.RingGeometry(30, 32, 48), M(0xe8d9a8)); rim.rotation.x = -HALF; rim.position.set(0, .04, -10); scene.add(rim);
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; if (Math.sin(a) > .3) continue; tree(scene, Math.cos(a) * 38, -10 + Math.sin(a) * 38, 0x4fae4a, 1.3); }
  const ducks = [0, 1, 2].map(i => { const d = new THREE.Group(); d.position.set(-12 + i * 4, .3, 4); scene.add(d); box(d, 1.2, .8, 1.6, 0xffd23a, 0, .3, 0, .3); box(d, .8, .8, .8, 0xffd23a, 0, 1, .6, .25); box(d, .4, .2, .5, 0xff8a00, 0, .9, 1.1, .08); return d; });
  return { sh, scene, ducks };
}
// birthday garden party
function party() {
  const sh = sky({ ss: 30 }); const { scene } = sh; ground(scene, 0x6fc25a, 800);
  building(scene, 0, -22, 30, 14, 12, 0xff8fab); for (let i = -6; i <= 6; i++) if (Math.abs(i) > 1) building(scene, i * 22, -26, 18, 10 + (i * 29 % 8), 12, COLS[(i + 18) % 8]);
  box(scene, 12, 2.4, 4, 0xffffff, 0, 1.2, -2, .1); const cake = new THREE.Group(); cake.position.set(0, 2.4, -2); scene.add(cake);
  [[2, 1.2, 0xff8fab], [1.4, 1, 0xfff0c8]].forEach(([r, h, c], i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), M(c)); m.position.y = h / 2 + i * 1.2; m.castShadow = true; cake.add(m); });
  for (let i = 0; i < 5; i++) { const cd = box(cake, .15, .6, .15, COLS[i], -.8 + i * .4, 2.5, 0, .02); }
  const bal = []; for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.9, 14, 10), M(COLS[i])); b.scale.y = 1.2; b.position.set(-9 + (i % 4) * 1.4 + (i > 3 ? 16 : 0), 8 + (i % 3) * .8, -4); scene.add(b); bal.push(b); }
  const bn = sign('HAPPY BIRTHDAY', 14, 2.4, '#ffd23a', '#e8322c', { border: '#e8322c' }); bn.position.set(0, 9.5, -14); scene.add(bn);
  const kids = [0, 1, 2, 3, 4, 5].map(i => { const c = kid('grin', i, .68); scene.add(c.g); c.g.position.set(-7.5 + i * 3, 0, 2.5 + (i % 2) * 1.5); c.g.rotation.y = (i - 2.5) * -.12; return c; });
  return { sh, scene, kids, bal };
}
// concert hall inside: stage z -14 (top 2.2), upright piano, seated crowd facing -z
function hall(o = {}) {
  const sh = makeShell({ sky: 0x2a1830, fog: null, sun: o.dark ? .5 : 1.2, hemi: o.dark ? .6 : 1.1, shadowSize: 34 }); const { scene } = sh; room(scene, 64, 56, 24, 0x7a2a3a, M(0x8a5a35, { roughness: .8 }));
  const pl = new THREE.PointLight(0xfff0d0, o.dark ? 160 : 320, 80); pl.position.set(0, 18, 6); scene.add(pl);
  box(scene, 40, 2.2, 14, 0x5a3520, 0, 1.1, -19, .1); box(scene, 40.4, .3, 14.4, 0xffd23a, 0, 2.25, -19, .05);
  [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) box(scene, 2.4, 20, .6, 0xb01e2e, s * (17 - i * 1.6), 12, -26 + i * .3, .3); });
  const bn = sign('BIG CITY CONCERT', 24, 3.4, '#1d1f2a', '#ffd23a', { border: '#ffd23a' }); bn.position.set(0, 16, -27.5); scene.add(bn);
  const pn = new THREE.Group(); pn.position.set(0, 2.3, -20); scene.add(pn); const bk = M(0x7a4226, { roughness: .35 });
  box(pn, 6, 3.6, 2.2, bk, 0, 2.6, 0, .15); box(pn, 6, .35, 1.4, bk, 0, 2.1, 1.6, .05); box(pn, 5.6, .16, 1.0, 0xffffff, 0, 2.33, 1.7, .03); for (let i = 0; i < 14; i++) box(pn, .18, .14, .6, 0x111111, -2.6 + i * .4, 2.45, 1.5, .02);
  [-2.7, 2.7].forEach(x => { box(pn, .35, .8, .35, bk, x, .4, 1.9, .05); box(pn, .35, .8, 2.2, bk, x, .4, 0, .05); }); box(pn, 2.8, .9, 1.2, 0x3a2a1a, 0, .45, 3.6, .1);
  const spot = new THREE.SpotLight(0xfff2c0, o.dark ? 900 : 600, 60, .35, .5); spot.position.set(0, 22, -8); spot.target.position.set(0, 2, -16); scene.add(spot); scene.add(spot.target);
  const crowd = []; for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) { const c = townie('happy', i + row * 9); scene.add(c.g); c.g.position.set(-20 + i * 5, 0, -2 + row * 6); c.g.rotation.y = PI; sitPose(c); c.hips.position.y = 2.4; box(scene, 3, 1.4, 2.4, 0xb01e2e, -20 + i * 5, .7, -2 + row * 6, .1); crowd.push(c); }
  return { sh, scene, pn, crowd, spot,
    crowdDo(T, mode) { crowd.forEach((c, i) => { sitPose(c); c.hips.position.y = 2.4; if (mode === 'cheer') { const s = Math.sin(T * 14 + i); c.armL.rotation.z = -2.6 - s * .25; c.armR.rotation.z = 2.6 + s * .25; c.hips.position.y = 2.4 + Math.abs(s) * .4; c.setFace('grin'); } else if (mode === 'shock') { c.setFace('shock'); c.armL.rotation.z = -.5; c.armR.rotation.z = .5; } else if (mode === 'silent') { c.setFace('calm'); c.head.rotation.x = .05; } else if (mode === 'fly') { c.setFace('shock'); c.armL.rotation.z = -2.8; c.armR.rotation.z = 2.8; c.hips.position.y = 2.4 + Math.abs(Math.sin(T * 6 + i)) * 1.2; } else c.setFace('happy'); }); } };
}
// Leo at the piano (stage); returns the char, seated on the bench
function leoAtPiano(H, f = 'shock') { const c = leo(f); H.scene.add(c.g); c.g.position.set(0, 2.3, -16.6); c.g.rotation.y = PI; sitPose(c); c.hips.position.y = 1.9; return c; }
function playPose(c, T, k = 1) { aim(c.armL, .25 + Math.sin(T * 17) * .12 * k, -.35 + Math.abs(Math.sin(T * 13)) * .2 * k, .9); aim(c.armR, -.25 + Math.sin(T * 19 + 1) * .12 * k, -.35 + Math.abs(Math.sin(T * 11 + 2)) * .2 * k, .9); c.head.rotation.z = Math.sin(T * 5) * .08 * k; }
// plaza: concert hall (x 0), bank (x 40) and fountain (x 24), road in front
function plaza(o = {}) {
  const sh = sky(o); const { scene } = sh; ground(scene, 0x6fc25a, 1400); patch(scene, 0, 4, 1400, 12, 0x5a5f6a, .03); patch(scene, 0, -12, 1400, 18, 0xd8cdb8, .03);
  const hallB = bld(scene, { x: 0, z: -26, w: 26, h: 18, d: 14, col: 0xf0b23a, label: 'CONCERT HALL', bg: '#1d1f2a', fg: '#ffd23a', cols: true });
  const bank = bld(scene, { x: 44, z: -26, w: 16, h: 14, d: 12, col: 0x9aa0a8, label: 'BANK', bg: '#ffd23a', fg: '#1d4f2a', cols: true });
  const fo = new THREE.Group(); fo.position.set(24, 0, -24); scene.add(fo); const fb = new THREE.Mesh(new THREE.CylinderGeometry(9, 9.5, 2, 32), M(0xd8d8d8)); fb.position.y = 1; fb.castShadow = true; fo.add(fb); const fw = new THREE.Mesh(new THREE.CylinderGeometry(8.4, 8.4, .3, 32), M(0x5ab8f0, { roughness: .2 })); fw.position.y = 1.8; fo.add(fw); const fc = new THREE.Mesh(new THREE.CylinderGeometry(.8, 1, 4, 12), M(0xd8d8d8)); fc.position.y = 3; fo.add(fc); const jet = new THREE.Mesh(new THREE.ConeGeometry(2, 3.4, 16, 1, true), M(0x8fd8ff, { transparent: true, opacity: .6 })); jet.position.y = 6.6; fo.add(jet);
  for (let i = -8; i <= 8; i++) if (i < -1 || i > 3) building(scene, i * 20, -30, 16, 10 + (i * 37 % 11), 12, COLS[(i + 20) % 8]);
  for (let i = -5; i <= 5; i++) lamp(scene, i * 22 + 11, -3);
  return { sh, scene, hallB, bank, fo };
}
// rail: tracks along z at x 0 (train comes from -z), hospital at x 18 (hops to 0, then to -18)
function tracksZ(scene) { patch(scene, 0, 0, 7, 1400, 0x8a7a66, .04); for (let i = -350; i < 350; i++) patch(scene, 0, i * 2, 5.4, .6, 0x6d4c41, .05); [-1.5, 1.5].forEach(o => box(scene, .25, .25, 1400, 0x9aa0a8, o, .2, 0, .02)); }
function train(scene) { const g = new THREE.Group(); scene.add(g);
  box(g, 14, 5.6, 4.6, 0xd6332f, 0, 3.8, 0, .4); box(g, 4, 2.6, 4.7, 0x222222, 5.2, 7.2, 0, .3); box(g, .2, 1.6, 3.6, M(0x9fd2ff, { roughness: .2 }), 7.05, 5.2, 0, .05); box(g, .3, 1, 3, M(0xfff6b0, { emissive: 0xffee88, emissiveIntensity: 1.5 }), 7.1, 2.4, 0, .1);
  box(g, 1.4, 2.6, 1.4, 0x222222, 3, 8, 0, .2); box(g, .3, .6, 4.9, 0xffd23a, 7.2, .9, 0, .05);
  for (let k = 1; k < 5; k++) { box(g, 13, 5.2, 4.4, [0x2f7bd8, 0x3fae6a, 0xf0b23a, 0x9b6bd6][k - 1], -k * 14.5, 3.6, 0, .4); for (let w = 0; w < 4; w++) box(g, 2, 1.6, 4.5, M(0x9fd2ff, { roughness: .2 }), -k * 14.5 - 4.5 + w * 3, 4.6, 0, .1); }
  for (let k = 0; k < 5; k++) [-4, 4].forEach(x => [-2, 2].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .4, 14), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(-k * 14.5 + x, .9, z * 1.1); g.add(w); }));
  g.rotation.y = -HALF; g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; } // faces +z
function crossing(scene, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(g, .35, 7, .35, 0xffffff, 0, 3.5, 0, .05); const x1 = box(g, 3, .4, .2, 0xffffff, 0, 6.2, .2, .05); x1.rotation.z = .6; const x2 = box(g, 3, .4, .2, 0xd6332f, 0, 6.2, .25, .05); x2.rotation.z = -.6; const ls = [-.7, .7].map(o => box(g, .6, .6, .3, M(0xff2020, { emissive: 0xff0000, emissiveIntensity: 1 }), o, 4.6, .3, .2)); return (T) => ls.forEach((l, i) => l.material.emissiveIntensity = ((Math.floor(T * 4) + i) % 2) * 2.5); }
function rail(o = {}) {
  const sh = sky({ ss: 50, ...o }); const { scene } = sh; ground(scene, 0x6fc25a, 1600); tracksZ(scene);
  patch(scene, 0, 30, 1400, 12, 0x5a5f6a, .035);
  const hosp = bld(scene, { x: 18, z: -2, w: 14, h: 16, d: 12, col: 0xf4f4f4, trim: 0xe8322c, label: 'HOSPITAL', bg: '#ffffff', fg: '#e8322c', cross: true });
  const cr = crossing(scene, -5, 22); const cr2 = crossing(scene, 5, 22);
  for (let i = 0; i < 8; i++) { building(scene, -46 - i * 18, -8 - (i % 2) * 12, 14, 10 + (i * 29 % 9), 12, COLS[i % 8]); building(scene, 48 + i * 18, -14 - (i % 2) * 12, 14, 10 + (i * 31 % 9), 12, COLS[(i + 3) % 8]); }
  for (let i = 0; i < 6; i++) tree(scene, -28 - i * 10, 14, 0x4fae4a, 1.1);
  const tr = train(scene);
  return { sh, scene, hosp, tr, cr: T => { cr(T); cr2(T); } };
}
// train position along z at time T (front of the locomotive at z = zf)
function trainAt(tr, zf) { tr.position.set(0, 0, zf - 7); }

// ======================= SHOTS =======================
export const TOTAL = 67.4;
const ENDT = 64.45;

// 1 HOOK – the whole street mid-air, buildings jumping left
S(0, 1.15, () => {
  const { sh, scene, B } = street({ seed: 4 }); const L = leo('shock'); scene.add(L.g); const du = speedDust(scene);
  return { ...sh, update(T) {
    B.forEach((g, i) => g && hop(g, T, [-.35 + (i % 3) * .08], { h: 14, dur: 1.6 }));
    L.g.position.set(2, 0, 4); L.g.rotation.y = .2; resetPose(L); clap(L, clapK(T, [.05]));
    du(T - .6, 0, -14);
    const u = ease(seg(T, 0, 1.15)); look(sh.camera, lerp(12, 8, u), lerp(3, 4, u), lerp(30, 27, u), 0, 12, -14, shake(T, 0, .35, .7), T); sh.focus(0, 0, -10);
    return { popups: P(T, .05, 'THE CITY JUMPED!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .7 : 0, speed: .4 };
  } };
});
E('hit', 0, .6); E('boing', .1, .5); E('clap', .05, .8);
// 2 buildings land – BOOM, dust
S(1.15, 1.95, () => {
  const { sh, scene, B } = street({ seed: 4 }); const du = speedDust(scene), du2 = speedDust(scene);
  return { ...sh, update(T) {
    B.forEach((g, i) => g && hop(g, T, [-.35 + (i % 3) * .08], { h: 14, dur: 1.6 }));
    du(T - 1.25, -16, -20); du2(T - 1.2, 18, -20);
    look(sh.camera, -6, 4, 16, 0, 9, -20, shake(T, 1.15, .6, .7), T); sh.focus(0, 0, -20);
    return { popups: P(T, 1.2, 'BOOM!', '#ffffff', .13, true), punch: 1.2 };
  } };
});
E('thud', 1.22, .9);
// 3 …and he did it with one clap! – Leo close, one clap, ring
S(1.95, 3.62, () => {
  const { sh, scene } = street({ seed: 5 }); const L = leo('shock'); scene.add(L.g); const R = ringFX(scene);
  return { ...sh, update(T) {
    L.g.position.set(0, 0, 4); resetPose(L); const k = clapK(T, [2.85]); clap(L, k); if (T > 2.95) L.setFace('shock');
    R(T, 2.85, V(0, 3.3, 5.6), sh.camera, .8);
    const u = ease(seg(T, 1.95, 3.62)); look(sh.camera, lerp(3, 1, u), 5, lerp(15, 11.5, u), 0, 4.1, 4, shake(T, 2.85, .2, .4), T); sh.focus(0, 0, 4);
    return { popups: P(T, 2.1, 'HE DID IT?!', '#ffffff', .13, true, .7).concat(P(T, 2.87, 'ONE CLAP!', '#ffd23a', .13, true)), punch: T > 2.8 ? 2.85 : 2.1 };
  } };
});
E('clap', 2.85, .9);
// 4 In a town where… – wide town from above, rings popping
S(3.62, 4.85, () => {
  const { sh, scene, B } = street({ seed: 6 }); const Rs = [0, 1, 2].map(() => ringFX(scene));
  return { ...sh, update(T) {
    B.forEach((g, i) => g && hop(g, T, [3.9 + (i % 4) * .25], { h: 5, dur: .45, dx: 0 }));
    Rs.forEach((R, i) => R(T, 3.8 + i * .3, V(-30 + i * 30, 14, -8), sh.camera, 1.5));
    const u = ease(seg(T, 3.62, 4.85)); look(sh.camera, lerp(-40, -10, u), lerp(48, 40, u), lerp(60, 52, u), 0, 8, -20, 0, T); sh.focus(0, 0, -20);
    return { popups: P(T, 3.68, 'IN A TOWN WHERE...', '#ffffff', .13, true) };
  } };
});
// 5 …every time you clap – close on a woman's hands clapping
S(4.85, 5.95, () => {
  const { sh, scene } = street({ seed: 7 }); const c = townie('grin', 4); scene.add(c.g); const R = ringFX(scene);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 4); resetPose(c); clap(c, clapK(T, [5.0])); R(T, 5.0, V(0, 3.3, 5.6), sh.camera, .8);
    const u = ease(seg(T, 4.85, 5.95)); look(sh.camera, lerp(-2, 0, u), 4.4, lerp(10, 8.5, u), 0, 3.6, 4, shake(T, 5, .15, .4), T); sh.focus(0, 0, 4);
    return { popups: P(T, 4.95, 'CLAP!', '#ffd23a', .13, true), punch: 4.98 };
  } };
});
E('clap', 5.0, .9);
// 6 …the nearest building jumps one step to the left! – arrow + hop
S(5.95, 7.5, () => {
  const { sh, scene, b } = street({ seed: 7, named: { '-1': null } }); const c = townie('shock', 4); scene.add(c.g); const ar = arrow(scene); const du = speedDust(scene);
  return { ...sh, update(T) {
    c.g.position.set(4, 0, 0); c.g.rotation.y = -2.5; resetPose(c); c.armL.rotation.z = -.6; c.armR.rotation.z = .6;
    const p = hop(b(0), T, [6.1], { dur: .6, dx: -18, h: 9 });
    du(T - 6.72, p.x, -20);
    ar.position.set(-4, 24, -12); ar.visible = T > 6.3; ar.scale.setScalar(1 + Math.sin(T * 12) * .06);
    const u = ease(seg(T, 5.95, 7.5)); look(sh.camera, lerp(0, -8, u), 9, 30, lerp(-2, -10, u), 12, -18, shake(T, 6.72, .25, .4), T); sh.focus(-9, 0, -18);
    return { popups: P(T, 6.2, 'JUMP!', '#ffffff', .13, true, .8).concat(P(T, 7.03, 'LEFT!', '#ff2d55', .13, true)), punch: T > 6.95 ? 7.03 : 6.2 };
  } };
});
E('boing', 6.1, .6); E('thud', 6.72, .8);
// 7 The baker claps once – in front of his bakery
S(7.5, 9.25, () => {
  const { sh, scene, b } = street({ seed: 8, named: { 0: { label: 'BAKERY', col: 0xff8fab, bg: '#ffffff', fg: '#e8506a', h: 14 } } }); const k = baker('grin'); scene.add(k.g); const R = ringFX(scene);
  return { ...sh, update(T) {
    k.g.position.set(0, 0, -5); resetPose(k); clap(k, clapK(T, [8.2])); if (T > 8.3) k.setFace('shock'); R(T, 8.2, V(0, 3.3, -3.4), sh.camera, .8);
    hop(b(0), T, [8.35], { dur: 1.2, h: 26, dx: -40 });
    const u = ease(seg(T, 7.5, 9.25)); look(sh.camera, lerp(5, 2, u), lerp(5, 8, u), lerp(12, 16, u), 0, lerp(4, 10, u), -8, shake(T, 8.2, .15, .4), T); sh.focus(0, 0, -10);
    return { popups: P(T, 7.75, 'THE BAKER', '#ff8fab', .13, true, .45).concat(P(T, 8.22, 'CLAP!', '#ffd23a', .13, true)), punch: T > 8.15 ? 8.2 : 7.75 };
  } };
});
E('clap', 8.2, .9); E('boing', 8.35, .6);
// 8 …and his bakery lands on the football field
S(9.25, 10.45, () => {
  const { sh, scene, pl, ball } = field(); const bk = bld(scene, { x: 0, z: 0, w: 14, h: 14, d: 12, col: 0xff8fab, label: 'BAKERY', bg: '#ffffff', fg: '#e8506a' }); const du = speedDust(scene);
  return { ...sh, update(T) {
    const k = seg(T, 9.25, 9.6); bk.position.y = lerp(40, 0, easeIn(k)); bk.scale.set(1, T > 9.6 && T < 9.9 ? .8 + (T - 9.6) / .3 * .2 : 1, 1); du(T - 9.6, 0, 0);
    pl.forEach((c, i) => { resetPose(c); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.hips.position.y = 2 + (T > 9.6 ? Math.abs(Math.sin((T - 9.6) * 9 + i)) * .6 : 0); });
    ball.position.y = .8 + (T > 9.6 ? Math.abs(Math.sin((T - 9.6) * 6)) * 4 : 0);
    const u = ease(seg(T, 9.25, 10.45)); look(sh.camera, lerp(10, 16, u), lerp(8, 12, u), lerp(38, 42, u), 0, 7, 0, shake(T, 9.6, .5, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, 9.7, 'FOOTBALL FIELD!', '#3dd16b', .13, true), punch: 9.62 };
  } };
});
E('crash', 9.6, .8); E('whistle', 9.9, .4);
// 9 Kids clap at a birthday party
S(10.45, 11.95, () => {
  const { sh, scene, kids, bal } = party();
  return { ...sh, update(T) {
    kids.forEach((c, i) => { resetPose(c); clap(c, clapK(T, loop(T, .3, 10.55 + i * .04))); c.hips.position.y = 2 + Math.abs(Math.sin(T * 8 + i)) * .3; });
    bal.forEach((b, i) => b.position.y = 8 + (i % 3) * .8 + Math.sin(T * 2 + i) * .3);
    const u = ease(seg(T, 10.45, 11.95)); look(sh.camera, lerp(-4, 3, u), 5.5, lerp(20, 17, u), 0, 4.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 10.6, 'CLAP CLAP!', '#ffd23a', .13, true, .75).concat(P(T, 11.1, 'BIRTHDAY!', '#ff8fab', .13, true)), punch: 10.6 };
  } };
});
E('clap', 10.6, .5); E('clap', 10.9, .5); E('clap', 11.2, .5); E('clap', 11.5, .5);
// 10 …and the school hops into the lake – SPLASH
S(11.95, 13.3, () => {
  const { sh, scene, ducks } = lakeSet(); const sc = bld(scene, { x: 34, z: -10, w: 16, h: 14, d: 12, col: 0xf0b23a, label: 'SCHOOL', bg: '#2f7bd8', fg: '#ffffff' }); const sp = splashFX(scene, 46, 0xffffff);
  return { ...sh, update(T) {
    const k = seg(T, 12.05, 12.65); sc.position.x = lerp(34, 4, ease(k)); sc.position.y = T < 12.65 ? Math.sin(PI * k) * 14 : -lerp(0, 6, easeOut(seg(T, 12.65, 13.2))); sc.rotation.z = Math.sin(PI * k) * .2;
    sp(T - 12.65, V(4, 0, -10), 2.6); ducks.forEach((d, i) => { d.position.y = .3 + (T > 12.7 ? Math.abs(Math.sin((T - 12.7) * 7 + i)) * 2 : 0); d.rotation.z = T > 12.7 ? Math.sin(T * 9 + i) * .6 : 0; });
    const u = ease(seg(T, 11.95, 13.3)); look(sh.camera, lerp(-10, -14, u), lerp(10, 12, u), lerp(34, 40, u), 8, 6, -10, shake(T, 12.65, .5, .6), T); sh.focus(8, 0, -10);
    return { popups: P(T, 12.1, 'SCHOOL!', '#2f7bd8', .13, true, .6).concat(P(T, 12.7, 'SPLASH!', '#8fd8ff', .13, true)), punch: T > 12.6 ? 12.67 : 12.1 };
  } };
});
E('boing', 12.05, .6); E('splash', 12.65, .9);
// 11 That's why nobody ever claps here – NO CLAPPING sign, people with hands in pockets
S(13.3, 15.2, () => {
  const { sh, scene } = street({ seed: 9 }); const sg = sign('NO CLAPPING!', 10, 3.6, '#e8322c', '#ffffff', { border: '#ffffff' }); sg.position.set(0, 9, -6); scene.add(sg); box(scene, .4, 8, .4, 0x9aa0a8, 0, 4, -6.3, .05);
  const ppl = [0, 1, 2, 3].map(i => { const c = townie('calm', i + 5); scene.add(c.g); c.g.position.set(-7 + i * 4.6, 0, -1 + (i % 2) * 2.5); return c; });
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { resetPose(c); aim(c.armL, .2, -1, -.6); aim(c.armR, -.2, -1, -.6); c.head.rotation.y = Math.sin(T * 3 + i) * .4; c.g.rotation.y = Math.sin(T * 1.5 + i) * .2; });
    const u = ease(seg(T, 13.3, 15.2)); look(sh.camera, lerp(4, -3, u), 6.5, lerp(20, 17, u), 0, 6.2, -3, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 13.8, 'NOBODY CLAPS!', '#ffffff', .13, true), punch: 14.33 };
  } };
});
E('beep', 14.33, .4);
// 12 Leo is the most nervous piano player in town – Leo backstage, sweating, shaking
S(15.2, 17.45, () => {
  const H = hall({ dark: true }); const L = leoAtPiano(H, 'shock'); const drops = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), M(0x8fd8ff, { transparent: true, opacity: .9 })); L.head.add(m); return m; });
  return { ...H.sh, update(T) {
    H.crowdDo(T, 'happy'); shakeHands(L, T, 1.2); L.g.position.x = Math.sin(T * 40) * .05; drops.forEach((d, i) => { const u = (T * 1.2 + i / 3) % 1; d.position.set(.7 - i * .5 > .3 ? .72 : -.72, 1.3 - u * 1.2, .3); });
    const u = ease(seg(T, 15.2, 17.45)); look(H.sh.camera, lerp(8.5, 7, u), 7.5, lerp(-21.5, -21, u), 0, 6.3, -16.6, 0, T);
    return { popups: P(T, 15.35, 'LEO', '#ffd23a', .13, true, .85).concat(P(T, 16.1, 'SO NERVOUS!', '#ffffff', .13, true)), punch: T > 16 ? 16.07 : 15.35 };
  } };
});
// 13 …and tonight is the big city concert – packed hall, spotlight
S(17.45, 19.42, () => {
  const H = hall(); const L = leoAtPiano(H, 'shock');
  return { ...H.sh, update(T) {
    H.crowdDo(T, 'cheer'); shakeHands(L, T, .8);
    const u = ease(seg(T, 17.45, 19.42)); look(H.sh.camera, lerp(-12, 10, u), lerp(20, 18, u), 25, 0, 4, -14, 0, T);
    return { popups: P(T, 17.6, 'TONIGHT!', '#ffffff', .13, true, .7).concat(P(T, 18.4, 'BIG CONCERT!', '#ffd23a', .13, true)), punch: T > 18.3 ? 18.36 : 17.6 };
  } };
});
E('cheer', 17.5, .4, 1.9);
// 14 His hands are shaking – extreme close-up of hands over keys
S(19.42, 20.82, () => {
  const H = hall(); const L = leoAtPiano(H, 'shock');
  return { ...H.sh, update(T) {
    H.crowdDo(T, 'silent'); shakeHands(L, T, 2.2);
    look(H.sh.camera, 4.8, 8.2, -15.6, 0, 4.9, -18.2, .03, T);
    return { popups: P(T, 19.75, 'SHAKING!', '#ffffff', .13, true), punch: 19.72 };
  } };
});
E('heart', 19.5, .6); E('heart', 20.1, .6);
// 15 CTA 1 – Comment "CLAP" – Leo turns to the camera on the bench
S(20.82, 23.4, () => {
  const H = hall(); const L = leoAtPiano(H, 'happy');
  return { ...H.sh, update(T) {
    H.crowdDo(T, 'happy'); L.g.rotation.y = PI - lerp(0, 2.4, ease(seg(T, 20.82, 21.3))); sitPose(L); L.hips.position.y = 1.9; aim(L.armR, -.3, .6, .8); L.armR.rotation.z += Math.sin(T * 10) * .05; L.setFace('grin');
    const u = ease(seg(T, 20.82, 23.4)); look(H.sh.camera, lerp(6, 5.5, u), 6.6, lerp(-9.5, -10.5, u), 0, 5.8, -16.6, 0, T);
    return { cta: { kind: 'comment', t0: 20.9, text: 'COMMENT "CLAP"', sub: 'could you stop clapping?' } };
  } };
});
// 16 Leo plays the last note – big slam on the keys
S(23.4, 24.75, () => {
  const H = hall(); const L = leoAtPiano(H, 'determined');
  return { ...H.sh, update(T) {
    H.crowdDo(T, 'happy'); const hit = T > 24.3; if (!hit) playPose(L, T, 1.3); else { aim(L.armL, .3, .3, .9); aim(L.armR, -.3, .3, .9); }
    if (T > 24.4) { aim(L.armL, .25, -.55, .8); aim(L.armR, -.25, -.55, .8); }
    const u = ease(seg(T, 23.4, 24.75)); look(H.sh.camera, lerp(-7.5, -6, u), lerp(7, 7.5, u), -19.8, 0, 5.6, -17.2, shake(T, 24.4, .2, .4), T);
    return { popups: P(T, 23.9, 'LAST NOTE!', '#ffd23a', .13, true), punch: 24.4, speed: T > 24.4 ? .3 : 0 };
  } };
});
E('ding', 24.4, .6); E('hit', 24.4, .4);
// 17 …the crowd goes silent – wide from the stage, crowd frozen
S(24.75, 26.2, () => {
  const H = hall(); const L = leoAtPiano(H, 'calm');
  return { ...H.sh, update(T) {
    H.crowdDo(T, 'silent'); aim(L.armL, .25, -.55, .8); aim(L.armR, -.25, -.55, .8);
    const u = ease(seg(T, 24.75, 26.2)); look(H.sh.camera, 0, lerp(12, 11, u), lerp(-13, -11, u), 0, 4, 8, 0, T);
    return { popups: P(T, 25.35, 'SILENT...', '#ffffff', .13, true), vignette: .35 };
  } };
});
// 18 …and Leo claps. – slow push in, one clap
S(26.2, 27.22, () => {
  const H = hall(); const L = leo('happy'); H.scene.add(L.g); const R = ringFX(H.scene);
  return { ...H.sh, update(T) {
    H.crowdDo(T, 'silent'); L.g.position.set(3, 2.3, -14); L.g.rotation.y = .3; resetPose(L); clap(L, clapK(T, [26.55])); R(T, 26.55, V(3.2, 5.6, -12.4), H.sh.camera, .8);
    const u = ease(seg(T, 26.2, 27.22)); look(H.sh.camera, lerp(5, 4.5, u), 6.6, lerp(-4, -6, u), 3, 6.3, -14, shake(T, 26.55, .2, .4), T);
    return { popups: P(T, 26.6, 'CLAP!', '#ffd23a', .13, true), punch: 26.55 };
  } };
});
E('clap', 26.55, 1.0);
// 19 Clap! Clap! CLAP! – three quick claps, camera punches, the stage trembles
S(27.22, 28.7, () => {
  const H = hall(); const L = leo('grin'); H.scene.add(L.g); const Rs = [0, 1, 2].map(() => ringFX(H.scene));
  const C = [27.3, 27.72, 28.08];
  return { ...H.sh, update(T) {
    H.crowdDo(T, 'shock'); L.g.position.set(3, 2.3, -14); L.g.rotation.y = .3; resetPose(L); clap(L, clapK(T, C)); Rs.forEach((R, i) => R(T, C[i], V(3.2, 5.6, -12.4), H.sh.camera, .8 + i * .4));
    const i = C.filter(c => T > c).length; const d = [9, 7.5, 6, 4.6][i];
    look(H.sh.camera, 3 + d * .35, 6.3, -14 + d, 3, 6.1, -14, shake(T, C[Math.max(0, i - 1)], .2 + i * .1, .35), T);
    return { popups: i === 0 ? [] : P(T, C[i - 1], i === 3 ? 'CLAP!!!' : 'CLAP!', i === 3 ? '#ff2d55' : '#ffd23a', .13, true), punch: C[Math.max(0, i - 1)], flash: i === 3 && T < 28.2 ? .5 : 0 };
  } };
});
E('clap', 27.3, 1.0); E('clap', 27.72, 1.0); E('clap', 28.08, 1.1); E('hit', 28.08, .5);
// 20 The concert hall jumps – exterior, whole hall hops left
S(28.7, 30.05, () => {
  const { sh, scene, hallB } = plaza(); const du = speedDust(scene);
  return { ...sh, update(T) {
    const p = hop(hallB, T, [29.3], { dur: .65, dx: -20, h: 12 }); du(T - 29.95, p.x, -26);
    const u = ease(seg(T, 28.7, 30.05)); look(sh.camera, lerp(12, 0, u), lerp(8, 10, u), 34, lerp(4, -8, u), 11, -26, shake(T, 29.95, .35, .4), T); sh.focus(-6, 0, -26);
    return { popups: P(T, 29.5, 'THE HALL JUMPS!', '#ffd23a', .13, true), punch: 29.5 };
  } };
});
E('boing', 29.3, .7); E('thud', 29.95, .9);
// 21 The bank lands in the fountain – SPLASH
S(30.05, 31.38, () => {
  const { sh, scene, bank, fo } = plaza(); const sp = splashFX(scene, 46); bank.userData.x0 = 44;
  return { ...sh, update(T) {
    hop(bank, T, [30.2], { dur: .6, dx: -20, h: 10, land: -2.5 }); bank.position.z = -24; sp(T - 30.8, V(24, 2, -24), 2.4);
    const u = ease(seg(T, 30.05, 31.38)); look(sh.camera, lerp(40, 30, u), 9, 16, 26, 8, -24, shake(T, 30.8, .4, .5), T); sh.focus(26, 0, -24);
    return { popups: P(T, 30.3, 'THE BANK!', '#ffd23a', .13, true, .5).concat(P(T, 30.85, 'SPLASH!', '#8fd8ff', .13, true)), punch: T > 30.75 ? 30.85 : 30.3 };
  } };
});
E('boing', 30.2, .6); E('splash', 30.8, 1.0);
// 22 And the hospital hops right onto the train tracks
S(31.38, 33.5, () => {
  const R = rail(); const { sh, scene, hosp, tr } = R; const du = speedDust(scene);
  return { ...sh, update(T) {
    trainAt(tr, -600); const p = hop(hosp, T, [31.9], { dur: .7, dx: -18, h: 12 }); du(T - 32.6, p.x, -2); R.cr(T);
    const u = ease(seg(T, 31.38, 33.5)); look(sh.camera, lerp(34, 22, u), lerp(14, 9, u), lerp(40, 32, u), lerp(14, 2, u), 8, -2, shake(T, 32.6, .45, .5), T); sh.focus(6, 0, 0);
    return { popups: P(T, 31.8, 'HOSPITAL!', '#e8322c', .13, true, .8).concat(P(T, 32.7, 'ON THE TRACKS!', '#ffffff', .13, true)), punch: T > 32.6 ? 32.7 : 31.8 };
  } };
});
E('boing', 31.9, .6); E('crash', 32.6, .8);
// 23 …and a train is coming! – low on the tracks, train headlight far away
S(33.5, 34.82, () => {
  const R = rail(); const { sh, scene, hosp, tr } = R;
  return { ...sh, update(T) {
    hosp.position.x = 0; trainAt(tr, lerp(-120, -75, seg(T, 33.5, 34.82))); R.cr(T);
    look(sh.camera, 10.5, 3.2, 2, -1, 5, -120, shake(T, 33.7, .1, 1.2), T); sh.focus(0, 0, -20);
    return { popups: P(T, 33.75, 'TRAIN!', '#ff2d55', .13, true), punch: 33.74, vignette: .3 };
  } };
});
E('honk', 33.75, .7); E('honk', 34.2, .7);
// 24 Leo runs – chase cam along the street
S(34.82, 35.62, () => {
  const { sh, scene } = street({ seed: 10 }); const L = leo('determined'); scene.add(L.g);
  return { ...sh, update(T) {
    const x = (T - 34.82) * 16; L.g.position.set(x, 0, 2); L.g.rotation.y = HALF; runPose(L, T * 14, 1.2);
    look(sh.camera, x + 7, 5, 11, x, 4, 2, .05, T); sh.focus(x, 0, 0);
    return { popups: P(T, 34.9, 'RUN!', '#ffffff', .13, true), punch: 34.9, speed: .6 };
  } };
});
// 25 …jumps over a hopping house
S(35.62, 36.98, () => {
  const { sh, scene } = street({ seed: 11 }); const L = leo('determined'); scene.add(L.g); const hs = bld(scene, { x: 7, z: 2, w: 6, h: 7, d: 7, col: 0x3fae6a, door: true });
  return { ...sh, update(T) {
    const x = lerp(-8, 20, seg(T, 35.62, 36.98)); const j = seg(T, 35.85, 36.75); L.g.position.set(x, Math.sin(PI * j) * 11, 2); L.g.rotation.y = HALF; runPose(L, T * 14, 1); if (j > 0 && j < 1) { L.legL.rotation.x = -1.2; L.legR.rotation.x = .6; L.armL.rotation.z = -2.6; L.armR.rotation.z = 2.6; }
    hop(hs, T, [36.05], { dur: .5, dx: 0, h: 3 });
    look(sh.camera, lerp(0, 10, seg(T, 35.62, 36.98)), 6 + L.g.position.y * .6, 26, x * .6 + 3, 5 + L.g.position.y * .8, 2, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 35.75, 'JUMP!', '#3dd16b', .13, true), punch: 35.75, speed: .4 };
  } };
});
E('whoosh', 35.9, .5); E('boing', 36.05, .5);
// 26 …slides under a flying bus
S(36.98, 38.5, () => {
  const { sh, scene } = street({ seed: 12 }); const L = leo('shock'); scene.add(L.g); const bus = vehicle(scene, 0xffd23a, 12, true); const du = speedDust(scene);
  return { ...sh, update(T) {
    const x = lerp(-10, 16, seg(T, 36.98, 38.5)); const sl = T > 37.35 && T < 38.2; L.g.position.set(x, 0, 2); L.g.rotation.y = HALF;
    if (sl) { resetPose(L); L.g.rotation.order = 'YXZ'; L.g.rotation.x = -1.2; L.g.position.y = .6; L.armL.rotation.z = -2.8; L.armR.rotation.z = 2.8; L.legL.rotation.x = -.2; } else { L.g.rotation.x = 0; runPose(L, T * 14, 1); }
        const bk = seg(T, 36.98, 38.5); bus.position.set(3, 6.5 + Math.sin(bk * PI) * 1.5, lerp(-24, 26, bk)); bus.rotation.set(Math.sin(T * 4) * .3, -HALF, Math.sin(T * 3) * .4);
    look(sh.camera, x - 1.5, 4, 15, x - 2.5, 3.5, 2, .05, T); sh.focus(x, 0, 0);
    return { popups: P(T, 37.2, 'SLIDE!', '#ffd23a', .13, true, .65).concat(P(T, 37.85, 'FLYING BUS!', '#ffffff', .13, true)), punch: T > 37.8 ? 37.85 : 37.2, speed: .5 };
  } };
});
E('whoosh', 37.3, .6); E('grind', 37.35, .25, .8); E('honk', 37.6, .5);
// 27 …and pushes the hospital – Leo against the wall on the tracks
S(38.5, 40.05, () => {
  const R = rail(); const { sh, scene, hosp, tr } = R; const L = leo('determined'); scene.add(L.g);
  return { ...sh, update(T) {
    hosp.position.x = 0; trainAt(tr, -260 + (T - 38.5) * 30); R.cr(T); backPush(L, T, 20);
    const u = ease(seg(T, 38.5, 40.05)); look(sh.camera, lerp(-20, -17, u), 6, lerp(14, 11, u), -6, 5, 2, 0, T); sh.focus(-4, 0, 0);
    return { popups: P(T, 38.75, 'PUSH!', '#ffffff', .13, true), punch: 38.7 };
  } };
});
E('grind', 38.7, .3, 1.3);
// 28 …with all his str– strength – red face close-up, veins
S(40.05, 41.5, () => {
  const R = rail(); const { sh, scene, hosp, tr } = R; const L = leo('angry'); scene.add(L.g);
  return { ...sh, update(T) {
    hosp.position.x = 0; trainAt(tr, -220 + (T - 40.05) * 30); R.cr(T); backPush(L, T, 30);
    look(sh.camera, -15.5, 5, 7.5, -9.2, 4.6, 4, shake(T, 40.77, .12, .8), T); sh.focus(-6, 0, 2);
    return { popups: P(T, 40.8, 'STRENGTH!', '#ff2d55', .13, true), punch: 40.77, vignette: .25 };
  } };
});
E('grind', 40.1, .3, 1.3);
// 29 It won't move! – wide: tiny Leo vs. huge hospital, train closer
S(41.5, 42.62, () => {
  const R = rail(); const { sh, scene, hosp, tr } = R; const L = leo('shock'); scene.add(L.g);
  return { ...sh, update(T) {
    hosp.position.x = 0; trainAt(tr, -170 + (T - 41.5) * 30); R.cr(T); L.g.position.set(-8, 0, 4); L.g.rotation.y = HALF; resetPose(L); L.armL.rotation.z = -2.6; L.armR.rotation.z = 2.6; L.head.rotation.y = .6;
    look(sh.camera, -34, 18, 40, -2, 6, -20, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 41.6, "WON'T MOVE!", '#ffffff', .13, true), punch: 41.95 };
  } };
});
E('honk', 41.7, .8);
// 30 CTA 2 – Follow now, part two is even crazier – Leo turns to the camera, train headlight behind
S(42.62, 44.85, () => {
  const R = rail(); const { sh, scene, hosp, tr } = R; const L = leo('shock'); scene.add(L.g);
  return { ...sh, update(T) {
    hosp.position.x = 0; trainAt(tr, -140 + (T - 42.62) * 30); R.cr(T); L.g.position.set(-8, 0, 6); L.g.rotation.y = -.3; resetPose(L); aim(L.armR, -.2, .3, .9); L.armL.rotation.z = -.6 + Math.sin(T * 8) * .2;
    const u = ease(seg(T, 42.62, 44.85)); look(sh.camera, lerp(-11, -12, u), 5.2, lerp(17, 15.5, u), -8, 4.8, 4, 0, T); sh.focus(-8, 0, 2);
    return { cta: { kind: 'follow', t0: 42.7, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' } };
  } };
});
// 31 Leo runs to the other side – crossing the tracks in front of the train
S(44.85, 46.42, () => {
  const R = rail(); const { sh, scene, hosp, tr } = R; const L = leo('determined'); scene.add(L.g);
  return { ...sh, update(T) {
    hosp.position.x = 0; trainAt(tr, -110 + (T - 44.85) * 34); R.cr(T); const x = lerp(-8, 11, seg(T, 44.85, 46.2)); L.g.position.set(x, 0, 10); L.g.rotation.y = HALF; runPose(L, T * 15, 1.2);
    look(sh.camera, x * .5, 5, 34, x * .5 + 1, 6, 0, .06, T); sh.focus(0, 0, 0);
    return { popups: P(T, 45.3, 'OTHER SIDE!', '#ffd23a', .13, true), punch: 45.3, speed: .5 };
  } };
});
E('honk', 45.5, .8);
// 32 …so the hospital is the nearest building – arrow at the hospital, Leo next to it
S(46.42, 47.7, () => {
  const R = rail(); const { sh, scene, hosp, tr } = R; const L = leo('determined'); scene.add(L.g); const ar = arrow(scene, 0xffd23a);
  return { ...sh, update(T) {
    hosp.position.x = 0; trainAt(tr, -70 + (T - 46.42) * 34); R.cr(T); L.g.position.set(10, 0, 4); L.g.rotation.y = -HALF + .6; resetPose(L); aim(L.armR, -.6, .3, .8);
    ar.position.set(13 + Math.sin(T * 12) * .6, 12, 6); ar.scale.setScalar(.7);
    const u = ease(seg(T, 46.42, 47.7)); look(sh.camera, lerp(30, 26, u), 9, lerp(26, 22, u), 4, 8, 0, 0, T); sh.focus(4, 0, 0);
    return { popups: P(T, 47.0, 'NEAREST!', '#ffd23a', .13, true), punch: 47.03 };
  } };
});
E('ding', 47.03, .4);
// 33 …and claps one last time – huge clap, huge ring
S(47.7, 49.22, () => {
  const R = rail(); const { sh, scene, hosp, tr } = R; const L = leo('angry'); scene.add(L.g); const Rg = ringFX(scene, 0xff2d55), Rg2 = ringFX(scene);
  return { ...sh, update(T) {
    hosp.position.x = 0; trainAt(tr, -40 + (T - 47.7) * 34); R.cr(T); L.g.position.set(10, 0, 6); L.g.rotation.y = -.5; resetPose(L); clap(L, clapK(T, [48.2])); if (T > 48.25) L.setFace('grin');
    Rg(T, 48.2, V(9.2, 3.3, 7.4), sh.camera, 1.2); Rg2(T, 48.3, V(9.2, 3.3, 7.4), sh.camera, 2);
    const u = ease(seg(T, 47.7, 49.22)); look(sh.camera, lerp(14, 12.5, u), 4.8, lerp(16, 13.5, u), 10, 4.3, 6, shake(T, 48.2, .35, .5), T); sh.focus(10, 0, 4);
    return { popups: P(T, 48.25, 'LAST CLAP!', '#ff2d55', .13, true), punch: 48.2, flash: T > 48.2 && T < 48.35 ? .5 : 0 };
  } };
});
E('clap', 48.2, 1.2); E('hit', 48.2, .6);
// 34 The hospital jumps off the tracks – mid-air with the train roaring in
S(49.22, 50.85, () => {
  const R = rail(); const { sh, scene, hosp, tr } = R; hosp.userData.x0 = 0; const du = speedDust(scene);
  return { ...sh, update(T) {
    const p = hop(hosp, T, [49.35], { dur: .8, dx: -20, h: 14 }); du(T - 50.15, p.x, -2); trainAt(tr, lerp(-60, -14, seg(T, 49.22, 50.85))); R.cr(T);
    const u = ease(seg(T, 49.22, 50.85)); look(sh.camera, lerp(30, 22, u), 11, 62, -6, 11, -4, shake(T, 50.15, .4, .5), T); sh.focus(-6, 0, -4);
    return { popups: P(T, 49.6, 'JUMP!', '#ffd23a', .13, true, .8).concat(P(T, 50.44, 'OFF THE TRACKS!', '#3dd16b', .13, true)), punch: T > 50.4 ? 50.44 : 49.6 };
  } };
});
E('boing', 49.35, .7); E('thud', 50.15, .9);
// 35 …one second before the train! – train whooshes past, the hospital just beside it
S(50.85, 52.42, () => {
  const R = rail(); const { sh, scene, hosp, tr } = R; hosp.position.x = -20;
  return { ...sh, update(T) {
    trainAt(tr, lerp(-10, 90, seg(T, 50.85, 52.42))); R.cr(T);
    look(sh.camera, 14, 5, 30, -7, 7, 0, .12, T); sh.focus(-4, 0, 0);
    return { popups: P(T, 51.05, '1 SECOND!', '#ff2d55', .13, true), punch: 51.06, speed: .8 };
  } };
});
E('rocket', 50.9, .8); E('honk', 51.0, .8);
// 36 Everyone cheers – crowd at the crossing lifts Leo
S(52.42, 53.45, () => {
  const R = rail(); const { sh, scene, hosp, tr } = R; hosp.position.x = -20; const L = leo('grin'); scene.add(L.g); const ppl = [0, 1, 2, 3, 4].map(i => { const c = townie('grin', i + 2); scene.add(c.g); c.g.position.set(4 + i * 3.4, 0, 18 + (i % 2) * 2); c.g.rotation.y = -.2; return c; }); const cf = confettiSystem(scene, 40, V(10, 10, 14));
  return { ...sh, update(T) {
    trainAt(tr, 400); R.cr(T); L.g.position.set(10, 4.6 + Math.abs(Math.sin(T * 7)) * 1.2, 18.6); L.g.rotation.y = -.2; cheerPose(L, T); ppl.forEach((c, i) => { cheerPose(c, T + i * .3); }); cf(T - 52.45);
    const u = ease(seg(T, 52.42, 53.45)); look(sh.camera, lerp(14, 12, u), 7, lerp(38, 34, u), 10, 6, 18, 0, T); sh.focus(10, 0, 16);
    return { popups: P(T, 52.5, 'HOORAY!', '#3dd16b', .13, true), punch: 52.5 };
  } };
});
E('cheer', 52.42, .6, 1.5);
// 37 …but nobody claps – everyone cheers with hands up, nobody claps
S(53.45, 54.82, () => {
  const R = rail(); const { sh, scene, hosp } = R; hosp.position.x = -20; const ppl = [0, 1, 2, 3, 4].map(i => { const c = townie('grin', i + 2); scene.add(c.g); c.g.position.set(4 + i * 3.4, 0, 18 + (i % 2) * 2); c.g.rotation.y = -.2; return c; }); const L = leo('happy'); scene.add(L.g);
  return { ...sh, update(T) {
    R.cr(T); ppl.forEach((c, i) => { resetPose(c); const s = Math.sin(T * 10 + i); c.armL.rotation.z = -2.6 - s * .2; c.armR.rotation.z = 2.6 + s * .2; c.armL.rotation.x = c.armR.rotation.x = 0; }); L.g.position.set(10.5, 0, 22); resetPose(L); aim(L.armL, .2, -1, -.7); aim(L.armR, -.2, -1, -.7);
    look(sh.camera, 11, 5, 32, 11, 4.5, 20, 0, T); sh.focus(10, 0, 18);
    return { popups: P(T, 53.6, 'NO CLAPS!', '#ffffff', .13, true), punch: 53.98 };
  } };
});
// 38 But then… – dusk, Leo freezes, hears something
S(54.82, 55.72, () => {
  const { sh, scene } = street({ seed: 14, dusk: true, sky: 0xf4a070 }); const L = leo('shock'); scene.add(L.g);
  return { ...sh, update(T) {
    L.g.position.set(0, 0, 4); L.g.rotation.y = lerp(0, -1.2, ease(seg(T, 55.1, 55.5))); resetPose(L); L.head.rotation.y = -.3;
    const u = ease(seg(T, 54.82, 55.72)); look(sh.camera, 2, 5, lerp(12, 10, u), 0, 4.3, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 55.0, 'BUT THEN...', '#ffffff', .13, true), vignette: .45 };
  } };
});
// 39 …clap… clap… clap. – gloved hands clapping behind a bush, houses hopping in the dark
S(55.72, 57.76, () => {
  const { sh, scene, B } = street({ seed: 15, dusk: true, sky: 0xe08a68 }); hedge(scene);
  const my = mayor('grin'); scene.add(my.g); [my.armL, my.armR].forEach(a => box(a, 1.0, .6, 1.0, 0xffffff, 0, -1.75, 0, .2));
  const C = [55.77, 56.42, 57.11]; const Rs = C.map(() => ringFX(scene, 0xffd23a));
  return { ...sh, update(T) {
    my.g.position.set(0, 1.3, -2.4); resetPose(my); clap(my, clapK(T, C), 1.6); my.head.visible = false; Rs.forEach((R, i) => R(T, C[i], V(0, 6.6, -1.4), sh.camera, .6));
    B.forEach((g, i) => g && hop(g, T, C.map(c => c + .05), { dur: .4, dx: -1.5, h: 1.5 }));
    const u = ease(seg(T, 55.72, 57.76)); look(sh.camera, lerp(3, 1.5, u), 6.2, lerp(13, 10, u), 0, 6.2, -1, 0, T); sh.focus(0, 0, -4);
    return { popups: C.flatMap((c, i) => P(T, c, 'clap...', '#ffd23a', .13 + i * .06, false, .6)), vignette: .5 };
  } };
});
E('clap', 55.77, .5); E('clap', 56.42, .5); E('clap', 57.11, .5);
// 40 It's the mayor! – he pops up from the bush grinning
S(57.76, 58.8, () => {
  const { sh, scene } = street({ seed: 15, dusk: true, sky: 0xe08a68 }); hedge(scene);
  const my = mayor('grin'); scene.add(my.g);
  return { ...sh, update(T) {
    my.g.position.set(0, lerp(-3, 2.6, easeOut(seg(T, 57.8, 58.1))), -3); resetPose(my); clap(my, clapK(T, loop(T, .3, 57.9)), -.45);
    const u = ease(seg(T, 57.76, 58.8)); look(sh.camera, lerp(2, 1, u), 7.6, lerp(12, 10.5, u), 0, 6.9, -3, shake(T, 58.26, .15, .4), T); sh.focus(0, 0, -2);
    return { popups: P(T, 58.26, 'THE MAYOR!', '#9b6bd6', .13, true), punch: 58.26 };
  } };
});
E('hit', 58.26, .5);
// 41 He's been clapping secretly for years – mayor's house hops down the street, calendar pages
S(58.8, 60.62, () => {
  const { sh, scene } = street({ seed: 16, named: { 0: null, 1: null, 2: null, '-1': null, '-2': null } }); const h = bld(scene, { x: 30, z: -20, w: 14, h: 12, d: 12, col: 0x9b6bd6, label: "MAYOR'S HOUSE", bg: '#ffd23a', fg: '#6b3fa0' });
  const hops = [59.0, 59.45, 59.9, 60.35];
  return { ...sh, update(T) {
    hop(h, T, hops, { dur: .38, dx: -9, h: 5 });
    const u = ease(seg(T, 58.8, 60.62)); look(sh.camera, lerp(18, 4, u), 9, 30, lerp(24, 6, u), 8, -18, 0, T); sh.focus(12, 0, -18);
    return { popups: P(T, 59.2, 'SECRETLY!', '#ffffff', .13, true, .9).concat(P(T, 60.1, 'FOR YEARS!', '#ffd23a', .13, true)), punch: T > 60 ? 60.17 : 59.2 };
  } };
});
hop && [59.0, 59.45, 59.9, 60.35].forEach(t => E('boing', t, .4));
// 42 …to move his house next to the ice-cream shop! – mayor licking a giant cone
S(60.62, 62.42, () => {
  const { sh, scene } = street({ seed: 17, named: { 0: { label: "MAYOR'S HOUSE", col: 0x9b6bd6, bg: '#ffd23a', fg: '#6b3fa0' }, '-1': { label: 'ICE CREAM', col: 0xff8fab, bg: '#ffffff', fg: '#e8506a', cone: true } } }); const my = mayor('love'); scene.add(my.g);
  const cone = new THREE.Group(); my.armR.add(cone); cone.position.set(0, -2.3, .4); cone.rotation.x = PI; const cc = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.4, 12), M(0xd9a05b)); cc.rotation.x = PI; cone.add(cc); [0xff8fab, 0xfff0c8, 0x8a5a35].forEach((c, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 10), M(c)); s.position.y = .85 + i * .65; cone.add(s); });
  const sp = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.3, 0), new THREE.MeshBasicMaterial({ color: 0xffd23a })); scene.add(m); sp.push(m); }
  return { ...sh, update(T) {
    my.g.position.set(-9, 0, 2); my.g.rotation.y = .2; resetPose(my); my.armR.rotation.x = -PI + .5 + Math.sin(T * 6) * .15; my.armR.rotation.z = .3; my.armL.rotation.z = -2.5 + Math.sin(T * 9) * .3; my.hips.position.y = 2 + Math.abs(Math.sin(T * 6)) * .3;
    sp.forEach((m, i) => { const a = i / 12 * PI * 2 + T * 2; m.position.set(-9 + Math.cos(a) * 4, 5 + Math.sin(a * 2) * 1.5, 2 + Math.sin(a) * 2); m.rotation.y = T * 4; });
    const u = ease(seg(T, 60.62, 62.42)); look(sh.camera, lerp(-2, -6, u), lerp(9, 6.5, u), lerp(30, 15, u), -10, lerp(9, 6, u), -6, 0, T); sh.focus(-9, 0, -6);
    return { popups: P(T, 61.5, 'ICE CREAM!', '#ff8fab', .13, true), punch: 61.56 };
  } };
});
E('ding', 61.56, .5);
// 43 Would you clap? – Leo stares at the camera, hands clasped tight
S(62.42, 63.38, () => {
  const { sh, scene } = street({ seed: 18, dusk: true, sky: 0xf4a070 }); const L = leo('tired'); scene.add(L.g);
  return { ...sh, update(T) {
    L.g.position.set(0, 0, 4); resetPose(L); clap(L, .95); L.head.rotation.z = Math.sin(T * 3) * .1;
    const u = ease(seg(T, 62.42, 63.38)); look(sh.camera, 1, 5, lerp(11, 9.5, u), 0, 4.3, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 62.5, 'WOULD YOU CLAP?', '#ffd23a', .13, true), punch: 62.5 };
  } };
});
// 44 Follow for part two! + end card – Leo waves, the whole street hops in the background
S(63.38, TOTAL, () => {
  const { sh, scene, B } = street({ seed: 19, dusk: true, sky: 0xf4a070 }); const L = leo('grin'); scene.add(L.g); const cf = confettiSystem(scene, 40, V(0, 12, -2));
  return { ...sh, update(T) {
    L.g.position.set(0, 0, 4); idlePose(L, T, .3); L.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; cf((T - 63.4) % 2.6);
    B.forEach((g, i) => g && hop(g, T, [63.6 + (i % 5) * .2, 65 + (i % 4) * .2], { dur: .45, dx: 0, h: 4 }));
    const u = ease(seg(T, 63.38, 66)); look(sh.camera, lerp(1, 3, u), lerp(5, 8, u), lerp(12, 24, u), 0, lerp(4.5, 7, u), -2, 0, T); sh.focus(0, 0, -4);
    const end = T > ENDT;
    return { popups: end ? [] : P(T, 63.42, 'FOLLOW!', '#ff2d55', .13, true), punch: T < 63.8 ? 63.42 : undefined, endcard: end ? T - ENDT : undefined };
  } };
});
