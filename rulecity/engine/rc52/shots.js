// =====================================================================
// RC52 – In a town where your pet turns into a giant robot when you whistle (mailman's cat robot carries the mail, grandma's parrot robot flies her home, baker's dog robot eats the bread; shy Milo never whistles – at the science fair he gets nervous and whistles, hamster Nibbles grows into a robot as tall as the school; Milo's rocket starts by itself and zooms to the city – Nibbles stomps over the cars, across the bridge, jumps and catches it, gets pulled into the sky; Milo whistles again, rocket boots, soft landing on the school roof – twist: the principal whistles and his goldfish is a robot too, and it wants a race). Timed to rc52/words.json (voice atempo 1.22)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, confettiSystem, checkerTex, room } from '../kit.js';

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
const pp = (T, list) => { let r = []; list.forEach(([t0, txt, c, d]) => { r = r.concat(P(T, t0, txt, c, .13, true, d ?? 99)); }); return r; };
const lastPunch = (T, ts) => { let p = ts[0]; ts.forEach(t => { if (T > t - .05) p = t; }); return p; };

// ---------- robots ----------
const CYAN = 0x5ff3ff;
function robot(o = {}) {
  const kind = o.kind ?? 'hamster', col = o.col ?? 0xf0a040, col2 = o.col2 ?? 0xfff1d6;
  const mm = M(col, { metalness: .45, roughness: .35 }), m2 = M(col2, { metalness: .25, roughness: .45 }), dk = M(0x4a505a, { metalness: .6, roughness: .3 });
  const eyeC = o.eye ?? CYAN; const em = M(eyeC, { emissive: eyeC, emissiveIntensity: 1.6 });
  const g = new THREE.Group(); const hips = new THREE.Group(); hips.position.y = 3.2; g.add(hips);
  box(hips, 4, 3.6, 2.6, mm, 0, 1.9, 0, .4); box(hips, 2.6, 2.0, .3, m2, 0, 1.8, 1.3, .2);
  [0xff3a3a, 0x3dd16b, 0x2fa3ff].forEach((c, i) => box(hips, .45, .45, .2, M(c, { emissive: c, emissiveIntensity: 1 }), -.8 + i * .8, 2.3, 1.5, .08));
  const head = new THREE.Group(); head.position.y = 3.8; hips.add(head);
  box(head, 3.4, 2.8, 3, mm, 0, 1.4, 0, .5); box(head, 2.8, 1.8, .2, M(0x1d2230, { roughness: .3 }), 0, 1.35, 1.45, .15);
  const eyes = [-.65, .65].map(x => box(head, .7, .6, .2, em, x, 1.55, 1.58, .1)); box(head, 1.0, .18, .2, em, 0, .85, 1.58, .05);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 1.2, 6), dk); ant.position.set(0, 3.3, 0); head.add(ant);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), M(0xff3a3a, { emissive: 0xff2020, emissiveIntensity: 1.2 })); bulb.position.set(0, 3.95, 0); head.add(bulb);
  if (kind === 'hamster') {
    [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .4, 16), mm); e.rotation.x = HALF; e.position.set(s * 1.25, 3.0, 0); head.add(e); const ei = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .42, 16), M(0xff9fb8)); ei.rotation.x = HALF; ei.position.set(s * 1.25, 3.0, .05); head.add(ei);
      box(head, 1.0, 1.1, 1.4, m2, s * 1.9, .95, .55, .45); [0, 1].forEach(j => { const w = box(head, 1.2, .08, .08, 0x1d1d1d, s * 2.3, .9 + j * .3, 1.2, .02); w.rotation.z = s * (j ? .15 : -.15); }); });
    [-.17, .17].forEach(x => box(head, .3, .5, .15, 0xffffff, x, .4, 1.58, .05));
  } else if (kind === 'cat') {
    [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.ConeGeometry(.75, 1.5, 4), mm); e.position.set(s * 1.1, 3.4, 0); e.rotation.y = Math.PI / 4; head.add(e); [0, 1].forEach(j => { const w = box(head, 1.3, .08, .08, 0x1d1d1d, s * 1.9, .9 + j * .3, 1.55, .02); w.rotation.z = s * (j ? .15 : -.15); }); });
    const tail = box(hips, .5, .5, 4, mm, 0, 1.2, -3, .2); tail.rotation.x = -.7;
  } else if (kind === 'dog') {
    [-1, 1].forEach(s => box(head, .6, 2.0, 1.3, 0x7a4a2a, s * 2.0, 1.4, 0, .25)); box(head, 1.6, 1.1, 1.2, m2, 0, .8, 2.0, .3); box(head, .6, .45, .3, 0x1d1d1d, 0, 1.2, 2.6, .1);
    const tail = box(hips, .45, .45, 2.4, mm, 0, 2.6, -2, .2); tail.rotation.x = .8;
  } else if (kind === 'parrot') {
    const bk = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.6, 6), M(0xffb020, { metalness: .3 })); bk.rotation.x = HALF; bk.position.set(0, 1.0, 2.2); head.add(bk);
    [0, 1, 2].forEach(i => { const c = box(head, .35, 1.2, .6, 0xff3a3a, 0, 3.0 + i * .15, -.6 + i * .5, .1); c.rotation.x = -.4 + i * .2; });
  } else if (kind === 'fish') {
    [-1, 1].forEach(s => { const f = box(head, .2, 1.6, 2.0, M(0xffd23a, { metalness: .3 }), s * 1.85, 1.2, -.2, .1); f.rotation.x = .4; f.rotation.y = s * .3; });
    const df = box(head, .3, 1.6, 2.4, M(0xffd23a, { metalness: .3 }), 0, 3.2, -.3, .1); df.rotation.x = -.3;
    box(head, 1.3, .5, .4, 0xff7aa0, 0, .7, 1.6, .2);
    const tail = new THREE.Group(); tail.position.set(0, 2, -1.5); hips.add(tail); [-1, 1].forEach(s => { const t = box(tail, .3, 2.8, 2.2, M(0xffd23a, { metalness: .3 }), 0, s * 1.0, -1.2, .1); t.rotation.x = s * .6; });
  }
  const limb = (x, arm) => { const p = new THREE.Group(); p.position.set(x, arm ? 3.2 : 0, 0); hips.add(p);
    if (arm) { box(p, 1.1, 2.8, 1.1, dk, 0, -1.3, 0, .2); box(p, 1.6, 1.2, 1.6, mm, 0, -3.0, 0, .35); }
    else { box(p, 1.3, 2.4, 1.3, dk, 0, -1.2, 0, .2); box(p, 1.9, 1.0, 2.4, mm, 0, -2.7, .3, .3); }
    return p; };
  const legL = limb(-1.1, false), legR = limb(1.1, false), armL = limb(-2.6, true), armR = limb(2.6, true);
  const flames = [legL, legR].map(l => { const f = new THREE.Group(); f.position.set(0, -3.2, .3); l.add(f); const a = new THREE.Mesh(new THREE.ConeGeometry(.85, 2.6, 12), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: .9 })); a.rotation.x = Math.PI; a.position.y = -1.3; f.add(a); const b = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.6, 10), new THREE.MeshBasicMaterial({ color: 0xfff2a0 })); b.rotation.x = Math.PI; b.position.y = -.8; f.add(b); f.visible = false; return f; });
  if (kind === 'parrot') [armL, armR].forEach((a, i) => { const w = box(a, .3, 4.2, 3.2, M(i ? 0x3dd16b : 0x3dd16b, { metalness: .3 }), (i ? 1 : -1) * .5, -2.2, -.8, .2); });
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; } });
  if (o.s) g.scale.setScalar(o.s);
  const r = { g, hips, head, armL, armR, legL, legR, flames, eyes,
    fire(on, T = 0) { flames.forEach((f, i) => { f.visible = on; f.scale.set(1, 1 + Math.sin(T * 40 + i) * .2, 1); }); } };
  return r;
}
function rReset(r) { [r.armL, r.armR, r.legL, r.legR, r.head, r.hips].forEach(p => p.rotation.set(0, 0, 0)); r.hips.position.y = 3.2; r.armL.rotation.z = -.12; r.armR.rotation.z = .12; }
function rIdle(r, T, k = 1) { rReset(r); r.hips.position.y = 3.2 + Math.sin(T * 3) * .08 * k; r.head.rotation.y = Math.sin(T * 1.5) * .15 * k; r.armL.rotation.x = Math.sin(T * 2) * .1 * k; r.armR.rotation.x = -Math.sin(T * 2) * .1 * k; }
function rWalk(r, ph, k = 1) { rReset(r); const s = Math.sin(ph); r.legL.rotation.x = s * .6 * k; r.legR.rotation.x = -s * .6 * k; r.armL.rotation.x = -s * .5 * k; r.armR.rotation.x = s * .5 * k; r.hips.position.y = 3.2 + Math.abs(Math.cos(ph)) * .35 * k; r.hips.rotation.z = s * .04 * k; }
function rWave(r, T) { rIdle(r, T, .5); r.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; }
function rCheer(r, T) { rIdle(r, T, .5); r.armL.rotation.z = -2.6 - Math.sin(T * 9) * .2; r.armR.rotation.z = 2.6 + Math.sin(T * 9) * .2; r.hips.position.y = 3.2 + Math.abs(Math.sin(T * 9)) * .5; }
function rJump(r, k = 1) { rReset(r); r.legL.rotation.x = -.9 * k; r.legR.rotation.x = .4 * k; r.armL.rotation.z = -2.4 * k; r.armR.rotation.z = 2.4 * k; }
function rHoldUp(r, T) { rReset(r); r.armR.rotation.z = 2.95; r.armL.rotation.z = -.6 + Math.sin(T * 8) * .2; r.legL.rotation.x = .35 + Math.sin(T * 9) * .15; r.legR.rotation.x = -.25 - Math.sin(T * 9) * .15; }
function pawR(r) { r.g.updateMatrixWorld(true); return r.armR.localToWorld(V(0, -3.6, 0)); }

// ---------- small pets & people ----------
function pet(kind = 'hamster', s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); const c = { hamster: 0xe8a050, cat: 0x9aa0a8, dog: 0xc8955a, parrot: 0x3dd16b, fish: 0xff8a1e }[kind];
  if (kind === 'parrot') { box(g, .9, 1.4, .9, c, 0, .9, 0, .3); box(g, .8, .7, .8, c, 0, 1.9, .1, .25); const bk = box(g, .3, .3, .5, 0xffb020, 0, 1.8, .6, .08); [-1, 1].forEach(x => box(g, .2, .9, .8, 0x2fa34b, x * .5, 1.0, -.1, .08)); box(g, .3, .6, .2, 0xff3a3a, 0, 2.3, 0, .05); }
  else if (kind === 'fish') { box(g, 1.2, .8, .4, c, 0, 0, 0, .3); const t = box(g, .5, .8, .1, 0xffd23a, -.75, 0, 0, .05); t.rotation.z = .3; }
  else { box(g, 1.3, 1.0, 1.8, c, 0, .6, 0, .4); box(g, 1.0, .5, 1.4, 0xfff1d6, 0, .3, .1, .3); box(g, 1.1, 1.0, 1.0, c, 0, 1.2, 1.0, .35);
    if (kind === 'hamster') [-1, 1].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), M(0xff9fb8)); e.position.set(x * .42, 1.8, .85); g.add(e); box(g, .35, .35, .35, 0xfff1d6, x * .5, 1.0, 1.4, .15); });
    if (kind === 'cat') [-1, 1].forEach(x => { const e = new THREE.Mesh(new THREE.ConeGeometry(.25, .5, 4), M(c)); e.position.set(x * .35, 1.9, 1.0); g.add(e); });
    if (kind === 'dog') [-1, 1].forEach(x => box(g, .25, .7, .5, 0x7a4a2a, x * .6, 1.3, .9, .1));
    [-.25, .25].forEach(x => box(g, .16, .16, .06, 0x111111, x, 1.35, 1.52, .03)); box(g, .2, .14, .06, 0xff7a9a, 0, 1.12, 1.53, .03); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], sleeve: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function kid(f = 'happy', i = 0) { const c = townie(f, i + 2); c.g.scale.setScalar(.75); return c; }
function milo(f = 'calm') {
  const c = makeChar({ skin: SKINS.light, shirt: 0x7ec8ff, sleeve: 0x7ec8ff, pants: 0x3b5bdb, hair: 'curly', hairColor: 0xc0552b, face: f, shoes: 0xffffff });
  box(c.hips, .7, .6, .12, 0x4f9fd8, .45, 1.25, .54, .05); box(c.hips, 1.6, 1.8, .7, 0xffd23a, 0, 1.1, -.85, .2);
  const hm = pet('hamster', .28); hm.position.set(.45, 1.45, .55); c.hips.add(hm); c.ham = hm;
  c.g.scale.setScalar(.8); return c;
}
function principal(f = 'neutral') { const c = makeChar({ skin: SKINS.tan, shirt: 0x5a6270, sleeve: 0x5a6270, pants: 0x3a3f48, tie: 0xe94b3c, hair: 'bald', face: f, mustache: true, shoes: 0x3a2a1a }); box(c.hips, .5, .8, .1, 0xffffff, 0, 1.6, .53, .03); return c; }
function mailman(f = 'grin') { const c = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, mustache: true }); box(c.hips, .5, 1.4, 1.2, 0x8a5a35, -1.35, .4, 0, .15); return c; }
function grandma(f = 'happy') { return makeChar({ skin: SKINS.pale, shirt: 0xff8fab, sleeve: 0xff8fab, dress: 0x9b6bd6, pants: 0x9b6bd6, hair: 'bun', hairColor: 0xdddddd, face: f, shoes: 0x6d4c41 }); }
function baker(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, sleeve: 0xffffff, pants: 0x2b2b2b, hair: 'bald', face: f, mustache: true }); box(c.head, 1.2, 1.3, 1.2, 0xffffff, 0, 2.0, 0, .3); box(c.head, 1.5, .3, 1.5, 0xffffff, 0, 1.4, 0, .1); return c; }
function whistlePose(c, T) { idlePose(c, T, .2); c.head.rotation.x = -.15; c.armR.rotation.x = -2.2; c.armR.rotation.z = .5; }
function shockPose(c, T) { idlePose(c, T, .3); c.armL.rotation.z = -2.3; c.armR.rotation.z = 2.3; }
function shyPose(c, T) { idlePose(c, T, .2); c.head.rotation.x = .3; c.armL.rotation.x = -.9; c.armR.rotation.x = -.9; c.armL.rotation.z = .5; c.armR.rotation.z = -.5; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5 + Math.sin(T * 10) * .1; }

// ---------- fx ----------
function noteTex() { return canvasTex(128, 128, (g) => { g.fillStyle = '#ffd23a'; g.strokeStyle = '#2b2b2b'; g.lineWidth = 8; g.beginPath(); g.ellipse(44, 96, 24, 17, -.4, 0, 7); g.fill(); g.stroke(); g.fillRect(62, 18, 10, 80); g.strokeRect(62, 18, 10, 80); g.beginPath(); g.moveTo(72, 18); g.quadraticCurveTo(108, 34, 100, 66); g.quadraticCurveTo(96, 44, 72, 42); g.fill(); g.stroke(); }); }
let NT = null;
function notes(scene, n = 6) { if (!NT) NT = noteTex(); const ps = [...Array(n)].map((_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: NT, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return { s, i }; });
  return (T, t0, o, d = V(1, 0, 0), sc = 1, dur = 1.3) => ps.forEach(({ s, i }) => { const u = (T - t0 - i * .12) / dur; s.visible = u > 0 && u < 1; if (!s.visible) return; s.position.set(o.x + d.x * u * 3 * sc + Math.sin(u * 9 + i) * .4 * sc, o.y + u * 2.5 * sc + i * .1, o.z + d.z * u * 3 * sc); s.scale.setScalar((.6 + u * .5) * sc); s.material.opacity = 1 - u * u; }); }
function sparkles(scene, n = 30, col = CYAN) {
  const r = rng(4 + n); const ps = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.2, 0), new THREE.MeshBasicMaterial({ color: col, transparent: true })); scene.add(m); ps.push({ m, a: r() * 7, r: .6 + r() * 1.8, sp: 1 + r() * 2, h: r() }); }
  return (T, x, y, z, k = 1, s = 1) => ps.forEach(p => { const a = p.a + T * p.sp; const u = (T * .7 + p.h) % 1; p.m.position.set(x + Math.cos(a) * p.r * s, y + u * 3 * s, z + Math.sin(a) * p.r * s); p.m.material.opacity = k * (1 - u); p.m.visible = k > .01; p.m.rotation.y = T * 4; p.m.scale.setScalar(s); });
}
function zapRing(scene) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .12, 8, 40), new THREE.MeshBasicMaterial({ color: CYAN, transparent: true })); m.rotation.x = HALF; m.visible = false; scene.add(m);
  return (T, t0, p, s = 1) => { const u = (T - t0) / .6; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.copy(p); m.scale.setScalar((1 + u * 8) * s); m.material.opacity = 1 - u; }; }
// pet -> robot transformation: robot grows from tiny with overshoot
function growK(T, t0, d = .55) { const u = seg(T, t0, t0 + d); if (u <= 0) return 0; return u < 1 ? easeOut(u) * (1 + Math.sin(u * Math.PI) * .18) : 1; }
function puffs(scene, n = 16, col = 0xe6e9ee) { const ps = [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 0), new THREE.MeshStandardMaterial({ color: col, transparent: true, flatShading: true })); m.visible = false; scene.add(m); return m; });
  return (T, posFn, per = .05, s = 1) => ps.forEach((m, i) => { const a = i * per; const p = posFn(T - a); if (!p) { m.visible = false; return; } m.visible = true; m.position.copy(p); m.scale.setScalar((.6 + a * 8) * s); m.material.opacity = Math.max(0, .85 - a * 1.1); }); }
function debris(scene, n = 18, col = 0xd6332f) { const r = rng(n * 7); const ps = [...Array(n)].map(() => { const m = box(scene, .6 + r() * 1.2, .4 + r() * .6, .6 + r() * 1.2, [col, 0xffffff, 0x8a8f99][Math.floor(r() * 3)], 0, 0, 0, .05); m.visible = false; return { m, v: V((r() - .5) * 18, 6 + r() * 12, (r() - .5) * 18), s: V(r() * 8, r() * 8, r() * 8) }; });
  return (T, t0, o) => ps.forEach(p => { const t = T - t0; p.m.visible = t > 0 && t < 2.5; if (!p.m.visible) return; p.m.position.set(o.x + p.v.x * t, Math.max(.3, o.y + p.v.y * t - 14 * t * t), o.z + p.v.z * t); p.m.rotation.set(p.s.x * t, p.s.y * t, p.s.z * t); }); }

// ---------- props ----------
function rocket(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 3, 16), M(0xf4f4f4, { roughness: .3 })); b.position.y = 1.5; g.add(b);
  const n = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.3, 16), M(0xe8303f)); n.position.y = 3.65; g.add(n);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .1, 16), M(0x5fc8ff, { emissive: 0x2a80b0, emissiveIntensity: .5 })); w.rotation.x = HALF; w.position.set(0, 2.2, .58); g.add(w);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const f = box(g, .12, 1.1, .8, 0xe8303f, Math.sin(a) * .65, .45, Math.cos(a) * .65, .04); f.rotation.y = a; }
  box(g, 1.3, .2, 1.3, 0x3a3f48, 0, .05, 0, .05);
  const fl = new THREE.Group(); g.add(fl); const a = new THREE.Mesh(new THREE.ConeGeometry(.55, 2.4, 12), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: .9 })); a.rotation.x = Math.PI; a.position.y = -1.2; fl.add(a); const c = new THREE.Mesh(new THREE.ConeGeometry(.3, 1.4, 10), new THREE.MeshBasicMaterial({ color: 0xfff2a0 })); c.rotation.x = Math.PI; c.position.y = -.7; fl.add(c); fl.visible = false;
  g.traverse(m => { if (m.isMesh && m.material.isMeshStandardMaterial) m.castShadow = true; });
  g.userData.fire = (on, T = 0) => { fl.visible = on; fl.scale.set(1, 1 + Math.sin(T * 45) * .25, 1); };
  return g;
}
function fishBowl(parent, x, y, z, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 16), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .28, roughness: .05, depthWrite: false })); gl.position.y = 1.4; g.add(gl);
  const wa = new THREE.Mesh(new THREE.SphereGeometry(1.38, 24, 16, 0, Math.PI * 2, Math.PI * .32, Math.PI * .68), new THREE.MeshStandardMaterial({ color: 0x4fb8ff, transparent: true, opacity: .45, depthWrite: false })); wa.position.y = 1.4; g.add(wa);
  box(g, 1.6, .25, 1.6, 0x3dd16b, 0, .15, 0, .1); const f = pet('fish', .7); f.position.set(0, 1.4, 0); g.add(f);
  return { g, f, gl }; }
function cloud(parent, x, y, z, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); const m = M(0xffffff, { roughness: 1 }); [[0, 0, 0, 3], [2.8, -.4, .5, 2.2], [-2.8, -.5, -.3, 2.3], [1, 1.2, -.4, 2], [-1.2, 1, .6, 1.8]].forEach(([a, b, c, r]) => { const s2 = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); s2.position.set(a, b, c); g.add(s2); }); return g; }
function stopSign(scene, x, z) { box(scene, .3, 4, .3, 0x9aa0a8, x, 2, z, .05); const s = sign('STOP', 2.2, 2.2, '#d6332f', '#ffffff'); s.position.set(x, 4.6, z); scene.add(s); }

// ---------- sets ----------
function dayTown(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 420], shadowSize: o.ss ?? 40 }); const { scene } = sh; ground(scene, 0x6fc25a, 1200); patch(scene, 0, o.roadZ ?? 0, 1200, 12, 0x8f98a3, .03); patch(scene, 0, (o.roadZ ?? 0) - 8, 1200, 4, 0xd8d8d8, .035);
  for (let i = -60; i < 60; i++) patch(scene, i * 6, o.roadZ ?? 0, 2.6, .35, 0xffffff, .04);
  const r = rng(o.seed ?? 3); for (let i = -8; i <= 8; i++) building(scene, i * 17, o.farZ ?? -22, 13, 9 + r() * 14, 12, COLS[(i + 16) % 8]);
  for (let i = -6; i <= 6; i++) tree(scene, i * 17 + 8, -13, 0x4fae4a, 1);
  return { sh, scene };
}
// school front: building x -20..20, z -21..-7, roof top y 13.8; yard z -7..20
function schoolYard(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [160, 520], shadowSize: o.ss ?? 50 }); const { scene } = sh; ground(scene, 0x6fc25a, 1400); patch(scene, 0, 6, 70, 26, 0xc9c2b4, .03);
  const sc = new THREE.Group(); sc.position.set(0, 0, -14); scene.add(sc);
  box(sc, 40, 13, 14, 0xf2c230, 0, 6.5, 0, .2); box(sc, 41, 1, 15, 0xffffff, 0, 13.3, 0, .1);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) if (!(r === 0 && c === 3)) box(sc, 3.2, 2.8, .3, M(0x9fd2ff, { roughness: .2 }), -15 + c * 5, 4 + r * 5, 7.05, .05);
  box(sc, 5, 6, .3, 0x8a4b20, 0, 3, 7.05, .1); const sg = sign('SCHOOL', 12, 2.4, '#d6332f', '#ffffff'); sg.position.set(0, 10.6, 7.2); sc.add(sg);
  if (o.hole) { box(sc, 10, 1.4, 10, 0x2b2b2b, 10, 13.4, 0, .1); }
  const r = rng(o.seed ?? 5); for (let i = -9; i <= 9; i++) building(scene, i * 16, -60, 12, 10 + r() * 16, 12, COLS[(i + 18) % 8]);
  [-30, -24, 24, 30].forEach(x => tree(scene, x, -2, 0x4fae4a, 1.1));
  box(scene, .4, 9, .4, 0x9aa0a8, -26, 4.5, 8, .05); const fl = sign('', 3, 2, '#2f7bd8', '#ffffff'); fl.position.set(-24.4, 8, 8); scene.add(fl);
  return { sh, scene, sc };
}
function gym(o = {}) {
  const sh = makeShell({ sky: 0x2a2030, fog: null, shadowSize: 32, sun: 1.5, hemi: 1.4 }); const { scene } = sh;
  const ft = checkerTex('#e2b47a', '#d6a46a', 12); ft.repeat.set(5, 5); room(scene, 60, 44, o.h ?? 14, 0x9fd0ff, new THREE.MeshStandardMaterial({ map: ft, roughness: .5 }));
  patch(scene, 0, 0, 30, .4, 0xffffff, .03); const ci = new THREE.Mesh(new THREE.RingGeometry(5, 5.4, 40), M(0xffffff)); ci.rotation.x = -HALF; ci.position.y = .04; scene.add(ci);
  const bn = sign('SCIENCE FAIR', 20, 3.2, '#2f7bd8', '#ffd23a', { border: '#ffd23a' }); bn.position.set(0, 10.5, -21.8); scene.add(bn);
  [[-15, -8], [15, -8], [-15, 8], [15, 8], [-6, -12], [6, -12]].forEach(([x, z], i) => { box(scene, 7, 3, 3, [0x3dd16b, 0xff8fab, 0xf0b23a, 0x9b6bd6, 0xe8503f, 0x2fa3a8][i], x, 1.5, z, .1);
    if (i % 3 === 0) { const v = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2, 8), M(0x8a5a35, { flatShading: true })); v.position.set(x, 4, z); scene.add(v); const l = new THREE.Mesh(new THREE.SphereGeometry(.5, 8, 6), M(0xff5020, { emissive: 0xff3000, emissiveIntensity: 1 })); l.position.set(x, 5, z); scene.add(l); }
    else if (i % 3 === 1) { const gl = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 12), M(0x2f7bd8)); gl.position.set(x, 4.3, z); scene.add(gl); box(scene, .6, .4, .6, 0x3dd16b, x + .5, 4.9, z + .9, .1); }
    else { [0, 1, 2].forEach(j => { const p = new THREE.Mesh(new THREE.SphereGeometry(.4 + j * .2, 12, 8), M([0xffd23a, 0xff7a1a, 0x9fd0ff][j])); p.position.set(x - 2 + j * 2, 3.6 + j * .3, z); scene.add(p); }); }
    const sg = sign(['VOLCANO', 'EARTH', 'PLANETS'][i % 3], 4, 1, '#ffffff', '#2b2b2b', { border: '#2b2b2b' }); sg.position.set(x, 2, z + 1.55); scene.add(sg); });
  box(scene, 8, 3, 3.4, 0xffffff, 0, 1.5, 2, .1); box(scene, 8.1, 1, 3.5, 0xe8303f, 0, 2.6, 2, .05); const ms = sign("MILO'S ROCKET", 5, 1.1, '#e8303f', '#ffffff'); ms.position.set(0, 1.4, 3.75); scene.add(ms);
  box(scene, .4, 6, 4, 0xffffff, -29.6, 9, 0, .05); const hoop = new THREE.Mesh(new THREE.TorusGeometry(1, .1, 8, 20), M(0xff7a1a)); hoop.rotation.x = HALF; hoop.position.set(-28.4, 8, 0); scene.add(hoop);
  [[-14, 0], [14, 0], [0, -12]].forEach(([x, z]) => { const l = new THREE.PointLight(0xfff2d0, 120, 50); l.position.set(x, 12, z); scene.add(l); });
  return { sh, scene };
}
function city(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [150, 520], shadowSize: o.ss ?? 60 }); const { scene } = sh; ground(scene, 0x8f98a3, 1400); patch(scene, 0, 0, 1400, 16, 0x5a5f6a, .03); for (let i = -80; i < 80; i++) patch(scene, i * 7, 0, 3, .4, 0xffffff, .04);
  patch(scene, 0, -11, 1400, 6, 0xd8d8d8, .035); patch(scene, 0, 11, 1400, 6, 0xd8d8d8, .035);
  const r = rng(o.seed ?? 8); for (let i = -14; i <= 14; i++) { building(scene, i * 17, -26, 15, 22 + r() * 34, 14, COLS[(i + 28) % 8]); building(scene, i * 17 + 8, 62, 15, 20 + r() * 30, 14, COLS[(i + 31) % 8]); }
  return { sh, scene };
}
function bridgeSet(o = {}) {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [160, 560], shadowSize: o.ss ?? 60 }); const { scene } = sh;
  const w = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), M(0x3ea6e8, { roughness: .2 })); w.rotation.x = -HALF; scene.add(w);
  box(scene, 600, 1.4, 16, 0x8a8f99, 0, 8, 0, .1); patch(scene, 0, 0, 600, 12, 0x5a5f6a, 8.75); [-7.6, 7.6].forEach(z => box(scene, 600, 1.4, .5, 0xe94b3c, 0, 9.4, z, .05));
  [-60, 60].forEach(x => { [-7.6, 7.6].forEach(z => { box(scene, 2.4, 50, 2.4, 0xe94b3c, x, 25, z, .2); }); box(scene, 2.4, 2.4, 17.6, 0xe94b3c, x, 46, 0, .2); box(scene, 2.4, 2.4, 17.6, 0xe94b3c, x, 30, 0, .2); box(scene, 6, 8, 18, 0x8a8f99, x, 4, 0, .1); });
  [-7.6, 7.6].forEach(z => { for (let i = -6; i <= 6; i++) { const x = i * 10; const top = 46 - 38 * Math.pow(((x % 120) + 120) % 120 / 60 - 1, 2) * 0 ; box(scene, .2, Math.max(1, 46 - Math.abs(Math.abs(x) - 60) * .62 - 9), .2, 0xdddddd, x, 9 + Math.max(1, 46 - Math.abs(Math.abs(x) - 60) * .62 - 9) / 2, z, .02); } });
  const r = rng(11); for (let i = -10; i <= 10; i++) building(scene, i * 18, -160, 14, 20 + r() * 30, 14, COLS[(i + 20) % 8]);
  return { sh, scene };
}
function skySet(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x7cc4f5, fog: [140, 520], shadowSize: 40, sun: 2.4, hemi: 1.45 }); const { scene } = sh;
  const gr = ground(scene, 0x6fc25a, 2000); gr.position.y = o.groundY ?? -140;
  const r = rng(o.seed ?? 21); for (let i = 0; i < 46; i++) { let x = (r() - .5) * 400, y = -40 + r() * 110, z = -60 - r() * 160; if (r() < .35) { z = 30 + r() * 60; y = -60 + r() * 30; } cloud(scene, x, y, z, 1.4 + r() * 1.6); }
  for (let i = 0; i < 30; i++) cloud(scene, (r() - .5) * 500, -38, (r() - .5) * 300, 3);
  return { sh, scene };
}
function office(o = {}) {
  const sh = makeShell({ sky: 0x2a2030, fog: null, shadowSize: 24, sun: 1.5, hemi: 1.35 }); const { scene } = sh;
  room(scene, 30, 26, 12, o.wall ?? 0xcfe3c0, M(0x9a6b40, { roughness: .9 }));
  box(scene, 8, 5, .3, 0x9fd6f7, -7, 6.5, -12.9, .05); box(scene, 8.6, .5, .5, 0xffffff, -7, 3.8, -12.8, .05);
  box(scene, 6, 9, 2, 0x8a5a35, 9, 4.5, -11.8, .1); [0, 1, 2].forEach(j => [0, 1, 2, 3].forEach(k => box(scene, .7, 1.8, 1.4, COLS[(j * 4 + k) % 8], 7 + k * 1.3, 2.2 + j * 2.6, -11, .05)));
  box(scene, 8, 3.2, 3.4, 0x6d4c41, 0, 1.6, -3, .1); box(scene, 8.4, .3, 3.8, 0x8a5a35, 0, 3.3, -3, .05);
  const pl = sign('PRINCIPAL', 3.2, .8, '#2b2b2b', '#ffd23a', { border: '#ffd23a' }); pl.position.set(-2.2, 3.85, -2); scene.add(pl);
  const fb = fishBowl(scene, 2, 3.45, -3, 1);
  const l = new THREE.PointLight(0xfff2d0, 90, 40); l.position.set(0, 10, 4); scene.add(l);
  return { sh, scene, fb };
}

// ======================= SHOTS =======================
export const TOTAL = 68.0;
const NIB = { kind: 'hamster', col: 0xf0a040, col2: 0xfff1d6 };
const FISH = { kind: 'fish', col: 0xff5a1a, col2: 0xffffff, eye: 0xff3030 };

// 1 HOOK – flash-forward: giant robot hamster stomps out of the schoolyard toward the camera, kids flee
S(0, 1.64, () => {
  const { sh, scene } = schoolYard({ hole: true }); const r = robot({ ...NIB, s: 1.5 }); scene.add(r.g); const ks = [0, 1, 2, 3].map(i => { const c = kid('shock', i); scene.add(c.g); return c; }); const db = debris(scene, 20, 0xd6332f); const sp = sparkles(scene, 30);
  return { ...sh, update(T) {
    const z = lerp(-4, 2, seg(T, 0, 1.64)); r.g.position.set(0, 0, z); rWalk(r, T * 5 + 1, 1); r.armR.rotation.z = 1.2; r.armL.rotation.z = -1.2;
    ks.forEach((c, i) => { c.g.position.set([-7, -3.5, 3.5, 7][i] + (i < 2 ? -1 : 1) * T * 3, 0, 10 + T * 7 + (i % 2) * 2); c.g.rotation.y = (i < 2 ? -.4 : .4); runPose(c, T * 14 + i); });
    db(T, -.3, V(10, 14, -14)); sp(T, 0, 10, z, 1, 3);
    const u = easeOut(seg(T, 0, 1.64)); look(sh.camera, lerp(5, 3, u), lerp(1.5, 2.2, u), lerp(26, 22, u), 0, lerp(13, 11, u), z, shake(T, 0, .5, 1.2) + .08, T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'ROBOT HAMSTER?!', '#ffd23a'), punch: .02, flash: T < .1 ? .6 : 0, speed: .5 };
  } };
});
// 2 …turned into a giant robot – orbit around the towering robot, eyes glow
S(1.64, 2.91, () => {
  const { sh, scene } = schoolYard(); const r = robot({ ...NIB, s: 1.5 }); r.g.position.set(0, 0, 4); scene.add(r.g); const sp = sparkles(scene, 30);
  return { ...sh, update(T) {
    rCheer(r, T); sp(T, 0, 4, 4, 1, 3); const u = ease(seg(T, 1.64, 2.91)); const a = lerp(-.7, .5, u);
    look(sh.camera, Math.sin(a) * 24, lerp(4, 8, u), 4 + Math.cos(a) * 24, 0, 11, 4, shake(T, 1.71, .2, .4), T); sh.focus(0, 0, 4);
    return { popups: P(T, 1.71, 'GIANT ROBOT!', '#5ff3ff'), punch: 1.71 };
  } };
});
// 3 …and wait till you see what the principal's… – dark office, fishbowl on the desk, slow push
S(2.91, 4.26, () => {
  const { sh, scene, fb } = office(); sh.hemi.intensity = .6; sh.sun.intensity = .7; const p = principal('grin'); p.g.position.set(-1, 0, -6); scene.add(p.g);
  return { ...sh, update(T) {
    idlePose(p, T, .2); fb.f.position.x = Math.sin(T * 2) * .6; fb.f.rotation.y = Math.cos(T * 2) > 0 ? 0 : Math.PI;
    const u = ease(seg(T, 2.91, 4.26)); look(sh.camera, lerp(6, 4.5, u), lerp(6, 5.4, u), lerp(8, 4.5, u), 1.5, 4.6, -3, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 3.02, 'WAIT...', '#ffffff'), punch: 3.02, vignette: .55 };
  } };
});
// 4 …goldfish does! – extreme close-up, the goldfish's eyes flash red
S(4.26, 5.30, () => {
  const { sh, scene, fb } = office(); sh.hemi.intensity = .5; sh.sun.intensity = .6; const glow = [-1, 1].map(s => box(fb.f, .2, .2, .08, M(0xff3030, { emissive: 0xff0000, emissiveIntensity: 2 }), .4, .1, s * .22, .03));
  const rl = new THREE.PointLight(0xff2020, 0, 12); rl.position.set(2, 5, -1); scene.add(rl);
  return { ...sh, update(T) {
    fb.f.rotation.y = .25; fb.f.position.set(0, 1.4, 0); const k = seg(T, 4.5, 4.7); glow.forEach(g => g.visible = k > 0); rl.intensity = k * 60;
    look(sh.camera, lerp(2.6, 2.2, seg(T, 4.26, 5.3)), 4.9, lerp(3.2, 2.2, seg(T, 4.26, 5.3)), 2, 4.85, -3, shake(T, 4.5, .08, .4), T); sh.focus(0, 0, -3);
    return { popups: P(T, 4.3, 'THE GOLDFISH?!', '#ff3a3a'), punch: 4.5, vignette: .6, flash: k > 0 && T < 4.62 ? .3 : 0, flashColor: '255,0,0' };
  } };
});
// 5 In a town where… – sunny aerial over the town, robot pets walking the streets
S(5.30, 6.75, () => {
  const { sh, scene } = dayTown({ seed: 4, ss: 90 }); const rs = [['cat', 0x9aa0a8, 0xffffff], ['dog', 0xc8955a, 0xfff1d6], ['parrot', 0x3dd16b, 0xffd23a]].map(([k, c, c2], i) => { const r = robot({ kind: k, col: c, col2: c2, s: 1.2 }); r.g.rotation.y = HALF; scene.add(r.g); return r; });
  return { ...sh, update(T) {
    rs.forEach((r, i) => { r.g.position.set(-30 + i * 22 + T * 4, 0, i % 2 ? -4 : 3); rWalk(r, T * 5 + i); });
    const u = ease(seg(T, 5.3, 6.75)); look(sh.camera, lerp(-50, -25, u), lerp(60, 42, u), lerp(80, 60, u), 0, 6, -6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.3, 'IN A TOWN WHERE...', '#ffffff'), punch: 5.3 };
  } };
});
// 6 …your pet turns into a giant robot every time you whistle! – a girl whistles, her puppy grows into a robot
S(6.75, 8.85, () => {
  const { sh, scene } = dayTown({ seed: 5 }); const c = townie('happy', 4); c.g.position.set(-3, 0, 4); c.g.rotation.y = .6; scene.add(c.g); const pd = pet('dog', 1); pd.position.set(2, 0, 4); pd.rotation.y = -.6; scene.add(pd);
  const r = robot({ kind: 'dog', col: 0xffffff, col2: 0x7ec8ff }); r.g.position.set(3, 0, 2); r.g.rotation.y = -.4; scene.add(r.g); const nt = notes(scene); const zr = zapRing(scene); const sp = sparkles(scene, 30);
  return { ...sh, update(T) {
    whistlePose(c, T); c.g.updateMatrixWorld(true); nt(T, 6.8, c.head.localToWorld(V(0, .5, .9)), V(1, 0, 0)); const k = growK(T, 7.5); r.g.scale.setScalar(Math.max(.001, k * 1.1)); r.g.visible = k > 0; pd.visible = k <= 0; rIdle(r, T); if (T > 8.2) rWave(r, T);
    zr(T, 7.5, V(3, .3, 2), 1.4); sp(T, 3, 1, 2, k > 0 && k < 1.05 && T < 8.3 ? 1 : 0, 2.5); if (T > 7.8) { c.setFace('shock'); shockPose(c, T); }
    const u = ease(seg(T, 6.75, 8.85)); look(sh.camera, lerp(-2, 1, u), lerp(4, 6.5, u), lerp(15, 25, u), .5, lerp(3, 7, u), 3, shake(T, 7.5, .3, .5), T); sh.focus(0, 0, 3);
    return { popups: pp(T, [[6.84, 'GIANT ROBOT...', '#5ff3ff', 1.25], [8.13, 'WHISTLE!', '#ffd23a']]), punch: lastPunch(T, [6.84, 7.5, 8.13]), flash: T > 7.5 && T < 7.6 ? .5 : 0 };
  } };
});
// 7 The mailman whistles, and his cat becomes a robot – whistle, cat flashes into a grey robot cat
S(8.85, 10.84, () => {
  const { sh, scene } = dayTown({ seed: 6 }); const m = mailman('grin'); m.g.position.set(-2.5, 0, 4); m.g.rotation.y = .5; scene.add(m.g); const pc = pet('cat', 1); pc.position.set(2.2, 0, 4.5); pc.rotation.y = -.7; scene.add(pc);
  const r = robot({ kind: 'cat', col: 0x9aa0a8, col2: 0xffffff }); r.g.position.set(3, 0, 2); r.g.rotation.y = -.5; scene.add(r.g); const nt = notes(scene); const zr = zapRing(scene); const sp = sparkles(scene, 30);
  return { ...sh, update(T) {
    whistlePose(m, T); m.g.updateMatrixWorld(true); nt(T, 9.3, m.head.localToWorld(V(0, .5, .9)), V(1, 0, 0)); const k = growK(T, 10.13); r.g.scale.setScalar(Math.max(.001, k * 1.1)); r.g.visible = k > 0; pc.visible = k <= 0; rIdle(r, T);
    zr(T, 10.13, V(3, .3, 2), 1.4); sp(T, 3, 1, 2, T > 10.1 && T < 10.8 ? 1 : 0, 2.5); if (T > 10.4) m.setFace('shock');
    const u = ease(seg(T, 8.85, 10.84)); look(sh.camera, lerp(5, 1, u), lerp(4.5, 6.5, u), lerp(14, 24, u), 0, lerp(3.5, 7, u), 3, shake(T, 10.13, .3, .5), T); sh.focus(0, 0, 3);
    return { popups: pp(T, [[9.02, 'THE MAILMAN...', '#ffffff', 1.2], [10.29, 'ROBOT CAT!', '#5ff3ff']]), punch: lastPunch(T, [9.02, 10.13, 10.29]), flash: T > 10.13 && T < 10.23 ? .5 : 0 };
  } };
});
// 8 …that carries all the mail – robot cat stomps down the street with a mountain of parcels, mailman on its shoulder
S(10.84, 12.43, () => {
  const { sh, scene } = dayTown({ seed: 7, ss: 60 }); const r = robot({ kind: 'cat', col: 0x9aa0a8, col2: 0xffffff, s: 1.1 }); r.g.rotation.y = HALF; scene.add(r.g); const m = mailman('grin'); r.hips.add(m.g); m.g.position.set(1.4, 5.6, .6); m.g.scale.setScalar(.45);
  const pk = new THREE.Group(); r.hips.add(pk); pk.position.set(0, 4.2, 2.4); const rr = rng(3); for (let i = 0; i < 14; i++) box(pk, 1 + rr() * .6, .7 + rr() * .5, .9 + rr() * .5, [0xc8955a, 0xffffff, 0xf0b23a][i % 3], (rr() - .5) * 2.4, Math.floor(i / 4) * .9, (rr() - .5) * 1.2, .08);
  const ls = [...Array(10)].map((_, i) => { const l = box(scene, .9, .6, .05, 0xffffff, 0, 0, 0, .02); return l; });
  return { ...sh, update(T) {
    const x = lerp(-10, 6, seg(T, 10.84, 12.43)); r.g.position.set(x, 0, 2); rWalk(r, T * 7); r.armL.rotation.x = r.armR.rotation.x = -1.4; idlePose(m, T); m.armR.rotation.z = 2.4 + Math.sin(T * 12) * .3;
    ls.forEach((l, i) => { const u = (T * .8 + i / 10) % 1; l.position.set(x - 3 - u * 8, 8 + Math.sin(u * 6 + i) * 2 - u * 4, 2 + (i % 3 - 1) * 2); l.rotation.set(u * 9, u * 7 + i, 0); });
    look(sh.camera, x + 2, 5, 22, x + 1, 6, 2, .05, T); sh.focus(x, 0, 2);
    return { popups: P(T, 11.47, 'ALL THE MAIL!', '#ffd23a'), punch: 11.47 };
  } };
});
// 9 Grandma whistles, and her parrot robot flies her home – parrot zaps into a robot and lifts off with grandma on its back
S(12.43, 14.95, () => {
  const { sh, scene } = dayTown({ seed: 8, ss: 60 }); const gm = grandma('happy'); scene.add(gm.g); const pr = pet('parrot', 1); pr.position.set(2.2, 0, 3.4); scene.add(pr);
  const r = robot({ kind: 'parrot', col: 0x3dd16b, col2: 0xffd23a }); scene.add(r.g); const nt = notes(scene); const zr = zapRing(scene); const sp = sparkles(scene, 24);
  return { ...sh, update(T) {
    const k = growK(T, 13.38); const fly = seg(T, 14.0, 14.95); r.g.visible = k > 0; pr.visible = k <= 0; r.g.scale.setScalar(Math.max(.001, k * .9)); r.g.position.set(3 + fly * 6, easeIn(fly) * 14, 2); r.g.rotation.y = -.3 + fly * .9;
    rIdle(r, T); if (fly > 0) { r.armL.rotation.z = -1.4 + Math.sin(T * 18) * .5; r.armR.rotation.z = 1.4 - Math.sin(T * 18) * .5; }
    if (T < 13.9) { gm.g.position.set(-2, 0, 4); gm.g.rotation.y = .6; whistlePose(gm, T); gm.g.updateMatrixWorld(true); nt(T, 12.7, gm.head.localToWorld(V(0, .5, .9)), V(1, 0, 0)); }
    else { r.g.updateMatrixWorld(true); const p = r.hips.localToWorld(V(0, 3.8, -.4)); gm.g.position.copy(p); gm.g.rotation.y = r.g.rotation.y; cheerPose(gm, T); gm.setFace('grin'); }
    zr(T, 13.38, V(3, .3, 2), 1.3); sp(T, 3, 1, 2, T > 13.38 && T < 14 ? 1 : 0, 2.3);
    const u = ease(seg(T, 12.43, 14.95)); look(sh.camera, lerp(-3, 2, u), lerp(4, 8, u), lerp(15, 22, u), lerp(0, 5, u), lerp(3, 10, u), 2, shake(T, 13.38, .3, .5), T); sh.focus(0, 0, 2);
    return { popups: pp(T, [[12.45, 'GRANDMA...', '#ff8fab', .9], [13.38, 'ROBOT PARROT!', '#3dd16b', .64], [14.03, 'FLIES HOME!', '#ffffff']]), punch: lastPunch(T, [12.45, 13.38, 14.03]), flash: T > 13.38 && T < 13.48 ? .5 : 0 };
  } };
});
// 10 The baker whistles… – baker at his shop door whistles, his dog zaps into a robot dog
S(14.95, 16.30, () => {
  const { sh, scene } = dayTown({ seed: 9, farZ: -14 }); const bk = baker('grin'); bk.g.position.set(-2.5, 0, 2); bk.g.rotation.y = .4; scene.add(bk.g); const pd = pet('dog', 1); pd.position.set(2, 0, 3); pd.rotation.y = -.6; scene.add(pd);
  const sg = sign('BAKERY', 8, 2, '#ffffff', '#b5452f', { border: '#b5452f' }); sg.position.set(0, 7.5, -7.9); scene.add(sg);
  const r = robot({ kind: 'dog', col: 0xc8955a, col2: 0xfff1d6 }); r.g.position.set(3, 0, 1); r.g.rotation.y = -.5; scene.add(r.g); const nt = notes(scene); const zr = zapRing(scene);
  return { ...sh, update(T) {
    whistlePose(bk, T); bk.g.updateMatrixWorld(true); nt(T, 15.4, bk.head.localToWorld(V(0, .5, .9)), V(1, 0, .2)); const k = growK(T, 15.9); r.g.scale.setScalar(Math.max(.001, k * 1.05)); r.g.visible = k > 0; pd.visible = k <= 0; rIdle(r, T); zr(T, 15.9, V(3, .3, 1), 1.3);
    const u = ease(seg(T, 14.95, 16.3)); look(sh.camera, lerp(4, 1, u), lerp(4.6, 5.5, u), lerp(12, 17, u), 0, lerp(3.6, 5, u), 2, shake(T, 15.9, .3, .5), T); sh.focus(0, 0, 2);
    return { popups: P(T, 15.12, 'THE BAKER...', '#ffffff'), punch: lastPunch(T, [15.12, 15.9]), flash: T > 15.9 && T < 16 ? .5 : 0 };
  } };
});
// 11 …and his dog robot eats all the bread! – robot dog gobbles loaves flying off the shelves, baker screams
S(16.30, 18.03, () => {
  const { sh, scene } = dayTown({ seed: 9, farZ: -14 }); const r = robot({ kind: 'dog', col: 0xc8955a, col2: 0xfff1d6, s: 1.05 }); r.g.position.set(2, 0, 0); r.g.rotation.y = -.3; scene.add(r.g); const bk = baker('shock'); bk.g.position.set(-4.5, 0, 4); bk.g.rotation.y = .7; scene.add(bk.g);
  const lv = [...Array(8)].map((_, i) => { const g = new THREE.Group(); box(g, 1.6, .75, .8, 0xd38f45, 0, 0, 0, .35); [-.45, 0, .45].forEach(x => box(g, .12, .1, .7, 0xf3d29a, x, .36, 0, .04)); scene.add(g); return g; });
  return { ...sh, update(T) {
    rIdle(r, T, .5); r.head.rotation.x = Math.sin(T * 14) * .15; shockPose(bk, T); r.g.updateMatrixWorld(true); const mouth = r.head.localToWorld(V(0, .9, 1.6));
    lv.forEach((l, i) => { const u = seg(T, 16.35 + i * .2, 16.85 + i * .2); l.visible = u < 1; l.position.copy(arc(V(-3 + (i % 3) * 1.5, 1.5, -6), mouth, 4, ease(u))); l.rotation.set(T * 6 + i, T * 4, 0); l.scale.setScalar(1 - u * .6); });
    const u = ease(seg(T, 16.3, 18.03)); look(sh.camera, lerp(-2, 3, u), lerp(5, 6, u), lerp(17, 15, u), 0, 5, 0, .03, T); sh.focus(0, 0, 0);
    return { popups: pp(T, [[16.3, 'ROBOT DOG!', '#c8955a', .75], [17.05, 'ALL THE BREAD!', '#ffd23a']]), punch: lastPunch(T, [16.3, 17.05]) };
  } };
});
// 12 Milo is the shyest kid in school – Milo hides behind his backpack straps in the noisy schoolyard
S(18.03, 20.00, () => {
  const { sh, scene } = schoolYard(); const m = milo('calm'); m.g.position.set(0, 0, 6); scene.add(m.g); const ks = [0, 1, 2, 3, 4].map(i => { const c = kid('grin', i); c.g.position.set([-6, -3.5, 3.5, 6.5, 9][i], 0, [2, 0, 1, 3, -1][i]); scene.add(c.g); return c; }); const bl = box(scene, 1, 1, 1, 0xff5030, 0, 0, 0, .45);
  return { ...sh, update(T) {
    shyPose(m, T); m.g.position.x = Math.sin(T * 1.5) * .2; ks.forEach((c, i) => { cheerPose(c, T + i * .4); c.g.rotation.y = Math.sin(T + i) * .6; }); bl.position.copy(arc(V(-6, 3, 2), V(6.5, 3, 3), 4, (T * .9) % 1));
    const u = ease(seg(T, 18.03, 20)); look(sh.camera, lerp(3, -1, u), lerp(3, 3.4, u), lerp(14, 11, u), 0, 2.8, 5, 0, T); sh.focus(0, 0, 4);
    return { popups: pp(T, [[18.05, 'MILO', '#7ec8ff', .7], [18.75, 'THE SHYEST KID', '#ffffff']]), punch: lastPunch(T, [18.05, 18.75]) };
  } };
});
// 13 He never whistles. – close-up: Milo zips his lips, big red X
S(20.00, 21.11, () => {
  const { sh, scene } = schoolYard(); const m = milo('calm'); m.g.position.set(0, 0, 6); scene.add(m.g);
  const xs = [-1, 1].map(s => { const b = box(scene, 2.2, .4, .2, M(0xff3a3a, { emissive: 0xff2020, emissiveIntensity: .8 }), 0, 3.45, 7.0, .1); b.rotation.z = s * .78; return b; });
  return { ...sh, update(T) {
    idlePose(m, T, .2); m.armR.rotation.x = -2.4; m.armR.rotation.z = .7; const k = easeOut(seg(T, 20.2, 20.45)); xs.forEach(b => { b.scale.setScalar(Math.max(.001, k)); b.visible = k > 0; });
    const u = ease(seg(T, 20, 21.11)); look(sh.camera, lerp(.8, .3, u), 3.9, lerp(12, 10, u), 0, 3.8, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 20.13, 'NEVER WHISTLES!', '#ff3a3a'), punch: 20.2, vignette: .35 };
  } };
});
// 14 But today is the science fair – crane over the gym full of projects
S(21.11, 22.72, () => {
  const { sh, scene } = gym(); const ks = [0, 1, 2, 3, 4, 5].map(i => { const c = kid('happy', i); c.g.position.set([-15, 15, -15, 15, -6, 6][i], 0, [-4.5, -4.5, 11.5, 11.5, -8.5, -8.5][i]); scene.add(c.g); return c; }); const rk = rocket(scene, 1); rk.position.set(0, 3.1, 2);
  return { ...sh, update(T) {
    ks.forEach((c, i) => idlePose(c, T + i)); const u = ease(seg(T, 21.11, 22.72));
    look(sh.camera, lerp(-8, 6, u), lerp(11, 8, u), lerp(18, 20, u), 0, lerp(4, 5, u), -6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 21.77, 'SCIENCE FAIR!', '#ffd23a'), punch: 21.77 };
  } };
});
// 15 …his hamster Nibbles is sleeping in his pocket – close-up of the tiny hamster asleep in the shirt pocket, Zzz
S(22.72, 24.59, () => {
  const { sh, scene } = gym(); const m = milo('calm'); m.g.position.set(0, 0, 6); scene.add(m.g);
  const zt = canvasTex(128, 128, g => { g.fillStyle = '#ffffff'; g.strokeStyle = '#2b2b2b'; g.lineWidth = 8; g.font = `700 100px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('Z', 64, 64); g.fillText('Z', 64, 64); });
  const zs = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zt, transparent: true, depthWrite: false })); scene.add(s); return s; });
  return { ...sh, update(T) {
    idlePose(m, T, .1); m.ham.rotation.z = Math.sin(T * 2) * .05; m.ham.scale.y = .28 * (1 + Math.sin(T * 3) * .05); m.g.updateMatrixWorld(true); const hp = m.ham.localToWorld(V(0, 1.6, 1));
    zs.forEach((s, i) => { const u = (T * .6 + i / 3) % 1; s.position.set(hp.x + u * .8, hp.y + u * 1.2, hp.z + .2); s.scale.setScalar(.25 + u * .3); s.material.opacity = 1 - u; });
    const u = ease(seg(T, 22.72, 24.59)); look(sh.camera, lerp(1.4, .8, u), lerp(3, 2.8, u), lerp(10, 9, u), .35, 2.7, 6.4, 0, T); sh.focus(0, 0, 6);
    return { popups: pp(T, [[22.95, 'NIBBLES', '#f0a040', .65], [23.64, 'SLEEPING...', '#ffffff']]), punch: lastPunch(T, [22.95, 23.64]) };
  } };
});
// 16 Milo's rocket is ready. – hero shot of the little rocket on the table, sparkle
S(24.59, 26.01, () => {
  const { sh, scene } = gym(); const rk = rocket(scene, 1.1); rk.position.set(0, 3.1, 2); const m = milo('happy'); m.g.position.set(-3.2, 0, 3.8); m.g.rotation.y = .6; scene.add(m.g); const sp = sparkles(scene, 16, 0xffffff);
  return { ...sh, update(T) {
    idlePose(m, T, .3); sp(T, 0, 3.5, 2, 1, 1.2); rk.rotation.y = T * .5;
    const u = ease(seg(T, 24.59, 26.01)); look(sh.camera, lerp(3, -1, u), lerp(4.5, 5.5, u), lerp(10, 9.5, u), -.5, 4.2, 2, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 25.02, 'ROCKET READY!', '#ff3a3a'), punch: 25.02 };
  } };
});
// 17 He gets so nervous… – three judges stare, Milo sweats and shakes, fast push-in
S(26.01, 27.44, () => {
  const { sh, scene } = gym(); const m = milo('tired'); m.g.position.set(0, 0, 7); scene.add(m.g);
  const js = [0, 1].map(i => { const c = townie('neutral', i + 5, { tie: 0x2b2b2b }); c.g.position.set(i ? 4.2 : -4.2, 0, 11); c.g.rotation.y = Math.PI + (i ? .5 : -.5); scene.add(c.g); return c; });
  const sw = [0, 1, 2].map(() => box(scene, .2, .3, .2, M(0x9fe0ff, { emissive: 0x4fb8ff, emissiveIntensity: .5 }), 0, 0, 0, .1));
  return { ...sh, update(T) {
    shyPose(m, T); m.g.position.x = Math.sin(T * 40) * .06; js.forEach((c, i) => { idlePose(c, T, .1); c.head.rotation.x = .15; c.armL.rotation.x = c.armR.rotation.x = -.6; });
    m.g.updateMatrixWorld(true); sw.forEach((s, i) => { const u = (T * 1.5 + i / 3) % 1; s.position.copy(m.head.localToWorld(V((i - 1) * .7, 1.4 - u * 1.2, .3))); });
    const u = easeIn(seg(T, 26.01, 27.44)); look(sh.camera, lerp(1.5, .3, u), lerp(4.2, 3.5, u), lerp(17, 11.5, u), 0, 3.3, 7, .02 + u * .05, T); sh.focus(0, 0, 4);
    return { popups: P(T, 26.36, 'SO NERVOUS...', '#ffffff'), punch: 26.36, vignette: .3 + u * .3 };
  } };
});
// 18 …that he whistles! – Milo whistles by accident, music notes burst out, the pocket glows
S(27.44, 28.26, () => {
  const { sh, scene } = gym(); const m = milo('shock'); m.g.position.set(0, 0, 7); m.g.rotation.y = .2; scene.add(m.g); const nt = notes(scene, 8);
  return { ...sh, update(T) {
    whistlePose(m, T); m.armR.rotation.x = 0; m.g.updateMatrixWorld(true); nt(T, 27.44, m.head.localToWorld(V(0, .5, .9)), V(.6, 0, .4), .8, .9);
    look(sh.camera, -1.5, 3.6, 13, 0, 3.4, 7, shake(T, 27.44, .15, .4), T); sh.focus(0, 0, 4);
    return { popups: P(T, 27.44, 'WHISTLE!', '#ffd23a'), punch: 27.45, speed: .5 };
  } };
});
// 19 Nibbles grows into a robot… – the hamster leaps out of the pocket and explodes into a giant robot, smashing the ceiling
S(28.26, 29.54, () => {
  const { sh, scene } = gym(); const m = milo('shock'); m.g.position.set(-4, 0, 8); m.g.rotation.y = 2.6; scene.add(m.g); m.ham.visible = false; const h = pet('hamster', .3); scene.add(h);
  const r = robot({ ...NIB }); r.g.position.set(1, 0, -2); scene.add(r.g); const zr = zapRing(scene); const sp = sparkles(scene, 40); const db = debris(scene, 22, 0xf4f4f4);
  return { ...sh, update(T) {
    shockPose(m, T); const j = seg(T, 28.26, 28.6); h.position.copy(arc(V(-3.7, 2.6, 8.4), V(1, 0, -2), 2, j)); h.rotation.y = -1; h.visible = j < 1;
    const k = growK(T, 28.6, .7); r.g.visible = k > 0; r.g.scale.setScalar(Math.max(.001, k * 1.5)); rIdle(r, T); r.armL.rotation.z = -1.6 * k; r.armR.rotation.z = 1.6 * k;
    zr(T, 28.6, V(1, .3, -2), 2); sp(T, 1, 1, -2, T > 28.6 && T < 29.4 ? 1 : 0, 4); db(T, 29.05, V(1, 13.5, -2));
    const u = ease(seg(T, 28.26, 29.54)); look(sh.camera, lerp(-2, -6, u), lerp(3, 2.5, u), lerp(14, 22, u), 0, lerp(2, 9, u), -2, shake(T, 28.6, .4, .8), T); sh.focus(0, 0, 0);
    return { popups: P(T, 28.3, 'NIBBLES GROWS...', '#f0a040'), punch: lastPunch(T, [28.3, 28.6]), flash: T > 28.6 && T < 28.72 ? .6 : 0, speed: k > 0 ? .4 : 0 };
  } };
});
// 20 …as tall as the school! – outside: robot Nibbles stands up through the school roof, as tall as the building
S(29.54, 30.95, () => {
  const { sh, scene } = schoolYard({ hole: true }); const r = robot({ ...NIB, s: 1.5 }); r.g.position.set(12, 0, -9); scene.add(r.g); const ks = [0, 1, 2].map(i => { const c = kid('shock', i); c.g.position.set(-6 + i * 4, 0, 8); c.g.rotation.y = Math.PI; scene.add(c.g); return c; });
  return { ...sh, update(T) {
    const k = ease(seg(T, 29.54, 30.4)); r.g.position.z = lerp(-9, -1, k); if (k < 1) rWalk(r, T * 7); else rCheer(r, T); ks.forEach((c, i) => shockPose(c, T + i));
    const u = ease(seg(T, 29.54, 30.95)); look(sh.camera, lerp(-8, -4, u), lerp(4, 6, u), lerp(36, 42, u), 7, 10, -8, shake(T, 29.6, .25, .5), T); sh.focus(0, 0, -6);
    return { popups: P(T, 29.7, 'AS TALL AS THE SCHOOL!', '#ffd23a'), punch: 29.7 };
  } };
});
// 21 CTA 1 – Comment "BEEP" – robot Nibbles waves at the viewer, Milo sitting on his paw
S(30.95, 33.12, () => {
  const { sh, scene } = schoolYard(); const r = robot({ ...NIB, s: 1.5 }); r.g.position.set(0, 0, -1); scene.add(r.g); const m = milo('grin'); m.ham.visible = false; scene.add(m.g); const sp = sparkles(scene, 20);
  return { ...sh, update(T) {
    rIdle(r, T, .5); r.armR.rotation.z = 2.5 + Math.sin(T * 9) * .35; r.armL.rotation.x = -1.4; r.g.updateMatrixWorld(true); const pw = r.armL.localToWorld(V(0, -3.6, .3)); m.g.position.copy(pw); idlePose(m, T); m.armR.rotation.z = 2.4 + Math.sin(T * 12) * .4;
    r.eyes.forEach(e => e.scale.y = T % 1.4 < .1 ? .15 : 1); sp(T, 0, 12, -1, 1, 2.5);
    const u = ease(seg(T, 30.95, 33.12)); look(sh.camera, lerp(3, 1, u), lerp(9, 10, u), lerp(26, 24, u), 0, 11.5, -1, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 30.95, text: 'COMMENT "BEEP"', sub: 'want a robot pet?' }, popups: P(T, 31.34, 'BEEP BEEP!', '#5ff3ff', .13, true, 1.2), punch: 30.97 };
  } };
});
// 22 Then Milo's rocket starts by itself – back in the gym the rocket rumbles, smoke, countdown flash
S(33.12, 35.21, () => {
  const { sh, scene } = gym(); const rk = rocket(scene, 1.1); rk.position.set(0, 3.1, 2); const pf = puffs(scene, 18); const m = milo('shock'); m.ham.visible = false; m.g.position.set(-4, 0, 6); m.g.rotation.y = 2.4; scene.add(m.g);
  return { ...sh, update(T) {
    const on = T > 33.7; rk.userData.fire(on, T); rk.position.x = on ? Math.sin(T * 70) * .06 : 0; rk.position.y = 3.1 + easeIn(seg(T, 34.6, 35.21)) * 2;
    pf(T, t => on ? V(Math.sin(t * 13) * 1.6 + (t * 7 % 3) - 1.5, 3.2, 2 + Math.cos(t * 11) * 1.4) : null, .06, .8); shockPose(m, T);
    const u = ease(seg(T, 33.12, 35.21)); look(sh.camera, lerp(5, 3, u), lerp(4, 3.6, u), lerp(10, 8, u), 0, 4.2, 2, on ? .08 : 0, T); sh.focus(0, 0, 2);
    return { popups: pp(T, [[33.38, "MILO'S ROCKET...", '#ffffff', .9], [34.33, 'BY ITSELF?!', '#ff3a3a']]), punch: lastPunch(T, [33.38, 33.7, 34.33]), flash: T > 33.7 && T < 33.8 ? .4 : 0 };
  } };
});
// 23 It shoots out of the gym… – exterior, the rocket blasts through the gym roof with a smoke trail
S(35.21, 36.33, () => {
  const { sh, scene } = schoolYard(); const rk = rocket(scene, 1.4); const pf = puffs(scene, 22); const db = debris(scene, 14, 0xd6332f);
  const path = t => V(-6 + Math.max(0, t - 35.3) * 10, 13.8 + Math.max(0, t - 35.3) * 22, -14);
  return { ...sh, update(T) {
    const p = path(T); rk.position.copy(p); rk.rotation.z = -.35; rk.userData.fire(true, T); rk.visible = T > 35.3; pf(T, t => t > 35.3 ? path(t) : null, .04, 1.4); db(T, 35.3, V(-6, 13.8, -14));
    const u = ease(seg(T, 35.21, 36.33)); look(sh.camera, -18, 6, 30, lerp(-6, 0, u), lerp(14, 30, u), -14, shake(T, 35.3, .3, .5), T); sh.focus(0, 0, -10);
    return { popups: P(T, 35.44, 'WHOOSH!', '#ffffff'), punch: 35.44, speed: .6 };
  } };
});
// 24 …and zooms toward the city! – chase cam behind the rocket toward the skyscrapers
S(36.33, 37.51, () => {
  const { sh, scene } = city({ seed: 3 }); const rk = rocket(scene, 1.4); const pf = puffs(scene, 22);
  const path = t => V((t - 36.33) * 40 - 20, 26 + Math.sin(t * 3) * 2, 0);
  return { ...sh, update(T) {
    const p = path(T); rk.position.copy(p); rk.rotation.set(0, 0, -HALF); rk.userData.fire(true, T); pf(T, path, .03, 1.2);
    look(sh.camera, p.x - 14, p.y + 4, 10, p.x + 6, p.y, 0, .1, T); sh.focus(p.x, 0, 0);
    return { popups: P(T, 36.62, 'TO THE CITY!', '#ffd23a'), punch: 36.62, speed: .8 };
  } };
});
// 25 Nibbles stomps after it, over the cars – the robot hops over a row of cars on the avenue
S(37.51, 39.41, () => {
  const { sh, scene } = city({ seed: 4 }); const r = robot({ ...NIB, s: 1.5 }); r.g.rotation.y = HALF; scene.add(r.g); const cars = [0, 1, 2, 3].map(i => { const c = vehicle(scene, COLS[(i * 2 + 1) % 8], 9); c.position.set(-6 + i * 12, 0, i % 2 ? 3.8 : -3.8); return c; });
  return { ...sh, update(T) {
    const u = seg(T, 37.51, 39.41); const x = lerp(-16, 34, u); const hop = Math.abs(Math.sin(u * Math.PI * 3.5)); r.g.position.set(x, hop * 5, 0); if (hop > .3) rJump(r, .7); else rWalk(r, T * 8); r.hips.rotation.x = 0;
    const cu = ease(u); look(sh.camera, x + 8, lerp(5, 7, cu), 42, x + 3, 12, 0, shake(T, 37.9, .25, .3) + .05, T); sh.focus(x, 0, 0);
    return { popups: pp(T, [[37.84, 'STOMP!', '#ffffff', .7], [38.62, 'OVER THE CARS!', '#ffd23a']]), punch: lastPunch(T, [37.84, 38.62]), speed: .4 };
  } };
});
// 26 …across the big bri– bridge – the robot runs across the red suspension bridge
S(39.41, 40.79, () => {
  const { sh, scene } = bridgeSet(); const r = robot({ ...NIB, s: 1.5 }); r.g.rotation.y = HALF; scene.add(r.g); const cs = [0, 1, 2].map(i => { const c = vehicle(scene, COLS[i * 3 % 8], 9); c.position.set(-30 + i * 26, 8.7, i % 2 ? 3.6 : -3.6); c.rotation.y = i % 2 ? Math.PI : 0; return c; });
  return { ...sh, update(T) {
    const x = lerp(-50, -10, seg(T, 39.41, 40.79)); r.g.position.set(x, 8.7, 0); rWalk(r, T * 9); cs.forEach((c, i) => c.position.x += (i % 2 ? -1 : 1) * .1);
    const u = ease(seg(T, 39.41, 40.79)); look(sh.camera, x + 14, lerp(14, 20, u), lerp(44, 50, u), x + 2, 17, 0, .04, T); sh.focus(x, 8, 0);
    return { popups: P(T, 39.8, 'THE BIG BRIDGE!', '#ff3a3a'), punch: 39.8, speed: .4 };
  } };
});
// 27 …and jumps! – low angle, Nibbles leaps off the bridge tower into the sky
S(40.79, 41.47, () => {
  const { sh, scene } = bridgeSet(); const r = robot({ ...NIB, s: 1.5 }); r.g.rotation.y = HALF; scene.add(r.g);
  return { ...sh, update(T) {
    const u = seg(T, 40.79, 41.47); r.g.position.copy(arc(V(-4, 8.7, 0), V(14, 30, 0), 6, easeOut(u))); rJump(r, 1); r.hips.rotation.x = 0;
    look(sh.camera, 4, 10, 26, r.g.position.x, r.g.position.y + 9, 0, shake(T, 40.8, .4, .5), T); sh.focus(0, 8, 0);
    return { popups: P(T, 40.79, 'JUMP!', '#ffd23a'), punch: 40.8, speed: .9 };
  } };
});
// 28 He catches the rocket with one paw – mid-air, the paw clamps around the rocket
S(41.47, 43.08, () => {
  const { sh, scene } = skySet({ seed: 3 }); const r = robot({ ...NIB, s: 1.5 }); r.g.rotation.y = HALF; scene.add(r.g); const rk = rocket(scene, 1.4); const pf = puffs(scene, 20);
  return { ...sh, update(T) {
    const c = seg(T, 42.43, 42.6); const rp = V(lerp(-6, 9, seg(T, 41.47, 42.5)), 22 + Math.sin(T * 4), 0); r.g.position.set(-2 + (T - 41.47) * 3, 4 + Math.sin(T * 2) * .5, 0);
    if (c <= 0) { rJump(r, .6); r.armR.rotation.z = lerp(1, 2.9, seg(T, 41.6, 42.4)); rk.position.copy(rp); } else { rHoldUp(r, T); rk.position.copy(pawR(r)); }
    rk.rotation.set(0, 0, -HALF); rk.userData.fire(true, T); pf(T, t => V(rk.position.x - (T - t) * 30, rk.position.y, 0), .03, 1.2);
    const u = ease(seg(T, 41.47, 43.08)); look(sh.camera, lerp(-2, 4, u), lerp(10, 16, u), 34, r.g.position.x + 2, 14, 0, shake(T, 42.45, .3, .4), T); sh.focus(0, 0, 0);
    return { popups: pp(T, [[41.61, 'HE CATCHES...', '#ffffff', .8], [42.43, 'ONE PAW!', '#5ff3ff']]), punch: lastPunch(T, [41.61, 42.45]), speed: .5 };
  } };
});
// 29 …but it's too fast! – rocket drags the robot sideways through the clouds, shaking
S(43.08, 44.20, () => {
  const { sh, scene } = skySet({ seed: 5 }); const r = robot({ ...NIB, s: 1.5 }); scene.add(r.g); const rk = rocket(scene, 1.4); scene.add(rk);
  return { ...sh, update(T) {
    const x = (T - 43.08) * 50; r.g.position.set(x - 4, 0, 0); r.g.rotation.set(0, HALF, -.5); rHoldUp(r, T * 2); r.legL.rotation.x = Math.sin(T * 25) * .6; r.legR.rotation.x = -Math.sin(T * 25) * .6; rk.position.copy(pawR(r)); rk.rotation.set(0, 0, -HALF); rk.userData.fire(true, T);
    look(sh.camera, x - 8, 10, 34, x - 3, 9, 0, .35, T); sh.focus(x, 0, 0);
    return { popups: P(T, 43.8, 'TOO FAST!', '#ff3a3a'), punch: 43.8, speed: 1 };
  } };
});
// 30 CTA 2 – Follow now! – robot dangling from the rocket above the clouds, waving
S(44.20, 46.62, () => {
  const { sh, scene } = skySet({ seed: 7 }); const r = robot({ ...NIB, s: 1.5 }); scene.add(r.g); const rk = rocket(scene, 1.4); const pf = puffs(scene, 18);
  return { ...sh, update(T) {
    const x = (T - 44.2) * 6; r.g.position.set(x, Math.sin(T * 3) * .6, 0); r.g.rotation.set(0, .3, 0); rHoldUp(r, T); r.armL.rotation.z = -2.5 + Math.sin(T * 10) * .35; rk.position.copy(pawR(r)); rk.rotation.set(0, 0, -HALF * .4); rk.userData.fire(true, T);
    pf(T, t => V(rk.position.x - (T - t) * 18, rk.position.y - (T - t) * 6, 0), .04, 1);
    const u = ease(seg(T, 44.2, 46.62)); look(sh.camera, x + lerp(-6, 4, u), 12, 30, x + 1, 12, 0, .05, T); sh.focus(x, 0, 0);
    return { cta: { kind: 'follow', t0: 44.2, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 44.22, speed: .3 };
  } };
});
// 31 The rocket pulls Nibbles high into the sky – wide shot, tiny robot above the clouds, rising
S(46.62, 48.72, () => {
  const { sh, scene } = skySet({ seed: 9 }); const r = robot({ ...NIB, s: 1.5 }); scene.add(r.g); const rk = rocket(scene, 1.4); const pf = puffs(scene, 22);
  return { ...sh, update(T) {
    const y = (T - 46.62) * 14; r.g.position.set(0, y, 0); r.g.rotation.set(0, 0, 0); rHoldUp(r, T); rk.position.copy(pawR(r)); rk.rotation.set(0, 0, 0); rk.userData.fire(true, T); pf(T, t => V(rk.position.x, rk.position.y - (T - t) * 14 - 2, 0), .05, 1.4);
    const u = ease(seg(T, 46.62, 48.72)); look(sh.camera, lerp(20, 30, u), lerp(-20, -10, u), lerp(46, 60, u), 0, y + 10, 0, 0, T); sh.focus(0, y, 0);
    return { popups: P(T, 47.61, 'HIGH IN THE SKY!', '#ffffff'), punch: 47.61 };
  } };
});
// 32 Milo whistles one more time… – down in the schoolyard Milo looks up and whistles with all his might
S(48.72, 50.19, () => {
  const { sh, scene } = schoolYard(); const m = milo('determined'); m.ham.visible = false; m.g.position.set(0, 0, 6); scene.add(m.g); const nt = notes(scene, 8);
  return { ...sh, update(T) {
    whistlePose(m, T); m.head.rotation.x = -.5; m.armR.rotation.x = 0; m.armL.rotation.z = -.3; m.armR.rotation.z = .3; m.g.updateMatrixWorld(true); nt(T, 48.98, m.head.localToWorld(V(0, .6, .7)), V(.5, 0, .2), .8, 1.1);
    const u = ease(seg(T, 48.72, 50.19)); look(sh.camera, lerp(2.5, 1.5, u), lerp(1.6, 1.8, u), lerp(14, 12.5, u), 0, 4.4, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 48.98, 'ONE MORE WHISTLE!', '#ffd23a'), punch: 48.98 };
  } };
});
// 33 …and Nibbles turns on his rocket boots! – boots ignite, eyes flash, he stops in the air
S(50.19, 51.93, () => {
  const { sh, scene } = skySet({ seed: 11 }); const r = robot({ ...NIB, s: 1.5 }); scene.add(r.g); const rk = rocket(scene, 1.4); const zr = zapRing(scene);
  return { ...sh, update(T) {
    const on = T > 51.21; r.g.position.set(0, Math.sin(T * 3) * .4, 0); r.g.rotation.y = .4; rHoldUp(r, T); r.legL.rotation.x = r.legR.rotation.x = 0; r.fire(on, T); rk.position.copy(pawR(r)); rk.rotation.set(0, 0, 0); rk.userData.fire(!on, T);
    zr(T, 51.21, V(0, 0, 0), 1.2);
    const u = ease(seg(T, 50.19, 51.93)); look(sh.camera, lerp(14, 10, u), lerp(-2, -5, u), lerp(32, 28, u), 0, lerp(9, 7, u), 0, shake(T, 51.21, .3, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 51.21, 'ROCKET BOOTS!', '#ff7a1a'), punch: 51.21, flash: T > 51.21 && T < 51.31 ? .5 : 0, speed: on ? .5 : 0 };
  } };
});
// 34 He flies the rocket back – superhero flight over the city, rocket held out front
S(51.93, 53.38, () => {
  const { sh, scene } = city({ seed: 6, ss: 80 }); const r = robot({ ...NIB, s: 1.5 }); scene.add(r.g); const rk = rocket(scene, 1.4);
  return { ...sh, update(T) {
    const x = 40 - (T - 51.93) * 30; r.g.position.set(x, 40, 0); r.g.rotation.set(0, -HALF + .5, .25); rHoldUp(r, T); r.fire(true, T); rk.position.copy(pawR(r)); rk.rotation.set(0, 0, 0); rk.userData.fire(false, T);
    look(sh.camera, x - 2, 47, 38, x, 49, 0, .06, T); sh.focus(x, 0, 0);
    return { popups: P(T, 52.2, 'FLIES BACK!', '#ffffff'), punch: 52.2, speed: .7 };
  } };
});
// 35 …and lands softly on the school roof – feet-first landing, dust ring, roof barely shakes
S(53.38, 54.69, () => {
  const { sh, scene } = schoolYard(); const r = robot({ ...NIB, s: 1.5 }); scene.add(r.g); const rk = rocket(scene, 1.4); const zr = zapRing(scene);
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 53.38, 54.1)); r.g.position.set(4, lerp(40, 13.8, k), -14); rIdle(r, T, .3); r.armR.rotation.z = 1.2; r.fire(T < 54.1, T); rk.position.copy(pawR(r)); rk.rotation.set(0, 0, 0); zr(T, 54.1, V(4, 14, -14), 1.5);
    const u = ease(seg(T, 53.38, 54.69)); look(sh.camera, lerp(-20, -16, u), lerp(10, 8, u), lerp(34, 30, u), 4, lerp(26, 20, u), -14, 0, T); sh.focus(0, 0, -10);
    return { popups: pp(T, [[53.38, 'SOFTLY...', '#ffffff', .52], [53.9, 'SCHOOL ROOF!', '#ffd23a']]), punch: lastPunch(T, [53.38, 53.9]) };
  } };
});
// 36 Everyone cheers. – kids and Milo cheer, confetti, Nibbles waves from the roof
S(54.69, 55.80, () => {
  const { sh, scene } = schoolYard(); const r = robot({ ...NIB, s: 1.5 }); r.g.position.set(4, 13.8, -14); scene.add(r.g); const m = milo('love'); m.ham.visible = false; m.g.position.set(0, 0, 8); scene.add(m.g); const ks = [0, 1, 2, 3, 4].map(i => { const c = kid('grin', i); c.g.position.set(-8 + i * 4, 0, 10 + (i % 2) * 2); scene.add(c.g); return c; }); const cf = confettiSystem(scene, 70, V(0, 16, 4));
  return { ...sh, update(T) {
    rCheer(r, T); cheerPose(m, T); ks.forEach((c, i) => cheerPose(c, T + i * .3)); cf(T - 54.7);
    const u = ease(seg(T, 54.69, 55.8)); look(sh.camera, lerp(-6, 4, u), lerp(4, 6, u), lerp(28, 26, u), 1, 9, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 54.69, 'EVERYONE CHEERS!', '#3dd16b'), punch: 54.7 };
  } };
});
// 37 But then… the principal whistles. – in his office the principal grins and whistles
S(55.80, 58.03, () => {
  const { sh, scene, fb } = office(); const p = principal('grin'); p.g.position.set(-1, 0, -6); scene.add(p.g); const nt = notes(scene, 6);
  return { ...sh, update(T) {
    if (T > 56.79) { whistlePose(p, T); p.g.updateMatrixWorld(true); nt(T, 56.9, p.head.localToWorld(V(0, .5, .9)), V(.6, 0, .6)); } else idlePose(p, T, .3); fb.f.position.x = Math.sin(T * 2) * .6;
    const u = ease(seg(T, 55.8, 58.03)); look(sh.camera, lerp(-4.5, -3.2, u), lerp(6.4, 6.0, u), lerp(6.5, 4.5, u), -1, 4.3, -6, 0, T); sh.focus(0, 0, -3);
    return { popups: pp(T, [[55.8, 'BUT THEN...', '#ffffff', .78], [56.59, 'THE PRINCIPAL...', '#ffd23a']]), punch: lastPunch(T, [55.8, 56.59, 57.21]), vignette: .45 };
  } };
});
// 38 His goldfish bowl starts to shake. – close-up of the bowl trembling, water sloshing, red glow
S(58.03, 60.18, () => {
  const { sh, scene, fb } = office(); sh.hemi.intensity = .7; const rl = new THREE.PointLight(0xff2020, 0, 14); rl.position.set(2, 5.5, -1); scene.add(rl);
  return { ...sh, update(T) {
    const k = seg(T, 58.3, 60.1); fb.g.position.set(2 + Math.sin(T * 60) * .06 * (k + .2), 3.45 + Math.abs(Math.sin(T * 45)) * .08 * k, -3); fb.g.rotation.z = Math.sin(T * 50) * .05 * k; fb.f.rotation.y = .25 + Math.sin(T * 30) * .5 * k; rl.intensity = k * 40 * (Math.sin(T * 12) > 0 ? 1 : .5);
    const u = ease(seg(T, 58.03, 60.18)); look(sh.camera, lerp(4, 3, u), 5.2, lerp(4.5, 3, u), 2, 4.9, -3, k * .04, T); sh.focus(0, 0, -3);
    return { popups: P(T, 59.0, 'SHAKE...', '#ff3a3a'), punch: 59.0, vignette: .6 };
  } };
});
// 39 The goldfish is a robot too! – the bowl explodes, a giant orange robot goldfish rises, red eyes
S(60.18, 61.73, () => {
  const { sh, scene, fb } = office(); const r = robot({ ...FISH }); r.g.position.set(2, 0, -3); r.g.rotation.y = -.3; scene.add(r.g); const p = principal('grin'); p.g.position.set(-4, 0, -2); p.g.rotation.y = .5; scene.add(p.g);
  const db = debris(scene, 20, 0xbfe6ff); const zr = zapRing(scene); const sp = sparkles(scene, 30, 0xff5050);
  return { ...sh, update(T) {
    fb.g.visible = T < 60.26; const k = growK(T, 60.26, .6); r.g.visible = k > 0; r.g.scale.setScalar(Math.max(.001, k * .95)); rIdle(r, T); r.armL.rotation.z = -1.8 * k; r.armR.rotation.z = 1.8 * k; db(T, 60.26, V(2, 4.8, -3)); zr(T, 60.26, V(2, .3, -3), 1.4); sp(T, 2, 1, -3, T > 60.26 && T < 61 ? 1 : 0, 3); cheerPose(p, T);
    const u = ease(seg(T, 60.18, 61.73)); look(sh.camera, lerp(-2, -4, u), lerp(4, 3, u), lerp(10, 12.5, u), 1, lerp(4.5, 6.5, u), -3, shake(T, 60.26, .4, .7), T); sh.focus(0, 0, -3);
    return { popups: P(T, 60.3, 'ROBOT GOLDFISH!', '#ff8a1e'), punch: 60.28, flash: T > 60.26 && T < 60.38 ? .6 : 0, flashColor: '255,80,0' };
  } };
});
// 40 And it wants a race! – both robots side by side on a start line, the principal drops the checkered flag
S(61.73, 62.95, () => {
  const { sh, scene } = schoolYard(); const n = robot({ ...NIB, s: 1.3 }); n.g.position.set(-5.5, 0, 4); scene.add(n.g); const f = robot({ ...FISH, s: 1.3 }); f.g.position.set(5.5, 0, 4); scene.add(f.g);
  const ct = checkerTex('#ffffff', '#1d1f26', 10); ct.repeat.set(8, 1); const ln = new THREE.Mesh(new THREE.PlaneGeometry(30, 2), new THREE.MeshStandardMaterial({ map: ct })); ln.rotation.x = -HALF; ln.position.set(0, .05, 7); scene.add(ln);
  const p = principal('grin'); p.g.position.set(0, 0, 13); scene.add(p.g); const fl = box(p.armR, 1.8, 1.2, .1, M(0xffffff), 0, -2.6, .3, .02); const flt = new THREE.MeshStandardMaterial({ map: ct }); fl.material = flt;
  return { ...sh, update(T) {
    [n, f].forEach((r, i) => { rIdle(r, T, .5); r.hips.rotation.x = .25; r.armL.rotation.x = r.armR.rotation.x = -.6 + Math.sin(T * 8 + i) * .2; r.legL.rotation.x = -.5; }); f.eyes.forEach(e => e.scale.y = .6); idlePose(p, T); p.armR.rotation.z = 2.6 + Math.sin(T * 10) * .4;
    const u = ease(seg(T, 61.73, 62.95)); look(sh.camera, 0, lerp(4, 6, u), lerp(44, 40, u), 0, 8, 4, shake(T, 62.16, .2, .3), T); sh.focus(0, 0, 4);
    return { popups: P(T, 62.16, 'RACE!', '#ffd23a'), punch: 62.16, speed: .3 };
  } };
});
// 41 Would you want a robot pet? – Milo on Nibbles' shoulder turns to the viewer
S(62.95, 64.20, () => {
  const { sh, scene } = schoolYard(); const r = robot({ ...NIB, s: 1.5 }); r.g.position.set(0, 0, -2); scene.add(r.g); const m = milo('grin'); m.ham.visible = false; scene.add(m.g); const sp = sparkles(scene, 20);
  return { ...sh, update(T) {
    rIdle(r, T, .4); r.g.updateMatrixWorld(true); m.g.position.copy(r.hips.localToWorld(V(-2.6, 3.9, .2))); idlePose(m, T); m.armR.rotation.x = -1.5; sp(T, 0, 12, -2, 1, 2);
    const u = ease(seg(T, 62.95, 64.2)); look(sh.camera, lerp(-6, -4, u), lerp(10, 11, u), lerp(20, 18, u), -2.5, 12, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 62.97, 'WOULD YOU WANT A ROBOT PET?', '#ffd23a'), punch: 62.97 };
  } };
});
// 42 Follow for part two! – crane up over the schoolyard, both robots face off, confetti, end card
S(64.20, 68.0, () => {
  const { sh, scene } = schoolYard(); const n = robot({ ...NIB, s: 1.3 }); n.g.position.set(-6, 0, 2); n.g.rotation.y = .4; scene.add(n.g); const f = robot({ ...FISH, s: 1.3 }); f.g.position.set(6, 0, 2); f.g.rotation.y = -.4; scene.add(f.g);
  const m = milo('grin'); m.ham.visible = false; m.g.position.set(-2, 0, 8); scene.add(m.g); const p = principal('grin'); p.g.position.set(2, 0, 8); scene.add(p.g); const ks = [0, 1, 2, 3].map(i => { const c = kid('grin', i); c.g.position.set(-9 + i * 6, 0, 12); scene.add(c.g); return c; }); const cf = confettiSystem(scene, 80, V(0, 18, 4));
  return { ...sh, update(T) {
    rCheer(n, T); rIdle(f, T); f.armR.rotation.z = 2.4; cheerPose(m, T); cheerPose(p, T + .3); ks.forEach((c, i) => cheerPose(c, T + i * .2)); cf((T - 64.2) % 2.6);
    const u = seg(T, 64.2, 68); look(sh.camera, lerp(6, 3, u), lerp(6, 16, u), lerp(30, 36, u), 0, 8, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 64.22, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.1), endcard: T - 65.2, punch: 64.22 };
  } };
});
