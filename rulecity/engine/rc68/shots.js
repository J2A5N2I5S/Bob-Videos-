// RC68 – In a town where every time you whistle, all the dogs in town follow you (ice-cream man whistles and a hundred puppies eat his truck, grandpa whistles and gets pulled into the pond, NO WHISTLING; shy mailman Otto must deliver a very important letter to the mayor, forgets the rule and whistles – uh-oh; big, tiny and fluffy dogs chase him through the park, over a bench, down the slide, into the mall, a poodle pushes the escalator button; onto the stage of the big dog show, he trips and 500 dogs jump on him – twist: a tiny dog drops the mayor's lost wallet on his chest, the dogs only wanted to give it back). Timed to rc68/words.json (voice atempo 1.08)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem, dustSystem, room } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const TOTAL = 66.5;
const ENDT = 63.55;
export const SHOTS = [];
export const EVENTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const E = (k, t, g = .6, d) => EVENTS.push(d === undefined ? [k, t, g] : [k, t, g, d]);
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
const DCOL = [0xc68642, 0x8a5a35, 0xf2e6d0, 0x3a3a3a, 0xe8b070, 0xffffff, 0x9a6440, 0xd9a05b, 0x5a4030];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2, PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DOWN = V(0, -1, 0);
function aim(arm, x, y, z) { arm.quaternion.setFromUnitVectors(DOWN, V(x, y, z).normalize()); }
const arc = (a, b, h, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(PI * clamp(u)) * h, lerp(a.z, b.z, u));

// ---------- characters ----------
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
// Otto: shy mailman – light-blue shirt, navy cap + shorts, brown mailbag with letters
function otto(f = 'calm') {
  const c = makeChar({ skin: SKINS.light, shirt: 0x6fa8ee, pants: 0x1f3a8a, hair: 'cap', capColor: 0x1f3a8a, face: f, shoes: 0x2b2b2b });
  box(c.hips, .5, 1.3, 1.5, 0x8a5a35, -1.3, .45, .1, .15); box(c.hips, .2, .35, 1.1, 0xffffff, -1.3, 1.2, .1, .03); box(c.hips, .2, .3, .6, 0xff5a5a, -1.3, 1.28, -.3, .03);
  const st = box(c.hips, .16, 2.7, .12, 0x6d4226, -.15, 1.25, .54, .03); st.rotation.z = -.62;
  box(c.hips, .38, .38, .1, 0xffd23a, .55, 1.55, .56, .05);
  return c;
}
function iceMan(f = 'happy') { const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, pants: 0xff8fab, hair: 'bald', face: f, mustache: true }); box(c.head, 1.5, .6, 1.5, 0xffffff, 0, 1.55, 0, .08); box(c.head, 1.52, .16, 1.52, 0xff5fa2, 0, 1.3, 0, .04); return c; }
function grandpa(f = 'happy') { const c = makeChar({ skin: SKINS.pale, shirt: 0xe9e2d0, vest: 0x7a4a2a, pants: 0x5a5f6a, hair: 'side', hairColor: 0xe6e6e6, face: f, mustache: true }); return c; }
function mayor(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0x8e44ad, pants: 0x2b2b2b, hair: 'tophat', face: f, mustache: true, tie: 0xffd23a }); const sash = box(c.hips, .4, 2.4, 1.08, 0xffd23a, 0, 1.0, 0, .05); sash.rotation.z = .6; return c; }
function whistle(c, k = 1) { aim(c.armR, lerp(0, -.8, k), lerp(-1, .12, k), lerp(0, 1.2, k)); c.head.rotation.x = -.08 * k; }
function handMouth(c) { aim(c.armR, -1.1, .3, 1.1); aim(c.armL, 1.1, .3, 1.1); }
function sitPose(c, y = 1.95) { resetPose(c); c.legL.rotation.x = c.legR.rotation.x = -HALF; c.hips.position.y = y; }
function pointPose(c, T) { resetPose(c); aim(c.armR, -.25, .35, 1); c.armL.rotation.z = -.2; c.hips.position.y = 2 + Math.sin(T * 3) * .03; }

// ---------- dogs ----------
// pup: blocky dog facing +z (~3 units tall at s 1); fluffy = white puff balls, poodle = poms
function pup(parent, o = {}) {
  const col = o.col ?? 0xc68642, ear = o.ear ?? (col === 0xffffff || col === 0xf2e6d0 ? 0xd9b48a : 0x5a3a22);
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(o.s ?? 1);
  const body = new THREE.Group(); body.position.y = 1.5; g.add(body);
  box(body, 1.5, 1.2, 2.6, col, 0, 0, 0, .3);
  const head = new THREE.Group(); head.position.set(0, .8, 1.5); body.add(head);
  box(head, 1.4, 1.3, 1.3, col, 0, .25, 0, .3); box(head, .8, .6, .7, o.snout ?? 0xf3dcc0, 0, -.05, .8, .2); box(head, .34, .26, .2, 0x1b1b1b, 0, .15, 1.15, .08);
  [-.36, .36].forEach(x => { box(head, .24, .3, .08, 0x1b1b1b, x, .5, .66, .06); box(head, .09, .09, .04, 0xffffff, x - .05, .58, .71, .02); });
  const tongue = box(head, .32, .08, .4, 0xff6b8a, 0, -.36, .95, .04); tongue.visible = o.tongue ?? true;
  [-1, 1].forEach(sx => { const e = new THREE.Group(); e.position.set(sx * .7, .75, -.1); head.add(e); box(e, .26, .9, .6, o.poodle ? col : ear, sx * .05, -.35, 0, .1); });
  const legs = []; [[-.5, .9], [.5, .9], [-.5, -.9], [.5, -.9]].forEach(([x, z]) => { const p = new THREE.Group(); p.position.set(x, -.45, z); body.add(p); box(p, .48, 1.1, .48, col, 0, -.5, 0, .15); legs.push(p); if (o.poodle) { const pm = new THREE.Mesh(new THREE.IcosahedronGeometry(.4, 0), M(col, { flatShading: true })); pm.position.y = -.85; p.add(pm); } });
  const tail = new THREE.Group(); tail.position.set(0, .45, -1.3); body.add(tail); box(tail, .25, .25, 1.0, col, 0, .3, -.35, .1).rotation.x = .7;
  if (o.fluffy || o.poodle) {
    const fm = M(col, { flatShading: true }); const r = rng(7);
    const pts = o.poodle ? [[0, 1.2, 0, .75], [0, .2, .3, .85], [0, .6, -1.9, .45]] : [[0, .5, .7, .9], [0, .6, -.5, .9], [.6, .2, 0, .7], [-.6, .2, 0, .7], [0, 1.45, -.2, .8], [0, .1, 1.5, .7]];
    pts.forEach(([x, y, z, s], i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), fm); m.position.set(x, y, z); m.rotation.set(r() * 3, r() * 3, 0); (i === 0 || i === 4 ? (o.poodle ? head : body) : body).add(m); if (o.poodle && i === 0) m.position.set(0, 1.2, 0); if (!o.poodle && i === 4) { head.add(m); m.position.set(0, 1.0, -.1); } });
  }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return { g, body, head, tail, legs, tongue,
    run(T, sp = 16) { legs.forEach((l, i) => l.rotation.x = Math.sin(T * sp + (i % 2 ? PI : 0) + (i > 1 ? .8 : 0)) * .8); body.position.y = 1.5 + Math.abs(Math.sin(T * sp)) * .3; body.rotation.x = 0; tail.rotation.y = Math.sin(T * 20) * .5; head.rotation.set(0, 0, 0); },
    idle(T) { legs.forEach(l => l.rotation.x = 0); body.position.y = 1.5; body.rotation.x = 0; tail.rotation.y = Math.sin(T * 14) * .7; head.rotation.set(0, 0, Math.sin(T * 2) * .06); },
    sit(T) { legs[0].rotation.x = legs[1].rotation.x = .25; legs[2].rotation.x = legs[3].rotation.x = -1.2; body.rotation.x = -.5; body.position.y = 1.35; tail.rotation.y = Math.sin(T * 16) * .8; head.rotation.set(.45, 0, Math.sin(T * 2.5) * .12); },
    look(y = 0, tilt = 0) { head.rotation.y = y; head.rotation.z = tilt; } };
}
// pack: n dogs in a loose formation behind a lead point (local: f ≤ 0 behind, l lateral)
function pack(scene, n, seed = 1, o = {}) {
  const r = rng(seed); const D = [];
  for (let i = 0; i < n; i++) {
    const k = r(); const s = o.s ?? (k < .18 ? 1.5 + r() * .5 : k < .5 ? .5 + r() * .2 : .85 + r() * .3);
    const fl = r(), pd = r();
    const d = pup(scene, { col: DCOL[(i + seed) % DCOL.length], s, fluffy: fl < .18, poodle: pd < .08, tongue: r() < .7 });
    D.push({ d, f: -r() * (o.L ?? 24), l: (r() - .5) * (o.W ?? 12), ph: r() * 6, sp: .9 + r() * .3, s });
  }
  return { D,
    run(T, cx, cz, ry, amp = .6) { const sx = Math.sin(ry), cz_ = Math.cos(ry); D.forEach(p => { const f = p.f + Math.sin(T * 2 + p.ph) * amp; p.d.g.position.set(cx + f * sx + p.l * cz_, 0, cz + f * cz_ - p.l * sx); p.d.g.rotation.y = ry; p.d.run(T * p.sp + p.ph); }); },
    hide() { D.forEach(p => p.d.g.visible = false); } };
}

// ---------- fx ----------
function noteTex() { return canvasTex(128, 128, (g) => { g.fillStyle = '#ffd23a'; g.strokeStyle = '#2b2b2b'; g.lineWidth = 8; g.beginPath(); g.ellipse(44, 96, 24, 17, -.4, 0, 7); g.fill(); g.stroke(); g.fillRect(62, 18, 10, 80); g.strokeRect(62, 18, 10, 80); g.beginPath(); g.moveTo(72, 18); g.quadraticCurveTo(108, 34, 100, 66); g.quadraticCurveTo(96, 44, 72, 42); g.fill(); g.stroke(); }); }
let NT = null;
function notes(scene, n = 6) { if (!NT) NT = noteTex(); const ps = [...Array(n)].map((_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: NT, transparent: true, depthWrite: false, fog: false })); s.visible = false; scene.add(s); return { s, i }; });
  return (T, t0, o, d = V(1, 0, 0), sc = 1, dur = 1.3) => ps.forEach(({ s, i }) => { const u = (T - t0 - i * .12) / dur; s.visible = u > 0 && u < 1; if (!s.visible) return; s.position.set(o.x + d.x * u * 3 * sc + Math.sin(u * 9 + i) * .4 * sc, o.y + u * 2.5 * sc + i * .1, o.z + d.z * u * 3 * sc); s.scale.setScalar((.6 + u * .5) * sc); s.material.opacity = 1 - u * u; }); }
function ringFX(scene, col = 0xffe14d) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .22, 8, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .85, fog: false })); scene.add(m); m.visible = false; return (T, t0, p, cam, s = 1) => { const u = (T - t0) / .7; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.copy(p); m.lookAt(cam.position); m.scale.setScalar((.6 + u * 6) * s); m.material.opacity = .9 * (1 - u); }; }
function splashFX(scene, n = 40, col = 0x8fd8ff) { const r = rng(5); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 0), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .85 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 14, 8 + r() * 12, (r() - .5) * 14) }); } return (t, o, s = 1) => ps.forEach(p => { p.m.visible = t > 0 && t < 1.5; if (!p.m.visible) return; p.m.position.set(o.x + p.v.x * t * s, Math.max(o.y - 1, o.y + (p.v.y * t - 14 * t * t) * s), o.z + p.v.z * t * s); }); }
function hearts(scene, n = 14) { const r = rng(n); const ps = []; for (let i = 0; i < n; i++) { const g = new THREE.Group(); [-1, 1].forEach(s => { const b = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), M(0xff3b6b, { emissive: 0x801030, emissiveIntensity: .4 })); b.position.set(s * .2, .15, 0); g.add(b); }); const tp = new THREE.Mesh(new THREE.ConeGeometry(.42, .6, 8), M(0xff3b6b)); tp.rotation.z = PI; tp.position.y = -.2; g.add(tp); scene.add(g); ps.push({ g, a: r() * 6.3, rr: 1 + r() * 2.5, sp: .8 + r() }); } return (T, x, y, z, k = 1) => ps.forEach((p, i) => { p.g.visible = k > 0; const u = (T * p.sp * .5 + i / n) % 1; p.g.position.set(x + Math.cos(p.a + T) * p.rr, y + u * 5, z + Math.sin(p.a + T) * p.rr); p.g.scale.setScalar(k * (1 - u * .5)); }); }
function sparkles(scene, n = 30, col = [0xffe066, 0xffffff, 0xff8fe0, 0x8fe3ff]) { const r = rng(n * 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.18 + r() * .2, 0), new THREE.MeshBasicMaterial({ color: col[i % col.length] })); scene.add(m); ps.push({ m, a: r() * 6.28, rr: 1 + r() * 3, h: r() * 6, sp: 1 + r() * 2 }); } return (T, x, y, z, k = 1) => ps.forEach(p => { p.m.visible = k > 0; const a = p.a + T * p.sp * 2; p.m.position.set(x + Math.cos(a) * p.rr * k, y + ((p.h + T * p.sp * 2) % 6) * k, z + Math.sin(a) * p.rr * k); p.m.rotation.set(T * 3, T * 4, 0); p.m.scale.setScalar(k); }); }
function dustAt(scene, n = 10) { const ds = [...Array(n)].map(() => dustSystem(scene, 14, 0xd9cbb0)); return (T, t0, x0, dx, z, per = .25) => ds.forEach((d, i) => d(T - t0 - i * per, x0 + i * dx, z)); }
// wallet: brown leather with a gold MAYOR label on top (+y)
function wallet(parent) { const g = new THREE.Group(); parent.add(g); box(g, 1.8, .34, 1.25, 0x7a4226, 0, 0, 0, .08); box(g, 1.82, .1, .3, 0x5a2e16, 0, .12, .45, .03); const s = sign('MAYOR', 1.4, .55, '#7a4226', '#ffd23a', { border: '#ffd23a' }); s.rotation.x = -HALF; s.position.set(0, .19, -.1); s.scale.z = .3; g.add(s); box(g, .25, .25, .12, 0xffd23a, .75, .05, .64, .03); return g; }
// envelope held in hands
function letter() { const s = sign('TO: THE MAYOR\nVERY IMPORTANT', 3.2, 2.1, '#e8322c', '#ffffff', { border: '#ffd23a' }); return s; }

// ---------- sets ----------
function sky(o = {}) { const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: o.fog ?? [150, 480], shadowSize: o.ss ?? 46, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); sh.camera.far = 900; sh.camera.updateProjectionMatrix();
  if (o.dusk) { sh.hemi.intensity = .95; sh.sun.intensity = 2.0; sh.sun.color.setHex(0xffb070); sh.hemi.color.setHex(0xffd0b0); }
  return sh; }
// town: road along x at z 0, houses with doors at z -20 (front z -14), sidewalk, lamps
function town(o = {}) {
  const sh = sky(o); const { scene } = sh; ground(scene, 0x6fc25a, 1400);
  patch(scene, 0, 0, 1400, 14, 0x5a5f6a, .03); for (let i = -90; i < 90; i++) patch(scene, i * 7, 0, 3, .35, 0xffffff, .04); patch(scene, 0, -9.5, 1400, 5, 0xd8d8d8, .035); patch(scene, 0, 9.5, 1400, 5, 0xd8d8d8, .035);
  const r = rng(o.seed ?? 3); const doors = [];
  for (let i = -8; i <= 8; i++) { const x = i * 16; const h = 9 + r() * 10; building(scene, x, -20, 13, h, 12, COLS[(i + 16 + (o.seed ?? 3)) % 8]); box(scene, 3, 4.6, .3, 0x6d4c41, x, 2.3, -13.9, .05); doors.push(x);
    if (o.named && o.named[i]) { const s = sign(o.named[i], 10, 2.2, '#ffffff', '#1f3a8a', { border: '#1f3a8a' }); s.position.set(x, h - 2, -13.8); scene.add(s); } }
  if (o.back !== false) for (let i = -10; i <= 10; i++) building(scene, i * 20 + 8, -46, 16, 14 + (i * 37 % 9), 12, COLS[(i + 20) % 8]);
  for (let i = -6; i <= 6; i++) lamp(scene, i * 24 + 9, -11.5);
  if (o.trees !== false) for (let i = -8; i <= 8; i++) tree(scene, i * 16 + 8, -12.5, 0x4fae4a, .8);
  return { sh, scene, doors };
}
function iceTruck(scene) { const g = vehicle(scene, 0xff8fab, 10, false); const c = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3, 16), M(0xd9a05b)); c.rotation.x = PI; c.position.set(1, 6.6, 0); g.add(c); [0xfff0c8, 0xff5fa2].forEach((col, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(1.15 - i * .2, 16, 12), M(col)); s.position.set(1, 8.5 + i * 1.2, 0); g.add(s); }); const sg = sign('ICE CREAM', 5, 1.2, '#ffffff', '#ff5fa2', { border: '#ff5fa2' }); sg.position.set(-.5, 2.4, 1.85); g.add(sg); return g; }
// park: path along x at z 4, pond at (-22,-12) r 10, bench at (0,-3), slide at (24,-4), trees
function park(o = {}) {
  const sh = sky(o); const { scene } = sh; ground(scene, 0x6fc25a, 1400);
  patch(scene, 0, 4, 1400, 5, 0xe2cf9e, .03);
  const pd = new THREE.Mesh(new THREE.CircleGeometry(10, 40), M(0x3aa0e0, { roughness: .2 })); pd.rotation.x = -HALF; pd.position.set(-22, .06, -12); scene.add(pd);
  const rim = new THREE.Mesh(new THREE.RingGeometry(10, 11.2, 40), M(0xbfb59a)); rim.rotation.x = -HALF; rim.position.set(-22, .05, -12); scene.add(rim);
  for (let i = 0; i < 3; i++) { const d = new THREE.Group(); d.position.set(-26 + i * 3, .2, -10 - i); scene.add(d); box(d, 1, .7, 1.4, 0xffd23a, 0, .3, 0, .3); box(d, .7, .7, .7, 0xffd23a, 0, .9, .5, .25); box(d, .35, .18, .4, 0xff8a00, 0, .85, .95, .06); }
  const bn = bench(scene, 0, -3, 0);
  const sl = new THREE.Group(); sl.position.set(24, 0, -4); scene.add(sl);
  [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([x, z]) => box(sl, .3, 6, .3, 0xe8322c, x - 3, 3, z, .05)); box(sl, 3, .4, 3, 0xffd23a, -3, 6, 0, .1);
  for (let i = 0; i < 6; i++) box(sl, .2, .2, 2.6, 0x3b5bdb, -4.4, .8 + i, 0, .03);
  const ramp = box(sl, 9.5, .3, 2.8, 0x2fa3a8, 2.2, 3.2, 0, .1); ramp.rotation.z = -.62; [-1, 1].forEach(s => { const rl = box(sl, 9.5, .6, .2, 0x1f7a7f, 2.2, 3.5, s * 1.4, .05); rl.rotation.z = -.62; });
  for (let i = -12; i <= 12; i++) if (Math.abs(i * 9 + 22) > 14 || i > 0) tree(scene, i * 9, -26 - (i % 3) * 4, [0x4fae4a, 0x3e9a3a, 0x63b84e][(i + 12) % 3], 1.1);
  for (let i = -8; i <= 8; i++) building(scene, i * 22, -60, 18, 12 + (i * 29 % 9), 12, COLS[(i + 17) % 8]);
  return { sh, scene, bn, sl, slideAt(u) { return V(24 - 3 + lerp(0, 7.6, u), lerp(6.4, .3, u) + .2, -4); } };
}
// mall: hall along z, escalator rising toward -z from z 8 (y 0) to z -8 (y 10), upper floor z < -8 at y 10, red button at (-5,0,11)
function mall(o = {}) {
  const sh = makeShell({ sky: 0xf2efe8, fog: null, sun: 1.5, hemi: 1.3, shadowSize: 40 }); const { scene } = sh;
  const fl = canvasTex(256, 256, g => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#e8e2d6' : '#fbf8f2'; g.fillRect(i * 64, j * 64, 64, 64); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(10, 14);
  room(scene, 60, 84, 28, 0xf6e7d0, new THREE.MeshStandardMaterial({ map: fl, roughness: .5 }));
  [[0, 20, 20], [0, 20, -20], [0, 22, -34]].forEach(([x, y, z]) => { const l = new THREE.PointLight(0xfff4e0, 260, 70); l.position.set(x, y, z); scene.add(l); });
  // shops on both side walls
  const names = ['SHOES', 'PIZZA', 'TOYS', 'BOOKS', 'CANDY', 'HATS'];
  [-1, 1].forEach(s => names.forEach((n, i) => { const z = 30 - i * 14; box(scene, .6, 8, 11, COLS[(i + (s > 0 ? 3 : 0)) % 8], s * 29.7, 4, z, .05); box(scene, .3, 5.6, 8, 0xbfe3ff, s * 29.3, 3, z, .05); const sg = sign(n, 8, 1.8, '#ffffff', '#d6332f', { border: '#d6332f' }); sg.position.set(s * 29.2, 7, z); sg.rotation.y = -s * HALF; scene.add(sg); if (z < -8) { const s2 = sign(names[(i + 2) % 6], 7, 1.6, '#ffd23a', '#1d1f2a', { border: '#1d1f2a' }); s2.position.set(s * 29.2, 17, z); s2.rotation.y = -s * HALF; scene.add(s2); box(scene, .3, 5.6, 8, 0xbfe3ff, s * 29.3, 13, z, .05); } }));
  // upper floor
  box(scene, 60, 1, 34, 0xf4f0e6, 0, 9.5, -25, .05); [-24, -12, 12, 24].forEach(x => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 9, 12), M(0xffffff)); c.position.set(x, 4.5, -9); scene.add(c); });
  [-1, 1].forEach(s => { box(scene, 24, 1.6, .25, M(0xbfe3ff, { transparent: true, opacity: .5 }), s * 16.5, 10.8, -8.3, .03); box(scene, 24, .25, .4, 0x9aa0a8, s * 16.5, 11.7, -8.3, .03); });
  // escalator
  const stT = canvasTex(64, 64, g => { g.fillStyle = '#6d7480'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#2b2f36'; for (let i = 0; i < 64; i += 8) g.fillRect(0, i, 64, 3); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 64, 4); }); stT.wrapS = stT.wrapT = THREE.RepeatWrapping; stT.repeat.set(1, 12);
  const esc = new THREE.Group(); esc.position.set(0, 5, 0); esc.rotation.x = Math.atan2(10, 16); scene.add(esc); const L = Math.hypot(16, 10);
  const stp = new THREE.Mesh(new THREE.PlaneGeometry(5, L), new THREE.MeshStandardMaterial({ map: stT, roughness: .6 })); stp.rotation.x = -HALF; stp.position.y = .05; esc.add(stp);
  box(esc, 5.6, .6, L, 0x9aa0a8, 0, -.35, 0, .05); [-1, 1].forEach(s => { box(esc, .35, 1.8, L, M(0xbfe3ff, { transparent: true, opacity: .55 }), s * 2.8, .9, 0, .03); box(esc, .45, .3, L + .6, 0x1d1f2a, s * 2.8, 1.9, 0, .1); });
  box(scene, 6, .2, 3, 0x9aa0a8, 0, .1, 9.5, .05);
  const btn = new THREE.Group(); btn.position.set(-5, 0, 11); scene.add(btn); box(btn, .5, 2.6, .5, 0x9aa0a8, 0, 1.3, 0, .05); box(btn, 1.4, .5, 1.4, 0x2b2f36, 0, 2.7, 0, .1); const cap = new THREE.Mesh(new THREE.SphereGeometry(.55, 16, 10, 0, PI * 2, 0, HALF), new THREE.MeshStandardMaterial({ color: 0xe8322c, emissive: 0xff2020, emissiveIntensity: .2 })); cap.position.y = 2.95; btn.add(cap); const bs = sign('START', 1.6, .6, '#2b2f36', '#ffffff'); bs.position.set(0, 2.1, .3); btn.add(bs);
  // plants + door
  [[-10, 20], [10, 20], [-8, -30]].forEach(([x, z]) => { const y = z < -8 ? 10 : 0; box(scene, 2.4, 2, 2.4, 0xb5452f, x, y + 1, z, .2); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 0), M(0x3e9a3a, { flatShading: true })); m.position.set(x + Math.cos(i * 1.3) * .9, y + 3 + i * .5, z + Math.sin(i * 1.3) * .9); scene.add(m); } });
  box(scene, 14, 9, .3, M(0xbfe3ff, { transparent: true, opacity: .45 }), 0, 4.5, 41.7, .03); const ms = sign('CITY MALL', 18, 3, '#ff5fa2', '#ffffff'); ms.position.set(0, 20, -41.6); scene.add(ms);
  return { sh, scene, stT, cap, btn, escY: z => clamp((8 - z) / 16) * 10 };
}
// dog show: stage z -19 (top 2.2, front z -12), banner, seated crowd facing -z, stairs at x 14
function showSet(o = {}) {
  const sh = makeShell({ sky: 0x2a1830, fog: null, sun: 1.3, hemi: 1.15, shadowSize: 34 }); const { scene } = sh; room(scene, 64, 60, 24, 0x2f5fa8, M(0x8a5a35, { roughness: .8 }));
  const pl = new THREE.PointLight(0xfff0d0, 320, 80); pl.position.set(0, 18, 6); scene.add(pl);
  box(scene, 40, 2.2, 14, 0x5a3520, 0, 1.1, -19, .1); box(scene, 40.4, .3, 14.4, 0xffd23a, 0, 2.25, -19, .05);
  for (let i = 0; i < 4; i++) box(scene, 4, .55, 1.2, 0x7a4a2a, 16, .275 + i * .55, -11 + i * -1.2 + 2.4, .05);
  [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) box(scene, 2.4, 20, .6, 0xb01e2e, s * (17 - i * 1.6), 12, -28 + i * .3, .3); });
  const bn = sign('BIG DOG SHOW', 24, 3.6, '#ffd23a', '#d6332f', { border: '#d6332f' }); bn.position.set(0, 15, -29.5); scene.add(bn);
  const ped = box(scene, 2.2, 3, 2.2, 0xffffff, -11, 3.7, -22, .1); const tr = new THREE.Group(); tr.position.set(-11, 5.2, -22); scene.add(tr); const cup = new THREE.Mesh(new THREE.CylinderGeometry(1, .5, 1.6, 16), M(0xffd23a, { metalness: .6, roughness: .3 })); cup.position.y = 1.5; tr.add(cup); box(tr, .3, .8, .3, 0xffd23a, 0, .4, 0, .05);
  const spot = new THREE.SpotLight(0xfff2c0, 700, 60, .4, .5); spot.position.set(0, 22, -6); spot.target.position.set(0, 2, -17); scene.add(spot); scene.add(spot.target);
  const crowd = []; for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) { const c = townie('happy', i + row * 8); scene.add(c.g); c.g.position.set(-19 + i * 5.4, 0, 0 + row * 6); c.g.rotation.y = PI; sitPose(c, 2.4); box(scene, 3, 1.4, 2.4, 0xb01e2e, -19 + i * 5.4, .7, 0 + row * 6, .1); crowd.push(c); }
  const show = [0, 1, 2].map(i => { const d = pup(scene, { col: [0xffffff, 0xc68642, 0x3a3a3a][i], poodle: i === 0, s: 1.1 }); d.g.position.set(-6 + i * 6, 2.3, -23); return d; });
  return { sh, scene, crowd, show,
    crowdDo(T, mode) { crowd.forEach((c, i) => { sitPose(c, 2.4); if (mode === 'cheer') { const s = Math.sin(T * 14 + i); c.armL.rotation.z = -2.6 - s * .25; c.armR.rotation.z = 2.6 + s * .25; c.hips.position.y = 2.4 + Math.abs(s) * .4; c.setFace('grin'); } else if (mode === 'shock') { c.setFace('shock'); c.armL.rotation.z = -.6; c.armR.rotation.z = .6; } else c.setFace('happy'); }); } };
}
// Otto lying face up on the stage (head toward -z), hips at (x, 2.75, z)
function lieUp(c, x, z, k = 1) { resetPose(c); c.g.rotation.order = 'YXZ'; c.g.rotation.set(-HALF * k, 0, 0); c.g.position.set(x, 2.2 + lerp(0, .55, k), z); c.armL.rotation.z = -.5 * k; c.armR.rotation.z = .5 * k; }
const PILE = (() => { const r = rng(12); const a = []; for (let i = 0; i < 44; i++) { const layer = Math.floor(i / 12); const ang = i * 2.39 + layer; const rad = Math.max(.6, 4.6 - layer * 1.3) * (.8 + r() * .3); a.push({ x: Math.cos(ang) * rad, y: 2.3 + layer * 1.35, z: -18.5 + Math.sin(ang) * rad * .8, ry: r() * 6, sx: (r() < .5 ? -1 : 1) * (14 + r() * 6), sz: -13 + r() * 4, t: 51.0 + i * .045 }); } return a; })();

// =====================================================================
// 1 Five hundred dogs… – flash-forward: Otto sprints at the camera, a wave of dogs behind
S(0, 1.35, () => {
  const { sh, scene } = town({ seed: 4 }); const O = otto('shock'); scene.add(O.g); const pk = pack(scene, 46, 2, { L: 34, W: 13 });
  return { ...sh, update(T) {
    const x = -8 + T * 13; O.g.position.set(x, 0, 0); O.g.rotation.y = HALF; runPose(O, T * 17, 1.1); pk.run(T, x - 5, 0, HALF);
    const u = ease(seg(T, 0, 1.35)); look(sh.camera, x + lerp(13, 11, u), lerp(4.5, 5.5, u), lerp(8, 10, u), x - 6, 3.2, 0, shake(T, 0, .35, .8), T); sh.focus(x - 6, 0, 0);
    return { popups: P(T, .05, '500 DOGS!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .7 : 0, speed: .5 };
  } };
});
E('hit', 0, .6); E('barks', .05, .7, 1.3);
// 2 …are chasing this mailman – low side tracking shot
S(1.35, 2.7, () => {
  const { sh, scene } = town({ seed: 5 }); const O = otto('shock'); scene.add(O.g); const pk = pack(scene, 40, 3, { L: 30, W: 12 }); const du = dustAt(scene, 8);
  return { ...sh, update(T) {
    const x = T * 13; O.g.position.set(x, 0, 2); O.g.rotation.y = HALF; runPose(O, T * 17, 1.1); O.head.rotation.y = -.6; pk.run(T, x - 5, 0, HALF); du(T, 1.35, x - 30, 3.5, -1, .16);
    look(sh.camera, x + 1, 3.2, 20, x - 2.5, 3.6, 0, .05, T); sh.focus(x - 6, 0, 0);
    return { popups: P(T, 1.75, 'CHASING HIM!', '#ffffff', .13, true), punch: 1.4, speed: .3 };
  } };
});
E('barks', 1.35, .6, 1.35);
// 3 …and he called them himself! – close-up: Otto whistles, notes fly, then shock
S(2.7, 4.3, () => {
  const { sh, scene } = town({ seed: 6 }); const O = otto('sleep'); scene.add(O.g); const nt = notes(scene);
  return { ...sh, update(T) {
    O.g.position.set(0, 0, 2); resetPose(O); const k = T < 3.45 ? 1 : 1 - seg(T, 3.45, 3.7); whistle(O, k); O.setFace(T < 3.45 ? 'sleep' : 'shock');
    nt(T, 2.75, V(-.6, 4.3, 3.3), V(-1, 0, .3), .7, 1.1);
    const u = ease(seg(T, 2.7, 4.3)); look(sh.camera, lerp(2.5, 1.5, u), 5.6, lerp(12.5, 10.5, u), 0, 3.9, 2, shake(T, 3.45, .2, .4), T); sh.focus(0, 0, 2);
    return { popups: P(T, 2.9, 'HE CALLED THEM?!', '#ffd23a', .13, true), punch: T > 3.4 ? 3.45 : 2.9 };
  } };
});
E('whistle', 2.75, .8); E('hit', 3.45, .4);
// 4 In a town where… – wide town from above, rings of sound
S(4.3, 6.2, () => {
  const { sh, scene } = town({ seed: 7 }); const Rs = [0, 1, 2].map(() => ringFX(scene)); const O = otto('sleep'); scene.add(O.g); const nt = notes(scene, 8);
  return { ...sh, update(T) {
    O.g.position.set(0, 0, 2); resetPose(O); whistle(O, 1);
    Rs.forEach((R, i) => R(T, 4.5 + i * .4, V(0, 5, 2), sh.camera, 2.2)); nt(T, 4.5, V(0, 6, 2), V(1, 0, 0), 2.2, 1.4);
    const u = ease(seg(T, 4.3, 6.2)); look(sh.camera, lerp(-30, -8, u), lerp(44, 34, u), lerp(56, 46, u), 0, 4, -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 4.38, 'IN A TOWN WHERE...', '#ffffff', .13, true) };
  } };
});
E('whistle', 4.5, .5); E('popup', 4.38, .5);
// 5 …all the dogs in town follow you – dogs burst out of every door and run to the road
S(6.2, 8.2, () => {
  const { sh, scene, doors } = town({ seed: 8 }); const r = rng(4); const ds = [];
  doors.forEach((x, i) => { if (Math.abs(x) > 40) return; for (let j = 0; j < 4; j++) { const d = pup(scene, { col: DCOL[(i * 3 + j) % DCOL.length], s: [.7, 1.1, 1.6, .9][(i + j) % 4], fluffy: (i + j) % 5 === 0 }); ds.push({ d, x, t0: 6.3 + r() * .9, ph: r() * 6, lane: (r() - .5) * 8 }); } });
  return { ...sh, update(T) {
    ds.forEach(p => { const u = T - p.t0; const g = p.d.g; if (u < 0) { g.position.set(p.x, 0, -15); g.rotation.y = 0; p.d.idle(T); return; } const k = clamp(u / .6); g.position.set(p.x + Math.max(0, u - .6) * 14, 0, lerp(-15, p.lane, easeOut(k))); g.rotation.y = lerp(0, HALF, seg(u, .35, .7)); p.d.run(T + p.ph); });
    const u = ease(seg(T, 6.2, 8.2)); look(sh.camera, lerp(-6, 4, u), 6, 26, lerp(-2, 6, u), 3, -8, 0, T); sh.focus(0, 0, -8);
    return { popups: P(T, 6.3, 'ALL THE DOGS!', '#ffd23a', .13, true), punch: 6.3 };
  } };
});
E('barks', 6.3, .6, 1.8); E('boing', 6.4, .4); E('boing', 6.9, .4);
// 6 The ice-cream man whistles once – beside his pink truck
S(8.2, 9.6, () => {
  const { sh, scene } = town({ seed: 9 }); const tr = iceTruck(scene); tr.position.set(-4, 0, -2); const m = iceMan('sleep'); scene.add(m.g); const nt = notes(scene);
  return { ...sh, update(T) {
    m.g.position.set(3, 0, 2.5); m.g.rotation.y = -.2; resetPose(m); whistle(m, T > 8.75 ? 1 : seg(T, 8.5, 8.75)); m.armL.rotation.z = -.3;
    nt(T, 8.85, V(2.5, 4.4, 3.6), V(1, 0, .2), .7, 1);
    const u = ease(seg(T, 8.2, 9.6)); look(sh.camera, lerp(6, 4.5, u), 5.6, lerp(16, 13, u), 1.5, 4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 8.32, 'ICE-CREAM MAN', '#ff8fab', .13, true, .6).concat(P(T, 8.95, 'WHISTLE!', '#ffffff', .13, true)), punch: T > 8.9 ? 8.95 : undefined };
  } };
});
E('whistle', 8.85, .7); E('popup', 8.32, .4);
// 7 …a hundred puppies eat his whole truck – swarm, truck shrinks away
S(9.6, 12.05, () => {
  const { sh, scene } = town({ seed: 9 }); const tr = iceTruck(scene); tr.position.set(-4, 0, -2); const m = iceMan('shock'); scene.add(m.g); const r = rng(9);
  const pups = [...Array(34)].map((_, i) => { const d = pup(scene, { col: DCOL[i % DCOL.length], s: .42 + r() * .18 }); return { d, a: r() * 6.3, rr: 5.5 + r() * 2.5, t0: 9.7 + r() * .7, sx: -40 - r() * 12, h: r() }; });
  const sp = splashFX(scene, 30, 0xff8fab);
  return { ...sh, update(T) {
    const e = ease(seg(T, 10.6, 11.9)); tr.scale.set(1 - e * .85, Math.max(.05, 1 - e * 1.1), 1 - e * .6); tr.position.y = 0; tr.rotation.z = Math.sin(T * 30) * .03 * (e > 0 && e < 1 ? 1 : 0);
    pups.forEach(p => { const u = T - p.t0; const g = p.d.g; const tx = -4 + Math.cos(p.a) * p.rr * (1 - e * .6), tz = -2 + Math.sin(p.a) * p.rr * .55 * (1 - e * .5);
      if (u < .6) { const k = clamp(u / .6); g.position.set(lerp(p.sx, tx, k), 0, lerp(3, tz, k)); g.rotation.y = HALF; p.d.run(T); }
      else { g.position.set(tx, Math.abs(Math.sin(T * 9 + p.a)) * (p.h < .4 ? 1.2 : .3), tz); g.rotation.y = Math.atan2(-4 - tx, -2 - tz); p.d.run(T * .6 + p.a, 20); p.d.head.rotation.x = Math.sin(T * 24 + p.a) * .3; } });
    m.g.position.set(5, 0, 3); m.g.rotation.y = -.5; resetPose(m); m.armL.rotation.z = -2.4; m.armR.rotation.z = 2.4; sp((T - 11.2) % 1.2, V(-4, 3, -2), .5);
    const u = ease(seg(T, 9.6, 12.05)); look(sh.camera, lerp(12, 7, u), lerp(9, 7, u), lerp(24, 19, u), -1, 2.5, -1, shake(T, 11.2, .15, .6), T); sh.focus(-2, 0, 0);
    return { popups: P(T, 9.95, '100 PUPPIES!', '#ffd23a', .13, true, 1.2).concat(P(T, 11.2, 'CHOMP!', '#ff8fab', .13, true)), punch: T > 11.1 ? 11.2 : 9.95 };
  } };
});
E('barks', 9.7, .5, 2.2); E('crash', 11.2, .6); E('pop', 11.4, .6); E('pop', 11.6, .6); E('boing', 11.85, .5);
// 8 A grandpa whistles in the park – happy on his bench
S(12.05, 13.45, () => {
  const { sh, scene } = park(); const gp = grandpa('sleep'); scene.add(gp.g); const nt = notes(scene);
  return { ...sh, update(T) {
    gp.g.position.set(0, 0, -2.7); sitPose(gp, 1.95); whistle(gp, 1); gp.armL.rotation.z = -.2; gp.legL.rotation.z = Math.sin(T * 6) * .1;
    nt(T, 12.5, V(-.5, 4.3, -1.5), V(-1, 0, .3), .8, 1);
    const u = ease(seg(T, 12.05, 13.45)); look(sh.camera, lerp(4, 2.5, u), 5.4, lerp(12, 10, u), 0, 3.4, -3, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 12.2, 'GRANDPA...', '#ffffff', .13, true), punch: 12.2 };
  } };
});
E('whistle', 12.5, .7);
// 9 …and gets pulled into the pond – dogs grab his sleeves, he flies into the water
S(13.45, 15.0, () => {
  const { sh, scene } = park(); const gp = grandpa('shock'); scene.add(gp.g); const pk = pack(scene, 18, 5, { L: 10, W: 8 }); const sp = splashFX(scene, 40);
  return { ...sh, update(T) {
    const lx = 40 - (T - 13.45) * 34; pk.run(T, lx, -4, -HALF);
    const u = seg(T, 13.75, 14.45); if (u <= 0) { gp.g.position.set(0, 0, -2.7); sitPose(gp, 1.95); gp.armL.rotation.z = -2.6; gp.armR.rotation.z = 2.6; gp.g.rotation.set(0, 0, 0); }
    else { const p = arc(V(0, 0, -2.7), V(-20, -1.5, -11), 8, u); gp.g.position.copy(p); resetPose(gp); gp.armL.rotation.z = -2.8; gp.armR.rotation.z = 2.8; gp.legL.rotation.x = .6; gp.g.rotation.set(0, 0, u * 5); gp.g.visible = u < 1; }
    sp(T - 14.45, V(-20, .5, -11), 1);
    const w = ease(seg(T, 13.45, 15)); look(sh.camera, lerp(10, 4, w), lerp(8, 10, w), lerp(24, 26, w), lerp(-2, -12, w), 2, -6, shake(T, 14.45, .25, .5), T); sh.focus(-10, 0, -6);
    return { popups: P(T, 14.42, 'SPLASH!', '#8fd8ff', .13, true), punch: T > 14.3 ? 14.42 : 13.5, speed: T < 14.4 ? .3 : 0 };
  } };
});
E('barks', 13.45, .6, 1.2); E('whoosh', 13.8, .6); E('splash', 14.45, 1);
// 10 That's why nobody ever whistles here – NO WHISTLING sign, people cover their mouths
S(15.0, 17.08, () => {
  const { sh, scene } = town({ seed: 10 }); const sg = sign('NO WHISTLING!', 8, 3.2, '#ffffff', '#d6332f', { border: '#d6332f' }); sg.position.set(0, 7.5, -8); scene.add(sg); box(scene, .4, 7, .4, 0x9aa0a8, 0, 3, -8.2, .05);
  
  const ppl = [0, 1, 2].map(i => { const c = townie('shock', i + 3); scene.add(c.g); c.g.position.set(-6 + i * 6, 0, -2 + (i % 2) * 2); c.g.rotation.y = (1 - i) * .3; return c; });
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { resetPose(c); if (T > 15.5 + i * .25) handMouth(c); else c.armL.rotation.z = -.2; c.hips.position.y = 2 + Math.sin(T * 8 + i) * .04; });
    const u = ease(seg(T, 15.0, 17.08)); look(sh.camera, lerp(-4, 2, u), lerp(5, 6, u), lerp(20, 15, u), 0, 5.5, -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 15.4, 'NOBODY WHISTLES!', '#ffd23a', .13, true), punch: 15.4 };
  } };
});
E('ding', 15.4, .5); E('pop', 15.5, .5); E('pop', 15.75, .5); E('pop', 16.0, .5);
// 11 Otto is the shyest mailman in town – at a mailbox, blushing
S(17.08, 19.25, () => {
  const { sh, scene } = town({ seed: 11 }); const O = otto('calm'); scene.add(O.g);
  const mb = new THREE.Group(); mb.position.set(3, 0, -5.5); scene.add(mb); box(mb, .4, 2.6, .4, 0x1f3a8a, 0, 1.3, 0, .05); box(mb, 1.8, 1.6, 2.4, 0x1f3a8a, 0, 3.3, 0, .4); box(mb, 1.2, .16, .1, 0x111111, 0, 3.6, 1.22, .03);
  const ppl = [0, 1].map(i => { const c = townie('happy', i + 6); scene.add(c.g); c.g.position.set(-7 + i * 15, 0, -6.5); c.g.rotation.y = i ? -.7 : .7; return c; });
  return { ...sh, update(T) {
    const w = seg(T, 17.08, 18.4); O.g.position.set(lerp(-3, 1.2, w), 0, -3.5); O.g.rotation.y = lerp(HALF, .5, seg(T, 18.2, 18.6)); if (w < 1) runPose(O, T * 9, .35); else { idlePose(O, T, .3); O.head.rotation.x = .2; O.armL.rotation.z = -.15; aim(O.armR, -.4, -.6, .5); }
    ppl.forEach((c, i) => { idlePose(c, T + i, .3); c.armR.rotation.z = 2.5 + Math.sin(T * 9) * .3; });
    const u = ease(seg(T, 17.08, 19.25)); look(sh.camera, lerp(-2, 3, u), 5, lerp(13, 11, u), lerp(-1, 1, u), 3.3, -4, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 17.15, 'OTTO', '#6fa8ee', .13, true, .9).concat(P(T, 18.1, 'SUPER SHY', '#ff8fab', .13, true)), punch: T > 18 ? 18.1 : 17.15 };
  } };
});
E('popup', 17.15, .5); E('popup', 18.1, .4);
// 12 …must deliver a very important letter – red envelope in his hands
S(19.25, 21.32, () => {
  const { sh, scene } = town({ seed: 11 }); const O = otto('happy'); scene.add(O.g); const lt = letter(); scene.add(lt); const spk = sparkles(scene, 16);
  return { ...sh, update(T) {
    O.g.position.set(0, 0, 0); resetPose(O); aim(O.armL, .35, .05, 1); aim(O.armR, -.35, .05, 1); O.head.rotation.x = .2;
    lt.position.set(0, 3.3, 2.4); lt.rotation.set(-.1, 0, Math.sin(T * 3) * .04); spk(T, 0, 3.5, 2.3, T > 20.8 ? 1 : 0);
    const u = ease(seg(T, 19.25, 21.32)); look(sh.camera, lerp(1.5, 0, u), 5.2, lerp(12, 9.5, u), 0, 3.4, 1.5, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 20.85, 'VERY IMPORTANT!', '#ffd23a', .13, true), punch: 20.85 };
  } };
});
E('ding', 20.85, .5); E('popup', 19.4, .3);
// 13 …to the mayor – the mayor in front of City Hall, patting his empty pockets
S(21.32, 22.52, () => {
  const { sh, scene } = town({ seed: 12, named: { 0: 'CITY HALL' } }); const my = mayor('tired'); scene.add(my.g);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.6, .7, 8, 12), M(0xf4f0e6)); c.position.set(-5 + i * 2, 4, -13); scene.add(c); }
  return { ...sh, update(T) {
    my.g.position.set(0, 0, -7); resetPose(my); const s = Math.sin(T * 14); aim(my.armL, .6 + s * .2, -.6, .3); aim(my.armR, -.6 - s * .2, -.6, .3); my.head.rotation.y = Math.sin(T * 6) * .35;
    const u = ease(seg(T, 21.32, 22.52)); look(sh.camera, lerp(2, 1, u), 5, lerp(5, 3.2, u), 0, 3.9, -7, 0, T); sh.focus(0, 0, -7);
    return { popups: P(T, 21.72, 'THE MAYOR', '#c58cff', .13, true), punch: 21.72 };
  } };
});
E('popup', 21.72, .5);
// 14 He is so happy, he forgets the rule – skipping down the street, hearts
S(22.52, 24.85, () => {
  const { sh, scene } = town({ seed: 13 }); const O = otto('grin'); scene.add(O.g); const ht = hearts(scene, 10);
  return { ...sh, update(T) {
    const x = (T - 22.52) * 5; const h = Math.abs(Math.sin((T - 22.52) * 5.2)) * 1.6; O.g.position.set(x, h, 2); O.g.rotation.y = HALF; runPose(O, T * 10, .6); O.armL.rotation.z = -1.2; O.armR.rotation.z = 1.2; ht(T, x, 4, 2, 1);
    look(sh.camera, x + 9, 4.5, 12, x + 1, 4, 2, 0, T); sh.focus(x, 0, 2);
    return { popups: P(T, 23.15, 'SO HAPPY!', '#ff8fab', .13, true, 1).concat(P(T, 24.2, 'THE RULE...', '#ffffff', .13, true)), punch: T > 24.1 ? 24.2 : 23.15 };
  } };
});
E('boing', 22.9, .4); E('boing', 23.5, .4); E('boing', 24.1, .4); E('heart', 23.15, .5);
// 15 …and whistles. – extreme close-up whistle, yellow notes burst
S(24.85, 25.95, () => {
  const { sh, scene } = town({ seed: 13 }); const O = otto('sleep'); scene.add(O.g); const nt = notes(scene, 8); const R = ringFX(scene);
  return { ...sh, update(T) {
    O.g.position.set(0, 0, 2); resetPose(O); whistle(O, seg(T, 24.85, 25.0)); nt(T, 25.02, V(-.5, 4.4, 3.3), V(-1, 0, .4), .8, .9); R(T, 25.05, V(-.3, 4.4, 3.4), sh.camera, .6);
    const u = ease(seg(T, 24.85, 25.95)); look(sh.camera, lerp(2, 1.4, u), 5.4, lerp(9.5, 8.2, u), 0, 4.0, 2, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 25.05, 'WHISTLE!', '#ffd23a', .13, true), punch: 25.05 };
  } };
});
E('whistle', 25.0, .9); E('hit', 25.05, .35);
// 16 Uh-oh. – dog heads pop up in every door and on every roof
S(25.95, 27.05, () => {
  const { sh, scene, doors } = town({ seed: 14 }); const O = otto('shock'); scene.add(O.g); const r = rng(3); const ds = [];
  doors.forEach((x, i) => { if (Math.abs(x) > 34) return; [[x, -13.4, 0], [x - 3, -14.6, 9 + r() * 6], [x + 3, -14.6, 9 + r() * 6]].forEach(([dx, dz, y], j) => { const d = pup(scene, { col: DCOL[(i + j) % DCOL.length], s: j ? 1.1 : .9 }); d.g.position.set(dx, y, dz); ds.push({ d, y, t0: 26.05 + r() * .5 }); }); });
  return { ...sh, update(T) {
    O.g.position.set(0, 0, 3); O.g.rotation.y = PI; resetPose(O); O.armL.rotation.z = -.4; O.armR.rotation.z = .4;
    ds.forEach(p => { const k = easeOut(seg(T, p.t0, p.t0 + .2)); p.d.g.position.y = p.y - 3 + k * 3; p.d.g.visible = k > 0; p.d.idle(T); p.d.look(0, Math.sin(T * 3 + p.y) * .2); });
    const u = ease(seg(T, 25.95, 27.05)); look(sh.camera, lerp(3, 2, u), 6, lerp(14, 12, u), 0, 6, -12, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 26.02, 'UH-OH...', '#ffffff', .13, true), vignette: .55 };
  } };
});
E('popdown', 26.0, .6); E('pop', 26.2, .5); E('pop', 26.45, .5); E('pop', 26.7, .5);
// 17 CTA 1 – Comment "WOOF" – Otto points at the viewer, the dogs stare behind him
S(27.05, 29.45, () => {
  const { sh, scene, doors } = town({ seed: 14 }); const O = otto('shock'); scene.add(O.g); const ds = [];
  doors.forEach((x, i) => { if (Math.abs(x) > 34) return; const d = pup(scene, { col: DCOL[i % DCOL.length], s: 1 }); d.g.position.set(x, 0, -11); ds.push(d); });
  return { ...sh, update(T) {
    O.g.position.set(0, 0, 3); O.g.rotation.y = 0; pointPose(O, T); ds.forEach((d, i) => { d.idle(T + i); d.g.position.z = -11 + seg(T, 27.5, 29.4) * 4; });
    const u = ease(seg(T, 27.05, 29.45)); look(sh.camera, lerp(-2.5, 2.5, u), 5.4, 13, 0, 4.2, 2, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 27.06, text: 'COMMENT "WOOF"', sub: 'would you whistle on purpose?' } };
  } };
});
E('popup', 27.06, .6); E('bark', 28.0, .5); E('bark', 28.7, .5);
// 18 The ground starts shaking – low street shot, lamps wobble, dust at the far end
S(29.45, 31.05, () => {
  const { sh, scene } = town({ seed: 15 }); const O = otto('shock'); scene.add(O.g); const du = dustAt(scene, 10); const pk = pack(scene, 30, 7, { L: 20, W: 14 });
  const pebbles = [...Array(18)].map((_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.18, 0), M(0x9aa0a8, { flatShading: true })); m.position.set(-3 + (i % 6), .2, 4 - Math.floor(i / 6) * 2); scene.add(m); return m; });
  return { ...sh, update(T) {
    O.g.position.set(-3, 0, 5); O.g.rotation.y = PI - .5; resetPose(O); O.armL.rotation.z = -.5 + Math.sin(T * 40) * .05; O.armR.rotation.z = .5;
    pebbles.forEach((m, i) => { m.position.y = .2 + Math.abs(Math.sin(T * 25 + i)) * .5; });
    du(T, 29.6, -40, 8, -60, .06); pk.run(T, 0, -90 + (T - 29.45) * 22, 0);
    const u = ease(seg(T, 29.45, 31.05)); look(sh.camera, 1.5, 1.6, 14, 0, 3.5, -30, .18 + u * .1, T); sh.focus(0, 0, -10);
    return { popups: P(T, 29.8, 'RUMBLE!', '#ffffff', .13, true) };
  } };
});
E('grind', 29.45, .35, 1.6); E('thud', 29.8, .9); E('thud', 30.25, .9); E('thud', 30.7, .9);
// 19 Big dogs – three huge dogs thunder at the camera
S(31.05, 31.68, () => {
  const { sh, scene } = town({ seed: 16 }); const bg = [0, 1, 2].map(i => pup(scene, { col: [0x3a3a3a, 0xc68642, 0x8a5a35][i], s: 2.3 }));
  return { ...sh, update(T) {
    bg.forEach((d, i) => { d.g.position.set(-4.5 + i * 4.5, 0, -16 + (T - 31.05) * 28 + (i === 1 ? 3 : 0)); d.run(T + i); });
    look(sh.camera, 0, 3, 14, 0, 5, -10, shake(T, 31.1, .3, .6), T); sh.focus(0, 0, -10);
    return { popups: P(T, 31.1, 'BIG DOGS!', '#ffd23a', .13, true), punch: 31.1 };
  } };
});
E('thud', 31.1, 1); E('bark', 31.2, .9);
// 20 Tiny dogs – a river of tiny dogs scurries past at ground level
S(31.68, 32.42, () => {
  const { sh, scene } = town({ seed: 16 }); const r = rng(8); const td = [...Array(16)].map((_, i) => ({ d: pup(scene, { col: DCOL[i % DCOL.length], s: .42 }), z: -2 + r() * 5, o: r() * 14 }));
  return { ...sh, update(T) {
    td.forEach((p, i) => { p.d.g.position.set(-12 + ((T - 31.68) * 18 + p.o) % 26, 0, p.z); p.d.g.rotation.y = HALF; p.d.run(T * 1.5 + i); });
    look(sh.camera, 0, 1.3, 9, 0, 1, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 31.72, 'TINY DOGS!', '#ff8fab', .13, true), punch: 31.72 };
  } };
});
E('barks', 31.7, .35, .7); E('popup', 31.72, .4);
// 21 Fluffy dogs – white fluffy dogs bounce toward the camera
S(32.42, 33.32, () => {
  const { sh, scene } = town({ seed: 17 }); const fd = [0, 1, 2, 3, 4].map(i => pup(scene, { col: [0xffffff, 0xf2e6d0, 0xffffff, 0xe8b070, 0xffffff][i], s: 1.15, fluffy: i !== 2, poodle: i === 2 }));
  return { ...sh, update(T) {
    fd.forEach((d, i) => { d.g.position.set(-6 + i * 3, Math.abs(Math.sin(T * 8 + i)) * 1.2, -12 + (T - 32.42) * 12 - (i % 2) * 3); d.run(T + i, 12); });
    const u = ease(seg(T, 32.42, 33.32)); look(sh.camera, 0, 3.5, lerp(14, 12, u), 0, 2.8, -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 32.46, 'FLUFFY DOGS!', '#ffffff', .13, true), punch: 32.46 };
  } };
});
E('boing', 32.5, .5); E('boing', 32.8, .5); E('bark', 32.6, .4);
// 22 …all running straight at Otto! – the whole pack charges, Otto turns and runs
S(33.32, 35.05, () => {
  const { sh, scene } = town({ seed: 18 }); const O = otto('shock'); scene.add(O.g); const pk = pack(scene, 50, 9, { L: 30, W: 14 });
  return { ...sh, update(T) {
    const turn = T > 34.3; const oz = turn ? 8 + (T - 34.3) * 12 : 8; O.g.position.set(1, 0, oz); O.g.rotation.y = turn ? 0 : PI; if (turn) runPose(O, T * 17, 1.1); else { resetPose(O); O.armL.rotation.z = -2.6; O.armR.rotation.z = 2.6; }
    pk.run(T, 0, -12 + (T - 33.32) * 14, 0);
    const u = ease(seg(T, 33.32, 35.05)); look(sh.camera, lerp(4, 2, u), lerp(7, 5, u), lerp(24, 26, u) + (turn ? (T - 34.3) * 8 : 0), 0, 3, lerp(-8, 4, u), .08, T); sh.focus(0, 0, 0);
    return { popups: P(T, 34.3, 'RUN, OTTO!', '#ffd23a', .13, true), punch: T > 34.2 ? 34.3 : 33.4, speed: .35 };
  } };
});
E('barks', 33.32, .7, 1.7); E('hit', 34.3, .4);
// 23 He runs through the park – side tracking past the trees
S(35.05, 36.12, () => {
  const { sh, scene } = park(); const O = otto('shock'); scene.add(O.g); const pk = pack(scene, 32, 10, { L: 22, W: 9 });
  return { ...sh, update(T) {
    const x = -40 + (T - 35.05) * 15; O.g.position.set(x, 0, 4); O.g.rotation.y = HALF; runPose(O, T * 17, 1.1); pk.run(T, x - 5, 4, HALF);
    look(sh.camera, x + 2, 4, 20, x - 4, 3.2, 2, .05, T); sh.focus(x - 4, 0, 2);
    return { popups: P(T, 35.3, 'THE PARK!', '#3fae6a', .13, true), punch: 35.3 };
  } };
});
E('barks', 35.05, .5, 1.0);
// 24 …jumps over a bench – Otto clears the bench, dogs pour over it
S(36.12, 37.28, () => {
  const { sh, scene } = park(); const O = otto('determined'); scene.add(O.g); const pk = pack(scene, 24, 11, { L: 16, W: 7 });
  return { ...sh, update(T) {
    const x = -8 + (T - 36.12) * 13; const jk = seg(T, 36.4, 36.95); const y = Math.sin(PI * jk) * 3.4; O.g.position.set(x, y, -2.6); O.g.rotation.y = HALF; runPose(O, T * 17, jk > 0 && jk < 1 ? .3 : 1.1); if (jk > 0 && jk < 1) { O.legL.rotation.x = -1.2; O.legR.rotation.x = .6; O.armL.rotation.z = -2.2; O.armR.rotation.z = 2.2; }
    pk.run(T, x - 5, -2.6, HALF); pk.D.forEach(p => { const gx = p.d.g.position.x; p.d.g.position.y = Math.abs(gx) < 3 ? Math.cos(gx / 3 * HALF) * 2.6 : 0; });
    look(sh.camera, 5, 3, 12, 0, 3, -2.6, 0, T); sh.focus(0, 0, -2);
    return { popups: P(T, 36.45, 'JUMP!', '#ffd23a', .13, true), punch: 36.45 };
  } };
});
E('boing', 36.45, .7); E('whoosh', 36.5, .4);
// 25 …slides down the slide – Otto whooshes down, dogs tumble after
S(37.28, 38.42, () => {
  const P2 = park(); const { sh, scene } = P2; const O = otto('grin'); scene.add(O.g); const ds = [0, 1, 2, 3].map(i => pup(scene, { col: DCOL[i + 2], s: .8 }));
  return { ...sh, update(T) {
    const u = seg(T, 37.3, 37.95); const p = P2.slideAt(u); if (u < 1) { O.g.position.set(p.x, p.y, p.z); O.g.rotation.set(0, HALF, 0); resetPose(O); O.g.rotation.order = 'YXZ'; O.g.rotation.x = 0; O.g.rotation.z = 0; O.legL.rotation.x = O.legR.rotation.x = -HALF + .2; O.hips.position.y = 1.0; O.armL.rotation.z = -2.5; O.armR.rotation.z = 2.5; O.hips.rotation.x = -.4; }
    else { const x = 28.6 + (T - 37.95) * 12; O.g.position.set(x, 0, -4); O.g.rotation.set(0, HALF, 0); runPose(O, T * 17, 1.1); }
    ds.forEach((d, i) => { const k = seg(T, 37.55 + i * .16, 38.1 + i * .16); const q = P2.slideAt(k); d.g.position.set(q.x, q.y - .2, q.z + (i % 2 - .5) * .8); d.g.rotation.set(0, HALF, -.5 * (k > 0 && k < 1 ? 1 : 0)); d.run(T + i); d.g.visible = T > 37.4 + i * .1; });
    const w = ease(seg(T, 37.28, 38.42)); look(sh.camera, lerp(22, 28, w), 5, 14, lerp(22, 27, w), 3.5, -4, 0, T); sh.focus(25, 0, -4);
    return { popups: P(T, 37.45, 'WHEEE!', '#2fa3a8', .13, true), punch: 37.45, speed: .3 };
  } };
});
E('whoosh', 37.4, .7); E('boing', 38.0, .5);
// 26 …and the dogs are right behind him! – front camera backing away, dogs at his heels
S(38.42, 40.0, () => {
  const { sh, scene } = park(); const O = otto('shock'); scene.add(O.g); const pk = pack(scene, 40, 12, { L: 22, W: 10 });
  return { ...sh, update(T) {
    const x = 40 + (T - 38.42) * 14; O.g.position.set(x, 0, 4); O.g.rotation.y = HALF; runPose(O, T * 18, 1.15); O.head.rotation.y = -.7 * (Math.sin(T * 4) > 0 ? 1 : 0);
    pk.run(T, x - 3, 4, HALF, .3);
    look(sh.camera, x + 10, 3.6, 7.5, x - 4, 3.4, 4, .08, T); sh.focus(x - 4, 0, 4);
    return { popups: P(T, 38.9, 'RIGHT BEHIND!', '#ffd23a', .13, true), punch: 38.9, speed: .45 };
  } };
});
E('barks', 38.42, .8, 1.6); E('bark', 38.9, .8);
// 27 He hides in the mall – Otto dives behind a big plant
S(40.0, 40.88, () => {
  const { sh, scene } = mall(); const O = otto('shock'); scene.add(O.g);
  return { ...sh, update(T) {
    const k = seg(T, 40.0, 40.5); O.g.position.set(lerp(-3, -10, k), 0, lerp(34, 22.5, k)); O.g.rotation.y = lerp(PI, PI + .6, k); if (k < 1) runPose(O, T * 17, 1); else { resetPose(O); O.hips.position.y = 1.2; O.legL.rotation.x = O.legR.rotation.x = -1.3; O.armL.rotation.z = -.3; O.armR.rotation.z = .3; O.g.rotation.y = 0; }
    const u = ease(seg(T, 40.0, 40.88)); look(sh.camera, lerp(0, -3, u), 5.5, lerp(34, 32, u), -8, 3, 22, 0, T); sh.focus(-8, 0, 22);
    return { popups: P(T, 40.62, 'THE MALL!', '#ff5fa2', .13, true), punch: 40.62 };
  } };
});
E('whoosh', 40.1, .5); E('popup', 40.62, .4);
// 28 …but a poodle pushes… – a white poodle rears up and slaps the big red button
S(40.88, 41.92, () => {
  const M2 = mall(); const { sh, scene } = M2; const pd = pup(scene, { col: 0xffffff, poodle: true, s: 1.1 });
  return { ...sh, update(T) {
    const k = ease(seg(T, 41.15, 41.5)); pd.g.position.set(-5, 0, 13.2); pd.g.rotation.order = 'YXZ'; pd.g.rotation.set(-k * .75, PI, 0); pd.idle(T); pd.legs[0].rotation.x = -k * 1.6; pd.legs[1].rotation.x = -k * 1.2;
    const pr = T > 41.55; M2.cap.position.y = pr ? 2.82 : 2.95; M2.cap.material.emissiveIntensity = pr ? 1.4 : .2;
    const u = ease(seg(T, 40.88, 41.92)); look(sh.camera, lerp(9, 7, u), 4.8, lerp(29, 27, u), -4.8, 2.6, 12.5, shake(T, 41.56, .1, .3), T); sh.focus(-5, 0, 12);
    return { popups: P(T, 41.0, 'A POODLE?!', '#ffffff', .13, true, .55).concat(P(T, 41.56, 'PUSH!', '#e8322c', .13, true)), punch: T > 41.5 ? 41.56 : 41.0 };
  } };
});
E('bark', 41.0, .5); E('beep', 41.56, .7); E('hit', 41.56, .3);
// 29 …the esca– escalator button – the escalator roars to life, lights flash
S(41.92, 43.42, () => {
  const M2 = mall(); const { sh, scene } = M2; const O = otto('shock'); scene.add(O.g);
  return { ...sh, update(T) {
    const sp = ease(seg(T, 42.0, 42.6)); M2.stT.offset.y = -(T - 42) * sp * 3.5;
    O.g.position.set(1, 10, -11); O.g.rotation.y = 0; resetPose(O); O.armL.rotation.z = -.6; O.armR.rotation.z = .6;
    const u = ease(seg(T, 41.92, 43.42)); look(sh.camera, lerp(6, 8, u), lerp(4, 6, u), lerp(18, 16, u), 0, lerp(3, 7, u), -2, 0, T); sh.focus(0, 5, 0);
    return { popups: P(T, 42.55, 'ESCALATOR!', '#ffd23a', .13, true), punch: 42.55, flash: T > 42.5 && T < 42.7 ? .25 : 0, flashColor: '255,80,80' };
  } };
});
E('grind', 42.0, .25, 1.4); E('ding', 42.55, .5);
// 30 …and they all ride up after him! – dogs stand on the moving steps, Otto at the top
S(43.42, 45.22, () => {
  const M2 = mall(); const { sh, scene } = M2; const O = otto('shock'); scene.add(O.g); const r = rng(14);
  const ds = [...Array(20)].map((_, i) => ({ d: pup(scene, { col: DCOL[i % DCOL.length], s: .65 + r() * .25, fluffy: i % 6 === 0, poodle: i === 3 }), o: i * .9, l: (i % 2 - .5) * 2.2 }));
  return { ...sh, update(T) {
    M2.stT.offset.y = -(T - 42) * 3.5;
    ds.forEach((p, i) => { const z = 12 - ((T - 43.42) * 3.2 + p.o) % 24; const g = p.d.g; g.position.set(p.l, M2.escY(z) + (z < 8 && z > -8 ? .1 : 0), z); g.rotation.y = PI; p.d.idle(T + i); p.d.tail.rotation.y = Math.sin(T * 20 + i) * .8; g.visible = z > -9; });
    O.g.position.set(0, 10, -12); O.g.rotation.y = 0; resetPose(O); O.armL.rotation.z = -2.6; O.armR.rotation.z = 2.6;
    const u = ease(seg(T, 43.42, 45.22)); look(sh.camera, lerp(7, 5, u), lerp(3, 4, u), lerp(22, 20, u), 0, 6, -4, 0, T); sh.focus(0, 5, 0);
    return { popups: P(T, 43.6, 'THEY RIDE UP!', '#ffd23a', .13, true), punch: 43.6 };
  } };
});
E('barks', 43.5, .5, 1.6); E('grind', 43.42, .2, 1.8);
// 31 CTA 2 – Follow now! – Otto runs along the upper floor at the camera, dogs spill off the escalator
S(45.22, 47.98, () => {
  const M2 = mall(); const { sh, scene } = M2; const O = otto('shock'); scene.add(O.g); const pk = pack(scene, 26, 15, { L: 16, W: 10 });
  return { ...sh, update(T) {
    M2.stT.offset.y = -(T - 42) * 3.5; const x = -6 - (T - 45.22) * 7; O.g.position.set(x, 10, -14); O.g.rotation.y = -HALF; runPose(O, T * 16, 1); O.head.rotation.y = .6;
    pk.run(T, x + 6, -15, -HALF, .4); pk.D.forEach(p => p.d.g.position.y = 10);
    look(sh.camera, x - 11, 14.5, -5, x + 2, 13, -14, 0, T); sh.focus(x, 10, -14);
    return { cta: { kind: 'follow', t0: 45.24, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, speed: .25 };
  } };
});
E('popup', 45.24, .6); E('barks', 45.3, .45, 2.5);
// 32 Otto runs onto the stage… – he bursts up the stairs of the dog show stage
S(47.98, 49.42, () => {
  const D2 = showSet(); const { sh, scene } = D2; const O = otto('shock'); scene.add(O.g);
  return { ...sh, update(T) {
    D2.crowdDo(T, 'happy'); D2.show.forEach((d, i) => { d.sit(T + i); });
    const k = seg(T, 47.98, 48.9); let x, y, z; if (k < .5) { const a = k / .5; x = 16; z = lerp(-4, -12.5, a); y = clamp((-8 - z) / 4.2) * 2.2; } else { const a = (k - .5) / .5; x = lerp(16, 4, a); z = -14; y = 2.2; } O.g.position.set(x, y, z); O.g.rotation.y = k < .5 ? PI : -HALF; runPose(O, T * 16, 1);
    if (T > 48.9) { O.g.position.set(4 - (T - 48.9) * 3, 2.2, -14); }
    const u = ease(seg(T, 47.98, 49.42)); look(sh.camera, lerp(22, 20, u), lerp(8, 9, u), lerp(-1, -3, u), lerp(14, 4, u), 4.5, -14, 0, T); sh.focus(6, 2, -16);
    return { popups: P(T, 48.98, 'THE STAGE!', '#ffffff', .13, true), punch: 48.98 };
  } };
});
E('whoosh', 48.0, .4); E('thud', 48.4, .4); E('ding', 48.98, .4);
// 33 …of the big dog show – wide: banner, show dogs, crowd gasps
S(49.42, 50.32, () => {
  const D2 = showSet(); const { sh, scene } = D2; const O = otto('shock'); scene.add(O.g);
  return { ...sh, update(T) {
    D2.crowdDo(T, 'shock'); D2.show.forEach((d, i) => { d.idle(T + i); d.look(.6); });
    O.g.position.set(2 - (T - 49.42) * 4, 2.2, -14); O.g.rotation.y = -HALF; runPose(O, T * 16, 1);
    const u = ease(seg(T, 49.42, 50.32)); look(sh.camera, lerp(-4, -2, u), 13, lerp(-1, -3, u), 0, 6, -20, 0, T); sh.focus(0, 2, -18);
    return { popups: P(T, 49.48, 'BIG DOG SHOW!', '#ffd23a', .13, true), punch: 49.48 };
  } };
});
E('cheer', 49.42, .3, .9); E('popup', 49.48, .4);
// 34 …trips – Otto trips over a show dog and falls flat on his back
S(50.32, 50.88, () => {
  const D2 = showSet(); const { sh, scene } = D2; const O = otto('shock'); scene.add(O.g);
  return { ...sh, update(T) {
    D2.crowdDo(T, 'shock'); D2.show.forEach((d, i) => d.idle(T + i));
    const k = ease(seg(T, 50.36, 50.7)); lieUp(O, -1, -16.6, k); O.g.rotation.y = 0; O.legL.rotation.x = -k * .5; O.armL.rotation.z = -2.4 * (1 - k) - .5 * k; O.armR.rotation.z = 2.4 * (1 - k) + .5 * k; if (k === 0) { O.g.position.set(-1, 2.2, -14.5); }
    look(sh.camera, 6, 5.5, -6, -1, 3, -16, shake(T, 50.7, .25, .4), T); sh.focus(0, 2, -16);
    return { popups: P(T, 50.38, 'TRIP!', '#ffffff', .13, true), punch: 50.38 };
  } };
});
E('whoosh', 50.36, .4); E('thud', 50.7, 1);
// 35 …and five hundred dogs jump on top of him! – dogs leap from everywhere into a pile
S(50.88, 53.42, () => {
  const D2 = showSet(); const { sh, scene } = D2; const O = otto('shock'); scene.add(O.g);
  const ds = PILE.map((p, i) => ({ ...p, d: pup(scene, { col: DCOL[i % DCOL.length], s: .8 + (i % 4) * .12, fluffy: i % 7 === 0, poodle: i % 11 === 3 }) }));
  return { ...sh, update(T) {
    D2.crowdDo(T, 'shock'); D2.show.forEach(d => d.g.visible = false);
    lieUp(O, -1, -16.6, 1); O.armL.rotation.z = -2.2 + Math.sin(T * 20) * .3; O.armR.rotation.z = 2.2 - Math.sin(T * 20) * .3;
    ds.forEach((p, i) => { const k = seg(T, p.t, p.t + .6); const a = V(p.sx, 2.3, p.sz), b = V(p.x - 1, p.y, p.z + 1.4); const q = arc(a, b, 5, ease(k)); p.d.g.position.copy(q); p.d.g.rotation.y = k < 1 ? Math.atan2(b.x - a.x, b.z - a.z) : p.ry; if (k < 1) p.d.run(T + i); else p.d.idle(T + i); p.d.g.visible = T > p.t - .3; if (T < p.t) p.d.g.position.set(p.sx, 2.3, p.sz); });
    const u = ease(seg(T, 50.88, 53.42)); look(sh.camera, lerp(4, 0, u), lerp(8, 11, u), lerp(-5, -2, u), -1, lerp(3.5, 4.5, u), -17, shake(T, 52.0, .12, 1.2), T); sh.focus(0, 2, -17);
    return { popups: P(T, 51.9, 'DOG PILE!', '#ffd23a', .13, true), punch: 51.9 };
  } };
});
E('barks', 50.9, .7, 2.5); ['boing', 'boing', 'thud', 'boing', 'thud'].forEach((k, i) => E(k, 51.1 + i * .4, .45)); E('hit', 51.9, .4);
// 36 But then… – the pile goes still, a soft spotlight
S(53.42, 54.27, () => {
  const D2 = showSet(); const { sh, scene } = D2; const O = otto('shock'); scene.add(O.g);
  const ds = PILE.map((p, i) => { const d = pup(scene, { col: DCOL[i % DCOL.length], s: .8 + (i % 4) * .12, fluffy: i % 7 === 0, poodle: i % 11 === 3 }); d.g.position.set(p.x - 1, p.y, p.z + 1.4); d.g.rotation.y = p.ry; return d; });
  return { ...sh, update(T) {
    D2.crowdDo(T, 'shock'); D2.show.forEach(d => d.g.visible = false); lieUp(O, -1, -16.6, 1); ds.forEach((d, i) => d.idle(T * .3 + i));
    const u = ease(seg(T, 53.42, 54.27)); look(sh.camera, lerp(2, 1, u), lerp(9, 8, u), lerp(2, -3, u), -1, 4, -17, 0, T); sh.focus(0, 2, -17);
    return { popups: P(T, 53.5, 'BUT THEN...', '#ffffff', .13, true), vignette: .6 };
  } };
});
E('popdown', 53.45, .5);
// 37 …a tiny dog drops something on his chest – overhead, the dogs step back and sit in a ring
S(54.27, 56.78, () => {
  const D2 = showSet(); const { sh, scene } = D2; const O = otto('shock'); scene.add(O.g); const tiny = pup(scene, { col: 0xe8b070, s: .42 }); const w = wallet(scene); w.scale.setScalar(.75);
  const ring = [...Array(12)].map((_, i) => { const d = pup(scene, { col: DCOL[i % DCOL.length], s: .85, fluffy: i % 5 === 0 }); const a = i / 12 * PI * 2; d.g.visible = Math.sin(a) < .4; d.g.position.set(-1 + Math.cos(a) * 6.2, 2.2, -18 + Math.sin(a) * 5); d.g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); return d; });
  return { ...sh, update(T) {
    D2.crowdDo(T, 'happy'); D2.show.forEach(d => d.g.visible = false); lieUp(O, -1, -16.6, 1); O.setFace(T > 55.7 ? 'shock' : 'tired');
    ring.forEach((d, i) => d.sit(T + i));
    const k = seg(T, 54.3, 55.3); tiny.g.position.set(lerp(4, -1, k), lerp(2.2, 3.15, seg(T, 54.9, 55.2)), -18.2); tiny.g.rotation.y = -HALF; if (k < 1) tiny.run(T, 14); else tiny.idle(T); tiny.head.rotation.x = k >= 1 ? .4 : 0;
    const dk = seg(T, 55.6, 55.8); if (dk <= 0) { w.position.set(tiny.g.position.x - .9, tiny.g.position.y + 1.2, -18.2); w.rotation.set(0, HALF, 0); } else { w.position.set(-1, lerp(3.9, 3.35, dk), -17.6); w.rotation.set(0, lerp(HALF, .2, dk), 0); }
    const u = ease(seg(T, 54.27, 56.78)); look(sh.camera, -1, lerp(13, 11, u), lerp(-9, -11, u), -1, 2.8, lerp(-18.6, -18.2, u), 0, T); sh.focus(-1, 2, -18);
    return { popups: P(T, 55.75, 'WHAT?!', '#ffd23a', .13, true), punch: 55.75 };
  } };
});
E('pop', 55.75, .7); E('bark', 54.5, .3);
// 38 It's the mayor's lost wallet! – close-up, gold sparkles
S(56.78, 58.48, () => {
  const D2 = showSet(); const { sh, scene } = D2; const O = otto('shock'); scene.add(O.g); const w = wallet(scene); const spk = sparkles(scene, 24);
  return { ...sh, update(T) {
    D2.show.forEach(d => d.g.visible = false); resetPose(O); O.g.rotation.set(0, 0, 0); O.g.position.set(-1, 2.2, -17); sitPose(O, 1.2); aim(O.armL, .3, .2, 1); aim(O.armR, -.3, .2, 1); O.head.rotation.x = .35;
    w.position.set(-1, 4.5 + Math.sin(T * 3) * .05, -14.9); w.rotation.set(1.0, 0, Math.sin(T * 2) * .05); spk(T, -1, 3.5, -14.9, 1);
    const u = ease(seg(T, 56.78, 58.48)); look(sh.camera, lerp(-.5, -1, u), lerp(7.2, 6.8, u), lerp(-8.5, -10, u), -1, 4.0, -15.5, 0, T); sh.focus(-1, 2, -16);
    return { popups: P(T, 57.2, "MAYOR'S WALLET!", '#ffd23a', .13, true), punch: 57.2 };
  } };
});
E('ding', 57.2, .7); E('hit', 57.2, .3);
// 39 The dogs were never chasing Otto – the ring of dogs wags, tongues out, hearts
S(58.48, 60.12, () => {
  const D2 = showSet(); const { sh, scene } = D2; const O = otto('happy'); scene.add(O.g); const ht = hearts(scene, 14); const w = wallet(scene); w.scale.setScalar(.6);
  const ring = [...Array(14)].map((_, i) => { const d = pup(scene, { col: DCOL[i % DCOL.length], s: .75 + (i % 3) * .2, fluffy: i % 5 === 0, poodle: i === 4 }); const a = PI * .15 + i / 13 * PI * .7; d.g.position.set(-1 + Math.cos(a) * 6.5, 2.2, -17 - Math.sin(a) * 4.5); d.g.rotation.y = Math.atan2(-Math.cos(a), Math.sin(a)) ; return d; });
  return { ...sh, update(T) {
    D2.crowdDo(T, 'happy'); D2.show.forEach(d => d.g.visible = false); O.g.rotation.set(0, 0, 0); O.g.position.set(-1, 2.2, -15.5); sitPose(O, 1.2); aim(O.armR, -.3, .1, 1); O.armL.rotation.z = -.3; w.position.set(-.4, 4.6, -13.6); w.rotation.set(1.2, 0, 0);
    ring.forEach((d, i) => { d.sit(T * 1.3 + i); d.tail.rotation.y = Math.sin(T * 24 + i) * .9; }); ht(T, -1, 5, -17, 1);
    const u = ease(seg(T, 58.48, 60.12)); look(sh.camera, lerp(-6, 4, u), 7.5, lerp(0, 1, u), -1, 4.4, -16, 0, T); sh.focus(-1, 2, -16);
    return { popups: P(T, 59.1, 'NEVER CHASING!', '#ffffff', .13, true), punch: 59.1 };
  } };
});
E('heart', 59.1, .5); E('bark', 59.6, .4);
// 40 …they wanted to give it back! – the mayor hugs his wallet, the crowd cheers
S(60.12, 61.48, () => {
  const D2 = showSet(); const { sh, scene } = D2; const O = otto('grin'); scene.add(O.g); const my = mayor('grin'); scene.add(my.g); const w = wallet(my.hips); w.scale.setScalar(.7); w.position.set(0, 1.3, .8); w.rotation.x = HALF;
  const cf = confettiSystem(scene, 50, V(0, 14, -14)); const ds = [0, 1, 2, 3, 4].map(i => { const d = pup(scene, { col: DCOL[i + 1], s: .9, fluffy: i === 2 }); d.g.position.set(-8 + i * 4 + (i > 1 ? 4 : 0), 2.2, -19); return d; });
  return { ...sh, update(T) {
    D2.crowdDo(T, 'cheer'); D2.show.forEach(d => d.g.visible = false); cf(T - 60.2);
    my.g.position.set(1.5, 2.2, -14.5); my.g.rotation.y = -.3; resetPose(my); aim(my.armL, .5, .35, 1); aim(my.armR, -.5, .35, 1); my.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .4;
    O.g.position.set(-3, 2.2, -15); O.g.rotation.y = .4; cheerPose(O, T); ds.forEach((d, i) => { d.g.position.y = 2.2 + Math.abs(Math.sin(T * 9 + i)) * 1; d.idle(T + i); });
    const u = ease(seg(T, 60.12, 61.48)); look(sh.camera, lerp(-2, 0, u), 6.2, lerp(-1, -3, u), -.5, 4.6, -15, 0, T); sh.focus(0, 2, -15);
    return { popups: P(T, 60.3, 'GIVE IT BACK!', '#ffd23a', .13, true), punch: 60.3 };
  } };
});
E('cheer', 60.12, .5, 1.5); E('ding', 60.3, .4);
// 41 Would you whistle? – Otto looks at the camera, lips ready
S(61.48, 62.42, () => {
  const { sh, scene } = town({ seed: 19, dusk: true, sky: 0xf4a070 }); const O = otto('calm'); scene.add(O.g);
  return { ...sh, update(T) {
    O.g.position.set(0, 0, 3); resetPose(O); whistle(O, .5 + Math.sin(T * 6) * .1); O.head.rotation.z = Math.sin(T * 3) * .08;
    const u = ease(seg(T, 61.48, 62.42)); look(sh.camera, 1.4, 5.5, lerp(11, 9.5, u), 0, 4.0, 3, 0, T); sh.focus(0, 0, 3);
    return { popups: P(T, 61.55, 'WOULD YOU WHISTLE?', '#ffd23a', .13, true), punch: 61.55 };
  } };
});
E('popup', 61.55, .4);
// 42 Follow for part two! + end card – Otto whistles again… and here they come
S(62.42, TOTAL, () => {
  const { sh, scene } = town({ seed: 19, dusk: true, sky: 0xf4a070 }); const O = otto('grin'); scene.add(O.g); const nt = notes(scene); const pk = pack(scene, 30, 21, { L: 20, W: 14 }); const cf = confettiSystem(scene, 40, V(0, 12, -2));
  return { ...sh, update(T) {
    O.g.position.set(0, 0, 4); idlePose(O, T, .3); if (T < 63.3) whistle(O, 1); else { O.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; O.setFace('grin'); } nt(T, 62.5, V(-.5, 4.4, 5.3), V(-1, 0, .3), .8, 1);
    pk.run(T, 0, -70 + (T - 62.42) * 16, 0); cf((T - 62.5) % 2.6);
    const u = ease(seg(T, 62.42, 65)); look(sh.camera, lerp(1, 3, u), lerp(5, 8, u), lerp(12, 24, u), 0, lerp(4.5, 6, u), -4, 0, T); sh.focus(0, 0, -4);
    const end = T > ENDT;
    return { popups: end ? [] : P(T, 62.45, 'FOLLOW!', '#ff2d55', .13, true), punch: T < 62.8 ? 62.45 : undefined, endcard: end ? T - ENDT : undefined };
  } };
});
E('whistle', 62.5, .6); E('barks', 63.3, .5, 3.0);
