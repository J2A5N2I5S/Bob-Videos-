// RC55 – In a town where you swap sizes with the last person you shake hands with (mailman/baby stroller, mayor/ant in the grass, basketball player never shakes hands; tiny jockey Lulu shakes hands with giant wrestler Brutus before the big horse race – ZAP – she is taller than the grandstand, he is teacup-sized and must ride Thunder; water pit, Brutus flies, Lulu catches him with two fingers, ZAP again at the finish, Thunder wins by one nose – twist: Thunder shakes hooves with a hamster, the hamster is horse-sized and Thunder fits in a teacup). Timed to rc55/words.json (voice atempo 1.22)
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
function hop(T, t0, dur, h) { if (T < t0 || T > t0 + dur) return 0; const u = (T - t0) / dur; return h * 4 * u * (1 - u); }
// size change with overshoot from a to b starting at t0
function growK(T, t0, dur, a, b) { const u = seg(T, t0, t0 + dur); return lerp(a, b, easeOut(u)) + (u > 0 && u < 1 ? Math.sin(u * Math.PI) * (b - a) * .12 : 0); }
const LUL = .62, BRU = 1.7, GIANT = 5, TINY = .22;

// ---------- characters ----------
function lulu(f = 'happy') {
  const c = makeChar({ skin: SKINS.tan, shirt: 0xff5fa2, sleeve: 0xffd23a, vest: 0xff5fa2, pants: 0xffffff, hair: 'cap', capColor: 0xffd23a, face: f, shoes: 0x111111 });
  box(c.head, .45, 1.3, .45, 0x2a1d14, 0, .5, -.85, .15); // ponytail
  const st = box(c.hips, .7, .7, .1, 0xffd23a, 0, 1.3, .58, .05); st.rotation.z = Math.PI / 4; // diamond on silks
  return c;
}
function brutus(f = 'angry') {
  const c = makeChar({ skin: SKINS.brown, shirt: 0xd6332f, sleeve: SKINS.brown, pants: 0x2b2b2b, hair: 'bald', face: f, mustache: true, shoes: 0xd6332f });
  c.torso.scale.x = 1.2; box(c.hips, 2.5, .55, 1.2, 0xffd23a, 0, .3, 0, .08); box(c.hips, 1.0, .8, .12, 0xfff1a6, 0, .32, .62, .05);
  return c;
}
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % COLS.length], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function jockey(i, f = 'determined') { const col = COLS[(i * 2 + 1) % 8]; return makeChar({ skin: Object.values(SKINS)[(i + 1) % 5], shirt: col, vest: COLS[(i * 5 + 2) % 8], pants: 0xffffff, hair: 'cap', capColor: col, face: f }); }
function mayor(f = 'happy') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x23314d, sleeve: 0x23314d, tie: 0xffd23a, pants: 0x23314d, hair: 'tophat', mustache: true, face: f }); const sash = box(c.torso, .4, 2.4, .1, 0xd6332f, 0, 0, .54, .04); sash.rotation.z = -.6; return c; }
function mailman(f = 'happy') { const c = makeChar({ skin: SKINS.brown, shirt: 0x7fb8ff, pants: 0x23314d, hair: 'cap', capColor: 0x23314d, face: f }); box(c.hips, .5, 1.3, 1.5, 0x8a5a35, 1.15, .8, .2, .1); return c; }
function baller(f = 'calm') { const c = makeChar({ skin: SKINS.dark, shirt: 0xff7f2a, sleeve: SKINS.dark, pants: 0xff7f2a, hair: 'default', hairColor: 0x111111, face: f, shoes: 0xffffff }); const n = sign('23', 1.2, 1.0, '#ff7f2a', '#ffffff', { border: 'rgba(0,0,0,0)' }); n.position.set(0, 1.1, .52); c.hips.add(n); return c; }
function babyC(f = 'happy') { const c = makeChar({ skin: SKINS.pale, shirt: 0xffd6e8, pants: 0xffd6e8, hair: 'bald', face: f, shoes: 0xffffff }); box(c.head, .3, .3, .3, 0xf2c26b, 0, 1.45, 0, .1); return c; }

// ---------- poses ----------
function ridePose(c, T, k = 1) { resetPose(c); c.hips.rotation.x = .45; c.head.rotation.x = -.35; c.legL.rotation.z = -.55; c.legR.rotation.z = .55; c.legL.rotation.x = c.legR.rotation.x = -.6; c.armL.rotation.x = c.armR.rotation.x = -1.2 + Math.sin(T * 12) * .15 * k; c.hips.position.y = 2 + Math.abs(Math.sin(T * 6)) * .25 * k; }
function flailPose(c, T) { resetPose(c); c.armL.rotation.z = -2.3 - Math.sin(T * 20) * .5; c.armR.rotation.z = 2.3 + Math.sin(T * 20) * .5; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }
function shockPose(c, T) { resetPose(c); c.armL.rotation.z = -.9 - Math.sin(T * 9) * .1; c.armR.rotation.z = .9 + Math.sin(T * 9) * .1; c.armL.rotation.x = c.armR.rotation.x = -.6; c.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .1; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55; c.armR.rotation.z = -.1 + Math.sin(T * 8) * .05; }
function shakePose(c, T, up = 0) { idlePose(c, T, .2); c.armR.rotation.x = -lerp(1.3, 2.7, up) + Math.sin(T * 14) * .15; }
function wavePose(c, T) { idlePose(c, T, .3); c.armR.rotation.z = 2.6 + Math.sin(T * 10) * .35; }
function stompPose(c, T) { runPose(c, T * 5, .5); c.armL.rotation.z = -.5; c.armR.rotation.z = .5; c.armL.rotation.x = c.armR.rotation.x = 0; c.hips.rotation.x = 0; }
function noPose(c, T) { idlePose(c, T, .2); c.armL.rotation.x = c.armR.rotation.x = .5; c.head.rotation.y = Math.sin(T * 12) * .5; }
function sitPose(c) { resetPose(c); c.hips.position.y = 2.3; c.legL.rotation.x = c.legR.rotation.x = -HALF; }
function yellPose(c, T) { resetPose(c); c.armL.rotation.z = -2.5 + Math.sin(T * 16) * .3; c.armR.rotation.z = 2.5 - Math.sin(T * 16) * .3; c.hips.position.y = 2 + Math.abs(Math.sin(T * 10)) * .3; c.head.rotation.x = -.2; }

// ---------- props ----------
function horse(col = 0x6b3f22, mane = 0x1b1b1b, blaze = true) {
  const h = new THREE.Group(); const body = new THREE.Group(); h.add(body); const C = M(col, { roughness: .7 });
  box(body, 6.4, 2.6, 2.4, C, 0, 5, 0, .7);
  const legs = [[2.3, .75], [2.3, -.75], [-2.3, .75], [-2.3, -.75]].map(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 4.4, z); body.add(l); box(l, .75, 3.9, .75, C, 0, -1.9, 0, .2); box(l, .85, .5, .85, 0x2b2b2b, 0, -4.1, .05, .12); return l; });
  const neck = new THREE.Group(); neck.position.set(2.7, 5.8, 0); neck.rotation.z = -.55; body.add(neck); box(neck, 1.6, 3.6, 1.5, C, 0, 1.6, 0, .4);
  for (let i = 0; i < 5; i++) box(neck, .5, .8, .55, mane, -.75, .4 + i * .7, 0, .15);
  const head = new THREE.Group(); head.position.set(0, 3.2, 0); head.rotation.z = 1.25; neck.add(head);
  box(head, 1.4, 3.0, 1.4, C, 0, -1.1, 0, .4); box(head, 1.25, 1.0, 1.3, M(col, { roughness: .7 }), 0, -2.5, 0, .35);
  if (blaze) box(head, .3, 2.2, .1, 0xffffff, .73, -1.6, 0, .05);
  [-1, 1].forEach(s => { box(head, .35, .45, .1, 0xffffff, .15, -.3, s * .72, .05); box(head, .2, .3, .1, 0x111111, .2, -.3, s * .76, .04); box(head, .1, .15, .1, 0x111111, .1, -2.85, s * .45, .03); const e = new THREE.Mesh(new THREE.ConeGeometry(.25, .7, 4), C); e.position.set(-.45, .7, s * .4); e.rotation.z = .6; head.add(e); });
  box(head, .5, .5, .5, mane, -.6, .3, 0, .15);
  const tail = new THREE.Group(); tail.position.set(-3.2, 5.8, 0); body.add(tail); const tl = box(tail, .6, 3.2, .6, mane, 0, -1.4, 0, .2); tail.rotation.z = -.5;
  box(body, 2.6, .35, 2.7, 0xd6332f, .3, 6.4, 0, .1); box(body, 2.0, .4, 2.0, 0x5a3825, .3, 6.7, 0, .12); // saddle cloth + saddle
  h.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const U = { body, legs, neck, head, tail, saddleY: 6.9 };
  U.gallop = (T, k = 1) => { const ph = T * 13; legs.forEach((l, i) => l.rotation.z = Math.sin(ph + [0, .6, 2.6, 3.2][i]) * .75 * k); body.position.y = Math.abs(Math.sin(ph)) * .5 * k; body.rotation.z = Math.sin(ph) * .06 * k; neck.rotation.z = -.55 + Math.sin(ph) * .12 * k; tail.rotation.z = -.9 - Math.sin(ph * .5) * .2 * k; };
  U.stand = (T) => { legs.forEach(l => l.rotation.z = 0); body.position.y = 0; body.rotation.z = 0; neck.rotation.z = -.55 + Math.sin(T * 2) * .05; tail.rotation.z = -.5 + Math.sin(T * 3) * .15; };
  U.walk = (T) => { const ph = T * 6; legs.forEach((l, i) => l.rotation.z = Math.sin(ph + [0, Math.PI, Math.PI, 0][i]) * .35); body.position.y = Math.abs(Math.sin(ph)) * .15; neck.rotation.z = -.55 + Math.sin(ph) * .06; tail.rotation.z = -.5; };
  U.hoof = (k) => { legs[0].rotation.z = lerp(0, 1.35, k); };
  U.seat = (c, s) => { body.add(c.g); c.g.scale.setScalar(s); c.g.position.set(.3, 6.9 - 2 * s + .1 * s, 0); c.g.rotation.set(0, HALF, 0); };
  h.userData = U; return h;
}
function teacup(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const sau = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 1.6, .25, 28), M(0xffffff, { roughness: .3 })); sau.position.y = .12; g.add(sau);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.0, 1.7, 28, 1, true), M(0xffffff, { roughness: .3, side: THREE.DoubleSide })); cup.position.y = 1.1; g.add(cup);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, .1, 24), M(0xffffff)); bot.position.y = .3; g.add(bot);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.47, 1.4, .3, 28, 1, true), M(0xff5fa2, { side: THREE.DoubleSide })); band.position.y = 1.7; g.add(band);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), M(0xb5713a)); tea.rotation.x = -HALF; tea.position.y = 1.5; g.add(tea); g.userData.tea = tea;
  const hd = new THREE.Mesh(new THREE.TorusGeometry(.5, .13, 8, 16), M(0xffffff, { roughness: .3 })); hd.position.set(1.55, 1.15, 0); g.add(hd);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}
function stroller(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 2.6, 1.4, 1.6, 0x5ab0ff, 0, 1.9, 0, .3);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 10, 0, Math.PI, 0, Math.PI / 2), M(0x2f7bd8, { side: THREE.DoubleSide })); hood.rotation.z = Math.PI / 2; hood.rotation.y = Math.PI / 2; hood.position.set(-.8, 2.5, 0); hood.scale.set(1, 1.1, .8); g.add(hood);
  [[-1, .8], [1, .8], [-1, -.8], [1, -.8]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.TorusGeometry(.5, .14, 8, 16), M(0x222222)); w.position.set(x, .6, z); g.add(w); });
  box(g, .12, 1.6, .12, 0xc0c0c0, 1.4, 2.8, 0, .04).rotation.z = -.4; box(g, .2, .2, 1.8, 0x222222, 1.75, 3.5, 0, .06);
  return g;
}
function ant(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const K = M(0x1d1410, { roughness: .4 });
  [[-1.3, 1.3, .9], [0, 1.2, .55], [1.1, 1.5, .7]].forEach(([x, y, r]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), K); m.position.set(x, y, 0); m.scale.set(1.3, 1, 1); g.add(m); });
  const legs = []; [-.4, 0, .4].forEach((x, i) => [-1, 1].forEach(s2 => { const l = new THREE.Group(); l.position.set(x, 1.1, s2 * .4); g.add(l); const b = box(l, .12, 1.4, .12, K, 0, -.5, s2 * .45, .03); b.rotation.x = s2 * -.7; legs.push(l); }));
  [-1, 1].forEach(s2 => { const a = box(g, .08, 1.2, .08, K, 1.6, 2.3, s2 * .3, .02); a.rotation.z = -.5; a.rotation.x = s2 * .3; box(g, .25, .25, .12, 0xffffff, 1.7, 1.7, s2 * .55, .05); box(g, .12, .14, .1, 0x111111, 1.78, 1.7, s2 * .6, .03); });
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData.walk = (T) => legs.forEach((l, i) => l.rotation.z = Math.sin(T * 14 + i) * .35); return g;
}
function grassBlades(scene, n, x0, z0, w, d, h = 3, seed = 3) { const r = rng(seed); const ms = [M(0x4caf50), M(0x5bbf4a), M(0x3e9a43)]; for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.ConeGeometry(.12 + r() * .1, h * (.6 + r() * .7), 4), ms[i % 3]); b.position.set(x0 + r() * w, h * .4, z0 + r() * d); b.rotation.set((r() - .5) * .3, r() * 3, (r() - .5) * .3); scene.add(b); } }
function hoop(scene, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(g, .5, 12, .5, 0x777777, 0, 6, 0, .1); box(g, 5, 3.4, .3, 0xffffff, 0, 12, .8, .05); box(g, 2, 1.4, .32, 0xd6332f, 0, 11.6, .8, .02); const r = new THREE.Mesh(new THREE.TorusGeometry(.9, .1, 6, 20), M(0xff5a1f)); r.rotation.x = HALF; r.position.set(0, 10.8, 1.9); g.add(r); return g; }
function ballMesh(parent) { const b = new THREE.Mesh(new THREE.SphereGeometry(.6, 16, 12), M(0xff7f2a)); b.castShadow = true; parent.add(b); return b; }
function ringFX(scene, col = 0xffe14d) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .16, 6, 26), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, fog: false })); m.visible = false; scene.add(m); return (T, t0, x, y, z, s = 1, flat = false) => { const u = (T - t0) / .5; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(x, y, z); m.rotation.x = flat ? HALF : 0; m.scale.setScalar((1 + u * 4) * s); m.material.opacity = .9 * (1 - u); }; }
// zig-zag lightning between two points, visible t0..t0+d
function boltFX(scene, n = 9, col = 0xfff27a) { const segs = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: col, fog: false })); m.visible = false; scene.add(m); segs.push(m); } return (T, t0, a, b, w = .25, d = .45) => { const on = T > t0 && T < t0 + d; let prev = a.clone(); for (let i = 0; i < n; i++) { const m = segs[i]; m.visible = on; if (!on) continue; const u = (i + 1) / n; const p = a.clone().lerp(b, u); if (i < n - 1) { const j = Math.sin(T * 61 + i * 7.3) * a.distanceTo(b) * .08; p.x += j; p.y += Math.cos(T * 53 + i * 5.1) * a.distanceTo(b) * .08; } const mid = prev.clone().add(p).multiplyScalar(.5); m.position.copy(mid); const len = prev.distanceTo(p); m.scale.set(w, w, len); m.lookAt(p); prev = p; } }; }
function sparks(scene, n = 30, cols = [0xfff27a, 0xffffff, 0xffb02e]) { const r = rng(11); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.25, 0), new THREE.MeshBasicMaterial({ color: cols[i % 3], fog: false })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 14, (r() - .2) * 14, (r() - .5) * 14) }); } return (t, o, s = 1) => ps.forEach(p => { p.m.visible = t > 0 && t < .8; if (!p.m.visible) return; p.m.position.set(o.x + p.v.x * t * s, o.y + (p.v.y * t - 9 * t * t) * s, o.z + p.v.z * t * s); p.m.scale.setScalar(s * (1 - t)); }); }
function splashFX(scene, n = 30) { const r = rng(5); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.35, 0), new THREE.MeshStandardMaterial({ color: 0x8fd8ff, transparent: true, opacity: .85 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 10, 6 + r() * 10, (r() - .5) * 10) }); } return (t, o) => ps.forEach(p => { p.m.visible = t > 0 && t < 1.3; if (!p.m.visible) return; p.m.position.set(o.x + p.v.x * t, Math.max(0, o.y + p.v.y * t - 14 * t * t), o.z + p.v.z * t); }); }
function crowdRow(scene, n, x0, dx, z, ry, f = 'happy', seed = 0, dz = 1.6, y = 0) { const a = []; for (let i = 0; i < n; i++) { const c = townie(f, i + seed); c.g.position.set(x0 + i * dx, y, z + (i % 2) * dz); c.g.rotation.y = ry; scene.add(c.g); a.push(c); } return a; }

// ---------- sets ----------
// race track along x: dirt z -8..8, rails at z ±9, grandstand behind (z -16..-30), infield grass z > 9
function raceTrack(o = {}) {
  const sh = makeShell({ sky: 0x8fd0ff, fog: o.fog ?? [160, 520], shadowSize: o.ss ?? 50 }); sh.camera.far = 900; sh.camera.updateProjectionMatrix(); const { scene } = sh;
  ground(scene, 0x5fb84f, 2000); patch(scene, 0, 0, 2000, 16, 0xc2905e);
  for (let x = -300; x < 300; x += 22) patch(scene, x + (o.seed ?? 0) % 7, -3 + ((x / 22) % 3) * 3, 8, .3, 0xa87a4c, .03);
  const rail = (z) => { box(scene, 2000, .3, .3, 0xffffff, 0, 2.2, z, .05); box(scene, 2000, .3, .3, 0xffffff, 0, 1.2, z, .05); for (let x = -260; x < 260; x += 6) box(scene, .3, 2.3, .3, 0xffffff, x, 1.15, z, .04); };
  rail(-9); if (o.nearRail !== false) rail(9);
  const crowd = [];
  if (o.stand !== false) {
    const gx = o.gx ?? 0, W = o.gw ?? 80;
    for (let i = 0; i < 5; i++) box(scene, W, 1.4 + i * 1.6, 2.6, i % 2 ? 0xd8d2c4 : 0xc8c0b0, gx, (1.4 + i * 1.6) / 2, -15 - i * 2.6, .05);
    box(scene, W, 13, 1, 0x2f7bd8, gx, 6.5, -28.5, .05);
    [-W / 2 + 1, -W / 6, W / 6, W / 2 - 1].forEach(x => box(scene, .5, 14, .5, 0xffffff, gx + x, 7, -14.5, .05));
    box(scene, W + 2, .6, 16, 0xd6332f, gx, 14.3, -21.5, .05);
    for (let i = 0; i < 16; i++) box(scene, W / 16 - .2, 1.2, .3, i % 2 ? 0xffffff : 0xd6332f, gx - W / 2 + (i + .5) * W / 16, 13.6, -13.6, .02);
    const sg = sign('RACE DAY', 18, 3.4, '#ffd23a', '#d6332f'); sg.position.set(gx, 16.6, -14); scene.add(sg);
    if (o.crowd !== false) { const r = rng(o.seed ?? 3); for (let row = 0; row < 4; row++) for (let i = 0; i < (o.crowdN ?? 11); i++) { const c = townie(o.face ?? 'happy', i * 3 + row * 7 + (o.seed ?? 0)); c.g.scale.setScalar(.85); c.g.position.set(gx - W / 2 + 4 + i * ((W - 8) / ((o.crowdN ?? 11) - 1)) + (r() - .5) * 1.5, 1.4 + row * 1.6, -15.5 - row * 2.6); scene.add(c.g); crowd.push(c); } }
  }
  if (o.town !== false) { const r = rng(9); for (let i = 0; i < 30; i++) building(scene, -260 + i * 18, -70 - r() * 20, 14, 14 + r() * 22, 14, COLS[i % 8]); }
  if (o.infield !== false) for (let i = -6; i < 7; i++) tree(scene, i * 34 + 10, 60, 0x3fae6a, 1.4);
  return { sh, scene, crowd };
}
function finishPost(scene, x) { const g = new THREE.Group(); g.position.x = x; scene.add(g); [-9.5, 9.5].forEach(z => box(g, .6, 12, .6, 0xffffff, 0, 6, z, .1)); const s = sign('FINISH', 19, 2.6, '#111111', '#ffffff'); s.position.set(0, 11.5, 0); s.rotation.y = HALF; g.add(s); const s2 = s.clone(); s2.rotation.y = -HALF; g.add(s2); const ck = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 16), new THREE.MeshStandardMaterial({ map: (() => { const t = canvasTex(32, 256, (g2) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 2; i++) { g2.fillStyle = (i + j) % 2 ? '#fff' : '#111'; g2.fillRect(i * 16, j * 16, 16, 16); } }); return t; })() })); ck.rotation.x = -HALF; ck.position.set(0, .05, 0); g.add(ck); return g; }
function waterPit(scene, x) { const g = new THREE.Group(); g.position.x = x; scene.add(g); box(g, 2, 2.4, 16, 0x2f8f3a, -2, 1.2, 0, .5); const w = new THREE.Mesh(new THREE.PlaneGeometry(7, 16), M(0x3fa9f5, { roughness: .15, metalness: .1 })); w.rotation.x = -HALF; w.position.set(2.5, .06, 0); g.add(w); return g; }
function startGate(scene, x) { const g = new THREE.Group(); g.position.x = x; scene.add(g); const doors = []; for (let i = 0; i < 6; i++) { const z = -6.5 + i * 2.6; box(g, 5, .5, .4, 0x2f7bd8, 0, 7.2, z - 1.3, .05); box(g, .4, 7.4, .4, 0x2f7bd8, 2.5, 3.7, z - 1.3, .05); box(g, .4, 7.4, .4, 0x2f7bd8, -2.5, 3.7, z - 1.3, .05); const d = new THREE.Group(); d.position.set(2.6, 0, z - 1.2); g.add(d); box(d, .2, 4.5, 2.3, 0xf2c230, 0, 3, 1.15, .05); doors.push(d); const n = sign(String(i + 1), 1.2, 1.2, '#ffffff', '#111111', { border: '#111111' }); n.position.set(2.75, 6, z); n.rotation.y = HALF; g.add(n); } box(g, .4, 7.4, .4, 0x2f7bd8, 2.5, 3.7, 9.1, .05); box(g, 5, .5, 16.5, 0x2f7bd8, 0, 7.6, 0.6, .05); g.userData.open = k => doors.forEach(d => d.rotation.y = -k * 1.5); return g; }
function winStage(scene, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(g, 16, 2, 10, 0xffd23a, 0, 1, 0, .1); box(g, 16.2, .3, 10.2, 0xffffff, 0, 2.1, 0, .05); for (let i = 0; i < 3; i++) box(g, 5, .6, 1.1, 0xbfbfbf, 0, .3 + i * .6, 5.6 + (2 - i) * 1.0, .05); const s = sign("WINNER'S STAGE", 14, 2.4, '#d6332f', '#ffd23a'); s.position.set(0, 10, -4.5); g.add(s); [-6.8, 6.8].forEach(xx => box(g, .5, 11, .5, 0x777777, xx, 5.5, -4.6, .05)); box(g, 3, 1.6, 3, 0xffffff, 4, 2.9, -1.5, .1); g.userData.top = 2.25; return g; }
function park(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [90, 320], shadowSize: o.ss ?? 30 }); const { scene } = sh;
  ground(scene, 0x67bf55, 1200); patch(scene, 0, 0, 400, 7, 0xd8c7a0);
  const r = rng(o.seed ?? 4); for (let i = 0; i < 12; i++) tree(scene, -60 + i * 11 + r() * 4, -16 - r() * 8, [0x3fae6a, 0x5bbf4a, 0xf0a030][i % 3], 1 + r() * .3);
  for (let i = 0; i < 12; i++) building(scene, -90 + i * 16, -60, 13, 14 + r() * 14, 12, COLS[i % 8]);
  bench(scene, -8, -5.5); lamp(scene, 6, -5); return { sh, scene };
}
function court() {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [90, 320], shadowSize: 30 }); const { scene } = sh;
  ground(scene, 0x67bf55, 1200); patch(scene, 0, 0, 40, 26, 0x2f7bd8); patch(scene, 0, 0, 30, 18, 0xe8823a, .03); patch(scene, 0, 0, .3, 18, 0xffffff, .04); patch(scene, 12, 0, 6, 8, 0xd6332f, .035);
  hoop(scene, 16, 0, -HALF); for (let i = 0; i < 10; i++) building(scene, -80 + i * 17, -50, 14, 16 + (i % 3) * 8, 12, COLS[i % 8]);
  box(scene, 60, 5, .2, M(0x888888, { wireframe: true }), 0, 2.5, -14, .01);
  return { sh, scene };
}

function hamster() {
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body); const OR = 0xf0a24a, WH = 0xfff4e2, PK = 0xff9fb2;
  box(body, 3.2, 2.6, 3.4, OR, 0, 1.9, 0, .7); box(body, 2.2, 1.9, .3, WH, 0, 1.7, 1.62, .4);
  const head = new THREE.Group(); head.position.set(0, 3.0, 1.2); body.add(head);
  box(head, 2.6, 2.1, 2.1, OR, 0, .4, 0, .6); box(head, 1.6, .9, .4, WH, 0, -.05, 1.0, .3);
  const cheeks = [-1, 1].map(s => { const c = box(head, 1.0, 1.0, 1.0, WH, s * 1.05, -.05, .5, .4); return c; });
  [-1, 1].forEach(s => { const e = box(head, .8, .8, .3, OR, s * .85, 1.65, -.3, .2); box(e, .5, .5, .1, PK, 0, 0, .15, .1); });
  const eyes = [-1, 1].map(s => { const e = box(head, .42, .52, .12, 0x111111, s * .55, .75, 1.06, .1); box(e, .14, .14, .05, 0xffffff, .08, .12, .07, .03); return e; });
  box(head, .38, .28, .2, PK, 0, .32, 1.17, .1);
  const jaw = new THREE.Group(); jaw.position.set(0, -.25, .9); head.add(jaw); box(jaw, 1.0, .35, .5, 0x7a2b2b, 0, -.1, 0, .12); box(jaw, .38, .3, .1, 0xffffff, 0, .12, .28, .03);
  const feet = [[-1, 1.2], [1, 1.2], [-1, -1.1], [1, -1.1]].map(([x, z]) => box(body, .8, .6, .9, PK, x * 1.05, .3, z, .25));
  const paws = [-1, 1].map(s => box(body, .6, .7, .5, PK, s * .65, 2.0, 1.85, .2));
  const tail = box(body, .4, .4, .4, OR, 0, 1.3, -1.8, .15);
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.userData = { body, head, cheeks, jaw, feet, paws, eyes };
  return g;
}
function hamAnim(h, T, o = {}) { const u = h.userData; const ch = o.chew ? Math.abs(Math.sin(T * 14)) : 0; u.jaw.position.y = -.25 - ch * .35 - (o.open ?? 0) * .5; u.cheeks.forEach(c => c.scale.setScalar(1 + (o.puff ?? 0) * .7 + ch * .1)); u.body.position.y = o.hop ? Math.abs(Math.sin(T * 8)) * .4 : Math.sin(T * 3) * .05; u.head.rotation.x = o.nod ? Math.sin(T * 9) * .15 : 0; u.head.rotation.z = o.tilt ?? 0; u.feet.forEach((f, i) => { f.position.y = .3 + (o.run ? Math.max(0, Math.sin(T * 16 + i * 1.6)) * .5 : 0); }); u.paws.forEach((p, i) => { p.position.y = 2.0 + (o.paw ? Math.sin(T * 12 + i * 3) * .3 : 0); }); u.eyes.forEach(e => e.scale.y = o.angry ? .55 : 1); }


// ======================= SHOTS =======================
export const TOTAL = 68.1;

// 1 HOOK – flash-forward: giant Lulu towers over the grandstand, tiny horses race past her feet
S(0, 1.64, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 1, face: 'shock' }); const c = lulu('shock'); c.g.scale.setScalar(GIANT); c.g.position.set(0, 0, 2); scene.add(c.g);
  const hs = [0, 1, 2].map(i => { const h = horse([0xa0622d, 0xffffff, 0x2b2b2b][i], 0x222222, false); h.position.set(-30 + i * 6, 0, 6 - i * 4); scene.add(h); h.userData.seat(jockey(i), LUL); return h; });
  return { ...sh, update(T) {
    shockPose(c, T); c.head.rotation.x = .25; hs.forEach((h, i) => { h.position.x = -24 + i * 5 + T * 22; h.userData.gallop(T + i); }); crowd.forEach((p, i) => { idlePose(p, T + i); p.armL.rotation.z = -2.5; p.armR.rotation.z = 2.5; });
    const u = ease(seg(T, 0, 1.64)); look(sh.camera, lerp(16, 10, u), 4, lerp(62, 56, u), 0, lerp(17, 16, u), 0, .12, T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'GIANT JOCKEY?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0 };
  } };
});
// 2 …turned into a giant… – side view: giant Lulu stomps across the track, the ground shakes, crowd screams
S(1.64, 3.08, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 2, face: 'shock' }); const c = lulu('shock'); c.g.scale.setScalar(GIANT); c.g.rotation.y = HALF; scene.add(c.g); const ds = dustSystem(scene, 20, 0xc2905e);
  return { ...sh, update(T) {
    const x = -14 + (T - 1.64) * 9; c.g.position.set(x, 0, 0); stompPose(c, T); c.head.rotation.y = -.6; crowd.forEach((p, i) => { idlePose(p, T + i); p.armL.rotation.z = -2.5; p.armR.rotation.z = 2.5; });
    const st = [1.75, 2.35, 2.95]; let sk = 0; st.forEach(s => sk += shake(T, s, .5, .35)); ds(((T - 1.75) % .6), x + 3, 0);
    look(sh.camera, x + 4, 14, 70, x, 16, 0, sk, T); sh.focus(x, 0, 0);
    return { popups: P(T, 1.71, 'A GIANT!', '#ff5fa2', .13, true, .9).concat(P(T, 2.62, 'WAIT...', '#ffffff', .13, true)), punch: T > 2.6 ? 2.62 : 1.75 };
  } };
});
// 3 …who the horse shakes hands with! – Thunder lifts a hoof toward something off-screen, a big "?" glows
S(3.08, 4.52, () => {
  const { sh, scene } = raceTrack({ seed: 3, crowd: false }); const h = horse(0x6b3f22); h.position.set(0, 0, 0); h.rotation.y = .5; scene.add(h);
  const q = sign('?', 4, 4, '#6a3fa0', '#ffd23a'); q.position.set(9, 4, 4); q.rotation.y = -.4; scene.add(q);
  return { ...sh, update(T) {
    h.userData.stand(T); h.userData.hoof(easeOut(seg(T, 3.3, 3.9))); q.rotation.y = -.4 + Math.sin(T * 6) * .2; q.position.y = 4 + Math.sin(T * 4) * .3;
    const u = ease(seg(T, 3.08, 4.52)); look(sh.camera, lerp(4, 8, u), 5.5, lerp(20, 16, u), 4, 5, 1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 3.38, 'THE HORSE?!', '#ffd23a', .13, true), punch: 3.38, vignette: .4 };
  } };
});
// 4 In a town where you swap sizes… – aerial over the racetrack and the town
S(4.52, 6.43, () => {
  const { sh, scene } = raceTrack({ seed: 4, ss: 90 }); const hs = [0, 1, 2, 3].map(i => { const h = horse([0x6b3f22, 0xffffff, 0x2b2b2b, 0xa0622d][i], 0x222222, i !== 2); h.position.set(0, 0, -5 + i * 3.4); scene.add(h); h.userData.seat(jockey(i + 2), LUL); return h; });
  return { ...sh, update(T) {
    hs.forEach((h, i) => { h.position.x = -30 + (T - 4.52) * 16 + i * 2.5; h.userData.gallop(T + i * .3); });
    const u = ease(seg(T, 4.52, 6.43)); look(sh.camera, lerp(-60, -40, u), lerp(80, 55, u), lerp(90, 70, u), -10, 4, -5, 0, T); sh.focus(-10, 0, 0);
    return { popups: P(T, 4.52, 'IN A TOWN WHERE...', '#ffffff', .13, true, .73).concat(P(T, 5.25, 'YOU SWAP SIZES...', '#ffd23a', .13, true)), punch: T > 5.2 ? 5.25 : 4.55 };
  } };
});
// 5 …with the last person you shake hands with – close-up: two hands shake… ZAP sparks
S(6.43, 7.67, () => {
  const { sh, scene } = park({ seed: 5 }); const a = lulu('happy'), b = mailman('happy'); a.g.position.set(-1.6, 0, 0); a.g.rotation.y = HALF; b.g.position.set(1.6, 0, .9); b.g.rotation.y = -HALF; scene.add(a.g, b.g); const bt = boltFX(scene); const sp = sparks(scene, 30); const rg = ringFX(scene);
  return { ...sh, update(T) {
    shakePose(a, T, 0); shakePose(b, T, 0); [a, b].forEach(c => { c.armR.rotation.x = -1.4 + Math.sin(T * 14) * .2; });
    const hp = V(0, 3.0, .45); bt(T, 6.88, hp.clone().add(V(-1, 3, 0)), hp, .2, .5); sp(T - 6.88, hp, .6); rg(T, 6.88, hp.x, hp.y, hp.z + .5, .5);
    look(sh.camera, .6, 4.2, 10, 0, 3.4, .4, shake(T, 6.88, .2, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 6.69, 'SHAKE HANDS = SWAP!', '#ffd23a', .13, true), punch: 6.88, flash: T > 6.88 && T < 7.0 ? .5 : 0, flashColor: '255,240,120' };
  } };
});
// 6 The mailman shakes hands with a baby… ZAP – now he sits in the stroller and the baby carries the mail
S(7.67, 10.62, () => {
  const { sh, scene } = park({ seed: 6 }); const st = stroller(scene); st.position.set(1.5, 0, 0); const m = mailman('happy'); scene.add(m.g); const bb = babyC('happy'); scene.add(bb.g); const bag = box(bb.hips, .5, 1.3, 1.5, 0x8a5a35, 1.15, .8, .2, .1); const rg = ringFX(scene); const sp = sparks(scene, 30);
  return { ...sh, update(T) {
    const z = 8.92; const k = growK(T, z, .45, 0, 1);
    const ms = lerp(1, .36, k), bs = lerp(.36, 1, k); m.g.scale.setScalar(ms); bb.g.scale.setScalar(bs); bag.visible = T > z;
    if (T < z) { m.g.position.set(-2.8, 0, 0); m.g.rotation.y = HALF; idlePose(m, T); m.hips.rotation.x = .35; m.armR.rotation.x = -1.2 + Math.sin(T * 14) * .15; bb.g.position.set(1.6, 1.6, 0); bb.g.rotation.y = -HALF; sitPose(bb); bb.armR.rotation.x = -1.4; }
    else { m.g.position.set(1.6, 1.7, 0); m.g.rotation.y = -HALF; sitPose(m); m.setFace('shock'); m.armL.rotation.z = -2.4; m.armR.rotation.z = 2.4; bb.g.position.set(-2.6, 0, 1.2); bb.g.rotation.y = .4; bb.setFace('grin'); if (T > 9.5) wavePose(bb, T); else idlePose(bb, T); }
    rg(T, z, 0, 2.5, 0, .8); sp(T - z, V(0, 2.5, 0), .7);
    const b = T > z; if (!b) look(sh.camera, -.5, 4.5, 15, -.5, 3, 0, 0, T); else look(sh.camera, lerp(2, 0, seg(T, z, 10.62)), 4.2, 14, -.4, 2.8, .5, shake(T, z, .3, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 7.84, 'THE MAILMAN...', '#7fb8ff', .13, true, 1.08).concat(P(T, z, 'ZAP!', '#ffd23a', .13, true, .95)).concat(P(T, 9.87, 'STUCK IN THE STROLLER!', '#ff5fa2', .13, true)), punch: T > 9.8 ? 9.87 : z, flash: T > z && T < z + .1 ? .5 : 0, flashColor: '255,240,120' };
  } };
});
// 7 The mayor greets an ant… ZAP – the ant is huge, the tiny mayor is lost in the grass
S(10.62, 13.01, () => {
  const { sh, scene } = park({ seed: 7 }); const m = mayor('happy'); scene.add(m.g); const a = ant(scene, .12); grassBlades(scene, 160, -6, -3, 12, 4.6, 3.2); grassBlades(scene, 50, .5, 1.6, 5, 3, 3.2, 8); grassBlades(scene, 40, -6, 1.6, 3.6, 3, 3.2, 9); const rg = ringFX(scene); const sp = sparks(scene, 30);
  return { ...sh, update(T) {
    const z = 11.34; const k = growK(T, z, .45, 0, 1); m.g.scale.setScalar(lerp(1, .16, k)); a.scale.setScalar(lerp(.12, 2.6, k)); a.userData.walk(T);
    m.g.position.set(-1.5, 0, 2); m.g.rotation.y = HALF; a.position.set(1.3, 0, 2); a.rotation.y = Math.PI;
    if (T < z) { idlePose(m, T); m.hips.rotation.x = .6; m.armR.rotation.x = -1.1; } else { wavePose(m, T); m.setFace('shock'); }
    rg(T, z, 0, .6, 2, .5); sp(T - z, V(0, .8, 2), .5);
    const b = T > 12.1; if (!b) look(sh.camera, lerp(-1, 1, seg(T, 10.62, 12.1)), lerp(4.5, 6, seg(T, 10.62, 12.1)), 17, 0, 2.8, 2, shake(T, z, .25, .4), T); else look(sh.camera, -1.2, 1.0, 5.6, -1.5, .7, 2, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 10.75, 'THE MAYOR + AN ANT', '#c9b6ff', .13, true, 1.35).concat(P(T, 12.1, 'LOST IN THE GRASS!', '#3dd16b', .13, true)), punch: b ? 12.1 : z, flash: T > z && T < z + .1 ? .5 : 0, flashColor: '255,240,120' };
  } };
});
// 8 And the tallest basketball player? He never shakes hands! – fans reach out, he hides his hands and shakes his head
S(13.01, 15.80, () => {
  const { sh, scene } = court(); const c = baller('calm'); c.g.scale.setScalar(1.5); c.g.position.set(0, 0, 0); scene.add(c.g); const fans = [0, 1, 2].map(i => { const f = townie('grin', i + 4); f.g.position.set([-4.5, 4.5, -3.5][i], 0, [1.5, 1.5, -3][i]); f.g.rotation.y = [HALF, -HALF, HALF * .6][i]; scene.add(f.g); return f; }); const ball = ballMesh(scene);
  return { ...sh, update(T) {
    fans.forEach((f, i) => { idlePose(f, T + i); f.armR.rotation.x = -1.5 + Math.sin(T * 6 + i) * .1; });
    if (T < 14.46) { idlePose(c, T); c.armR.rotation.z = .3; ball.position.set(Math.sin(T * 6) * .1 + 2.7, 1 + Math.abs(Math.sin(T * 7)) * 3.5, .8); } else { noPose(c, T); c.setFace('angry'); ball.position.set(0, 1.2 + Math.abs(Math.sin(T * 9)) * 2, -2.5); }
    const b = T > 14.46; if (!b) look(sh.camera, lerp(8, 5, seg(T, 13.01, 14.46)), 5, 17, 0, 6, 0, 0, T); else look(sh.camera, -3, 9, 11, 0, 9, 0, shake(T, 14.46, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 13.44, 'THE TALLEST PLAYER?', '#ff7f2a', .13, true, 1.0).concat(P(T, 14.46, 'NEVER SHAKES HANDS!', '#ff2d55', .13, true)), punch: b ? 14.46 : 13.44 };
  } };
});
// 9 Lulu is the smallest jockey in town – tiny Lulu next to the big horse Thunder, waving
S(15.80, 17.93, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 9, nearRail: false }); const h = horse(); h.position.set(2.5, 0, 2); h.rotation.y = -.3; scene.add(h); const c = lulu('happy'); c.g.scale.setScalar(LUL); c.g.position.set(-2.2, 0, 4); c.g.rotation.y = .3; scene.add(c.g);
  return { ...sh, update(T) {
    h.userData.stand(T); wavePose(c, T); crowd.forEach((p, i) => idlePose(p, T + i));
    const u = ease(seg(T, 15.8, 17.93)); look(sh.camera, lerp(-2, -4, u), lerp(3.6, 4.4, u), lerp(19, 21, u), 0, lerp(4, 4.6, u), 2, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 15.8, 'LULU', '#ff5fa2', .13, true, .64).concat(P(T, 16.46, 'SMALLEST JOCKEY!', '#ffd23a', .13, true)), punch: T > 16.4 ? 16.46 : 15.8 };
  } };
});
// 10 Today is the big horse race with her horse Thunder – Lulu rides Thunder past the cheering grandstand
S(17.93, 20.39, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 10 }); const h = horse(); scene.add(h); const c = lulu('grin'); h.userData.seat(c, LUL); const cf = confettiSystem(scene, 40, V(0, 14, -14));
  return { ...sh, update(T) {
    const x = -16 + (T - 17.93) * 10; h.position.set(x, 0, 2); h.userData.gallop(T, .7); ridePose(c, T); crowd.forEach((p, i) => cheerPose(p, T + i * .4)); cf((T - 18) % 2.4);
    look(sh.camera, x + 10, 6, 22, x + 1, 6, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 18.33, 'BIG HORSE RACE!', '#ffd23a', .13, true, 1.34).concat(P(T, 19.67, 'THUNDER!', '#4fc3ff', .13, true)), punch: T > 19.6 ? 19.67 : 18.33 };
  } };
});
// 11 Then Brutus… – the giant wrestler stomps in, every step shakes the ground, jockeys jump
S(20.39, 22.62, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 11, face: 'shock', nearRail: false }); const b = brutus('angry'); b.g.scale.setScalar(BRU); scene.add(b.g); const js = [0, 1].map(i => { const j = jockey(i + 3, 'shock'); j.g.scale.setScalar(LUL); j.g.position.set(-3 + i * 6, 0, 6); j.g.rotation.y = Math.PI; scene.add(j.g); return j; }); const ds = dustSystem(scene, 20, 0xc2905e);
  return { ...sh, update(T) {
    const z = -2 + (T - 20.39) * 2.2; b.g.position.set(0, 0, z); stompPose(b, T); const steps = [20.6, 21.2, 21.8, 22.4]; let sk = 0, jy = 0; steps.forEach(s => { sk += shake(T, s, .45, .3); jy += hop(T, s, .3, .8); });
    js.forEach((j, i) => { j.g.position.y = jy; shockPose(j, T); }); crowd.forEach((p, i) => idlePose(p, T + i)); ds((T - 20.6) % .6, 0, z + 1);
    look(sh.camera, 2, 2.2, z + 16, 0, 7, z, sk, T); sh.focus(0, 0, z);
    return { popups: P(T, 20.72, 'BRUTUS!', '#ff2d55', .13, true), punch: 20.72, vignette: .35 };
  } };
});
// 12 …the biggest wrest– wrestler in the world, wants to shake her hand – low angle behind tiny Lulu, Brutus holds out a huge hand
S(22.62, 25.05, () => {
  const { sh, scene } = raceTrack({ seed: 12, nearRail: false }); const b = brutus('grin'); b.g.scale.setScalar(BRU); b.g.position.set(0, 0, -1); scene.add(b.g); const c = lulu('shock'); c.g.scale.setScalar(LUL); c.g.position.set(-1.6, 0, 4); c.g.rotation.y = Math.PI * .85; scene.add(c.g);
  return { ...sh, update(T) {
    idlePose(b, T); b.armR.rotation.x = -lerp(.2, 1.0, ease(seg(T, 23.9, 24.5))); b.hips.rotation.x = lerp(0, .25, ease(seg(T, 23.9, 24.5))); idlePose(c, T, .2); c.head.rotation.x = -.5;
    const u = ease(seg(T, 22.62, 25.05)); look(sh.camera, lerp(4.5, 3.5, u), 1.4, lerp(15, 13, u), -.5, lerp(7, 6.2, u), 0, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 22.62, 'BIGGEST WRESTLER!', '#ff2d55', .13, true, 1.58).concat(P(T, 24.2, 'SHAKE HANDS?', '#ffd23a', .13, true)), punch: T > 24.1 ? 24.2 : 22.7 };
  } };
});
// 13 She says yes… ZAP! – side view: tiny hand meets giant hand, lightning
S(25.05, 26.75, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 13, face: 'shock', nearRail: false }); const b = brutus('grin'); b.g.scale.setScalar(BRU); b.g.position.set(2.4, 0, 1.2); b.g.rotation.y = -HALF; scene.add(b.g); const c = lulu('determined'); c.g.scale.setScalar(LUL); c.g.position.set(-1.8, 0, 0); c.g.rotation.y = HALF; scene.add(c.g);
  const bt = boltFX(scene); const sp = sparks(scene, 40); const rg = ringFX(scene); const rg2 = ringFX(scene);
  return { ...sh, update(T) {
    const z = 26.1; idlePose(b, T); b.hips.rotation.x = .25; b.armL.rotation.x = -.75; idlePose(c, T, .2); c.armR.rotation.x = -lerp(.3, 2.35, ease(seg(T, 25.2, 25.9))); if (T > z) { c.setFace('shock'); b.setFace('shock'); }
    const hp = V(-.6, 3.3, -.95); bt(T, z, hp.clone().add(V(0, 9, 0)), hp, .3, .55); sp(T - z, hp, 1); rg(T, z, hp.x, hp.y, hp.z, 1); rg2(T, z + .15, hp.x, hp.y, hp.z, 1.6);
    look(sh.camera, -10, 5, 21, .4, 4.8, 0, shake(T, z, .5, .5), T); sh.focus(0, 0, 0); crowd.forEach((p, i) => idlePose(p, T + i));
    return { popups: P(T, 25.38, 'YES...', '#ffffff', .13, true, .72).concat(P(T, z, 'ZAP!', '#ffd23a', .13, true)), punch: T > z - .05 ? z : 25.38, flash: T > z && T < z + .14 ? .7 : 0, flashColor: '255,240,120' };
  } };
});
// 14 Now Lulu is taller than the grandstand – she grows and grows, camera pulls back and up
S(26.75, 29.40, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 14, face: 'shock' }); const c = lulu('shock'); c.g.position.set(0, 0, 3); scene.add(c.g);
  return { ...sh, update(T) {
    const s = growK(T, 26.75, 1.1, LUL * 1.6, GIANT); c.g.scale.setScalar(s); if (T > 27.9) { c.setFace('grin'); cheerPose(c, T * .6); c.hips.position.y = 2; } else shockPose(c, T); crowd.forEach((p, i) => { idlePose(p, T + i); p.armR.rotation.z = 2.6; p.head.rotation.x = -.5; });
    const u = ease(seg(T, 26.75, 28.4)); look(sh.camera, s * 3.2, 2 + s * 2.2, 8 + s * 11.5, 0, s * 3.1, -1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 27.44, 'TALLER THAN THE STANDS!', '#ff5fa2', .13, true), punch: 27.44, speed: T < 27.9 ? .5 : 0 };
  } };
});
// 15 …and Brutus is as small as a teacup! – the tiny wrestler stands in a teacup on the rail, furious
S(29.40, 30.56, () => {
  const { sh, scene } = raceTrack({ seed: 15 }); const cup = teacup(scene, .8); cup.position.set(0, 0, 4); cup.userData.tea.visible = false; const b = brutus('angry'); b.g.scale.setScalar(.3); b.g.position.set(0, .3, 4); scene.add(b.g);
  return { ...sh, update(T) {
    yellPose(b, T); const u = ease(seg(T, 29.4, 30.56)); look(sh.camera, lerp(1.5, .5, u), 2.9, lerp(8, 6.4, u), 0, 1.7, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 29.84, 'TEACUP SIZE!', '#4fc3ff', .13, true), punch: 29.84 };
  } };
});
// 16 CTA 1 – Comment "BIG"… – giant Lulu bends down and points right at the viewer
S(30.56, 32.85, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 16 }); const c = lulu('grin'); c.g.scale.setScalar(GIANT); c.g.position.set(0, 0, -2); scene.add(c.g);
  return { ...sh, update(T) {
    pointPose(c, T); c.hips.rotation.x = .2; crowd.forEach((p, i) => cheerPose(p, T + i * .3));
    const u = ease(seg(T, 30.56, 32.85)); look(sh.camera, lerp(5, 2, u), 22, lerp(52, 46, u), 0, 20, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 30.56, 'SWAP WITH A GIANT?', '#ffd23a', .13, true), cta: { kind: 'comment', t0: 30.6, text: 'COMMENT "BIG"', sub: 'would you swap with a giant?' }, punch: 30.6 };
  } };
});
// 17 The race starts! – the starting gates fly open, horses burst out
S(32.85, 34.03, () => {
  const { sh, scene } = raceTrack({ seed: 17, stand: false }); const gt = startGate(scene, 0); const hs = [0, 1, 2, 3, 4, 5].map(i => { const h = horse(i === 2 ? 0x6b3f22 : [0xffffff, 0x2b2b2b, 0, 0xa0622d, 0x8a8a8a, 0xd9b38c][i], 0x222222, i === 2); h.position.set(0, 0, -7.8 + i * 2.6); scene.add(h); if (i !== 2) h.userData.seat(jockey(i), LUL); else { const b = brutus('shock'); h.userData.seat(b, TINY); } return h; });
  return { ...sh, update(T) {
    const t0 = 32.98; gt.userData.open(ease(seg(T, t0, t0 + .25))); hs.forEach((h, i) => { const tt = Math.max(0, T - t0 - .1); h.position.x = -.3 + tt * tt * 8 + tt * 8 * (1 + (i % 3) * .08); if (T > t0) h.userData.gallop(T + i * .4); else h.userData.stand(T); });
    look(sh.camera, 22, 5, 16, 4, 4, 0, shake(T, t0, .35, .4), T); sh.focus(4, 0, 0);
    return { popups: P(T, t0, 'THE RACE STARTS!', '#3dd16b', .13, true), punch: t0, flash: T > t0 && T < t0 + .1 ? .4 : 0 };
  } };
});
// 18 Tiny Brutus has to ride Thunder – tracking side shot: Thunder flies down the track with a tiny wrestler on top
S(34.03, 35.74, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 18 }); const h = horse(); scene.add(h); const b = brutus('shock'); h.userData.seat(b, TINY); const o = [0, 1].map(i => { const h2 = horse([0xffffff, 0x2b2b2b][i], 0x222222, false); scene.add(h2); h2.userData.seat(jockey(i + 1), LUL); return h2; });
  return { ...sh, update(T) {
    const x = (T - 34.03) * 30; h.position.set(x, 0, 2); h.userData.gallop(T); flailPose(b, T); b.g.rotation.x = 0; o.forEach((h2, i) => { h2.position.set(x - 5 - i * 4, 0, -3 - i * 3); h2.userData.gallop(T + i); }); crowd.forEach((p, i) => cheerPose(p, T + i * .3));
    look(sh.camera, x + 3, 9.5, 11, x + .5, 7, 2, .08, T); sh.focus(x, 0, 0);
    return { popups: P(T, 34.03, 'TINY BRUTUS!', '#ff2d55', .13, true), punch: 34.05, speed: .6 };
  } };
});
// 19 …holds on like a fly on a rocket – close on Brutus gripping the mane, his body flapping in the wind
S(35.74, 37.31, () => {
  const { sh, scene } = raceTrack({ seed: 19, crowd: false }); const h = horse(); scene.add(h); const b = brutus('shock'); const U = h.userData; U.body.add(b.g); b.g.scale.setScalar(.34); b.g.rotation.order = 'YXZ';
  return { ...sh, update(T) {
    const x = (T - 35.74) * 32; h.position.set(x, 0, 0); U.gallop(T); b.g.position.set(.9, 7.5, 0); b.g.rotation.set(1.25 + Math.sin(T * 25) * .15, HALF, 0); resetPose(b); b.armL.rotation.x = b.armR.rotation.x = -2.9; b.legL.rotation.x = Math.sin(T * 30) * .6; b.legR.rotation.x = -Math.sin(T * 30) * .6;
    look(sh.camera, x + .6, 9.2, 7.2, x + 1.2, 7.7, 0, .1, T); sh.focus(x, 0, 0);
    return { popups: P(T, 35.87, 'FLY ON A ROCKET!', '#4fc3ff', .13, true), punch: 35.87, speed: .9 };
  } };
});
// 20 Giant Lulu runs beside the track – wide: she jogs in the infield, horses tiny at her feet
S(37.31, 39.21, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 20, ss: 80, infield: false }); const c = lulu('determined'); c.g.scale.setScalar(GIANT); c.g.rotation.y = HALF; scene.add(c.g); const hs = [0, 1, 2].map(i => { const h = horse(i ? [0xffffff, 0x2b2b2b][i - 1] : 0x6b3f22, 0x222222, !i); scene.add(h); if (i) h.userData.seat(jockey(i), LUL); else h.userData.seat(brutus('shock'), TINY); return h; });
  return { ...sh, update(T) {
    const x = (T - 37.31) * 24; c.g.position.set(x - 2, 0, 18); runPose(c, T * 6); hs.forEach((h, i) => { h.position.set(x + 4 - i * 6, 0, 2 - i * 3.5); h.userData.gallop(T + i); }); crowd.forEach((p, i) => cheerPose(p, T + i * .3));
    let sk = 0; [37.5, 38.0, 38.5, 39.0].forEach(s => sk += shake(T, s, .25, .25));
    look(sh.camera, x + 2, 16, 92, x, 15, 4, sk, T); sh.focus(x, 0, 6);
    return { popups: P(T, 37.64, 'GIANT LULU!', '#ff5fa2', .13, true), punch: 37.64 };
  } };
});
// 21 Thunder jumps the water pit – Thunder leaps the hedge and water, splash
S(39.21, 40.49, () => {
  const { sh, scene } = raceTrack({ seed: 21 }); waterPit(scene, 10); const h = horse(); scene.add(h); const b = brutus('shock'); h.userData.seat(b, TINY); const spl = splashFX(scene, 30);
  return { ...sh, update(T) {
    const x = -6 + (T - 39.21) * 20; const y = hop(T, 39.55, .75, 5); h.position.set(x, y, 0); h.rotation.z = y > 0 ? .25 - seg(T, 39.55, 40.3) * .5 : 0; h.userData.gallop(T, y > 0 ? .3 : 1); ridePose(b, T); spl(T - 40.25, V(15, 0, 0));
    look(sh.camera, 12, 4, 20, x + 2, 5, 0, shake(T, 40.25, .3, .3), T); sh.focus(10, 0, 0);
    return { popups: P(T, 39.97, 'WATER PIT!', '#4fc3ff', .13, true), punch: 39.97 };
  } };
});
// 22 Brutus flies into the air… – the tiny wrestler is flung off, tumbling high over the track
S(40.49, 41.79, () => {
  const { sh, scene } = raceTrack({ seed: 22 }); const h = horse(); scene.add(h); const b = brutus('shock'); scene.add(b.g); b.g.scale.setScalar(TINY * 2.2);
  return { ...sh, update(T) {
    const u = seg(T, 40.49, 41.79); h.position.set(-8 + u * 20, 0, 0); h.userData.gallop(T); const bx = -4 + u * 10, by = 8 + u * 18; b.g.position.set(bx, by, 2); b.g.rotation.z = T * 9; b.g.rotation.x = T * 4; flailPose(b, T);
    look(sh.camera, bx - 2, by - 5, 18, bx, by, 2, .08, T); sh.focus(bx, 0, 0);
    return { popups: P(T, 40.92, 'BRUTUS FLIES!', '#ff2d55', .13, true), punch: 40.92, speed: .6 };
  } };
});
// 23 …and Lulu catches him with two fingers! – giant Lulu reaches out, pinch – caught
S(41.79, 43.80, () => {
  const { sh, scene } = raceTrack({ seed: 23, infield: false }); const c = lulu('shock'); c.g.scale.setScalar(GIANT); c.g.position.set(0, 0, 14); c.g.rotation.y = -.5; scene.add(c.g);
  const fingers = [-.22, .22].map(x => box(c.armR, .26, .7, .26, SKINS.tan, x, -2.05, .3, .1)); const b = brutus('shock'); scene.add(b.g); b.g.scale.setScalar(TINY * 1.4); const rg = ringFX(scene, 0xffffff);
  return { ...sh, update(T) {
    const t0 = 42.4; idlePose(c, T, .1); c.armR.rotation.x = -1.45; c.armR.rotation.z = -.15; fingers.forEach((f, i) => f.rotation.z = (i ? -1 : 1) * (T > t0 ? .05 : .35)); if (T > t0) c.setFace('grin');
    c.g.updateMatrixWorld(true); const hp = c.armR.localToWorld(V(0, -2.35, .3));
    if (T < t0) { const u = seg(T, 41.79, t0); b.g.position.set(lerp(hp.x - 14, hp.x, u), lerp(hp.y + 4, hp.y - .8, u) + Math.sin(u * Math.PI) * 5, lerp(hp.z + 6, hp.z, u)); b.g.rotation.z = T * 8; flailPose(b, T); } else { b.g.position.set(hp.x, hp.y - .9, hp.z); b.g.rotation.set(0, -.5, 0); flailPose(b, T * .6); b.armL.rotation.z = -2.8; b.armR.rotation.z = 2.8; }
    rg(T, t0, hp.x, hp.y, hp.z, .5);
    look(sh.camera, hp.x + 6, hp.y + 1, hp.z + 20, hp.x - 2, hp.y + 1, hp.z, shake(T, t0, .3, .3), T); sh.focus(hp.x, 0, hp.z);
    return { popups: P(T, 42.85, 'TWO FINGERS!', '#3dd16b', .13, true), punch: T > t0 ? 42.85 : 41.9 };
  } };
});
// 24 CTA 2 – Follow now… – orbit around giant Lulu running with Brutus pinched in her fingers
S(43.80, 46.19, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 24, infield: false }); const c = lulu('grin'); c.g.scale.setScalar(GIANT); c.g.rotation.y = HALF; scene.add(c.g); const b = brutus('shock'); c.armR.add(b.g); b.g.scale.setScalar(TINY * 1.4 / GIANT); [-.22, .22].forEach(x => box(c.armR, .26, .7, .26, SKINS.tan, x, -2.05, .3, .1));
  return { ...sh, update(T) {
    const x = (T - 43.8) * 10; c.g.position.set(x, 0, 18); runPose(c, T * 4, .6); c.armR.rotation.x = -1.45; c.armR.rotation.z = 0; b.g.position.set(0, -2.55, .3); b.g.rotation.set(1.45, 0, 0); flailPose(b, T);
    crowd.forEach((p, i) => cheerPose(p, T + i * .3));
    const a = lerp(1.0, .1, seg(T, 43.8, 46.19)); look(sh.camera, x + Math.sin(a) * 52, 26, 18 + Math.cos(a) * 52, x + 1, 22, 18, 0, T); sh.focus(x, 0, 18);
    return { popups: P(T, 43.8, 'FOLLOW NOW!', '#ffd23a', .13, true), cta: { kind: 'follow', t0: 43.85, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 43.85 };
  } };
});
// 25 The finish line is close – Thunder (riderless) gallops toward the FINISH banner, rival horse beside
S(46.19, 47.39, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 25, gx: 60 }); finishPost(scene, 60); const h = horse(); scene.add(h); const r2 = horse(0xffffff, 0x222222, false); scene.add(r2); r2.userData.seat(jockey(1), LUL);
  return { ...sh, update(T) {
    const x = 20 + (T - 46.19) * 16; h.position.set(x, 0, 2); r2.position.set(x - 1, 0, -2.5); h.userData.gallop(T); r2.userData.gallop(T + .5); crowd.forEach((p, i) => cheerPose(p, T + i * .3));
    look(sh.camera, x - 10, 6, 5, x + 25, 7, 0, .06, T); sh.focus(x + 10, 0, 0);
    return { popups: P(T, 46.33, 'FINISH LINE!', '#ffffff', .13, true), punch: 46.33, speed: .5 };
  } };
});
// 26 Brutus yells: "Shake my hand again!" – over-the-shoulder: tiny Brutus pinched in the giant fingers, yelling up at Lulu's face
S(47.39, 49.38, () => {
  const { sh, scene } = raceTrack({ seed: 26, infield: false }); const c = lulu('shock'); c.g.scale.setScalar(GIANT); c.g.position.set(0, 0, 14); scene.add(c.g); [-.22, .22].forEach(x => box(c.armR, .26, .7, .26, SKINS.tan, x, -2.05, .3, .1)); const b = brutus('angry'); scene.add(b.g); b.g.scale.setScalar(.34);
  return { ...sh, update(T) {
    idlePose(c, T, .1); c.armR.rotation.x = -1.45; c.armR.rotation.z = -.15; c.head.rotation.x = .35;
    c.g.updateMatrixWorld(true); const hp = c.armR.localToWorld(V(0, -2.35, .3)); const fp = c.head.localToWorld(V(0, .7, .6));
    b.g.position.set(hp.x, hp.y - 1.0, hp.z); b.g.rotation.set(0, Math.PI, 0); yellPose(b, T); b.head.rotation.x = -.5; if (T > 48.09) b.setFace('shock');
    const u = ease(seg(T, 47.39, 49.38)); look(sh.camera, hp.x + lerp(3.5, 2.5, u), hp.y + .2, hp.z + lerp(6.5, 5, u), lerp(hp.x, fp.x, .45), lerp(hp.y, fp.y, .5), lerp(hp.z, fp.z, .4), 0, T); sh.focus(0, 0, 14);
    return { popups: P(T, 48.09, 'SHAKE MY HAND AGAIN!', '#ff2d55', .13, true), punch: 48.09 };
  } };
});
// 27 ZAP! Lulu drops back into the saddle – she shrinks out of the sky onto galloping Thunder
S(49.38, 51.48, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 27 }); const h = horse(); scene.add(h); const c = lulu('shock'); scene.add(c.g); const bt = boltFX(scene); const sp = sparks(scene, 40); const rg = ringFX(scene);
  return { ...sh, update(T) {
    const x = (T - 49.38) * 14; h.position.set(x, 0, 2); h.userData.gallop(T); const land = 50.75; crowd.forEach((p, i) => cheerPose(p, T + i * .3));
    if (T < land) { const s = growK(T, 49.38, .5, 2.2, LUL); c.g.scale.setScalar(s); const u = seg(T, 49.6, land); c.g.parent !== scene && scene.add(c.g); c.g.position.set(x + .3, lerp(22, 7, easeIn(u)), 2); c.g.rotation.y = HALF; flailPose(c, T); }
    else { if (c.g.parent === scene) { h.userData.seat(c, LUL); c.setFace('grin'); } ridePose(c, T); }
    const hp = V(x, 20, 2); bt(T, 49.38, hp.clone().add(V(0, 12, 0)), hp, .4, .5); sp(T - 49.38, hp, 1.2); rg(T, land, x + .3, 7, 2, .7);
    look(sh.camera, x + 6, 9, 24, x + 1, lerp(16, 7, seg(T, 49.4, land)), 2, shake(T, land, .3, .3), T); sh.focus(x, 0, 0);
    return { popups: P(T, 49.38, 'ZAP!', '#ffd23a', .13, true, 1.3).concat(P(T, land, 'BACK IN THE SADDLE!', '#ff5fa2', .13, true)), punch: T > land - .05 ? land : 49.38, flash: T > 49.38 && T < 49.5 ? .6 : 0, flashColor: '255,240,120' };
  } };
});
// 28 Brutus grows huge behind her – rear view: giant Brutus stomps behind the galloping horses
S(51.48, 53.12, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 28, ss: 80 }); const h = horse(); scene.add(h); const c = lulu('grin'); h.userData.seat(c, LUL); const b = brutus('grin'); b.g.rotation.y = HALF; scene.add(b.g);
  return { ...sh, update(T) {
    const x = (T - 51.48) * 18; h.position.set(x, 0, 2); h.userData.gallop(T); ridePose(c, T); b.g.scale.setScalar(growK(T, 51.6, .7, 1.2, GIANT)); b.g.position.set(x - 12, 0, -1); runPose(b, T * 5, .8); crowd.forEach((p, i) => cheerPose(p, T + i * .3));
    let sk = 0; [52.3, 52.8].forEach(s => sk += shake(T, s, .3, .3));
    look(sh.camera, x + 18, 8, 26, x - 6, lerp(6, 16, seg(T, 51.5, 52.4)), 0, sk, T); sh.focus(x, 0, 0);
    return { popups: P(T, 51.77, 'BRUTUS GROWS!', '#ff2d55', .13, true), punch: 51.77, speed: .4 };
  } };
});
// 29 …and Thunder wins by one nose! – photo-finish side view at the line, confetti
S(53.12, 55.06, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 29, nearRail: false }); finishPost(scene, 0); const h = horse(); scene.add(h); const c = lulu('grin'); h.userData.seat(c, LUL); const r2 = horse(0xffffff, 0x222222, false); scene.add(r2); r2.userData.seat(jockey(1, 'shock'), LUL); const cf = confettiSystem(scene, 60, V(0, 14, 0));
  return { ...sh, update(T) {
    const t0 = 54.03; const k = T < t0 ? 1 : Math.max(.08, 1 - (T - t0) * 2.5); const x = (T - t0) * 12 * k + (T < t0 ? 0 : 0); const hx = T < t0 ? (T - t0) * 12 : (1 - Math.exp(-(T - t0) * 3)) * 4; h.position.set(hx, 0, 2.6); r2.position.set(hx - .9, 0, -2.6); h.userData.gallop(T, T < t0 ? 1 : .4); r2.userData.gallop(T + .5, T < t0 ? 1 : .4);
    if (T > t0) { cheerPose(c, T); c.hips.position.y = 2; } else ridePose(c, T); crowd.forEach((p, i) => cheerPose(p, T + i * .3)); if (T > t0) cf(T - t0);
    const b = T > t0; if (!b) look(sh.camera, 0, 8, 32, 0, 6, 0, 0, T); else look(sh.camera, 4, 7, 24, 3, 6, 0, shake(T, t0, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 53.61, 'BY ONE NOSE!', '#ffd23a', .13, true), punch: T > t0 ? t0 : 53.61, flash: T > t0 && T < t0 + .1 ? .5 : 0 };
  } };
});
// 30 But then… Thunder walks to the winner's stage – quiet, vignette, the horse climbs the podium
S(55.06, 57.57, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 30, nearRail: false }); const st = winStage(scene, 0, 4); const h = horse(); scene.add(h); const c = lulu('happy'); c.g.scale.setScalar(LUL); c.g.position.set(-8, 0, 12); c.g.rotation.y = .6; scene.add(c.g);
  return { ...sh, update(T) {
    const u = seg(T, 55.06, 57.57); h.position.set(lerp(-12, -2, u), u > .7 ? 2.25 * seg(u, .7, .85) : 0, 4); h.userData.walk(T); idlePose(c, T); crowd.forEach((p, i) => idlePose(p, T + i));
    look(sh.camera, lerp(10, 6, u), 7, lerp(30, 26, u), -2, 5, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 55.06, 'BUT THEN...', '#ffffff', .13, true, 1.45).concat(P(T, 56.59, "WINNER'S STAGE", '#ffd23a', .13, true)), punch: T > 56.5 ? 56.59 : 55.1, vignette: .5 };
  } };
});
// 31 …and shakes hooves with a hamster – Thunder lifts a hoof, a little hamster on the podium holds up its paw… ZAP
S(57.57, 59.41, () => {
  const { sh, scene } = raceTrack({ seed: 31, nearRail: false }); const st = winStage(scene, 0, 4); const h = horse(); h.position.set(-3, 2.25, 4); scene.add(h); const hm = hamster(); hm.scale.setScalar(.6); hm.position.set(4, 3.7, 2.5); hm.rotation.y = -HALF - .3; scene.add(hm); const bt = boltFX(scene); const sp = sparks(scene, 40);
  return { ...sh, update(T) {
    const z = 59.06; h.userData.stand(T); h.userData.hoof(ease(seg(T, 57.7, 58.3))); hamAnim(hm, T, { paw: T < z, nod: true }); hm.userData.paws[0].position.y = 2.0 + seg(T, 57.9, 58.4) * .8;
    const hp = V(2.6, 5.6, 3); bt(T, z, hp.clone().add(V(0, 10, 0)), hp, .3, .4); sp(T - z, hp, 1);
    const u = ease(seg(T, 57.57, 59.41)); look(sh.camera, lerp(3, 2, u), 8, lerp(25, 22, u), 1, 5.4, 3, shake(T, z, .4, .3), T); sh.focus(0, 0, 4);
    return { popups: P(T, 57.67, 'SHAKES HOOVES...', '#ffffff', .13, true, .82).concat(P(T, 58.49, 'WITH A HAMSTER!', '#ff8fab', .13, true)), punch: T > z ? z : 58.49, flash: T > z && T < z + .12 ? .6 : 0, flashColor: '255,240,120', vignette: .35 };
  } };
});
// 32 Now the hamster is as big as a horse – the hamster balloons up on the stage, crowd gasps
S(59.41, 61.31, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 32, face: 'shock', nearRail: false }); const st = winStage(scene, 0, 4); const hm = hamster(); hm.position.set(1, 2.25, 4); hm.rotation.y = -.3; scene.add(hm); const c = lulu('shock'); c.g.scale.setScalar(LUL); c.g.position.set(-9, 0, 12); c.g.rotation.y = .6; scene.add(c.g);
  return { ...sh, update(T) { hm.scale.setScalar(growK(T, 59.41, .6, .45, 2.1)); hamAnim(hm, T, { hop: T > 60.1, puff: .3 }); shockPose(c, T); crowd.forEach((p, i) => { idlePose(p, T + i); p.armL.rotation.z = -2.5; p.armR.rotation.z = 2.5; });
    const u = ease(seg(T, 59.41, 61.31)); look(sh.camera, lerp(4, 7, u), lerp(6, 9, u), lerp(24, 30, u), 0, 7, 4, shake(T, 59.5, .3, .4), T); sh.focus(0, 0, 4);
    return { popups: P(T, 59.74, 'HAMSTER = HORSE!', '#ff8fab', .13, true), punch: 59.74 };
  } };
});
// 33 …and Thunder fits in a teacup! – tiny Thunder stands in a teacup, neighing
S(61.31, 62.91, () => {
  const { sh, scene } = raceTrack({ seed: 33, nearRail: false }); const st = winStage(scene, 0, 4); const cup = teacup(scene, 1); cup.position.set(0, 2.25, 7); cup.userData.tea.visible = false; const h = horse(); h.scale.setScalar(.28); h.position.set(-.3, 2.55, 7); h.rotation.y = .5; scene.add(h);
  return { ...sh, update(T) {
    h.userData.stand(T); h.userData.neck.rotation.z = -.2 + Math.sin(T * 9) * .15; const u = ease(seg(T, 61.31, 62.91)); look(sh.camera, lerp(1.5, .6, u), 5.6, lerp(14, 12.4, u), 0, 4.2, 7, 0, T); sh.focus(0, 0, 7);
    return { popups: P(T, 61.54, 'THUNDER IN A TEACUP!', '#4fc3ff', .13, true), punch: 61.54 };
  } };
});
// 34 Who would you shake hands with? Follow for part two! – Lulu rides the giant hamster down the track, giant Brutus waves, confetti, end card
S(62.91, 68.1, () => {
  const { sh, scene, crowd } = raceTrack({ seed: 34, ss: 70 }); const hm = hamster(); hm.scale.setScalar(2.1); hm.rotation.y = HALF; scene.add(hm); const c = lulu('grin'); c.g.scale.setScalar(LUL / 2.1 * 1.7); hm.add(c.g); c.g.position.set(0, 2.75, -.7); const b = brutus('grin'); b.g.scale.setScalar(GIANT); b.g.position.set(-18, 0, -5); b.g.rotation.y = .5; scene.add(b.g);
  const cf = confettiSystem(scene, 60, V(0, 16, 0));
  return { ...sh, update(T) {
    const x = -4 + (T - 62.91) * 4; hm.position.set(x, 0, 3); hamAnim(hm, T, { run: true }); ridePose(c, T); c.armL.rotation.x = -.6; c.armR.rotation.z = 2.6; c.armR.rotation.x = 0; wavePose(b, T * .7); crowd.forEach((p, i) => cheerPose(p, T + i * .3)); cf((T - 63) % 2.6);
    const u = seg(T, 62.91, 68.1); look(sh.camera, lerp(10, 4, u), lerp(12, 15, u), lerp(56, 62, u), x - 6, 13, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 62.91, 'WHO WOULD YOU SHAKE?', '#ffd23a', .13, true, 1.29).concat(P(T, 64.2, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.0)), endcard: T - 65.1, punch: T > 64.1 ? 64.2 : 62.95 };
  } };
});
