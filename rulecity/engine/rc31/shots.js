// RC31 – In a town where you turn into the animal you ate last (Leo eats one chicken nugget before the football final, flaps across the field, flies over the bull captain and heads the goal – the referee ate a cheetah burger and runs away with the trophy). Timed to rc31/words.json (voice atempo 1.12)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, dustSystem } from '../kit.js';

export const TOTAL = 68.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.2;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
const CROWDC = [0xe63946, 0x2f7bd8, 0xffd23a, 0x3dd16b, 0xff7f50, 0xffffff, 0x8e44ad, 0xff5fa2];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }

// ---------- characters ----------
const GREEN = 0x2fbf5a, RED = 0xd62839;
function leo(f = 'happy', chick = 0) {
  const c = makeChar({ skin: SKINS.light, shirt: GREEN, pants: 0xffffff, hair: 'spiky', hairColor: 0x8a4b20, shoes: 0xffd23a, face: f });
  box(c.torso, .9, .9, .05, 0xffffff, 0, .1, .53, .04); // number patch
  const ch = new THREE.Group(); c.head.add(ch);
  [[-.3, 1.6], [0, 1.85], [.3, 1.6]].forEach(([x, y]) => box(ch, .32, .5, .4, RED, x, y, .2, .12));
  box(ch, .5, .28, .55, 0xffa31a, 0, .5, .85, .08); box(ch, .3, .35, .12, RED, 0, .22, .68, .05);
  const wings = [c.armL, c.armR].map((a, i) => { const w = new THREE.Group(); a.add(w); const s = i ? 1 : -1; box(w, 1.8, 2.3, .28, 0xfdfdf5, s * 1.1, -1.0, 0, .1); box(w, 1.2, .5, .3, 0xf2e6c8, s * 1.4, -2.2, 0, .08); return w; });
  const tail = new THREE.Group(); c.hips.add(tail); [-.4, 0, .4].forEach((x, i) => { const f = box(tail, .35, 1.3, .3, 0xfdfdf5, x, .9, -.7, .1); f.rotation.x = -.7; f.rotation.z = x * .6; });
  c.setChick = (k) => { k = clamp(k); [ch, tail, ...wings].forEach(g => { g.visible = k > .02; g.scale.setScalar(Math.max(.02, k)); }); };
  c.setChick(chick); return c;
}
function referee(f = 'grin', cheetah = 0) {
  const c = makeChar({ skin: SKINS.tan, shirt: 0xf5f5f5, pants: 0x1b1b1b, hair: 'side', hairColor: 0x111111, face: f, mustache: true });
  [-.6, 0, .6].forEach(x => box(c.torso, .28, 2.04, 1.04, 0x1b1b1b, x, 0, 0, .04));
  box(c.torso, .15, .5, .15, 0xc0c0c0, .35, .1, .6, .04);
  const ch = new THREE.Group(); c.head.add(ch);
  [-.5, .5].forEach(x => { box(ch, .45, .5, .25, 0xf0a030, x, 1.55, 0, .1); box(ch, .22, .25, .27, 0x2a1d14, x, 1.55, .02, .05); });
  const sp = new THREE.Group(); c.head.add(sp); [[-.5, .9], [.45, .95], [-.35, .35], [.5, .3]].forEach(([x, y]) => box(sp, .2, .2, .05, 0x5a3a1a, x, y, .66, .04));
  const tail = new THREE.Group(); c.hips.add(tail); for (let i = 0; i < 5; i++) box(tail, .35, .35, .7, i % 2 ? 0x2a1d14 : 0xf0a030, 0, .4 + i * .18, -.8 - i * .6, .12);
  c.setCheetah = (k) => { k = clamp(k); [ch, sp, tail].forEach(g => { g.visible = k > .02; g.scale.setScalar(Math.max(.02, k)); }); };
  c.setCheetah(cheetah); return c;
}
function captain(f = 'angry') {
  const c = makeChar({ skin: SKINS.brown, shirt: RED, pants: 0x1b1b1b, hair: 'bald', face: f, shoes: 0x111111 });
  c.g.scale.setScalar(1.3);
  [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.ConeGeometry(.22, 1.2, 10), M(0xf4ecd8)); h.position.set(s * .85, 1.5, 0); h.rotation.z = -s * 1.0; c.head.add(h); h.castShadow = true; });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.18, .05, 6, 14), M(0xffd23a, { metalness: .6, roughness: .3 })); ring.position.set(0, .32, .72); c.head.add(ring);
  return c;
}
function coach(f = 'angry') { const c = makeChar({ skin: SKINS.pale, shirt: 0x2f7bd8, sleeve: 0x2f7bd8, pants: 0x2f7bd8, hair: 'cap', capColor: 0x1b2a6b, face: f, mustache: true }); box(c.torso, .2, .2, .2, 0xc0c0c0, 0, .3, .6, .05); return c; }
function grandma(f = 'tired') {
  const c = makeChar({ skin: SKINS.pale, shirt: 0xb983ff, pants: 0x6d4c41, hair: 'curly', hairColor: 0xeeeeee, glasses: true, face: f });
  const sh = new THREE.Group(); c.hips.add(sh); sh.position.set(0, 1.4, -1.3);
  const s1 = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 12), M(0xd98a3a)); s1.castShadow = true; sh.add(s1); const s2 = new THREE.Mesh(new THREE.TorusGeometry(1.0, .22, 8, 20), M(0x8a4b20)); s2.rotation.y = Math.PI / 2; s2.position.x = -.4; sh.add(s2);
  [-.25, .25].forEach(x => { box(c.head, .1, .6, .1, 0x6b8f3a, x, 1.75, .1, .03); const b = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), M(0x6b8f3a)); b.position.set(x, 2.1, .1); c.head.add(b); });
  return c;
}
function fishGuy(f = 'shock') { const c = makeChar({ skin: SKINS.dark, shirt: 0xff7f50, pants: 0x23314d, hair: 'default', face: f }); const fin = new THREE.Mesh(new THREE.ConeGeometry(1, 2.2, 3), M(0x4fc3ff)); fin.scale.set(.3, 1, 1); fin.position.set(0, 2.6, -.7); c.hips.add(fin); [-1, 1].forEach(s => { const g = box(c.head, .1, .6, .5, 0x4fc3ff, s * .72, .6, 0, .04); }); c.fin = fin; return c; }
function dogLady(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0xff5fa2, pants: 0x3b5bdb, hair: 'long', hairColor: 0xf2c26b, face: f }); [-1, 1].forEach(s => { const e = box(c.head, .45, 1.0, .3, 0x8a5a35, s * .78, .9, 0, .12); e.rotation.z = s * .3; }); box(c.head, .4, .3, .2, 0x222222, 0, .52, .72, .08); const tail = box(c.hips, .25, .25, 1.3, 0x8a5a35, 0, .6, -.9, .1); tail.rotation.x = .6; c.tail = tail; return c; }
function fan(f) { return randomChar(f ?? pick(['happy', 'grin', 'shock'])); }

// ---------- poses ----------
function flapPose(c, T, sp = 1, k = 1) { resetPose(c); const s = Math.sin(T * 16 * sp); c.armL.rotation.z = -1.6 - s * .8 * k; c.armR.rotation.z = 1.6 + s * .8 * k; c.legL.rotation.x = -.4; c.legR.rotation.x = .3; c.hips.rotation.x = .25; c.head.rotation.x = -.2; }
function flapRun(c, T, sp = 1) { runPose(c, T * 12 * sp, 1); const s = Math.sin(T * 16 * sp); c.armL.rotation.x = 0; c.armR.rotation.x = 0; c.armL.rotation.z = -1.5 - s * .7; c.armR.rotation.z = 1.5 + s * .7; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.armR.rotation.z = .1 + Math.sin(T * 8) * .05; }
function shockPose(c, T) { idlePose(c, T, .2); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; }
function walkPose(c, T, k = .5) { runPose(c, T * 7, k); c.hips.rotation.x = .05; c.head.rotation.x = 0; }
function eatPose(c, T) { idlePose(c, T, .2); c.armR.rotation.x = -2.3; c.armR.rotation.z = .5; }
function crawlPose(c, T) { resetPose(c); c.hips.position.y = 1.2; c.hips.rotation.x = 1.25; c.head.rotation.x = -1.0; const s = Math.sin(T * 2); c.armL.rotation.x = -1.4 + s * .25; c.armR.rotation.x = -1.4 - s * .25; c.legL.rotation.x = -1.2 - s * .2; c.legR.rotation.x = -1.2 + s * .2; }
function headerPose(c) { resetPose(c); c.hips.rotation.x = .9; c.head.rotation.x = -.6; c.armL.rotation.z = -2.2; c.armR.rotation.z = 2.2; c.legL.rotation.x = .5; c.legR.rotation.x = .9; }

// ---------- props ----------
let BALLTEX = null;
function ball(parent, r = .9) { if (!BALLTEX) BALLTEX = canvasTex(256, 128, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#1b1b1b'; for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const x = i * 32 + (j % 2) * 16 + 8, y = 20 + j * 44; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); } g.fill(); } }); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshStandardMaterial({ map: BALLTEX, roughness: .5 })); m.castShadow = true; parent.add(m); return m; }
function fieldTex() { const t = canvasTex(512, 256, g => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#4caf50' : '#5cc35f'; g.fillRect(i * 512 / 12, 0, 512 / 12 + 1, 256); } g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; g.strokeRect(8, 8, 496, 240); g.beginPath(); g.moveTo(256, 8); g.lineTo(256, 248); g.stroke(); g.beginPath(); g.arc(256, 128, 40, 0, 7); g.stroke(); g.strokeRect(8, 70, 60, 116); g.strokeRect(444, 70, 60, 116); }); return t; }
function goal(parent, x, dir = 1) { const g = new THREE.Group(); g.position.set(x, 0, 0); parent.add(g); const w = 0xffffff; box(g, .5, 7, .5, w, 0, 3.5, -8, .1); box(g, .5, 7, .5, w, 0, 3.5, 8, .1); box(g, .5, .5, 16.5, w, 0, 7, 0, .1); const nt = canvasTex(128, 128, c => { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; for (let i = 0; i <= 128; i += 12) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); } }); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.repeat.set(3, 2); const nm = new THREE.MeshStandardMaterial({ map: nt, transparent: true, side: THREE.DoubleSide, depthWrite: false }); const back = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), nm); back.rotation.y = Math.PI / 2; back.position.set(dir * 4, 3.5, 0); g.add(back); const top = new THREE.Mesh(new THREE.PlaneGeometry(4, 16), nm); top.rotation.x = -Math.PI / 2; top.position.set(dir * 2, 7, 0); g.add(top); g.userData.net = back; return g; }
const CB = new THREE.BoxGeometry(1, 1, 1);
function crowd(scene, n, x0, x1, z0, rows = 6, ry = 0, seed = 1) {
  const r = rng(seed); const ppl = []; const st = new THREE.Group(); st.rotation.y = ry; scene.add(st);
  for (let row = 0; row < rows; row++) { const s = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 6, 1.6, 3), M(row % 2 ? 0x9aa3ad : 0xb7c0ca)); s.position.set((x0 + x1) / 2, row * 1.6 + .8, z0 - row * 3); s.receiveShadow = true; st.add(s);
    const per = Math.round(n / rows); for (let i = 0; i < per; i++) { const g = new THREE.Group(); g.position.set(x0 + (i + r() * .4) * (x1 - x0) / per, row * 1.6 + 1.6, z0 - row * 3); const b = new THREE.Mesh(CB, M(CROWDC[Math.floor(r() * CROWDC.length)])); b.scale.set(1.2, 1.5, .8); b.position.y = .75; g.add(b); const h = new THREE.Mesh(CB, M(Object.values(SKINS)[Math.floor(r() * 5)])); h.scale.set(.8, .8, .8); h.position.y = 1.9; g.add(h); const a = new THREE.Mesh(CB, M(0xf3d2b0)); a.scale.set(.3, 1.2, .3); a.position.set(.7, 2.0, 0); g.add(a); st.add(g); ppl.push({ g, a, ph: r() * 6.28 }); } }
  const back = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 6, 6, 1), M(0x2b2f36)); back.position.set((x0 + x1) / 2, rows * 1.6 + 3, z0 - rows * 3 - 1); st.add(back);
  return (T, k = 1) => ppl.forEach(p => { const s = Math.sin(T * 11 + p.ph); p.g.position.y = p.g.position.y - (p.g.userData.j || 0); p.g.userData.j = Math.max(0, s) * .6 * k; p.g.position.y += p.g.userData.j; p.a.visible = k > .3; p.a.rotation.z = s * .4; });
}
function stadium(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x8fd3ff, fog: [160, 520], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, 0x3f9c45, 1200); const f = new THREE.Mesh(new THREE.PlaneGeometry(110, 60), new THREE.MeshStandardMaterial({ map: fieldTex(), roughness: .95 })); f.rotation.x = -Math.PI / 2; f.position.y = .02; f.receiveShadow = true; scene.add(f);
  const g1 = goal(scene, 53, 1), g2 = goal(scene, -53, -1);
  const cr = o.crowd === false ? (() => {}) : crowd(scene, o.n ?? 90, -60, 60, -36, 6, 0, o.seed ?? 1);
  const cr2 = o.crowd2 ? crowd(scene, 60, -60, 60, -36, 5, Math.PI, (o.seed ?? 1) + 5) : (() => {});
  [-62, 62].forEach(x => { box(scene, 1, 34, 1, 0x555a66, x, 17, -50, .1); box(scene, 7, 3, 1.5, M(0xffffff, { emissive: 0xfff6c8, emissiveIntensity: .8 }), x, 34, -50, .2); });
  if (o.board !== false) { const sb = sign(o.boardText ?? 'FINAL\nGREEN 0 : 0 RED', 26, 9, '#1b1f2a', '#ffd23a'); sb.position.set(0, 34, -58); scene.add(sb); }
  return { sh, scene, g1, g2, crowd: (T, k) => { cr(T, k); cr2(T, k); } };
}
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [160, 520], shadowSize: o.shadow ?? 40 }); const { scene } = sh;
  ground(scene, 0x7cc66a, 1400); patch(scene, 0, 0, 1400, 12, 0x5a5f6a);
  for (let i = 0; i < 18; i++) building(scene, -110 + i * 12.5, o.backZ ?? -14, 11.5, 12 + (i * 5) % 10, 10, COLS[(i + (o.seed ?? 0)) % COLS.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 48, 13, 12 + (i * 3) % 8, 10, COLS[(i + 3) % COLS.length]);
  [-30, -10, 10, 30].forEach(x => tree(scene, x, -8, 0x5bbf4a, .9));
  return { sh, scene };
}
function nugget(parent, s = 1) { const n = rbox(.8 * s, .55 * s, .6 * s, 0xd99a3a, .2 * s); parent.add(n); return n; }
function burger(parent, s = 1) { const g = new THREE.Group(); parent.add(g); box(g, 1.6 * s, .5 * s, 1.6 * s, 0xd99a3a, 0, 0, 0, .25 * s); box(g, 1.7 * s, .3 * s, 1.7 * s, 0x6b3a1a, 0, .4 * s, 0, .1 * s); box(g, 1.8 * s, .12 * s, 1.8 * s, 0x6bd13b, 0, .6 * s, 0, .05 * s); box(g, 1.6 * s, .5 * s, 1.6 * s, 0xe0a848, 0, .9 * s, 0, .3 * s); return g; }
function hotdog(parent, s = 1) { const g = new THREE.Group(); parent.add(g); box(g, 2 * s, .5 * s, .9 * s, 0xe0b060, 0, 0, 0, .2 * s); box(g, 2.4 * s, .35 * s, .4 * s, 0xc0392b, 0, .3 * s, 0, .15 * s); box(g, 2 * s, .08 * s, .1 * s, 0xffd23a, 0, .5 * s, 0, .03 * s); return g; }
function fishStick(parent, s = 1) { return box(parent, 1.6 * s, .4 * s, .5 * s, 0xe8a640, 0, 0, 0, .1 * s); }
function trophy(parent, s = 1) { const g = new THREE.Group(); parent.add(g); const gold = M(0xffc928, { metalness: .7, roughness: .25 }); box(g, 1.2 * s, .5 * s, 1.2 * s, 0x3a2a1a, 0, .25 * s, 0, .08); const st = new THREE.Mesh(new THREE.CylinderGeometry(.15 * s, .3 * s, 1 * s, 10), gold); st.position.y = 1 * s; g.add(st); const cup = new THREE.Mesh(new THREE.CylinderGeometry(.9 * s, .35 * s, 1.4 * s, 16), gold); cup.position.y = 2.2 * s; g.add(cup); [-1, 1].forEach(x => { const h = new THREE.Mesh(new THREE.TorusGeometry(.35 * s, .08 * s, 6, 12), gold); h.position.set(x * .95 * s, 2.3 * s, 0); g.add(h); }); return g; }
function sparkles(scene, n = 40, col = [0xffe066, 0xffffff, 0xff8fe0, 0x8fe3ff]) {
  const r = rng(n * 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.25 + r() * .25, 0), new THREE.MeshBasicMaterial({ color: col[i % col.length] })); scene.add(m); ps.push({ m, a: r() * 6.28, rr: 1 + r() * 3, h: r() * 6, sp: 1 + r() * 2 }); }
  return (T, x, y, z, k = 1) => ps.forEach(p => { p.m.visible = k > 0; const a = p.a + T * p.sp * 2; p.m.position.set(x + Math.cos(a) * p.rr * k, y + ((p.h + T * p.sp * 2) % 6) * k, z + Math.sin(a) * p.rr * k); p.m.rotation.set(T * 3, T * 4, 0); p.m.scale.setScalar(k); });
}
function feathers(scene, n = 24) { const r = rng(77); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.5, .08, .25), M(0xffffff)); scene.add(m); ps.push({ m, v: new THREE.Vector3((r() - .5) * 6, 1 + r() * 4, (r() - .5) * 6), s: r() * 6 }); } return (t, x, y, z) => ps.forEach(p => { const u = ((t + p.s) % 1.6); p.m.visible = t >= 0; p.m.position.set(x + p.v.x * u, y + p.v.y * u - 2 * u * u, z + p.v.z * u); p.m.rotation.set(u * 8, u * 5, u * 3); }); }

// ======================= SHOTS =======================
// 1 HOOK – chicken-boy Leo mid-air over the stadium with the ball, feathers everywhere
S(0, 1.6, () => {
  const { sh, scene, crowd } = stadium({ seed: 1 }); const camera = sh.camera; const l = leo('shock', 1); scene.add(l.g); const b = ball(scene); const fe = feathers(scene);
  return { ...sh, update(T) {
    l.g.position.set(T * 4, 6 + Math.sin(T * 3) * .8, 0); l.g.rotation.y = Math.PI / 2 - .5; flapPose(l, T, 1.3); b.position.set(T * 4 + 2.5, 3 + Math.abs(Math.sin(T * 5)) * 2, 1); b.rotation.z = -T * 8; crowd(T, 1); fe(T, l.g.position.x, 8, 0);
    const k = easeOut(seg(T, 0, 1.6)); look(camera, lerp(12, 14, k), lerp(3, 5, k), lerp(16, 12, k), T * 4, 8, 0, .15, T); sh.focus(T * 4, 0, 0);
    return { popups: P(T, .05, 'CHICKEN BOY?!', '#ffd23a', .13, true), punch: 0, speed: .6, vignette: .2 };
  } };
});
// 2 the crowd in the stands – shocked – the football final
S(1.6, 2.8, () => {
  const { sh, scene, crowd } = stadium({ seed: 2, n: 120 }); const camera = sh.camera; const l = leo('grin', 1); scene.add(l.g);
  return { ...sh, update(T) {
    crowd(T, .7); const u = seg(T, 1.6, 2.8); l.g.position.set(lerp(-7, 7, u), 6, -2); l.g.rotation.y = Math.PI / 2; flapPose(l, T, 1.2);
    look(camera, lerp(-3, 3, u), 6, 22, l.g.position.x * .6, 9.5, -2, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 2.36, 'FOOTBALL FINAL!', '#ffffff', .13, true), punch: 1.62 };
  } };
});
// 3 mystery – the referee's shadow, whistle blowing
S(2.8, 4.4, () => {
  const { sh, scene } = stadium({ seed: 3, sky: 0x2a3060, sun: .8, hemi: .5 }); const camera = sh.camera; const r = referee('grin', 0); scene.add(r.g);
  const sl = new THREE.SpotLight(0xffe08a, 500, 60, .3, .6); sl.position.set(0, 24, 10); sl.target = r.g; scene.add(sl);
  return { ...sh, update(T) {
    idlePose(r, T, .2); r.armR.rotation.x = -2.6; r.armR.rotation.z = .4; r.g.rotation.y = -.2;
    const k = ease(seg(T, 2.8, 4.4)); look(camera, lerp(-4, -1.5, k), lerp(2, 5, k), lerp(16, 10, k), 0, 5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 3.43, 'WAIT...', '#ffffff', .13, true), punch: 2.82, vignette: .65 };
  } };
});
// 4 what did the referee eat? – close-up, eyes flash, a spotted tail flicks behind him
S(4.4, 5.6, () => {
  const { sh, scene } = stadium({ seed: 4, sky: 0x2a3060, sun: .8, hemi: .5 }); const camera = sh.camera; const r = referee('grin', 0); scene.add(r.g); r.setCheetah(.0);
  const sl = new THREE.SpotLight(0xff8040, 600, 60, .3, .6); sl.position.set(0, 24, 10); sl.target = r.g; scene.add(sl);
  return { ...sh, update(T) {
    idlePose(r, T, .2); r.g.rotation.y = .3; const k = easeOut(seg(T, 4.4, 5.6)); look(camera, 1, 5.6, lerp(10, 7.5, k), 0, 5.0, 0, shake(T, 5.0, .2), T); sh.focus(0, 0, 0);
    return { popups: P(T, 4.43, 'WHAT DID HE EAT?', '#ff2d55', .13, true), punch: 5.0, vignette: .6 };
  } };
});
// 5 In a town where... aerial over the town & stadium
S(5.6, 7.2, () => {
  const { sh, scene } = town({ seed: 5, shadow: 70 }); const camera = sh.camera; const r = rng(5);
  for (let i = 0; i < 70; i++) { const x = (r() - .5) * 300, z = (r() - .5) * 300; if (Math.abs(z) < 12 || (Math.abs(x) < 40 && z > 50 && z < 120)) continue; building(scene, x, z, 9 + r() * 5, 8 + r() * 22, 9 + r() * 5, COLS[i % COLS.length]); }
  const st = new THREE.Group(); st.position.set(0, 0, 80); scene.add(st); const f = new THREE.Mesh(new THREE.PlaneGeometry(50, 30), new THREE.MeshStandardMaterial({ map: fieldTex() })); f.rotation.x = -Math.PI / 2; f.position.y = .1; st.add(f); [[0, -19, 60, 8], [0, 19, 60, 8]].forEach(([x, z, w, h]) => box(st, w, h, 6, 0xd0d4da, x, h / 2, z, .2)); [[-29, 0], [29, 0]].forEach(([x, z]) => box(st, 6, 8, 44, 0xd0d4da, x, 4, z, .2));
  const ps = [0, 1, 2, 3].map(i => { const c = fan('happy'); c.g.position.set(-20 + i * 12, 0, (i % 2) * 4 - 2); c.g.rotation.y = i % 2 ? Math.PI / 2 : -Math.PI / 2; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    ps.forEach((c, i) => { walkPose(c, T + i, .5); c.g.position.x += (i % 2 ? .05 : -.05); });
    const k = ease(seg(T, 5.6, 7.2)); look(camera, lerp(-40, 10, k), lerp(75, 55, k), lerp(-30, -50, k), 0, 0, 30, 0, T); sh.focus(0, 0, 20);
    return { popups: P(T, 5.62, 'IN A TOWN...', '#ffffff', .13, true), punch: 5.62 };
  } };
});
// 6 you turn into the animal you ate last – a food stand, food spinning, a burger guy grows bull horns? no: a kid with a carrot gets bunny ears
S(7.2, 8.5, () => {
  const { sh, scene } = town({ seed: 6 }); const camera = sh.camera; const stand = new THREE.Group(); scene.add(stand); box(stand, 10, 3.4, 3, 0xffffff, 0, 1.7, -3, .2); box(stand, 10.4, .4, 3.4, RED, 0, 3.6, -3, .1); const roof = sign('YUMMY FOOD', 10, 2, '#e63946'); roof.position.set(0, 7.5, -3); stand.add(roof); [-1, 1].forEach(x => box(stand, .3, 4, .3, 0xdddddd, x * 4.8, 5.4, -1.8, .05));
  const foods = [burger(scene, 1.1), hotdog(scene, .9), fishStick(scene, 1.1), nugget(scene, 1.6)];
  return { ...sh, update(T) {
    foods.forEach((f, i) => { f.position.set(-3 + i * 2, 4.6 + Math.sin(T * 6 + i) * .3, 0); f.rotation.y = T * 3 + i; });
    const k = ease(seg(T, 7.2, 8.5)); look(camera, lerp(-2, 2, k), 5.0, lerp(15, 12.5, k), 0, 5.4, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 7.29, 'YOU BECOME WHAT YOU ATE!', '#ffd23a', .13, true), punch: 7.22 };
  } };
});
// 7 eat a fish stick? you grow fins – he bites, a fin pops out of his back
S(8.5, 10.3, () => {
  const { sh, scene } = town({ seed: 7 }); const camera = sh.camera; const c = fishGuy('happy'); scene.add(c.g); const fs = fishStick(c.armR, 1); fs.position.set(0, -2.1, .5);
  return { ...sh, update(T) {
    const grow = T > 9.7; c.fin.scale.set(.3, grow ? easeOut(seg(T, 9.7, 10.0)) : .01, grow ? easeOut(seg(T, 9.7, 10.0)) : .01); fs.visible = T < 9.5;
    if (!grow) { eatPose(c, T); c.setFace('happy'); } else { c.setFace('shock'); shockPose(c, T); c.g.position.y = Math.abs(Math.sin(T * 12)) * .6; c.g.rotation.y = -1.1 + Math.sin(T * 10) * .25; c.armL.rotation.z = -1.2; c.armR.rotation.z = 1.2; }
    const k = ease(seg(T, 8.5, 10.3)); look(camera, lerp(5, 8, k), 5.5, lerp(13, 10, k), 0, 4.5, 0, shake(T, 9.75, .25), T); sh.focus(0, 0, 0);
    return { popups: P(T, 8.57, 'FISH STICK?', '#ffffff', .13, true, 1.2).concat(P(T, 9.79, 'FINS!', '#4fc3ff', .13, true)), punch: grow ? 9.77 : 8.52 };
  } };
});
// 8 a hot dog? you start barking – dog ears, tail wagging, chasing a mailman
S(10.3, 12.4, () => {
  const { sh, scene } = town({ seed: 8 }); const camera = sh.camera; const d = dogLady('happy'); scene.add(d.g); const hd = hotdog(d.armR, .8); hd.position.set(0, -2.1, .5); const m = makeChar({ shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x2f7bd8, face: 'shock' }); scene.add(m.g); m.g.visible = false;
  return { ...sh, update(T) {
    const bark = T > 11.4; hd.visible = !bark; d.g.scale.setScalar(1); [d.tail].forEach(t => t.rotation.y = Math.sin(T * 20) * .6);
    if (!bark) { eatPose(d, T); d.g.position.set(0, 0, 0); d.g.rotation.y = 0; } else { const u = T - 11.4; d.setFace('grin'); runPose(d, T * 14, 1); d.g.rotation.y = Math.PI / 2; d.g.position.set(-4 + u * 6, 0, 0); m.g.visible = true; runPose(m, T * 14, 1); m.g.rotation.y = Math.PI / 2; m.g.position.set(2 + u * 6.5, 0, 0); }
    const k = ease(seg(T, 10.3, 12.4)); look(camera, bark ? 4 + (T - 11.4) * 6 : 3, 5.5, bark ? 18 : 12, bark ? (T - 11.4) * 6 : 0, 4.5, 0, 0, T); sh.focus(d.g.position.x, 0, 0);
    return { popups: P(T, 10.39, 'HOT DOG?', '#ffffff', .13, true, 1.2).concat(P(T, 11.64, 'WOOF! WOOF!', '#f4a261', .13, true)), punch: bark ? 11.42 : 10.32, speed: bark ? .3 : 0 };
  } };
});
// 9 Grandma Rosa ate snail soup – a shell grows on her back
S(12.4, 14.3, () => {
  const { sh, scene } = town({ seed: 9 }); const camera = sh.camera; const g = grandma('happy'); scene.add(g.g); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, .7, .7, 16), M(0xffffff)); bowl.position.set(1.8, 3.4, 1.2); scene.add(bowl); box(scene, 4, 3, 2.5, 0x8a5a35, 1.8, 1.5, 1.2, .1);
  const shell = g.hips.children[g.hips.children.length - 1];
  return { ...sh, update(T) {
    eatPose(g, T); g.armR.rotation.x = -1.7; g.g.rotation.y = .3; const s = T > 13.4 ? easeOut(seg(T, 13.4, 14.0)) : 0; g.hips.children.forEach(ch => { if (ch.children.length === 2 && ch.position.z < -1) ch.scale.setScalar(Math.max(.02, s)); });
    if (s > .5) g.setFace('shock');
    const k = ease(seg(T, 12.4, 14.3)); look(camera, lerp(-6, -9, k), 6, lerp(13, 9, k), 0, 4.5, 0, shake(T, 13.45, .2), T); sh.focus(0, 0, 0);
    return { popups: P(T, 12.46, 'GRANDMA ROSA', '#b983ff', .13, true, 1.0).concat(P(T, 13.43, 'SNAIL SOUP!', '#d98a3a', .13, true)), punch: s > 0 ? 13.42 : 12.42 };
  } };
});
// 10 she's still crossing the street – crawling at snail speed, cars honking, clock spinning
S(14.3, 16.1, () => {
  const { sh, scene } = town({ seed: 10 }); const camera = sh.camera; const g = grandma('tired'); g.g.rotation.y = Math.PI; scene.add(g.g);
  for (let i = 0; i < 6; i++) box(scene, 1.4, .05, 10, 0xffffff, -6 + i * 2.4, .05, 0, .02);
  const cars = [0, 1, 2].map(i => { const v = vehicle(scene, COLS[i + 1]); v.position.set(-14 - i * 11, 0, i % 2 ? 2.5 : -2.5); return v; });
  const cars2 = [0, 1].map(i => { const v = vehicle(scene, COLS[i + 4]); v.rotation.y = Math.PI; v.position.set(14 + i * 11, 0, 2.5); return v; });
  return { ...sh, update(T) {
    crawlPose(g, T); g.g.position.set(-1 + Math.sin(T * 2) * .05, 0, 5 - seg(T, 14.3, 16.1) * .6); cars.forEach((v, i) => v.position.y = Math.abs(Math.sin(T * 9 + i)) * .15);
    const k = ease(seg(T, 14.3, 16.1)); look(camera, lerp(14, 6, k), lerp(16, 9, k), lerp(20, 18, k), 0, 2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 14.43, 'STILL CROSSING...', '#ffffff', .13, true) , punch: 14.32 };
  } };
});
// 11 Leo – best striker in town – juggling the ball on the field
S(16.1, 18.0, () => {
  const { sh, scene, crowd } = stadium({ seed: 11 }); const camera = sh.camera; const l = leo('grin', 0); scene.add(l.g); const b = ball(scene);
  return { ...sh, update(T) {
    idlePose(l, T, .3); const ph = (T * 2.4) % 1; l.legR.rotation.x = ph < .3 ? -1.0 * Math.sin(ph / .3 * Math.PI) : 0; b.position.set(.5, 1.2 + Math.sin(ph * Math.PI) * 4.5, 1.6); b.rotation.x = T * 8; crowd(T, .5); l.g.rotation.y = .25;
    const k = ease(seg(T, 16.1, 18.0)); look(camera, lerp(-7, 5, k), lerp(3, 5.5, k), lerp(13, 14, k), 0, 4.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 16.14, 'LEO', GREEN === 0x2fbf5a ? '#3dd16b' : '#fff', .13, true, .9).concat(P(T, 17.07, 'BEST STRIKER!', '#ffd23a', .13, true)), punch: 16.12 };
  } };
});
// 12 today is the big final – scoreboard, teams line up, coach stomps in
S(18.0, 20.0, () => {
  const { sh, scene, crowd } = stadium({ seed: 12 }); const camera = sh.camera; const team = [0, 1, 2, 3].map(i => { const c = makeChar({ shirt: GREEN, pants: 0xffffff, skin: Object.values(SKINS)[i], hair: pick(['spiky', 'default', 'curly', 'side']), face: 'happy' }); c.g.position.set(-9 + i * 4.5, 0, 0); scene.add(c.g); return c; }); const co = coach('angry'); scene.add(co.g);
  return { ...sh, update(T) {
    crowd(T, 1); team.forEach((c, i) => cheerPose(c, T + i * .3)); const u = seg(T, 18.9, 19.6); co.g.position.set(lerp(14, 4, u), 0, 6); co.g.rotation.y = u < 1 ? -Math.PI / 2 : 0; if (u < 1) walkPose(co, T, .7); else pointPose(co, T);
    const sw = T > 19.0; const k = ease(seg(T, sw ? 19.0 : 18.0, sw ? 20.0 : 19.0)); if (!sw) look(camera, 0, lerp(10, 22, k), 30, 0, lerp(8, 30, k), -40, 0, T); else look(camera, lerp(10, 7, k), 5, 18, 3, 4.5, 3, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 18.11, 'THE BIG FINAL!', '#ffd23a', .13, true, .95).concat(P(T, 19.36, 'COACH', '#4fc3ff', .13, true)), punch: sw ? 19.02 : 18.02 };
  } };
});
// 13 one rule: NO MEAT before the game – coach holds up a sign, drumstick crossed out
S(20.0, 22.1, () => {
  const { sh, scene, crowd } = stadium({ seed: 13, board: false }); const camera = sh.camera; const co = coach('angry'); scene.add(co.g);
  const nm = sign('NO MEAT!', 6.5, 3, '#ffffff', '#d62839', { border: 'rgba(214,40,57,1)' }); scene.add(nm); nm.position.set(0, 10.6, .3);
  return { ...sh, update(T) {
    crowd(T, .3); idlePose(co, T, .2); co.armR.rotation.z = 2.75; co.armL.rotation.z = -2.75; const jy = T > 20.7 ? Math.abs(Math.sin(T * 9)) * .3 : 0; co.g.position.y = jy; nm.position.y = 10.6 + jy; nm.rotation.z = Math.sin(T * 5) * .05;
    const k = easeOut(seg(T, 20.0, 21.0)); look(camera, lerp(5, 1, k), 7, lerp(22, 16, k), 0, 8.4, 0, shake(T, 20.71, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 20.07, 'ONE RULE:', '#ffffff', .13, true), punch: T > 20.7 ? 20.71 : 20.02 };
  } };
});
// 14 but Leo is so hungry – in the locker room, belly rumbling, sees a nugget box
S(22.1, 23.8, () => {
  const sh = makeShell({ sky: 0xdfe8f0, fog: [40, 160], shadowSize: 16 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0xb7c0ca, 200);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 20), M(0x9fd2ff)); back.position.set(0, 10, -6); scene.add(back); for (let i = 0; i < 8; i++) { box(scene, 2.6, 8, 1.6, [GREEN, 0x2aa04c][i % 2], -10 + i * 2.9, 4, -5, .1); box(scene, .3, .8, .1, 0xdddddd, -10.6 + i * 2.9, 4.5, -4.15, .03); }
  const l = leo('tired', 0); scene.add(l.g); const bx = new THREE.Group(); scene.add(bx); box(bx, 1.8, 1.4, 1.2, RED, 0, 0, 0, .1); const nl = sign('NUGGETS', 1.8, .6, '#ffd23a', '#d62839'); nl.position.set(0, 0, .65); bx.add(nl); bx.position.set(4, 3.8, 1); box(scene, 4, 3.1, 3, 0x8a5a35, 4, 1.55, 1, .1);
  return { ...sh, update(T) {
    idlePose(l, T, .2); l.armL.rotation.x = -.6; l.armR.rotation.x = -.6; l.armL.rotation.z = .4; l.armR.rotation.z = -.4; l.hips.rotation.z = Math.sin(T * 25) * .04 * (T > 22.8 ? 1 : 0); l.head.rotation.y = T > 23.0 ? .8 : 0; l.setFace(T > 23.0 ? 'love' : 'tired');
    const k = ease(seg(T, 22.1, 23.8)); look(camera, lerp(-2, 2, k), 5, lerp(12, 10, k), 1.5, 4.3, 0, shake(T, 22.8, .12, .8), T); sh.focus(0, 0, 0);
    return { popups: P(T, 22.14, 'BUT...', '#ffffff', .13, true, .6).concat(P(T, 22.79, 'SO HUNGRY...', '#ffd23a', .13, true)), punch: 22.12 };
  } };
});
// 15 he eats one tiny chicken nugget – extreme close-up, slow push
S(23.8, 26.0, () => {
  const sh = makeShell({ sky: 0xdfe8f0, fog: [40, 160], shadowSize: 12 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0xb7c0ca, 200);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 20), M(0x9fd2ff)); back.position.set(0, 10, -6); scene.add(back); for (let i = 0; i < 8; i++) box(scene, 2.6, 8, 1.6, [GREEN, 0x2aa04c][i % 2], -10 + i * 2.9, 4, -5, .1);
  const l = leo('happy', 0); scene.add(l.g); const n = nugget(l.armR, .9); n.position.set(0, -2.1, .5); const sp = sparkles(scene, 16, [0xffd23a, 0xffffff]);
  return { ...sh, update(T) {
    const bite = T > 25.2; eatPose(l, T); l.armR.rotation.x = bite ? -2.7 : -1.9; l.armR.rotation.z = bite ? .6 : .35; n.visible = T < 25.5; l.setFace(bite ? 'grin' : 'happy'); sp(T, .8, 5.6, 1.5, T < 25.2 ? .5 : 0);
    const k = easeIn(seg(T, 23.8, 26.0)); look(camera, lerp(3, 1.2, k), lerp(6, 6.4, k), lerp(9, 5.5, k), .3, 6, .5, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 24.29, 'ONE TINY NUGGET', '#ffd23a', .13, true, 1.1).concat(P(T, 25.38, 'CRUNCH!', '#ff2d55', .13, true)), punch: bite ? 25.25 : 23.82, vignette: .35 };
  } };
});
// 16 kickoff – whistle – his arms turn into wings! feathers burst
S(26.0, 28.4, () => {
  const { sh, scene, crowd } = stadium({ seed: 16 }); const camera = sh.camera; const l = leo('determined', 0); scene.add(l.g); const b = ball(scene); b.position.set(1.8, .9, 1.5); const r = referee('happy', 0); r.g.position.set(-8, 0, -6); scene.add(r.g); const fe = feathers(scene, 30);
  return { ...sh, update(T) {
    crowd(T, .8); idlePose(r, T, .2); r.armR.rotation.x = -2.6; const w = seg(T, 27.2, 27.9); l.setChick(easeOut(w)); if (w > 0) { l.setFace('shock'); flapPose(l, T, .8, w); } else idlePose(l, T, .2); fe(w > 0 ? T - 27.2 : -1, 0, 6, 0);
    const sw = T > 27.1; const k = ease(seg(T, sw ? 27.1 : 26.0, sw ? 28.4 : 27.1)); if (!sw) look(camera, lerp(-14, -10, k), 5, 12, -6, 5, -3, 0, T); else look(camera, 2, 5.5, lerp(13, 10, k), 0, 5, 0, shake(T, 27.75, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 26.0, 'KICKOFF!', '#ffffff', .13, true, 1.6).concat(P(T, 27.75, 'WINGS?!', '#ffd23a', .13, true)), punch: sw ? 27.75 : 26.02 };
  } };
});
// 17 CTA 1 – chicken Leo points at the viewer
S(28.4, 30.7, () => {
  const { sh, scene, crowd } = stadium({ seed: 17 }); const camera = sh.camera; const l = leo('grin', 1); scene.add(l.g);
  return { ...sh, update(T) {
    crowd(T, .6); pointPose(l, T); l.armL.rotation.z = -1.6 - Math.sin(T * 14) * .5; l.g.rotation.y = 0;
    const k = ease(seg(T, 28.4, 30.7)); look(camera, lerp(-2, 2, k), 5.5, lerp(14, 12, k), 0, 4.8, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 28.5, text: 'COMMENT "CHICKEN"', sub: 'would you still play?' }, popups: P(T, 28.5, 'PLAY OR NOT?', '#ffd23a', .13, true), punch: 28.42 };
  } };
});
// 18 Leo flaps across the field – players dodge
S(30.7, 32.4, () => {
  const { sh, scene, crowd } = stadium({ seed: 18 }); const camera = sh.camera; const l = leo('grin', 1); l.g.rotation.y = Math.PI / 2; scene.add(l.g); const b = ball(scene);
  const opp = [0, 1, 2].map(i => { const c = makeChar({ shirt: RED, pants: 0x1b1b1b, skin: Object.values(SKINS)[i + 1], hair: pick(['default', 'spiky', 'bald']), face: 'shock' }); c.g.position.set(4 + i * 7, 0, (i % 2 ? 4 : -4)); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    crowd(T, .8); const x = (T - 30.7) * 12 - 6; l.g.position.set(x, 1 + Math.abs(Math.sin(T * 8)) * 1.5, 0); flapRun(l, T, 1.2); b.position.set(x + 2, .9, .5); b.rotation.z = -T * 14;
    opp.forEach((c, i) => { const near = x > c.position?.x; shockPose(c, T); c.g.rotation.y = -Math.PI / 2; c.hips.rotation.z = (i % 2 ? 1 : -1) * clamp((x - (c.g.position.x - 6)) / 6) * .6; });
    look(camera, x - 6, 4, 14, x + 3, 3.5, 0, .08, T); sh.focus(x, 0, 0);
    return { popups: P(T, 31.07, 'FLAP FLAP!', '#ffffff', .13, true), punch: 30.72, speed: .4 };
  } };
});
// 19 he jumps over the goalkee– goalkeeper
S(32.4, 34.5, () => {
  const { sh, scene, crowd } = stadium({ seed: 19 }); const camera = sh.camera; const l = leo('grin', 1); l.g.rotation.y = Math.PI / 2; scene.add(l.g);
  const gk = makeChar({ shirt: 0xffd23a, sleeve: 0x111111, pants: 0x1b1b1b, skin: SKINS.dark, hair: 'cap', capColor: 0x111111, face: 'determined' }); gk.g.position.set(44, 0, 0); gk.g.rotation.y = -Math.PI / 2; scene.add(gk.g);
  return { ...sh, update(T) {
    crowd(T, .9); const u = seg(T, 32.4, 34.5); const x = lerp(30, 54, u); const hop = Math.sin(seg(T, 33.0, 34.2) * Math.PI); l.g.position.set(x, hop * 9, 0); if (hop > .05) flapPose(l, T, 1.4); else flapRun(l, T, 1.2);
    if (T > 33.4) { gk.setFace('shock'); resetPose(gk); gk.armL.rotation.z = -2.8; gk.armR.rotation.z = 2.8; gk.g.position.y = Math.max(0, Math.sin(seg(T, 33.4, 34.2) * Math.PI)) * 2.5; } else { idlePose(gk, T, .2); gk.armL.rotation.z = -1.1; gk.armR.rotation.z = 1.1; }
    look(camera, lerp(36, 44, u), 4 + hop * 4, 17, lerp(38, 48, u), 5 + hop * 5, 0, 0, T); sh.focus(44, 0, 0);
    return { popups: P(T, 32.57, 'OVER THE GOALIE!', '#ffd23a', .13, true), punch: 32.42 };
  } };
});
// 20 he steals the ball with his beak – peck!
S(34.5, 35.9, () => {
  const { sh, scene, crowd } = stadium({ seed: 20 }); const camera = sh.camera; const l = leo('grin', 1); l.g.rotation.y = Math.PI / 2; scene.add(l.g); const o = makeChar({ shirt: RED, pants: 0x1b1b1b, skin: SKINS.tan, hair: 'spiky', hairColor: 0x111111, face: 'happy' }); o.g.position.set(5, 0, 0); o.g.rotation.y = -Math.PI / 2; scene.add(o.g); const b = ball(scene);
  return { ...sh, update(T) {
    crowd(T, .6); const peck = T > 35.4; resetPose(l); l.hips.rotation.x = peck ? .9 : .3; l.head.rotation.x = peck ? -.5 : 0; flapPose(l, T, .7, .5); l.hips.rotation.x = peck ? 1.0 : .3; l.g.position.set(1, 0, 0);
    b.position.set(peck ? lerp(3.2, -2, seg(T, 35.45, 35.9)) : 3.6, .9, 0); b.rotation.z = T * 10; if (peck) { o.setFace('shock'); shockPose(o, T); } else runPose(o, T * 9, .6);
    const k = ease(seg(T, 34.5, 35.9)); look(camera, 4, 4.5, lerp(15, 12, k), 2.5, 3.8, 0, shake(T, 35.45, .25), T); sh.focus(0, 0, 0);
    return { popups: P(T, 34.6, 'STEAL!', '#ffffff', .13, true, .85).concat(P(T, 35.5, 'WITH HIS BEAK!', '#ffa31a', .13, true)), punch: peck ? 35.45 : 34.52 };
  } };
});
// 21 the crowd goes crazy – stands jumping, confetti
S(35.9, 37.6, () => {
  const { sh, scene, crowd } = stadium({ seed: 21, n: 130 }); const camera = sh.camera; const cf = confettiSystem(scene, 70, new THREE.Vector3(0, 14, -20)); const fans = [0, 1, 2].map(i => { const c = fan('grin'); c.g.position.set(-5 + i * 5, 0, -6); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    crowd(T, 1.6); cf(T - 36.0); fans.forEach((c, i) => cheerPose(c, T + i * .2));
    const k = ease(seg(T, 35.9, 37.6)); look(camera, lerp(-12, 12, k), lerp(4, 7, k), 14, 0, 7, -24, 0, T); sh.focus(0, 0, -15);
    return { popups: P(T, 36.07, 'CROWD GOES CRAZY!', '#ffd23a', .13, true), punch: 35.92, speed: .3 };
  } };
});
// 22 but the other team's captain ate a bull for lunch – horns burst out
S(37.6, 39.8, () => {
  const { sh, scene, crowd } = stadium({ seed: 22 }); const camera = sh.camera; const c = captain('angry'); scene.add(c.g); const br = burger(c.armR, .8); br.position.set(0, -2.2, .6);
  const horns = c.head.children.filter(m => m.geometry && m.geometry.type === 'ConeGeometry');
  return { ...sh, update(T) {
    crowd(T, .3); const h = easeOut(seg(T, 39.0, 39.4)); horns.forEach(m => m.scale.setScalar(Math.max(.02, h))); br.visible = T < 38.9;
    if (T < 38.9) eatPose(c, T); else { idlePose(c, T, .2); c.armL.rotation.z = -.6; c.armR.rotation.z = .6; c.hips.rotation.x = .25; c.g.position.y = Math.abs(Math.sin(T * 14)) * .2; }
    const k = ease(seg(T, 37.6, 39.8)); look(camera, lerp(6, 2, k), lerp(4, 7.5, k), lerp(18, 13, k), 0, 6.8, 0, shake(T, 39.1, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 37.64, 'THE CAPTAIN...', '#ffffff', .13, true, 1.4).concat(P(T, 39.14, 'ATE A BULL!', '#ff2d55', .13, true)), punch: T > 39.05 ? 39.1 : 37.62, vignette: .3 };
  } };
});
// 23 he charges straight at Leo – dust and steam
S(39.8, 41.7, () => {
  const { sh, scene, crowd } = stadium({ seed: 23 }); const camera = sh.camera; const c = captain('angry'); c.g.rotation.y = -Math.PI / 2; scene.add(c.g); const l = leo('shock', 1); l.g.rotation.y = Math.PI / 2; scene.add(l.g); const ds = dustSystem(scene, 24, 0xc9b48a);
  return { ...sh, update(T) {
    crowd(T, .8); const u = T - 39.8; const cx = 18 - u * 12; c.g.position.set(cx, 0, 0); runPose(c, T * 13, 1); c.hips.rotation.x = .6; c.head.rotation.x = -.5; ds((u * 2) % 1.2, cx + 2, 0);
    l.g.position.set(-6, 0, 0); shockPose(l, T); l.armL.rotation.z = -1.6 - Math.sin(T * 20) * .6; l.armR.rotation.z = 1.6 + Math.sin(T * 20) * .6;
    const sw = T > 40.7; if (!sw) look(camera, cx - 14, 2.5, 4, cx, 6, 0, .2, T); else look(camera, -12, 4, 6, cx, 5, 0, .15, T); sh.focus(cx, 0, 0);
    return { popups: P(T, 40.36, 'CHARGE!', '#ff2d55', .13, true), punch: sw ? 40.72 : 39.82, speed: .7 };
  } };
});
// 24 CTA 2 – chase across the field, follow now!
S(41.7, 44.1, () => {
  const { sh, scene, crowd } = stadium({ seed: 24 }); const camera = sh.camera; const c = captain('angry'); c.g.rotation.y = Math.PI / 2; scene.add(c.g); const l = leo('shock', 1); l.g.rotation.y = Math.PI / 2; scene.add(l.g);
  return { ...sh, update(T) {
    crowd(T, 1); const u = T - 41.7; const lx = -20 + u * 13; l.g.position.set(lx, Math.abs(Math.sin(T * 8)) * 1.2, 0); flapRun(l, T, 1.3); c.g.position.set(lx - 7 + Math.sin(T * 2) * .6, 0, 0); runPose(c, T * 13, 1); c.hips.rotation.x = .6;
    look(camera, lx + 6, 5, 16, lx - 2, 4, 0, .06, T); sh.focus(lx, 0, 0);
    return { cta: { kind: 'follow', t0: 41.79, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' }, popups: P(T, 43.32, 'EVEN CRAZIER!', '#ffd23a', .13, true), punch: 41.72, speed: .4 };
  } };
});
// 25 Leo flaps his wings as hard as he can – takes off
S(44.1, 46.3, () => {
  const { sh, scene, crowd } = stadium({ seed: 25 }); const camera = sh.camera; const l = leo('determined', 1); scene.add(l.g); const fe = feathers(scene, 30); const ds = dustSystem(scene, 20, 0xffffff);
  return { ...sh, update(T) {
    crowd(T, 1); const lift = easeIn(seg(T, 45.2, 46.3)); l.g.position.set(0, lift * 7, 0); flapPose(l, T, 1.8); l.g.rotation.y = .2; fe(T - 44.1, 0, 5 + lift * 7, 0); ds(T - 45.2, 0, 0);
    const k = ease(seg(T, 44.1, 46.3)); look(camera, lerp(-3, 3, k), lerp(2, 4, k), lerp(11, 14, k), 0, 5 + lift * 6, 0, .1, T); sh.focus(0, 0, 0);
    return { popups: P(T, 44.57, 'FLAP HARDER!', '#ffffff', .13, true), punch: 44.12, speed: .3 + lift * .4 };
  } };
});
// 26 he flies over the bull, over the whole team – aerial
S(46.3, 48.6, () => {
  const { sh, scene, crowd } = stadium({ seed: 26, shadow: 60 }); const camera = sh.camera; const l = leo('grin', 1); l.g.rotation.y = Math.PI / 2; scene.add(l.g); const b = ball(scene);
  const c = captain('shock'); c.g.rotation.y = -Math.PI / 2; c.g.position.set(14, 0, 0); scene.add(c.g); const team = [0, 1, 2, 3].map(i => { const p = makeChar({ shirt: RED, pants: 0x1b1b1b, skin: Object.values(SKINS)[i], hair: pick(['default', 'spiky', 'bald', 'curly']), face: 'shock' }); p.g.position.set(22 + i * 5, 0, (i % 2 ? 5 : -5)); p.g.rotation.y = -Math.PI / 2; scene.add(p.g); return p; });
  return { ...sh, update(T) {
    crowd(T, 1); const u = seg(T, 46.3, 48.6); const x = lerp(4, 44, u); l.g.position.set(x, 11, 0); flapPose(l, T, 1.4); b.position.set(x + 1.5, 9, .3); b.rotation.z = -T * 10;
    shockPose(c, T); c.head.rotation.x = -.6; team.forEach((p, i) => { shockPose(p, T + i); p.head.rotation.x = -.6; p.g.rotation.y = x > p.g.position.x ? Math.PI / 2 : -Math.PI / 2; });
    look(camera, x - 10, 7, 22, x + 4, 9.5, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 46.5, 'OVER THE BULL!', '#ffd23a', .13, true, 1.1).concat(P(T, 47.61, 'OVER EVERYONE!', '#ffffff', .13, true)), punch: T > 47.6 ? 47.6 : 46.32, speed: .5 };
  } };
});
// 27 and heads the ball into the goal – net bulges
S(48.6, 50.5, () => {
  const { sh, scene, crowd, g1 } = stadium({ seed: 27 }); const camera = sh.camera; const l = leo('determined', 1); l.g.rotation.y = Math.PI / 2; scene.add(l.g); const b = ball(scene);
  return { ...sh, update(T) {
    crowd(T, 1); const u = seg(T, 48.6, 49.2); l.g.position.set(lerp(38, 44, u), lerp(8, 5, u), 0); headerPose(l); l.armL.rotation.z = -1.6 - Math.sin(T * 16) * .8; l.armR.rotation.z = 1.6 + Math.sin(T * 16) * .8;
    const v = seg(T, 49.1, 49.9); b.position.set(lerp(46, 56.5, v), lerp(9.5, 4, v), lerp(0, 2, v)); b.rotation.z = -T * 20; g1.userData.net.position.x = 4 + Math.sin(seg(T, 49.85, 50.5) * Math.PI) * 1.6;
    const sw = T > 49.6; if (!sw) look(camera, 36, 6, 12, 44, 7, 0, 0, T); else look(camera, 66, 5, 10, 53, 4, 0, shake(T, 49.9, .35), T); sh.focus(48, 0, 0);
    return { popups: P(T, 48.86, 'HEADER!', '#ffffff', .13, true), punch: sw ? 49.62 : 48.62, speed: .4 };
  } };
});
// 28 GOAL! The whole stadium cheers – confetti, Leo celebrates
S(50.5, 53.1, () => {
  const { sh, scene, crowd } = stadium({ seed: 28, n: 130, boardText: 'FINAL\nGREEN 1 : 0 RED' }); const camera = sh.camera; const l = leo('grin', 1); scene.add(l.g); const cf = confettiSystem(scene, 80, new THREE.Vector3(0, 12, 0)); const team = [0, 1, 2].map(i => { const c = makeChar({ shirt: GREEN, pants: 0xffffff, skin: Object.values(SKINS)[i + 1], hair: pick(['spiky', 'default', 'curly']), face: 'grin' }); c.g.position.set(-6 + i * 6, 0, -4); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    crowd(T, 1.8); cf(T - 50.55); cheerPose(l, T); l.armL.rotation.z = -1.6 - Math.sin(T * 18) * .8; l.armR.rotation.z = 1.6 + Math.sin(T * 18) * .8; l.g.position.y = Math.abs(Math.sin(T * 6)) * 2.5; team.forEach((c, i) => cheerPose(c, T + i * .3));
    const sw = T > 51.7; const k = ease(seg(T, sw ? 51.7 : 50.5, sw ? 53.1 : 51.7)); if (!sw) look(camera, 0, lerp(4, 6, k), lerp(9, 15, k), 0, 5, 0, shake(T, 50.57, .4), T); else look(camera, lerp(-14, 10, k), 9, 22, 0, 10, -26, 0, T); sh.focus(0, 0, -5);
    return { popups: P(T, 50.57, 'GOAL!!!', '#3dd16b', .13, true, 1.2).concat(P(T, 51.79, 'STADIUM CHEERS!', '#ffd23a', .13, true)), punch: sw ? 51.72 : 50.57 };
  } };
});
// 29 but then the referee starts running... (quiet, he picks up the trophy)
S(53.1, 54.9, () => {
  const { sh, scene, crowd } = stadium({ seed: 29 }); const camera = sh.camera; const r = referee('grin', 0); scene.add(r.g); const tp = trophy(scene, 1.1); const ped = box(scene, 2.6, 3, 2.6, 0xffffff, -3, 1.5, 0, .1);
  return { ...sh, update(T) {
    crowd(T, .2); const grab = T > 53.6; tp.position.copy(grab ? new THREE.Vector3(r.g.position.x + .3, 3.2, 1.6) : new THREE.Vector3(-3, 3, 0));
    const u = seg(T, 53.9, 54.9); r.g.position.set(lerp(-1, 6, u * u), 0, 0); if (T > 53.9) { runPose(r, T * 9, .8); r.g.rotation.y = Math.PI / 2; r.armR.rotation.x = -1.2; } else { idlePose(r, T, .2); r.g.rotation.y = -.6; r.armR.rotation.x = -1.2; } tp.position.x = grab ? r.g.position.x + (T > 53.9 ? 1.2 : -.6) : -3;
    const k = ease(seg(T, 53.1, 54.9)); look(camera, lerp(-6, 0, k), 5, 14, r.g.position.x - 1, 4.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 53.2, 'BUT THEN...', '#ffffff', .13, true, 1.0).concat(P(T, 54.29, 'THE REFEREE?!', '#ff2d55', .13, true)), punch: 53.12, vignette: .4 };
  } };
});
// 30 faster... and faster – speed lines, dust trail, spots appear
S(54.9, 56.6, () => {
  const { sh, scene, crowd } = stadium({ seed: 30 }); const camera = sh.camera; const r = referee('grin', 0); r.g.rotation.y = Math.PI / 2; scene.add(r.g); const tp = trophy(r.armR, .5); tp.position.set(0, -2.4, .7); const ds = dustSystem(scene, 24, 0xc9b48a);
  return { ...sh, update(T) {
    crowd(T, .6); const sp = T > 55.8 ? 2 : 1.2; const x = (T - 54.9) * 18 * sp - 10; r.g.position.set(x, 0, 0); runPose(r, T * 12 * sp, 1); r.armR.rotation.x = -1.4; r.setCheetah(seg(T, 55.8, 56.3) * .6); ds((T * 3) % 1.2, x - 2, 0);
    look(camera, x + (T > 55.8 ? -8 : 7), 3.5, 11, x, 4, 0, .12, T); sh.focus(x, 0, 0);
    return { popups: P(T, 54.93, 'FASTER...', '#ffffff', .13, true, .9).concat(P(T, 55.86, 'AND FASTER!', '#ff8c1a', .13, true)), punch: T > 55.85 ? 55.86 : 54.92, speed: T > 55.8 ? 1 : .6 };
  } };
});
// 31 the referee ate a cheetah burger – reveal: ears, spots, tail
S(56.6, 58.8, () => {
  const { sh, scene, crowd } = stadium({ seed: 31, sky: 0xffb070, sun: 2.0 }); const camera = sh.camera; const r = referee('grin', 1); scene.add(r.g); const br = burger(r.armL, .7); br.position.set(0, -2.1, .6); const sl = sparkles(scene, 20, [0xffa31a, 0xffd23a]);
  return { ...sh, update(T) {
    crowd(T, .2); r.setCheetah(easeOut(seg(T, 56.6, 57.3))); idlePose(r, T, .2); r.armL.rotation.x = -1.6; r.armL.rotation.z = .3; r.g.rotation.y = -.15; const tail = r.hips.children[r.hips.children.length - 1]; tail.rotation.y = Math.sin(T * 6) * .5; sl(T, 0, 3, 0, 1);
    const k = easeOut(seg(T, 56.6, 57.9)); look(camera, lerp(5, 2, k), 5.5, lerp(16, 11, k), 0, 5.2, 0, shake(T, 57.86, .25), T); sh.focus(0, 0, 0);
    return { popups: P(T, 56.71, 'THE REFEREE ATE...', '#ffffff', .13, true, 1.15).concat(P(T, 57.86, 'A CHEETAH BURGER!', '#ff8c1a', .13, true)), punch: T > 57.85 ? 57.86 : 56.62, vignette: .3 };
  } };
});
// 32 nobody can catch him – everyone chasing, he zooms off with the trophy
S(58.8, 60.3, () => {
  const { sh, scene, crowd } = stadium({ seed: 32, shadow: 60 }); const camera = sh.camera; const r = referee('grin', 1); r.g.rotation.y = Math.PI / 2; scene.add(r.g); const tp = trophy(r.armR, .5); tp.position.set(0, -2.4, .7);
  const ch = [leo('shock', 1), coach('angry'), captain('angry'), makeChar({ shirt: GREEN, pants: 0xffffff, face: 'shock', hair: 'curly' })]; ch.forEach((c, i) => { c.g.rotation.y = Math.PI / 2; c.g.position.z = (i - 1.5) * 2.2; scene.add(c.g); });
  return { ...sh, update(T) {
    crowd(T, .5); const u = T - 58.8; const rx = 6 + u * 28; r.g.position.set(rx, 0, 0); runPose(r, T * 20, 1.1); r.armR.rotation.x = -1.4; ch.forEach((c, i) => { c.g.position.x = -10 + u * 6 - i * 2; runPose(c, T * 11 + i, 1); if (i === 0) flapRun(c, T, 1); });
    look(camera, -32 + u * 6, 13, 6, rx, 2, 0, 0, T); sh.focus(rx * .5, 0, 0);
    return { popups: P(T, 58.86, 'NOBODY CAN CATCH HIM!', '#ffd23a', .13, true), punch: 58.82, speed: .6 };
  } };
});
// 33 he just ran away with the trophy – out of the stadium gate, through town, dust cloud
S(60.3, 61.7, () => {
  const { sh, scene } = town({ seed: 33 }); const camera = sh.camera; const r = referee('grin', 1); r.g.rotation.y = Math.PI / 2; scene.add(r.g); const tp = trophy(r.armR, .5); tp.position.set(0, -2.4, .7); const ds = dustSystem(scene, 30, 0xd9cbb0);
  return { ...sh, update(T) {
    const u = T - 60.3; const x = -20 + u * 45; r.g.position.set(x, 0, 0); runPose(r, T * 22, 1.1); r.armR.rotation.x = -1.4; ds((u * 2.5) % 1.2, x - 3, 0);
    look(camera, x - 7, 4, 14, x, 4, 0, .1, T); sh.focus(x, 0, 0);
    return { popups: P(T, 60.43, 'TROPHY GONE!', '#ff2d55', .13, true), punch: 60.32, speed: .8 };
  } };
});
// 34 What animal would you eat? – Leo (chicken) and the bull captain stare, dust cloud on the horizon
S(61.7, 63.7, () => {
  const { sh, scene, crowd } = stadium({ seed: 34 }); const camera = sh.camera; const l = leo('shock', 1); l.g.position.set(-2.5, 0, 0); scene.add(l.g); const c = captain('shock'); c.g.position.set(3.5, 0, -1); scene.add(c.g);
  return { ...sh, update(T) {
    crowd(T, .2); shockPose(l, T); l.armL.rotation.z = -1.6 - Math.sin(T * 3) * .2; idlePose(c, T, .3); c.armR.rotation.z = 1.0; l.head.rotation.y = .4; c.head.rotation.y = -.4;
    const k = ease(seg(T, 61.7, 63.7)); look(camera, lerp(-2, 1, k), 6, lerp(16, 14, k), .5, 5.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 61.79, 'WHAT WOULD YOU EAT?', '#ffd23a', .13, true), punch: 61.72 };
  } };
});
// 35 end – the whole team cheering, chicken Leo flapping, referee far away with the trophy
S(63.7, 68.0, () => {
  const { sh, scene, crowd } = stadium({ seed: 35, n: 120, boardText: 'FINAL\nGREEN 1 : 0 RED' }); const camera = sh.camera; const l = leo('grin', 1); scene.add(l.g); const r = referee('grin', 1); r.g.rotation.y = Math.PI / 2; scene.add(r.g); const tp = trophy(r.armR, .5); tp.position.set(0, -2.4, .7);
  const cf = confettiSystem(scene, 60, new THREE.Vector3(0, 12, 2)); const sp = sparkles(scene, 24); const team = [0, 1].map(i => { const c = makeChar({ shirt: GREEN, pants: 0xffffff, skin: Object.values(SKINS)[i + 2], hair: pick(['spiky', 'curly']), face: 'grin' }); c.g.position.set(i ? 5 : -5, 0, -2); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    crowd(T, 1.2); cf(T - 63.8); sp(T, 0, 2, 2, 1); flapPose(l, T, 1); l.g.position.y = 1 + Math.abs(Math.sin(T * 4)) * 1.5; team.forEach((c, i) => cheerPose(c, T + i * .4)); r.g.position.set(-30 + (T - 63.7) * 14, 0, -20); runPose(r, T * 20, 1); r.armR.rotation.x = -1.4;
    const u = ease(seg(T, 63.7, 68)); look(camera, lerp(-10, 9, u), lerp(6, 8, u), lerp(20, 19, u), 0, 5, -2, 0, T); sh.focus(0, 0, -4);
    return { endcard: T - 64.9, popups: P(T, 63.75, 'FOLLOW FOR PART 2!', '#ffd23a', .3, false, 1.1), punch: 63.72 };
  } };
});
