// RC54 – In a town where every hiccup makes you bounce ten meters high (mailman on the roof, kids skip the stairs, grandpa drinks soda to fly; shy librarian Theo eats a super spicy taco at the big city parade – HIC! – bounces off the dragon float, kicks the big drum, lands on the giant duck balloon, it pops, he flies toward the mayor's stage; the mayor has hiccups too, Theo lands on his head, the mayor screams, hiccups gone – Theo becomes the official Hiccup Doctor; twist: now Theo's hiccups won't stop). Timed to rc54/words.json (voice atempo 1.08)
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
// parabolic hop: height h, starting at t0, lasting dur
function hop(T, t0, dur, h) { if (T < t0 || T > t0 + dur) return 0; const u = (T - t0) / dur; return h * 4 * u * (1 - u); }

// ---------- characters ----------
function theo(f = 'happy') {
  const c = makeChar({ skin: SKINS.light, shirt: 0xf4efe0, sleeve: 0xf4efe0, vest: 0x3a7d5c, pants: 0x6d4c41, hair: 'side', hairColor: 0xc0502a, face: f, shoes: 0x5a3825 });
  [-.3, .3].forEach(x => { const r = new THREE.Mesh(new THREE.TorusGeometry(.2, .045, 6, 16), M(0x7a4a20)); r.position.set(x, .86, .69); c.head.add(r); });
  box(c.head, .2, .05, .05, 0x7a4a20, 0, .88, .69, .01);
  box(c.hips, .6, .25, .12, 0xe8322c, 0, 1.88, .55, .04); // bow tie
  return c;
}
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % COLS.length], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function mayor(f = 'happy') { const c = makeChar({ skin: SKINS.tan, shirt: 0x6a3fa0, sleeve: 0x6a3fa0, vest: 0x6a3fa0, tie: 0xffd23a, pants: 0x3a2a5a, hair: 'tophat', face: f, mustache: true }); const s = box(c.hips, .45, 2.4, 1.1, 0xffd23a, 0, 1.0, 0, .05); s.rotation.z = .6; c.hat = []; c.head.children.forEach(m => { if (m.isMesh && m.position.y > 1.3 && m.material && m.material.color && m.material.color.getHex() === 0x111111) c.hat.push(m); }); return c; }
function crushHat(m, k) { m.hat.forEach(h => { if (h.userData.y0 === undefined) h.userData.y0 = h.position.y; if (h.userData.y0 > 1.5) { h.scale.y = k ? .3 : 1; h.position.y = k ? 1.6 : h.userData.y0; } }); }
function mailman(f = 'happy') { const c = makeChar({ skin: SKINS.brown, shirt: 0x7fb8ff, pants: 0x23314d, hair: 'cap', capColor: 0x23314d, face: f }); const bag = box(c.hips, .5, 1.3, 1.5, 0x8a5a35, 1.15, .8, .2, .1); return c; }
function grandpa(f = 'grin') { return makeChar({ skin: SKINS.pale, shirt: 0xc8a165, sleeve: 0xc8a165, pants: 0x5a5a5a, hair: 'bald', face: f, mustache: true, shoes: 0x5a3825 }); }
function vendor(f = 'grin') { const c = makeChar({ skin: SKINS.brown, shirt: 0xffffff, pants: 0x2b2b2b, hair: 'default', hairColor: 0x111111, face: f, mustache: true }); box(c.head, 1.5, .6, 1.5, 0xe8322c, 0, 1.6, 0, .2); return c; }
function drummer(f = 'determined', i = 0) { const c = makeChar({ skin: Object.values(SKINS)[(i + 2) % 5], shirt: 0xd6332f, sleeve: 0xd6332f, pants: 0xffffff, hair: 'default', face: f, shoes: 0x111111 }); box(c.head, 1.2, 1.4, 1.2, 0x23314d, 0, 2.0, 0, .1); box(c.head, 1.25, .2, 1.25, 0xffd23a, 0, 1.4, 0, .05); box(c.head, .35, .5, .35, 0xffffff, 0, 2.9, 0, .1); [-.5, .5].forEach(x => box(c.hips, .12, 2, .1, 0xffffff, x * .7, 1, .55, .02)); return c; }

// ---------- poses ----------
function flailPose(c, T) { resetPose(c); c.armL.rotation.z = -2.3 - Math.sin(T * 20) * .5; c.armR.rotation.z = 2.3 + Math.sin(T * 20) * .5; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }
function fallPose(c, T) { resetPose(c); c.armL.rotation.z = -2.8 + Math.sin(T * 9) * .15; c.armR.rotation.z = 2.8 - Math.sin(T * 9) * .15; c.legL.rotation.x = .3; c.legR.rotation.x = -.2; c.head.rotation.x = .4; }
function sitPose(c, T) { resetPose(c); c.hips.position.y = 2.3; c.legL.rotation.x = c.legR.rotation.x = -HALF; c.legL.rotation.z = .15; c.legR.rotation.z = -.15; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55; c.armR.rotation.z = -.1 + Math.sin(T * 8) * .05; }
function hicPose(c, k) { resetPose(c); c.armL.rotation.z = -.6 * k; c.armR.rotation.z = .6 * k; c.legL.rotation.x = -.5 * k; c.legR.rotation.x = .3 * k; c.head.rotation.x = -.25 * k; }
function readPose(c, T) { idlePose(c, T, .2); c.armL.rotation.x = c.armR.rotation.x = -1.2; c.armL.rotation.z = .35; c.armR.rotation.z = -.35; c.head.rotation.x = .35; }
function drumPose(c, T) { resetPose(c); const s = Math.sin(T * 14); c.armL.rotation.x = -1.1 - s * .5; c.armR.rotation.x = -1.1 + s * .5; c.legL.rotation.x = Math.max(0, s) * .5; c.legR.rotation.x = Math.max(0, -s) * .5; c.hips.position.y = 2 + Math.abs(s) * .15; }
function speechPose(c, T) { idlePose(c, T, .3); c.armR.rotation.z = 1.6 + Math.sin(T * 5) * .4; c.armL.rotation.z = -.4; }

// ---------- props ----------
function book(parent, col = 0xe94b3c) { const g = new THREE.Group(); parent.add(g); box(g, 1.2, 1.6, .3, col, 0, 0, 0, .05); box(g, 1.05, 1.5, .32, 0xfffbe8, .08, 0, 0, .02); return g; }
function taco(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .9, 18, 1, true, 0, Math.PI), M(0xf2c230, { side: THREE.DoubleSide })); sh.rotation.z = HALF; sh.rotation.y = HALF; sh.castShadow = true; g.add(sh); box(g, .85, .3, 1.5, 0x3fae6a, 0, .3, 0, .1); box(g, .7, .25, 1.3, 0xe8322c, 0, .45, .05, .1); [-.3, 0, .3].forEach(z => box(g, .2, .3, .2, 0xff2d00, 0, .65, z, .05)); return g; }
function soda(parent) { const g = new THREE.Group(); parent.add(g); const c = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .95, 14), M(0xe8322c, { metalness: .4, roughness: .3 })); c.castShadow = true; g.add(c); box(g, .66, .2, .66, 0xffffff, 0, 0, 0, .05); return g; }
function ringFX(scene, col = 0xffffff) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .14, 6, 26), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, fog: false })); m.rotation.x = HALF; m.visible = false; scene.add(m); return (T, t0, x, y, z, s = 1) => { const u = (T - t0) / .5; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.set(x, y, z); m.scale.setScalar((1 + u * 4) * s); m.material.opacity = .9 * (1 - u); }; }
function puffs(scene, n = 10, col = 0xffffff) { const ps = []; const r = rng(n * 3); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.35, 0), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .8, fog: false })); m.visible = false; scene.add(m); ps.push({ m, a: r() * 6.28, d: r() }); } return (T, x, y, z, on = 1) => ps.forEach(({ m, a, d }) => { m.visible = on > 0; if (!on) return; const u = (T * 1.2 + d) % 1; m.position.set(x + Math.cos(a) * u * 1.5, y + u * 2.5, z + Math.sin(a) * u * 1.5); m.scale.setScalar((.5 + u) * on); m.material.opacity = .8 * (1 - u); }); }
function shards(scene, n = 40, cols = [0xffd71a, 0xff8c1a, 0xffffff]) { const r = rng(17); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.9, .2, .7), M(cols[i % cols.length])); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 30, (r() - .2) * 24, (r() - .5) * 30), s: V(r() * 9, r() * 9, r() * 9) }); } return (t, o) => ps.forEach(p => { p.m.visible = t > 0 && t < 2.5; if (!p.m.visible) return; p.m.position.set(o.x + p.v.x * t, o.y + p.v.y * t - 12 * t * t, o.z + p.v.z * t); p.m.rotation.set(p.s.x * t, p.s.y * t, p.s.z * t); }); }
function duckBalloon(parent, s = 2.4) { const g = new THREE.Group(); parent.add(g); const d = new THREE.Group(); d.scale.setScalar(s); g.add(d); const Y = M(0xffd71a, { roughness: .3 }); box(d, 4, 2.4, 6, Y, 0, 1.2, 0, .9); box(d, 2, 1.3, 2, Y, 0, 2.6, -2.6, .6); box(d, 2.8, 2.6, 2.6, Y, 0, 3.6, 2.2, .9); box(d, 1.6, .6, 1.4, 0xff8c1a, 0, 3.2, 3.9, .25); [-.8, .8].forEach(x => { box(d, .55, .55, .2, 0xffffff, x, 4.3, 3.5, .1); box(d, .3, .3, .1, 0x111111, x, 4.3, 3.62, .05); }); [-1.6, 1.6].forEach(x => [-2, 2].forEach(z => box(g, .06, 40, .06, 0xffffff, x * s * .8, -20, z * s * .8, .01))); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData.d = d; g.userData.top = 4.9 * s; return g; }
function dragonFloat(parent) {
  const g = new THREE.Group(); parent.add(g); const G = 0x2fbf5a;
  box(g, 16, 2.2, 7, 0xffd23a, 0, 1.6, 0, .2); box(g, 16.2, .5, 7.2, 0xe8322c, 0, 2.6, 0, .1);
  [-5.5, 5.5].forEach(x => [-3.2, 3.2].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .6, 16), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(x, 1, z); g.add(w); }));
  box(g, 9, 3.4, 4, G, -1.5, 4.5, 0, .9); for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.4, 4), M(0xffd23a)); sp.position.set(-5 + i * 1.8, 6.6, 0); g.add(sp); }
  const tail = box(g, 4, 1.2, 1.4, G, -7.6, 4.2, 0, .4); tail.rotation.z = .4;
  const neck = box(g, 1.8, 5, 1.8, G, 3.6, 7.6, 0, .5); neck.rotation.z = -.35;
  const head = new THREE.Group(); head.position.set(5.2, 10.4, 0); g.add(head); box(head, 3.6, 2.2, 2.4, G, .6, 0, 0, .6); box(head, 1.4, .3, 2.0, 0xffffff, 2.1, -.9, 0, .05);
  [-1, 1].forEach(s => { box(head, .7, .8, .2, 0xffffff, .2, .7, s * 1.2, .1); box(head, .35, .45, .22, 0x111111, .35, .7, s * 1.25, .05); const h = new THREE.Mesh(new THREE.ConeGeometry(.35, 1.2, 6), M(0xfff3c4)); h.position.set(-.6, 1.5, s * .7); h.rotation.z = .4; head.add(h); });
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.15, .4, 4), M(0xffffff)); t.rotation.z = Math.PI; t.position.set(1.5 + i * .4, -.8, 1.05); head.add(t); }
  const wing = new THREE.Group(); wing.position.set(-1, 6, 0); g.add(wing); box(wing, 5, .3, 3, 0x1e9e4a, 0, 0, 0, .1);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData = { head, wing }; return g;
}
function bigDrum(parent) { const g = new THREE.Group(); parent.add(g); const d = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 1.3, 24), M(0xffffff)); d.rotation.x = HALF; d.castShadow = true; g.add(d); [-.68, .68].forEach(z => { const r = new THREE.Mesh(new THREE.TorusGeometry(1.7, .12, 6, 24), M(0xd6332f)); r.position.z = z; g.add(r); }); const st = box(g, .1, 3.2, .1, 0xffd23a, 0, 0, .7, .01); st.rotation.z = .6; return g; }
function stage(parent, x = 0, z = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, 22, 2.6, 11, 0xe8322c, 0, 1.3, 0, .1); box(g, 22.2, .3, 11.2, 0xffffff, 0, 2.7, 0, .05); for (let i = 0; i < 4; i++) box(g, 6, .5, 1.2, 0xbfbfbf, 0, .25 + i * .6, 6 + (3 - i) * 1.0 - 1.5, .05);
  [-10.5, 10.5].forEach(x2 => box(g, .5, 14, .5, 0x555555, x2, 7, -5, .05));
  const s = sign("MAYOR'S BIG SPEECH", 16, 2.6, '#6a3fa0', '#ffd23a'); s.position.set(0, 12, -5); g.add(s);
  const pod = new THREE.Group(); pod.position.set(0, 2.85, 1.2); g.add(pod); box(pod, 2.6, 3.4, 1.4, 0x8a5a35, 0, 1.7, 0, .1); box(pod, 2.8, .25, 1.8, 0x6d4c41, 0, 3.4, 0, .05); const ms = box(pod, .1, 1.3, .1, 0x333333, 0, 4.0, .4, .02); const mic = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), M(0x222222)); mic.position.set(0, 4.7, .5); pod.add(mic); g.userData.mic = mic;
  const st = sign('MAYOR', 2.0, .7, '#ffd23a', '#6a3fa0'); st.position.set(0, 2.2, .76); pod.add(st);
  for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.1, 3), M(COLS[i % 8])); f.rotation.x = Math.PI; f.position.set(-10 + i * 1.55, 10.2 - Math.sin(i / 13 * Math.PI) * 1.2, -4.8); g.add(f); }
  g.userData.pod = pod; g.userData.hideMic = () => { mic.visible = false; ms.visible = false; }; return g;
}
function crowdRow(scene, n, x0, dx, z, ry, f = 'happy', seed = 0, dz = 1.6) { const a = []; for (let i = 0; i < n; i++) { const c = townie(f, i + seed); c.g.position.set(x0 + i * dx, 0, z + (i % 2) * dz); c.g.rotation.y = ry; scene.add(c.g); a.push(c); } return a; }
function barrier(scene, x0, x1, z) { box(scene, x1 - x0, .35, .3, 0xffffff, (x0 + x1) / 2, 2.0, z, .05); box(scene, x1 - x0, .35, .3, 0xe8322c, (x0 + x1) / 2, 1.2, z, .05); for (let x = x0; x <= x1; x += 4) box(scene, .25, 2.2, .25, 0x888888, x, 1.1, z, .03); }

// ---------- sets ----------
function paradeTown(o = {}) {
  const sh = makeShell({ sky: 0x8fd0ff, fog: o.fog ?? [140, 480], shadowSize: o.ss ?? 50 }); sh.camera.far = 900; sh.camera.updateProjectionMatrix(); const { scene } = sh;
  ground(scene, 0x6fbf5a, 2000); patch(scene, 0, 0, 2000, 14, 0x5a606b); for (let x = -400; x < 400; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04);
  patch(scene, 0, -11, 2000, 8, 0xd8d2c4, .03); patch(scene, 0, 11, 2000, 8, 0xd8d2c4, .03);
  const r = rng(o.seed ?? 1);
  for (let i = 0; i < 40; i++) { const x = -300 + i * 15; building(scene, x, -34, 13, 12 + r() * 16, 12, COLS[i % 8]); if (o.front !== false) building(scene, x + 7, 46, 13, 10 + r() * 10, 12, COLS[(i + 3) % 8]); }
  if (o.bunting) for (let x = -120; x < 120; x += 30) { const n = 12; for (let i = 0; i < n; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.1, 3), M(COLS[(i + x / 30 + 8) % 8 | 0])); f.rotation.x = Math.PI; f.position.set(x, 15 - Math.sin(i / (n - 1) * Math.PI) * 1.4, -20 + i * 40 / (n - 1)); scene.add(f); } box(scene, .06, .06, 40, 0xffffff, x, 15, 0, .01); }
  return { sh, scene };
}
function streetSet(o = {}) { const r = paradeTown({ ...o, front: o.front ?? false }); return r; }
function libraryRoom() {
  const sh = makeShell({ sky: 0x2a2030, fog: null, shadowSize: 30, sun: 1.8, hemi: 1.3 }); const { scene } = sh;
  room(scene, 44, 34, 16, 0xe8d8b8, M(0x9a6b40, { roughness: .9 }));
  const r = rng(19); const BC = [0xe94b3c, 0x2f7bd8, 0x3fae6a, 0xf0b23a, 0x8e44ad, 0x16a085, 0xff7f50];
  const shelf = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(g, 10, 12, 2, 0x6d4c41, 0, 6, 0, .05); for (let s = 0; s < 5; s++) { box(g, 10, .3, 2.2, 0x5a3e30, 0, 1 + s * 2.4, .1, .03); let bx = -4.6; while (bx < 4.4) { const w = .35 + r() * .35, h = 1.3 + r() * .7; box(g, w, h, 1.4, BC[Math.floor(r() * 7)], bx + w / 2, 1.15 + s * 2.4 + h / 2, .4, .03); bx += w + .05; } } return g; };
  [-15, -4, 7].forEach(x => shelf(x, -15.5, 0)); shelf(-20.5, -4, HALF); shelf(20.5, -4, -HALF);
  const q = sign('QUIET PLEASE', 8, 2.2, '#2b2b2b', '#ffffff'); q.position.set(14, 11, -16.8); scene.add(q);
  const pl = new THREE.PointLight(0xfff0c8, 120, 60); pl.position.set(0, 14, 4); scene.add(pl);
  return { sh, scene };
}
function floats(scene, x0 = 0) { const dr = dragonFloat(scene); dr.position.set(x0, 0, 0); const du = duckBalloon(scene, 2.4); du.position.set(x0 - 30, 16, 0); du.rotation.y = HALF; const band = [0, 1, 2].map(i => { const c = drummer('determined', i); c.g.rotation.y = HALF; scene.add(c.g); const d = bigDrum(c.hips); d.position.set(0, 1.0, 1.6); d.rotation.y = HALF; return c; }); return { dr, du, band }; }

// ======================= SHOTS =======================
export const TOTAL = 67.4;

// 1 HOOK – flash-forward: Theo flailing high in the air right over the giant duck balloon
S(0, 1.56, () => {
  const { sh, scene } = paradeTown({ seed: 2 }); const du = duckBalloon(scene, 2.4); du.position.set(0, 10, 0); const c = theo('shock'); scene.add(c.g); crowdRow(scene, 8, -14, 4, -10, 0, 'shock', 1);
  return { ...sh, update(T) {
    const x = lerp(-5, 5, T / 1.56); c.g.position.set(x, 24 + Math.sin(T * 3) * .6, 1); c.g.rotation.y = .3; flailPose(c, T); du.rotation.y = Math.sin(T) * .05;
    look(sh.camera, x * .6 + 2, 17, 17, x * .8, 24, 0, .15, T); sh.focus(0, 10, 0);
    return { popups: P(T, .05, 'BOUNCING LIBRARIAN?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0, speed: .6 };
  } };
});
// 2 …over a giant parade balloon – wide side view: Theo arcs over the huge duck, crowd points up
S(1.56, 3.48, () => {
  const { sh, scene } = paradeTown({ seed: 3, front: false }); const du = duckBalloon(scene, 2.4); du.position.set(0, 10, 0); du.rotation.y = HALF; const c = theo('shock'); scene.add(c.g); const ppl = crowdRow(scene, 10, -20, 4.4, -10, 0, 'shock', 2);
  return { ...sh, update(T) {
    const u = seg(T, 1.56, 3.48); c.g.position.set(lerp(-16, 16, u), 18 + Math.sin(u * Math.PI) * 12, 0); c.g.rotation.z = -u * 3; flailPose(c, T); ppl.forEach((p, i) => { idlePose(p, T + i); p.armR.rotation.z = 2.7; p.head.rotation.x = -.5; });
    look(sh.camera, lerp(-6, 4, u), 12, 46, 0, 18, 0, 0, T); sh.focus(0, 10, 0);
    return { popups: P(T, 2.0, 'A GIANT PARADE BALLOON!', '#ffd23a', .13, true), punch: 2.0 };
  } };
});
// 3 …wait till you see whose head he lands on! – the mayor at his podium, a falling shadow grows over him
S(3.48, 5.69, () => {
  const { sh, scene } = paradeTown({ seed: 4 }); const st = stage(scene, 0, -2); const m = mayor('happy'); m.g.position.set(0, 2.85, -1.3); scene.add(m.g); const c = theo('shock'); scene.add(c.g);
  const shd = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .35 })); shd.rotation.x = -HALF; scene.add(shd);
  return { ...sh, update(T) {
    speechPose(m, T); const u = seg(T, 3.48, 5.69); const y = lerp(40, 15, easeIn(u)); c.g.position.set(0, y, -1.3); fallPose(c, T); shd.position.set(0, 9.3, -1.3); shd.scale.setScalar(.6 + u * 1.6);
    look(sh.camera, lerp(5, 3, u), lerp(9, 11, u), lerp(13, 15, u), 0, lerp(7, 9, u), -1.3, 0, T); sh.focus(0, 2, 0);
    return { popups: P(T, 3.63, 'WAIT...', '#ffffff', .13, true, .8).concat(P(T, 4.44, 'WHOSE HEAD?!', '#c9b6ff', .13, true)), punch: T > 4.4 ? 4.44 : 3.63, vignette: .45 };
  } };
});
// 4 In a town where every hiccup… – aerial over the parade street, floats rolling, bunting
S(5.69, 7.41, () => {
  const { sh, scene } = paradeTown({ seed: 5, ss: 90, bunting: true }); const fl = floats(scene, 0); crowdRow(scene, 14, -40, 6, -10, 0, 'happy', 3); crowdRow(scene, 14, -37, 6, 10, Math.PI, 'happy', 7);
  return { ...sh, update(T) {
    const x = (T - 5.69) * 4; fl.dr.position.x = x; fl.du.position.x = x - 30; fl.band.forEach((b, i) => { b.g.position.set(x - 14 - i * 4, 0, -3 + i * 3); drumPose(b, T + i); }); fl.dr.userData.head.rotation.z = Math.sin(T * 3) * .15;
    const u = ease(seg(T, 5.69, 7.41)); look(sh.camera, lerp(-50, -30, u), lerp(70, 45, u), lerp(80, 60, u), -10, 6, 0, 0, T); sh.focus(-10, 0, 0);
    return { popups: P(T, 5.74, 'IN A TOWN WHERE...', '#ffffff', .13, true, .95).concat(P(T, 6.67, 'EVERY HICCUP...', '#ffd23a', .13, true)), punch: T > 6.6 ? 6.67 : 5.74 };
  } };
});
// 5 …makes you bounce ten meters high! – a man hiccups and rockets straight up, camera whips up with him
S(7.41, 8.81, () => {
  const { sh, scene } = streetSet({ seed: 6 }); const c = townie('shock', 4); scene.add(c.g); const rg = ringFX(scene); crowdRow(scene, 6, -14, 5, -10, 0, 'shock', 5);
  return { ...sh, update(T) {
    const y = hop(T, 7.5, 2.6, 22); c.g.position.set(0, y, 2); if (y > 0) flailPose(c, T); else hicPose(c, 1); rg(T, 7.5, 0, .2, 2, 1.2);
    look(sh.camera, 0, 4 + y * .85, 16, 0, 3.5 + y, 0, shake(T, 7.5, .3, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 7.45, '10 METERS HIGH!', '#4fc3ff', .13, true), punch: 7.5, speed: T > 7.5 ? .5 : 0 };
  } };
});
// 6 The mailman hiccups and lands on a roof – side view: he bounces from the sidewalk onto a rooftop
S(8.81, 11.04, () => {
  const { sh, scene } = streetSet({ seed: 7 }); building(scene, 8, -6, 10, 12, 10, 0xe2725b); const c = mailman('shock'); scene.add(c.g); const rg = ringFX(scene); const lt = []; for (let i = 0; i < 5; i++) { const l = box(scene, .8, .1, .55, 0xffffff, 0, 0, 0, .02); lt.push(l); }
  return { ...sh, update(T) {
    const u = seg(T, 9.33, 10.52); const air = T > 9.33 && T < 10.52; const x = lerp(-4, 7, u); const y = T < 9.33 ? 0 : T < 10.52 ? lerp(0, 12.8, u) + Math.sin(u * Math.PI) * 9 : 12.8; c.g.position.set(x, y, 2); c.g.rotation.y = air ? HALF * .6 : (T >= 10.52 ? .3 : 0);
    if (T < 9.33) idlePose(c, T); else if (air) flailPose(c, T); else { resetPose(c); c.setFace('happy'); c.armL.rotation.z = -.3; c.armR.rotation.z = 2.6; }
    rg(T, 9.33, -4, .2, 2); lt.forEach((l, i) => { const t = T - 9.4 - i * .05; l.visible = t > 0; l.position.set(-4 + t * (2 + i), 3 + t * 6 - 6 * t * t, 2 + i * .3); l.rotation.set(t * 5, t * 3, 0); });
    const v = ease(seg(T, 8.81, 11.04)); look(sh.camera, lerp(-2, 3, v), lerp(6, 12, v), 26, lerp(-1, 5, v), lerp(4, 11, v), 0, shake(T, 10.52, .2, .3), T); sh.focus(2, 6, 0);
    return { popups: P(T, 9.0, 'THE MAILMAN...', '#7fb8ff', .13, true, 1.5).concat(P(T, 10.52, 'ON THE ROOF!', '#ffd23a', .13, true)), punch: T > 10.5 ? 10.52 : 9.33 };
  } };
});
// 7 Kids hiccup on purpose to skip the stairs – three kids bounce from the bottom step straight to the school door
S(11.04, 13.41, () => {
  const { sh, scene } = streetSet({ seed: 8 }); building(scene, 0, -24, 30, 18, 12, 0xf0b23a); for (let i = 0; i < 9; i++) box(scene, 10, .7, 1.2, 0xd8d2c4, 0, .35 + i * .7, -6 - i * 1.2 + 1.2, .03); box(scene, 10, 6.3, 4, 0xd8d2c4, 0, 3.15, -16, .03);
  const sg = sign('SCHOOL', 8, 1.8, '#2f7bd8', '#ffffff'); sg.position.set(0, 13, -17.9); scene.add(sg); box(scene, 4, 5, .3, 0x8a5a35, 0, 8.8, -17.9, .05);
  const kids = [0, 1, 2].map(i => { const k = townie('grin', i + 9); k.g.scale.setScalar(.7); scene.add(k.g); return k; }); const rg = ringFX(scene);
  return { ...sh, update(T) {
    kids.forEach((k, i) => { const t0 = 11.33 + i * .45; const u = seg(T, t0, t0 + 1.0); const x = -3 + i * 3; const z = lerp(4, -15, u); const y = (T < t0 ? 0 : lerp(0, 6.3, u)) + Math.sin(u * Math.PI) * 8; k.g.position.set(x, y, z); k.g.rotation.y = Math.PI; if (u > 0 && u < 1) flailPose(k, T + i); else if (u >= 1) cheerPose(k, T + i); else hicPose(k, 1); });
    rg(T, 11.33, -3, .2, 4, .7);
    const v = ease(seg(T, 11.04, 13.41)); look(sh.camera, lerp(16, 12, v), lerp(6, 11, v), lerp(12, 8, v), 0, lerp(4, 7, v), -6, 0, T); sh.focus(0, 3, -6);
    return { popups: P(T, 11.63, 'SKIP THE STAIRS!', '#3dd16b', .13, true), punch: 11.63 };
  } };
});
// 8 And Grandpa drinks soda just to fly! – grandpa chugs a can, burps a hiccup and soars over the trees
S(13.41, 15.93, () => {
  const { sh, scene } = streetSet({ seed: 9 }); for (let i = -3; i < 4; i++) tree(scene, i * 7, -14, 0x3fae6a, .9); bench(scene, 0, -6); const c = grandpa('grin'); scene.add(c.g); const can = soda(c.armR); can.position.set(0, -2.0, .4); const rg = ringFX(scene);
  return { ...sh, update(T) {
    const t0 = 14.96; const y = T < t0 ? 0 : 26 * easeOut(seg(T, t0, 15.93)); c.g.position.set(0, y, -2); c.g.rotation.y = 0;
    if (T < t0) { idlePose(c, T); const k = seg(T, 13.89, 14.4); c.armR.rotation.x = -lerp(.3, 2.6, k); c.head.rotation.x = -.5 * k; } else { cheerPose(c, T); c.setFace('happy'); }
    rg(T, t0, 0, .2, -2, 1.2);
    const u = T < t0 ? 0 : ease(seg(T, t0, 15.93)); look(sh.camera, lerp(3, 1, seg(T, 13.41, t0)), 5 + y * .9, 13, 0, 4.2 + y, -2, shake(T, t0, .3, .4), T); sh.focus(0, y, -2);
    return { popups: P(T, 13.59, 'GRANDPA + SODA...', '#ff8fab', .13, true, 1.35).concat(P(T, t0, 'FLY!', '#ffd23a', .13, true)), punch: T > t0 - .05 ? t0 : 13.59, speed: T > t0 ? .5 : 0 };
  } };
});
// 9 Shy librarian Theo hates hiccups – Theo in the quiet library, hugging a book, nervous glance
S(15.93, 18.37, () => {
  const { sh, scene } = libraryRoom(); const c = theo('calm'); c.g.position.set(-1, 0, -6); scene.add(c.g); const bk = book(c.armR, 0x2f7bd8); bk.position.set(-.4, -2.0, .8); bk.rotation.y = .4;
  return { ...sh, update(T) {
    readPose(c, T); if (T > 17.26) { c.setFace('shock'); c.head.rotation.x = 0; c.head.rotation.y = Math.sin(T * 10) * .3; }
    const u = ease(seg(T, 15.93, 18.37)); look(sh.camera, lerp(4, 1, u), lerp(6.5, 5.6, u), lerp(9, 5.2, u), -1, 4.6, -6, shake(T, 17.26, .1, .3), T); sh.focus(0, 0, -6);
    return { popups: P(T, 16.0, 'SHY LIBRARIAN THEO', '#3dd16b', .13, true, 1.25).concat(P(T, 17.26, 'HATES HICCUPS!', '#ff2d55', .13, true)), punch: T > 17.2 ? 17.26 : 16.0 };
  } };
});
// 10 Today is the big city parade – street level: the dragon float, the marching drums and the duck balloon roll past
S(18.37, 20.02, () => {
  const { sh, scene } = paradeTown({ seed: 10, bunting: true }); const fl = floats(scene, 0); const ppl = crowdRow(scene, 12, -30, 5, -10, 0, 'grin', 4); const cf = confettiSystem(scene, 40, V(0, 14, -4));
  return { ...sh, update(T) {
    const x = -6 + (T - 18.37) * 5; fl.dr.position.x = x; fl.du.position.x = x - 26; fl.band.forEach((b, i) => { b.g.position.set(x - 12 - i * 3.5, 0, -2.5 + i * 2.5); drumPose(b, T + i); }); fl.dr.userData.head.rotation.z = Math.sin(T * 3) * .15; fl.dr.userData.wing.rotation.x = Math.sin(T * 4) * .3; ppl.forEach((p, i) => cheerPose(p, T + i * .4)); cf((T - 18.4) % 2.4);
    const u = ease(seg(T, 18.37, 20.02)); look(sh.camera, lerp(14, 4, u), 6, 26, lerp(0, -6, u), 8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 18.74, 'THE BIG CITY PARADE!', '#ff5fa2', .13, true), punch: 18.74 };
  } };
});
// 11 …he only wants a quiet spot in the back – Theo alone on a bench behind the cheering crowd, reading
S(20.02, 22.37, () => {
  const { sh, scene } = paradeTown({ seed: 11 }); const ppl = crowdRow(scene, 8, -18, 4, -10, 0, 'grin', 6); bench(scene, 4, -18); const c = theo('calm'); c.g.position.set(4, 0, -17.6); scene.add(c.g); const bk = book(c.armR, 0xe94b3c); bk.position.set(-.6, -1.9, .9);
  return { ...sh, update(T) {
    ppl.forEach((p, i) => cheerPose(p, T + i * .4)); sitPose(c, T); c.g.position.y = -.9; c.armL.rotation.x = c.armR.rotation.x = -1.1; c.armL.rotation.z = .35; c.armR.rotation.z = -.35; c.head.rotation.x = .35;
    const u = ease(seg(T, 20.02, 22.37)); look(sh.camera, lerp(16, 13.5, u), 5.5, lerp(-19, -21, u), 3.5, 3.4, -16.5, 0, T); sh.focus(2, 0, -14);
    return { popups: P(T, 20.57, 'A QUIET SPOT...', '#ffffff', .13, true), punch: 20.57, vignette: .3 };
  } };
});
// 12 Then someone hands him a super spicy taco – a grinning vendor shoves a taco at him, he bites, steam
S(22.37, 24.41, () => {
  const { sh, scene } = paradeTown({ seed: 12 }); const c = theo('calm'); c.g.position.set(1.8, 0, -16); c.g.rotation.y = -.5; scene.add(c.g); const v = vendor('grin'); v.g.position.set(-2.2, 0, -15); v.g.rotation.y = .7; scene.add(v.g);
  const cart = new THREE.Group(); cart.position.set(-5.5, 0, -18); scene.add(cart); box(cart, 5, 3, 3, 0xffd23a, 0, 2.2, 0, .2); const cs = sign('TACOS', 4, 1.2, '#e8322c', '#ffffff'); cs.position.set(0, 4.6, 1.55); cart.add(cs);
  const tc = taco(v.armR, 1.5); const pf = puffs(scene, 12, 0xffffff);
  return { ...sh, update(T) {
    idlePose(v, T); idlePose(c, T, .2); const hand = seg(T, 22.6, 23.2); v.armR.rotation.x = -lerp(.2, 1.5, hand) * (T > 23.4 ? 1 - seg(T, 23.4, 23.8) : 1);
    const hold = T < 23.3 ? v.armR : c.armL; if (tc.parent !== hold) { hold.add(tc); tc.position.set(0, -2.1, .5); tc.rotation.set(0, 0, 0); }
    if (T > 23.3) { c.armL.rotation.x = -lerp(1.3, 2.4, seg(T, 23.3, 23.9)); c.armL.rotation.z = -.5; } if (T > 24.0) { c.setFace('shock'); pf(T, c.g.position.x, 6, c.g.position.z, 1); } else pf(T, 0, 0, 0, 0);
    const u = ease(seg(T, 22.37, 24.41)); look(sh.camera, lerp(-1.5, 1, u), 5.8, lerp(-3, -4.5, u), 0, 4.2, -15.5, shake(T, 24.07, .15, .4), T); sh.focus(0, 0, -15);
    return { popups: P(T, 22.89, 'A TACO?', '#ffd23a', .13, true, 1.1).concat(P(T, 24.07, 'SUPER SPICY!', '#ff2d55', .13, true)), punch: T > 24.0 ? 24.07 : 22.89, flash: T > 24.07 && T < 24.2 ? .4 : 0, flashColor: '255,60,0' };
  } };
});
// 13 HIC! – close on Theo, cheeks burning… HIC! he shoots straight out of the frame
S(24.41, 26.39, () => {
  const { sh, scene } = paradeTown({ seed: 13 }); const c = theo('shock'); c.g.position.set(0, 0, -16); scene.add(c.g); const pf = puffs(scene, 12, 0xffffff); const rg = ringFX(scene); const ds = dustSystem(scene, 16, 0xcccccc);
  return { ...sh, update(T) {
    const t0 = 25.53; const y = T < t0 ? 0 : 40 * easeIn(seg(T, t0, 26.2)) + 22 * easeOut(seg(T, t0, 25.9)); c.g.position.y = y;
    if (T < t0) { hicPose(c, .4 + Math.sin(T * 30) * .1); c.g.position.x = Math.sin(T * 50) * .06; pf(T, 0, 5.8, -16, 1); } else { flailPose(c, T); pf(T, 0, 0, 0, 0); }
    rg(T, t0, 0, .2, -16, 1.4); ds(T - t0, 0, -16);
    look(sh.camera, 0, 5 + Math.min(y, 12) * .5, -9.2, 0, 4.8 + Math.min(y, 16), -16, shake(T, t0, .5, .5), T); sh.focus(0, 0, -16);
    return { popups: P(T, 25.53, 'HIC!', '#ff2d55', .13, true), punch: 25.53, flash: T > t0 && T < t0 + .12 ? .6 : 0, speed: T > t0 ? .7 : 0, vignette: T < t0 ? .4 : 0 };
  } };
});
// 14 CTA 1 – Comment "HIC"… – Theo bobbing high above the street, pointing right at the viewer
S(26.39, 28.85, () => {
  const { sh, scene } = paradeTown({ seed: 14 }); const c = theo('shock'); scene.add(c.g); const fl = floats(scene, 20); fl.du.visible = false;
  return { ...sh, update(T) {
    const y = 20 + Math.sin(T * 3) * 1.2; c.g.position.set(0, y, 0); pointPose(c, T); c.legL.rotation.x = Math.sin(T * 9) * .5; c.legR.rotation.x = -Math.sin(T * 9) * .5;
    const x = (T - 26.39) * 4; fl.dr.position.x = 20 + x; fl.du.position.x = -10 + x; fl.band.forEach((b, i) => { b.g.position.set(x + 6 - i * 3.5, 0, -2.5 + i * 2.5); drumPose(b, T + i); });
    const u = ease(seg(T, 26.39, 28.85)); look(sh.camera, lerp(3, 1.2, u), y + 2, lerp(14, 11, u), 0, y + 1.8, 0, 0, T); sh.focus(0, y, 0);
    return { popups: P(T, 26.45, 'HICCUPS ALL THE TIME?', '#ffd23a', .13, true), cta: { kind: 'comment', t0: 26.45, text: 'COMMENT "HIC"', sub: 'hiccups all the time?' }, punch: 26.45 };
  } };
});
// 15 Theo shoots into the sky! – low angle from the street, Theo rockets up past the rooftops
S(28.85, 30.63, () => {
  const { sh, scene } = paradeTown({ seed: 15 }); const c = theo('shock'); scene.add(c.g); for (let i = 0; i < 6; i++) building(scene, -12 + (i % 2) * 24, -8 + Math.floor(i / 2) * -14, 9, 26 + i * 3, 9, COLS[i]);
  return { ...sh, update(T) {
    const y = 6 + (T - 28.85) * 28; c.g.position.set(0, y, -10); flailPose(c, T); c.g.rotation.y = T * 3;
    look(sh.camera, 0, Math.max(2, y - 9), 3, 0, y + 3, -10, .1, T); sh.focus(0, y, -10);
    return { popups: P(T, 29.26, 'INTO THE SKY!', '#4fc3ff', .13, true), punch: 29.26, speed: .9 };
  } };
});
// 16 He bounces off the dragon float – Theo drops onto the dragon's head, BOING, flies off again
S(30.63, 32.81, () => {
  const { sh, scene } = paradeTown({ seed: 16 }); const dr = dragonFloat(scene); const c = theo('shock'); scene.add(c.g); const ppl = crowdRow(scene, 10, -20, 4.4, -10, 0, 'shock', 8); const rg = ringFX(scene, 0xffd23a);
  return { ...sh, update(T) {
    const dx = (T - 30.63) * 3; dr.position.x = dx; const hx = dx + 5.8, hy = 11.6; const t0 = 31.48; let x, y;
    if (T < t0) { const u = seg(T, 30.63, t0); x = lerp(hx - 8, hx, u); y = lerp(hy + 16, hy, easeIn(u)); } else { const u = seg(T, t0, 32.81); x = hx + u * 12; y = hy + Math.sin(u * Math.PI * .8) * 14; }
    c.g.position.set(x, y, 0); flailPose(c, T); const sq = T > t0 && T < t0 + .25 ? 1 - Math.sin((T - t0) / .25 * Math.PI) * .35 : 1; dr.userData.head.scale.set(1, sq, 1); dr.userData.head.rotation.z = Math.sin(T * 3) * .1; rg(T, t0, hx, hy, 0, 1.2);
    ppl.forEach((p, i) => { idlePose(p, T + i); p.armR.rotation.z = 2.7; p.head.rotation.x = -.4; });
    look(sh.camera, x - 2, 12, 30, x, 11, 0, shake(T, t0, .3, .4), T); sh.focus(x, 0, 0);
    return { popups: P(T, 31.48, 'BOING!', '#3dd16b', .13, true), punch: 31.48 };
  } };
});
// 17 …kicks the big drum – Theo's foot slams the marching drum, BOOM, the drummer spins
S(32.81, 34.04, () => {
  const { sh, scene } = paradeTown({ seed: 17 }); const d = drummer('shock', 1); d.g.rotation.y = HALF * .4; scene.add(d.g); const dm = bigDrum(d.hips); dm.position.set(0, 1.0, 1.6); const c = theo('grin'); scene.add(c.g); const rg = ringFX(scene, 0xffffff);
  return { ...sh, update(T) {
    const t0 = 33.41; const u = seg(T, 32.81, 33.9); const x = lerp(-9, 8, u); const y = 7 - Math.sin(u * Math.PI) * 3.2; c.g.position.set(x, y, 1.5); c.g.rotation.y = HALF; flailPose(c, T); c.legR.rotation.x = T > 33.2 && T < 33.6 ? -1.6 : c.legR.rotation.x;
    drumPose(d, T); if (T > t0) { d.g.rotation.y = HALF * .4 + (T - t0) * 9; d.setFace('shock'); } const p = V(); dm.getWorldPosition(p); rg(T, t0, p.x, p.y, p.z, .8);
    look(sh.camera, 1, 6, 13, 0, 4.5, 0, shake(T, t0, .5, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 33.41, 'BOOM!', '#ff2d55', .13, true), punch: t0, flash: T > t0 && T < t0 + .1 ? .4 : 0 };
  } };
});
// 18 …and lands on the giant duck balloon! – Theo plops onto the duck's back, it squishes like jelly
S(34.04, 36.19, () => {
  const { sh, scene } = paradeTown({ seed: 18 }); const du = duckBalloon(scene, 2.4); du.position.set(0, 12, 0); du.rotation.y = HALF * .5; const c = theo('shock'); scene.add(c.g); crowdRow(scene, 10, -20, 4.4, -10, 0, 'shock', 9);
  return { ...sh, update(T) {
    const t0 = 34.89; const top = 12 + 2.4 * 2.5; let y = T < t0 ? lerp(top + 14, top, easeIn(seg(T, 34.04, t0))) : top - (T < t0 + .4 ? Math.sin((T - t0) / .4 * Math.PI) * 1.2 : 0); c.g.position.set(-.5, y, -1);
    if (T < t0) fallPose(c, T); else { sitPose(c, T); c.setFace('grin'); c.armL.rotation.z = -.8; c.armR.rotation.z = .8; }
    const sq = T > t0 && T < t0 + .6 ? Math.sin((T - t0) / .6 * Math.PI * 2) * .1 * (1 - (T - t0) / .6) : 0; du.userData.d.scale.set(2.4 * (1 + sq), 2.4 * (1 - sq), 2.4 * (1 + sq)); du.position.y = 12 + Math.sin(T * 1.5) * .3;
    const u = ease(seg(T, 34.04, 36.19)); look(sh.camera, lerp(14, 10, u), lerp(26, 22, u), lerp(20, 16, u), 0, 18, 0, shake(T, t0, .2, .3), T); sh.focus(0, 12, 0);
    return { popups: P(T, 34.52, 'GIANT DUCK BALLOON!', '#ffd23a', .13, true), punch: T > 34.85 ? t0 : 34.52 };
  } };
});
// 19 HIC! The balloon pops – Theo hiccups on the duck… POP! yellow pieces everywhere, he flies off
S(36.19, 37.60, () => {
  const { sh, scene } = paradeTown({ seed: 19 }); const du = duckBalloon(scene, 2.4); du.position.set(0, 12, 0); du.rotation.y = HALF * .5; const c = theo('shock'); scene.add(c.g); const sd = shards(scene, 50); const cf = confettiSystem(scene, 40, V(0, 20, 0));
  return { ...sh, update(T) {
    const t0 = 37.26; const top = 12 + 6; du.visible = T < t0; const inf = T < t0 ? 1 + seg(T, 36.25, t0) * .25 : 1; du.userData.d.scale.setScalar(2.4 * inf);
    const y = T < t0 ? top + hop(T, 36.22, .5, 2) : top + (T - t0) * 18; c.g.position.set(-.5 + (T > t0 ? (T - t0) * 14 : 0), y, -1); if (T < t0) { hicPose(c, 1); c.hips.position.y = 2.3; } else flailPose(c, T);
    sd(T - t0, V(0, 20, 0)); if (T > t0) cf(T - t0);
    look(sh.camera, 9, 21, 18, 0, 19, 0, shake(T, t0, .7, .5), T); sh.focus(0, 12, 0);
    return { popups: P(T, 36.22, 'HIC!', '#ff2d55', .13, true, .95).concat(P(T, 37.26, 'POP!', '#ffd23a', .13, true)), punch: T > 37.2 ? t0 : 36.22, flash: T > t0 && T < t0 + .12 ? .6 : 0 };
  } };
});
// 20 …he flies straight toward the mayor's stage! – rear chase over the crowd, the stage ahead
S(37.60, 39.93, () => {
  const { sh, scene } = paradeTown({ seed: 20, ss: 70 }); stage(scene, 60, -14); const c = theo('shock'); scene.add(c.g); crowdRow(scene, 16, 0, 5, -10, 0, 'shock', 11); crowdRow(scene, 12, 44, 3.5, -2, 0, 'grin', 3);
  return { ...sh, update(T) {
    const u = seg(T, 37.6, 39.93); const x = lerp(0, 32, u); const y = 26 - u * 6; c.g.position.set(x, y, -8); c.g.rotation.y = HALF; flailPose(c, T);
    look(sh.camera, x - 13, y + 5, -4, x + 30, y - 9, -12, .08, T); sh.focus(x + 20, 0, -10);
    return { popups: P(T, 38.48, "THE MAYOR'S STAGE!", '#c9b6ff', .13, true), punch: 38.48, speed: .5 };
  } };
});
// 21 CTA 2 – Follow now… – slow orbit around Theo flying over the parade
S(39.93, 42.69, () => {
  const { sh, scene } = paradeTown({ seed: 21 }); const c = theo('grin'); scene.add(c.g); const fl = floats(scene, 0); crowdRow(scene, 14, -30, 5, -10, 0, 'grin', 12);
  return { ...sh, update(T) {
    const x = (T - 39.93) * 3; const y = 22 + Math.sin(T * 2) * .5; c.g.position.set(x, y, 0); c.g.rotation.y = HALF * .5; flailPose(c, T * .5); c.head.rotation.y = 0;
    fl.band.forEach((b, i) => { b.g.position.set(-14 - i * 3.5, 0, -2.5 + i * 2.5); drumPose(b, T + i); });
    const a = lerp(.9, .2, seg(T, 39.93, 42.69)); look(sh.camera, x + Math.sin(a) * 17, y + 4, Math.cos(a) * 17, x, y + 2.8, 0, 0, T); sh.focus(x, y, 0);
    return { popups: P(T, 39.95, 'FOLLOW NOW!', '#ffd23a', .13, true), cta: { kind: 'follow', t0: 39.95, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: T > 41.3 ? 41.33 : 39.95 };
  } };
});
// 22 The mayor is giving his big speech… – the mayor on stage at the podium, crowd below
S(42.69, 44.54, () => {
  const { sh, scene } = paradeTown({ seed: 22 }); stage(scene, 0, -2); const m = mayor('happy'); m.g.position.set(0, 2.85, -1.3); scene.add(m.g); const ppl = crowdRow(scene, 8, -12, 3.4, 9, Math.PI, 'happy', 13);
  return { ...sh, update(T) {
    speechPose(m, T); ppl.forEach((p, i) => idlePose(p, T + i));
    const u = ease(seg(T, 42.69, 44.54)); look(sh.camera, lerp(-6, -3, u), lerp(8, 8.5, u), lerp(18, 12, u), 0, 6.5, -1.3, 0, T); sh.focus(0, 2, 0);
    return { popups: P(T, 43.04, 'THE BIG SPEECH...', '#c9b6ff', .13, true), punch: 43.04 };
  } };
});
// 23 …but he has hiccups too, nobody understands a word – the mayor hops on every hiccup, crowd confused
S(44.54, 47.78, () => {
  const { sh, scene } = paradeTown({ seed: 23 }); stage(scene, 0, -2); const m = mayor('shock'); m.g.position.set(0, 2.85, -1.3); scene.add(m.g); const ppl = crowdRow(scene, 8, -12, 3.4, 9, Math.PI, 'shock', 14);
  return { ...sh, update(T) {
    const hs = [44.96, 45.6, 46.37, 47.1]; let y = 0; hs.forEach(h => y += hop(T, h, .45, 2.2)); m.g.position.y = 2.85 + y; if (y > 0) hicPose(m, 1); else speechPose(m, T);
    ppl.forEach((p, i) => { idlePose(p, T + i); p.head.rotation.z = Math.sin(T * 2 + i) * .3; p.armR.rotation.z = 2.2; p.armR.rotation.x = -.5; });
    const b = T > 46.2; if (!b) look(sh.camera, 3, 7.5, 12, 0, 6.5 + y * .5, -1.3, shake(T, 44.96, .15, .3), T); else look(sh.camera, -2, 10.5, 22, 0, 6.5, -1.3, 0, T); sh.focus(0, 2, 0);
    return { popups: P(T, 44.96, 'HIC! HIC!', '#ff2d55', .13, true, 1.35).concat(P(T, 46.37, 'WHAT?!', '#ffd23a', .13, true)), punch: b ? 46.37 : 44.96 };
  } };
});
// 24 Theo falls… and falls… – looking down past Theo at the stage far below, getting closer
S(47.78, 50.06, () => {
  const { sh, scene } = paradeTown({ seed: 24 }); stage(scene, 0, -2); const m = mayor('shock'); m.g.position.set(0, 2.85, -1.3); scene.add(m.g); crowdRow(scene, 8, -12, 3.4, 9, Math.PI, 'shock', 15); const c = theo('shock'); scene.add(c.g);
  return { ...sh, update(T) {
    const u = seg(T, 47.78, 50.06); const y = lerp(60, 26, u); c.g.position.set(0, y, -1.3); fallPose(c, T); c.g.rotation.y = Math.sin(T * 2) * .5; speechPose(m, T);
    look(sh.camera, .4, y + 13, 3.5, 0, y - 10, -1.3, .05, T); sh.focus(0, 2, 0);
    return { popups: P(T, 48.15, 'FALLS...', '#ffffff', .13, true, .95).concat(P(T, 49.19, 'AND FALLS...', '#c9b6ff', .13, true)), punch: T > 49.1 ? 49.19 : 48.15, vignette: .5 };
  } };
});
// 25 …and lands right on the mayor's head! – side view: Theo drops onto the top hat, it crushes flat
S(50.06, 52.10, () => {
  const { sh, scene } = paradeTown({ seed: 25 }); stage(scene, 0, -2).userData.hideMic(); const m = mayor('happy'); m.g.position.set(0, 2.85, -1.3); scene.add(m.g); crowdRow(scene, 8, -12, 3.4, 9, Math.PI, 'shock', 16); const c = theo('shock'); scene.add(c.g); const rg = ringFX(scene, 0xffd23a);
  return { ...sh, update(T) {
    const t0 = 51.67; const crush = T > t0 ? 1 : 0; crushHat(m, crush); const top = 2.85 + (crush ? 5.8 : 6.5);
    const y = T < t0 ? lerp(top + 16, top, easeIn(seg(T, 50.06, t0))) : top; c.g.position.set(0, y - 2.3, -1.3); c.g.rotation.y = T < t0 ? 0 : HALF; if (T < t0) fallPose(c, T); else { sitPose(c, T); c.armL.rotation.z = -1.2; c.armR.rotation.z = 1.2; }
    if (T < t0) speechPose(m, T); else { resetPose(m); m.setFace('shock'); m.hips.position.y = 2 - .4 * Math.max(0, 1 - (T - t0) * 4); }
    rg(T, t0, 0, top, -1.3, 1);
    look(sh.camera, 12, 7.5, 8, 0, lerp(9, 7.5, seg(T, 50.06, t0)), -1.3, shake(T, t0, .5, .5), T); sh.focus(0, 2, 0);
    return { popups: P(T, 50.5, 'RIGHT ON...', '#ffffff', .13, true, 1.15).concat(P(T, t0, 'HIS HEAD!', '#ff2d55', .13, true)), punch: T > t0 - .05 ? t0 : 50.5, flash: T > t0 && T < t0 + .1 ? .5 : 0 };
  } };
});
// 26 The mayor screams so loud… – close on the shrieking mayor with Theo on his head, the crowd's hair blows back
S(52.10, 54.78, () => {
  const { sh, scene } = paradeTown({ seed: 26 }); stage(scene, 0, -2).userData.hideMic(); const m = mayor('shock'); m.g.position.set(0, 2.85, -1.3); scene.add(m.g); crushHat(m, 1); const c = theo('shock'); c.g.position.set(0, 2.85 + 5.8 - 2.3, -1.3); c.g.rotation.y = HALF; scene.add(c.g); const rgs = [0, 1, 2].map(() => ringFX(scene, 0xffffff));
  return { ...sh, update(T) {
    resetPose(m); m.armL.rotation.z = -2.6 + Math.sin(T * 30) * .2; m.armR.rotation.z = 2.6 - Math.sin(T * 30) * .2; m.g.position.x = Math.sin(T * 60) * .08; sitPose(c, T); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.g.position.x = m.g.position.x;
    rgs.forEach((r, i) => r(T, 52.5 + i * .45, 0, 7.4, -1.3, 1.5)); if (T > 53.88) { rgs.forEach((r, i) => r(T, 53.9 + i * .3, 0, 7.4, -1.3, 2)); }
    const u = ease(seg(T, 52.1, 54.78)); const b = T > 53.88; if (!b) look(sh.camera, lerp(1.5, .5, u), 8.6, lerp(10, 8, u), 0, 8.0, -1.3, .4, T); else look(sh.camera, -1, 9, 14, 0, 8.4, -1.3, .6, T); sh.focus(0, 2, 0);
    return { popups: P(T, 52.48, 'AAAAAH!', '#ff2d55', .13, true), punch: b ? 53.88 : 52.48, speed: .4 };
  } };
});
// 27 …his hiccups are gone! – silence; the mayor blinks, listens… no hiccup – big grin
S(54.78, 56.34, () => {
  const { sh, scene } = paradeTown({ seed: 27 }); stage(scene, 0, -2).userData.hideMic(); const m = mayor('shock'); m.g.position.set(0, 2.85, -1.3); scene.add(m.g); crushHat(m, 1); const c = theo('shock'); c.g.position.set(0, 2.85 + 5.8 - 2.3, -1.3); c.g.rotation.y = HALF; scene.add(c.g);
  return { ...sh, update(T) {
    idlePose(m, T); if (T > 55.3) { m.setFace('grin'); cheerPose(m, T); m.hips.position.y = 2; } sitPose(c, T); c.armL.rotation.z = -.5; c.armR.rotation.z = .5;
    const u = ease(seg(T, 54.78, 56.34)); look(sh.camera, lerp(-3, -1, u), 8.5, lerp(13, 10, u), 0, 7.5, -1.3, 0, T); sh.focus(0, 2, 0);
    return { popups: P(T, 54.78, 'HICCUPS GONE!', '#3dd16b', .13, true), punch: 54.78 };
  } };
});
// 28 The whole town cheers – the mayor hangs a gold medal on Theo: HICCUP DOCTOR, confetti
S(56.34, 59.53, () => {
  const { sh, scene } = paradeTown({ seed: 28 }); stage(scene, 0, -2).userData.hideMic(); const m = mayor('grin'); m.g.position.set(-2.4, 2.85, -1.3); m.g.rotation.y = .5; scene.add(m.g); crushHat(m, 1); const c = theo('grin'); c.g.position.set(2.4, 2.85, -1.3); c.g.rotation.y = -.4; scene.add(c.g);
  const med = new THREE.Group(); c.hips.add(med); const md = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .12, 18), M(0xffd23a, { metalness: .6, roughness: .3 })); md.rotation.x = HALF; md.position.set(0, 1.0, .62); med.add(md); box(med, .2, 1.0, .06, 0xe8322c, -.3, 1.6, .55, .02).rotation.z = .4; box(med, .2, 1.0, .06, 0xe8322c, .3, 1.6, .55, .02).rotation.z = -.4;
  const bn = sign('HICCUP DOCTOR', 9, 2, '#ffd23a', '#6a3fa0'); bn.position.set(0, 13.2, -3); scene.add(bn); const ppl = crowdRow(scene, 8, -12, 3.4, 9, Math.PI, 'grin', 17); const cf = confettiSystem(scene, 60, V(0, 14, 0));
  return { ...sh, update(T) {
    med.visible = T > 57.9; idlePose(m, T); if (T > 57.3 && T < 58.2) { m.armR.rotation.x = -1.4; m.armL.rotation.x = -1.4; } else if (T > 58.2) cheerPose(m, T); if (T > 58.04) cheerPose(c, T); else idlePose(c, T);
    ppl.forEach((p, i) => cheerPose(p, T + i * .3)); cf((T - 56.4) % 2.6);
    const b = T > 57.9; if (!b) look(sh.camera, lerp(-8, -4, seg(T, 56.34, 57.9)), 6, 22, 0, 7, -1.3, 0, T); else look(sh.camera, 4, 7.5, 9.5, 2.4, 6.2, -1.3, shake(T, 58.04, .1, .3), T); sh.focus(0, 2, 0);
    return { popups: P(T, 56.0, 'HOORAY!', '#3dd16b', .13, true, 1.85).concat(P(T, 58.04, 'HICCUP DOCTOR!', '#ffd23a', .13, true)), punch: b ? 58.04 : 56.4 };
  } };
});
// 29 But… now Theo's hiccups won't stop – Theo with his medal hiccups again… and again… higher every time
S(59.53, 61.93, () => {
  const { sh, scene } = paradeTown({ seed: 29 }); stage(scene, 0, -2).userData.hideMic(); const c = theo('shock'); c.g.position.set(0, 2.85, -1.3); scene.add(c.g); const md = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .12, 18), M(0xffd23a, { metalness: .6, roughness: .3 })); md.rotation.x = HALF; md.position.set(0, 1.0, .62); c.hips.add(md); const rg = ringFX(scene);
  return { ...sh, update(T) {
    const hs = [[60.0, .6, 3], [60.7, .7, 6], [61.4, 1.2, 14]]; let y = 0; hs.forEach(([h, d, k]) => y += hop(T, h, d, k)); c.g.position.y = 2.85 + y; if (y > 0) hicPose(c, 1); else idlePose(c, T); hs.forEach(([h]) => rg(T, h, 0, 3.0, -1.3, .8));
    const u = ease(seg(T, 59.53, 61.93)); look(sh.camera, lerp(2, .5, u), 7 + y * .6, lerp(10, 13, u), 0, 6.5 + y * .8, -1.3, 0, T); sh.focus(0, 2, 0);
    return { popups: P(T, 59.53, 'BUT...', '#ffffff', .13, true, .45).concat(P(T, 60.78, 'THEY WONT STOP!', '#ff2d55', .13, true)), punch: T > 60.7 ? 60.78 : 59.6, vignette: .45 };
  } };
});
// 30 Would you want bouncy hiccups? – Theo boing-boings over the crowd's heads, crowd laughing
S(61.93, 63.44, () => {
  const { sh, scene } = paradeTown({ seed: 30 }); const c = theo('grin'); scene.add(c.g); const ppl = crowdRow(scene, 10, -18, 4, -10, 0, 'grin', 18); const rg = ringFX(scene);
  return { ...sh, update(T) {
    const ph = (T - 61.93) / .75; const k = ph % 1; const x = -6 + (T - 61.93) * 8; const y = 6 + 12 * 4 * k * (1 - k); c.g.position.set(x, y, -9); flailPose(c, T); c.g.rotation.y = .2; ppl.forEach((p, i) => cheerPose(p, T + i * .3));
    rg(T, 61.93, -6, 6, -9, .8); rg(T, 62.68, 0, 6, -9, .8);
    look(sh.camera, x * .6, 9, 12, x * .8, 10, -9, 0, T); sh.focus(0, 0, -9);
    return { popups: P(T, 62.44, 'BOUNCY HICCUPS?', '#ffd23a', .13, true), punch: 62.44 };
  } };
});
// 31 Follow for part two! – wide: the parade rolls on, Theo bouncing high above the town, confetti, end card
S(63.44, 67.4, () => {
  const { sh, scene } = paradeTown({ seed: 31, ss: 80, front: false }); const fl = floats(scene, 10); fl.du.visible = false; const c = theo('grin'); scene.add(c.g); crowdRow(scene, 12, -30, 5, -10, 0, 'grin', 19); const cf = confettiSystem(scene, 60, V(0, 16, 0));
  return { ...sh, update(T) {
    const k = ((T - 63.44) / 1.1) % 1; c.g.position.set(0, 4 + 22 * 4 * k * (1 - k), 2); flailPose(c, T); const x = 10 + (T - 63.44) * 3; fl.dr.position.x = x; fl.band.forEach((b, i) => { b.g.position.set(x - 14 - i * 3.5, 0, -2.5 + i * 2.5); drumPose(b, T + i); }); cf((T - 63.5) % 2.6);
    const u = seg(T, 63.44, 67.4); look(sh.camera, lerp(-6, 4, u), 14, lerp(40, 46, u), 0, 12, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 63.48, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.0), endcard: T - 64.4, punch: 63.48 };
  } };
});
