// RC66 – In a town where you swap bodies with your pet for one day every year (the mailman becomes his dog and chases his own mail truck, grandma becomes her cat and naps 20 hours, the mayor becomes a goldfish and speaks from a bowl; shy Max is scared of the spelling bee and swaps with his parrot Kiwi – ZAP – Max has wings, Kiwi walks to school in Max's sneakers; Max flies over the rooftops, around the clock tower, into angry pigeons, crashes through the bakery window into a cream pie; Kiwi spells HIPPOPOTAMUS and wins the golden trophy; at sunset you touch noses to swap back, Max races home and lands on the windowsill – twist: Kiwi slams the window shut, he never wants to be a parrot again). Timed to rc66/words.json (voice atempo 1.08)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, sign, ground, patch, vehicle, makeShell, look, confettiSystem, room } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2, PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const WP = (o) => o.getWorldPosition(V(0, 0, 0));
const GLASS = () => M(0x9fd2ff, { transparent: true, opacity: .3, roughness: .1 });
const YEL = 0xffe14d;

// ---------- characters ----------
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function kid(f = 'happy', i = 0, s = .65) { const c = townie(f, i + 2); c.g.scale.setScalar(s); return c; }
// Max (shy kid, blue hoodie, red sneakers, yellow backpack). kiwi = true → Kiwi is inside: parrot crest on the head, grin
function max(f = 'happy', kiwi = false) {
  const c = makeChar({ skin: SKINS.light, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'spiky', hairColor: 0x6b3a1e, face: f, shoes: 0xff3b3b });
  box(c.hips, 1.5, 1.7, .6, 0xf2c230, 0, 1.1, -.8, .15); box(c.hips, .25, 1.6, .2, 0xc89a1a, -.55, 1.2, -.5, .05); box(c.hips, .25, 1.6, .2, 0xc89a1a, .55, 1.2, -.5, .05);
  if (kiwi) { [[0, 2.05, -.1, 0xe94b3c, .5, .9], [-.35, 1.9, -.25, 0xffd23a, .4, .7], [.35, 1.9, -.25, 0x3dd16b, .4, .7], [0, 1.95, -.45, 0x3dd16b, .45, .8]].forEach(([x, y, z, col, w, h], i) => { const f = box(c.head, w, h, .3, col, x, y, z, .1); f.rotation.x = -.45; f.rotation.z = x * -.6; }); }
  c.g.scale.setScalar(.72); return c;
}
function mailman(f = 'happy') { const c = makeChar({ skin: SKINS.light, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, shoes: 0x8a5a35, mustache: true }); box(c.hips, .5, 1.4, 1.5, 0x8a5a35, -1.35, .5, 0, .15); return c; }
function teacher(f = 'calm') { const c = makeChar({ skin: SKINS.tan, shirt: 0x9b6bd6, pants: 0x2b2b2b, dress: 0x6d4c8a, hair: 'bun', hairColor: 0x2a1d14, face: f, shoes: 0x2b2b2b }); return c; }
function baker(f = 'shock') { const c = makeChar({ skin: SKINS.pale, shirt: 0xffffff, pants: 0x2b2b2b, hair: 'bald', face: f, mustache: true }); box(c.head, 1.3, .3, 1.3, 0xffffff, 0, 1.4, 0, .1); const t = new THREE.Mesh(new THREE.CylinderGeometry(.85, .65, 1.1, 14), M(0xffffff)); t.position.y = 2.05; c.head.add(t); box(c.hips, 1.9, 1.6, .1, 0xf0f0f0, 0, .6, .55, .04); return c; }

// ---------- pets ----------
function parrot(parent, s = 1, o = {}) {
  const body0 = o.body ?? 0x3dd16b, belly = o.belly ?? 0xffd23a, wing = o.wing ?? 0x1ea84f, tip = o.tip ?? 0x2f7bd8, tailc = o.tail ?? 0xe94b3c;
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const body = new THREE.Group(); g.add(body);
  box(body, 1.2, 1.6, 1.1, body0, 0, 0, 0, .4); box(body, .9, 1.0, .2, belly, 0, -.15, .5, .2);
  const head = new THREE.Group(); head.position.set(0, 1.2, .1); body.add(head);
  box(head, 1.1, 1.0, 1.0, body0, 0, 0, 0, .35);
  if (!o.pigeon) box(head, .5, .25, .2, 0xff4f4f, 0, .55, -.1, .08);
  const eyes = [-.36, .36].map(x => { box(head, .3, .3, .1, 0xffffff, x, .12, .5, .08); return box(head, .15, .15, .05, 0x111111, x, .12, .56, .04); });
  if (o.angry) [-.36, .36].forEach(x => { const b = box(head, .4, .1, .06, 0x111111, x, .36, .56, .02); b.rotation.z = x > 0 ? .45 : -.45; });
  box(head, .45, .3, .5, o.pigeon ? 0x555b66 : 0xffa020, 0, -.05, .68, .12); const beakL = new THREE.Group(); beakL.position.set(0, -.22, .5); head.add(beakL); box(beakL, .38, .16, .4, o.pigeon ? 0x444a55 : 0xff8a00, 0, 0, .14, .06);
  if (o.max) { box(head, 1.14, .25, 1.05, 0x6b3a1e, 0, .55, -.02, .1); [[-.3, .1], [0, .2], [.3, 0], [0, -.3]].forEach(([x, z], i) => { const sp = box(head, .35, .4, .35, 0x6b3a1e, x, .8, z, .08); sp.rotation.set(.3 * (i % 2 ? 1 : -1), i, .4); }); box(body, 1.3, .3, 1.2, 0x2f7bd8, 0, .65, 0, .12); box(body, .3, .6, .12, 0x2f7bd8, .3, .35, .58, .05); }
  if (o.pigeon) box(body, 1.24, .35, 1.14, 0x5a8a7a, 0, .65, 0, .12);
  const wl = new THREE.Group(); wl.position.set(-.62, .4, 0); body.add(wl); box(wl, .2, 1.3, 1.0, wing, 0, -.5, 0, .1); box(wl, .22, .4, .9, tip, 0, -1.05, 0, .08);
  const wr = new THREE.Group(); wr.position.set(.62, .4, 0); body.add(wr); box(wr, .2, 1.3, 1.0, wing, 0, -.5, 0, .1); box(wr, .22, .4, .9, tip, 0, -1.05, 0, .08);
  const tail = box(body, .5, 1.4, .2, tailc, 0, -1.3, -.5, .1); tail.rotation.x = -.5;
  [-.3, .3].forEach(x => box(body, .15, .5, .15, 0xffa020, x, -1.0, .1, .04));
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return { g, body, head, beakL, wl, wr, eyes,
    flap(T, k = 1, sp = 26) { const a = Math.sin(T * sp) * 1.1 * k; wl.rotation.z = -1.0 - a; wr.rotation.z = 1.0 + a; },
    fold() { wl.rotation.z = 0; wr.rotation.z = 0; },
    fly(T, k = 1) { body.rotation.x = .9; head.rotation.x = -.7; this.flap(T, k); },
    perch() { body.rotation.x = 0; head.rotation.x = 0; },
    talk(T, k = 1) { beakL.rotation.x = Math.abs(Math.sin(T * 16)) * .7 * k; } };
}
const maxBird = (parent, s = 1) => parrot(parent, s, { max: true });
const pigeon = (parent, s = .8) => parrot(parent, s, { pigeon: true, angry: true, body: 0x8a93a0, belly: 0xb8c0cc, wing: 0x6a7380, tip: 0x3e4450, tail: 0x4a5260 });
function dog(parent, o = {}) {
  const col = o.col ?? 0xc68642, ear = o.ear ?? 0x7a4a24;
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(o.s ?? 1);
  const body = new THREE.Group(); body.position.y = 2.1; g.add(body);
  box(body, 2.2, 1.7, 3.6, col, 0, 0, 0, .35);
  const head = new THREE.Group(); head.position.set(0, 1.1, 2.0); body.add(head);
  box(head, 1.9, 1.7, 1.7, col, 0, .3, 0, .35); box(head, 1.1, .8, 1.0, 0xf3dcc0, 0, -.05, 1.1, .25); box(head, .45, .35, .3, 0x1b1b1b, 0, .25, 1.62, .12);
  const mouth = box(head, .8, .12, .1, 0x5a1a1a, 0, -.3, 1.62, .03);
  [-.5, .5].forEach(x => { box(head, .32, .4, .1, 0x1b1b1b, x, .65, .86, .08); box(head, .12, .12, .05, 0xffffff, x - .06, .76, .92, .03); });
  [-1, 1].forEach(sx => { const e = new THREE.Group(); e.position.set(sx * .95, .9, -.1); head.add(e); box(e, .35, 1.2, .8, ear, sx * .1, -.5, 0, .15); });
  if (o.cap) { box(head, 1.95, .5, 1.75, 0x1b2a6b, 0, 1.3, 0, .12); box(head, 1.6, .12, .8, 0x1b2a6b, 0, 1.1, 1.1, .05); box(head, .4, .3, .08, 0xffd23a, 0, 1.35, .9, .03); box(body, .5, 1.2, 1.4, 0x8a5a35, -1.35, .1, .3, .12); }
  const legs = []; [[-.7, 1.2], [.7, 1.2], [-.7, -1.2], [.7, -1.2]].forEach(([x, z]) => { const p = new THREE.Group(); p.position.set(x, -.6, z); body.add(p); box(p, .65, 1.5, .65, col, 0, -.65, 0, .2); legs.push(p); });
  const tail = new THREE.Group(); tail.position.set(0, .6, -1.8); body.add(tail); box(tail, .35, .35, 1.4, col, 0, .4, -.5, .15).rotation.x = .7;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return { g, body, head, mouth, tail,
    idle(T) { tail.rotation.y = Math.sin(T * 14) * .6; head.rotation.z = Math.sin(T * 2) * .06; },
    run(T) { legs.forEach((l, i) => l.rotation.x = Math.sin(T * 16 + (i % 2 ? PI : 0) + (i > 1 ? .8 : 0)) * .8); body.position.y = 2.1 + Math.abs(Math.sin(T * 16)) * .3; tail.rotation.y = Math.sin(T * 20) * .5; },
    bark(T) { mouth.scale.y = 1 + Math.abs(Math.sin(T * 18)) * 4; head.rotation.x = -Math.abs(Math.sin(T * 9)) * .2; } };
}
// grandma cat: grey cat with a white bun and pink shawl
function grannyCat(parent) {
  const g = new THREE.Group(); parent.add(g); const col = 0x9aa0a8;
  const body = box(g, 3.6, 1.6, 2.2, col, 0, 1.0, 0, .6);
  const head = new THREE.Group(); head.position.set(2.1, 1.5, 0); g.add(head); box(head, 1.7, 1.5, 1.7, col, 0, 0, 0, .5);
  [-.5, .5].forEach(z => { const e = new THREE.Mesh(new THREE.ConeGeometry(.35, .7, 4), M(col)); e.position.set(0, .95, z); head.add(e); });
  box(head, .7, .5, .7, 0xffffff, -.2, 1.0, 0, .25); box(head, 1.0, .3, 1.0, 0xffffff, -.1, .75, 0, .15);
  const lids = [-.4, .4].map(z => box(head, .08, .12, .4, 0x222222, .86, .15, z, .03)); box(head, .1, .2, .3, 0xff8fab, .88, -.2, 0, .04);
  [-.4, .4].forEach(z => [-1, 1].forEach(s => { const w = box(head, .04, .04, .8, 0x333333, .88, -.25, z + s * .3, .01); w.rotation.y = s * .3; }));
  box(g, 2.2, .3, 2.4, 0xff8fab, .8, 1.7, 0, .1);
  const tail = box(g, 2.2, .45, .45, col, -2.6, .7, .6, .2); tail.rotation.y = .5;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return { g, head, tail };
}
function goldfish(parent) {
  const g = new THREE.Group(); parent.add(g);
  const b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), M(0xff8a1a)); b.scale.set(1.4, 1, .8); g.add(b);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(.8, 1.2, 4), M(0xffb030)); tail.rotation.z = -HALF; tail.position.x = -1.8; g.add(tail);
  [-.5, .5].forEach(z => { box(g, .35, .35, .1, 0xffffff, 1.0, .25, z, .08); box(g, .16, .16, .05, 0x111111, 1.08, .25, z * 1.1, .04); });
  box(g, .6, .12, .9, 0xeeeeee, 1.35, -.2, 0, .04);
  box(g, 1.2, .1, 1.2, 0x111111, .2, .95, 0, .04); box(g, .75, .8, .75, 0x111111, .2, 1.4, 0, .05); box(g, .78, .16, .78, 0xd6332f, .2, 1.1, 0, .03);
  return { g, tail };
}
function bowl(parent, r = 2.6) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18, 0, PI * 2, .35, PI - .35), M(0xbfe6ff, { transparent: true, opacity: .3, roughness: .05, side: THREE.DoubleSide })); parent.add(b); const w = new THREE.Mesh(new THREE.CylinderGeometry(r * .93, r * .75, r * 1.2, 24), M(0x5ab8ff, { transparent: true, opacity: .35 })); w.position.y = -r * .3; parent.add(w); return b; }
function trophy(parent, s = 1) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const gold = M(0xffc83a, { metalness: .8, roughness: .25, emissive: 0x553300, emissiveIntensity: .3 });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(.9, .45, 1.3, 16), gold); cup.position.y = 1.6; g.add(cup); box(g, .3, .6, .3, gold, 0, .8, 0, .05); box(g, 1.2, .35, 1.2, gold, 0, .3, 0, .05);
  [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.TorusGeometry(.35, .09, 8, 14, PI), gold); h.position.set(s * .95, 1.7, 0); h.rotation.z = s * -HALF; g.add(h); }); return g; }
function ringFX(scene, col = YEL) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .25, 8, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .85, fog: false })); scene.add(m); m.visible = false; return (r, p, op = .85, flat = false) => { m.visible = r > 0 && op > 0; m.position.copy(p); m.rotation.x = flat ? HALF : 0; m.scale.set(r, r, 1); m.material.opacity = op; }; }
function bolt(scene, col = YEL) { const mat = new THREE.MeshBasicMaterial({ color: col, fog: false }); const segs = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.18, .18, 1), mat); scene.add(m); segs.push(m); } return (a, b, T, on = true) => { let prev = a.clone(); segs.forEach((m, i) => { m.visible = on; if (!on) return; const k = (i + 1) / 8; const p = a.clone().lerp(b, k); if (i < 7) p.add(V(Math.sin(T * 60 + i * 3) * .5, Math.cos(T * 50 + i * 2) * .5, 0)); m.position.copy(prev).lerp(p, .5); m.scale.z = prev.distanceTo(p); m.lookAt(p); prev = p; }); }; }
function sparkles(scene, n = 30, col = YEL) { const r = rng(n + 7); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.22, 0), new THREE.MeshBasicMaterial({ color: i % 3 ? col : 0xffffff, fog: false })); scene.add(m); ps.push({ m, v: V((r() - .5) * 8, (r() - .2) * 7, (r() - .5) * 8) }); } return (t, o, s = 1) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1; m.position.set(o.x + v.x * t * s, o.y + v.y * t * s - 4 * t * t, o.z + v.z * t * s); m.rotation.set(t * 9, t * 7, 0); }); }
function feathers(scene, n = 24) { const r = rng(n); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.6, .08, .25), M([0x3dd16b, 0x8a93a0, 0xffffff, 0x2f7bd8][i % 4])); scene.add(m); ps.push({ m, v: V((r() - .5) * 7, (r() - .3) * 5, (r() - .5) * 7), s: r() * 6 }); } return (t, o) => ps.forEach(({ m, v, s }) => { m.visible = t > 0 && t < 2.5; m.position.set(o.x + v.x * t + Math.sin(t * 4 + s) * .6, o.y + v.y * t - 1.2 * t * t, o.z + v.z * t); m.rotation.set(s + t * 3, s, Math.sin(t * 5 + s)); }); }
function shards(scene, n = 30) { const r = rng(n * 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.5 + r() * .6, .5 + r() * .6, .06), M(0xcfeaff, { transparent: true, opacity: .7, roughness: .05 })); scene.add(m); ps.push({ m, v: V((r() - .5) * 8, (r() - .2) * 6, -2 - r() * 6), s: r() * 6 }); } return (t, o) => ps.forEach(({ m, v, s }) => { m.visible = t > 0 && t < 1.6; const y = Math.max(.1, o.y + v.y * t - 9 * t * t); m.position.set(o.x + v.x * t, y, o.z + v.z * t); m.rotation.set(s + t * 8, s * 2 + t * 6, 0); }); }
function bubbles(scene, n = 8) { const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), M(0xe8f6ff, { transparent: true, opacity: .8 })); scene.add(m); ps.push(m); } return (T, o) => ps.forEach((m, i) => { const u = (T * .8 + i / n) % 1; m.position.set(o.x + Math.sin(i * 3 + T * 3) * .3 + .8, o.y + u * 2.6, o.z + Math.cos(i * 2) * .3); m.scale.setScalar(.5 + u); }); }
function zzz(scene) { const tex = canvasTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.font = `700 110px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#1b2a6b'; g.strokeText('Z', 64, 66); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 66); }); const zs = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); scene.add(s); return s; }); return (T, p, sc = 1) => zs.forEach((s, i) => { const u = (T * .7 + i / 3) % 1; s.position.set(p.x + u * 1.5 * sc, p.y + u * 2.5 * sc, p.z); s.scale.setScalar((.4 + u * .9) * sc); s.material.opacity = 1 - u * .6; }); }
function creamFace(c) { const g = new THREE.Group(); c.head.add(g); [[0, .9, .2, 1.5, .6], [-.5, .5, .1, .5, .5], [.4, .3, .1, .6, .4], [0, .1, .15, .9, .3]].forEach(([x, y, z, w, h]) => box(g, w, h, .3, 0xfffaf0, x, y, .55 + z, .15)); return g; }
function pie(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const c = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.0, .5, 20), M(0xd9a05b)); c.position.y = .25; g.add(c); const t = new THREE.Mesh(new THREE.SphereGeometry(1.1, 18, 10, 0, PI * 2, 0, HALF), M(0xfffaf0)); t.scale.y = .55; t.position.y = .5; g.add(t); const ch = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), M(0xe8322c)); ch.position.y = 1.15; g.add(ch); return g; }

// ---------- sets ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [140, 460], shadowSize: o.ss ?? 40 }); const { scene } = sh; sh.camera.far = 900; sh.camera.updateProjectionMatrix(); ground(scene, 0x6fc25a, 1400);
  if (o.sunset) { sh.hemi.intensity = .85; sh.sun.intensity = 1.8; sh.sun.color.setHex(0xffb070); sh.hemi.color.setHex(0xffd0b0); }
  patch(scene, 0, 0, 1400, 14, 0x5a5f6a, .03); for (let i = -90; i < 90; i++) patch(scene, i * 7, 0, 3, .35, 0xffffff, .04); patch(scene, 0, -9, 1400, 4, 0xd8d8d8, .035); patch(scene, 0, 9, 1400, 4, 0xd8d8d8, .035);
  const r = rng(o.seed ?? 3); const gp = x => o.gap && Math.abs(x) < 24; for (let i = -14; i <= 14; i++) { const h = 9 + r() * 14; if (!gp(i * 17)) building(scene, i * 17, -24, 13, h, 12, COLS[(i + 16) % 8]); }
  if (o.trees !== false) for (let i = -12; i <= 12; i++) if (!gp(i * 17 + 8)) tree(scene, i * 17 + 8, -14, 0x4fae4a, 1);
  if (o.front) for (let i = -14; i <= 14; i++) building(scene, i * 17 + 6, o.front, 13, 9 + r() * 10, 12, COLS[(i + 19) % 8]);
  for (let i = -6; i <= 6; i++) if (!gp(i * 24 + 4)) lamp(scene, i * 24 + 4, -11);
  return { sh, scene };
}
// roof world: rows of flat roofs for flying shots; clock tower at (ctx, ctz)
const RT = 16;
function roofs(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [160, 520], shadowSize: 60 }); const { scene } = sh; sh.camera.far = 1000; sh.camera.updateProjectionMatrix(); ground(scene, 0x6fc25a, 2000);
  if (o.sunset) { sh.hemi.intensity = .85; sh.sun.intensity = 1.8; sh.sun.color.setHex(0xffb070); sh.hemi.color.setHex(0xffd0b0); }
  const r = rng(o.seed ?? 11);
  for (let i = -12; i <= 12; i++) for (let j = -6; j <= 3; j++) { if (Math.abs(i * 18 - 40) < 14 && Math.abs(j * 20 + 60) < 14) continue; const h = RT - 4 + r() * 8; building(scene, i * 18, j * 20, 14, h, 14, COLS[(i * 3 + j + 40) % 8]); if (r() < .35) box(scene, 2, 2.5, 2, 0x8a8f99, i * 18 + 3, h + 1.25, j * 20 - 2, .1); }
  const ct = clockTower(scene, 40, -60); return { sh, scene, ct };
}
function clockTower(scene, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, 10, 40, 10, 0xd9c7a0, 0, 20, 0, .2); box(g, 11, 1.2, 11, 0xb8a47c, 0, 40.6, 0, .1); const roof = new THREE.Mesh(new THREE.ConeGeometry(8, 9, 4), M(0x3b5bdb)); roof.rotation.y = PI / 4; roof.position.y = 45.7; g.add(roof);
  const t = canvasTex(256, 256, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.stroke(); c.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.fillRect(128 + Math.sin(a) * 96 - 5, 128 - Math.cos(a) * 96 - 12, 10, 24); } c.lineWidth = 12; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.moveTo(128, 128); c.lineTo(180, 150); c.stroke(); });
  [0, HALF, PI, -HALF].forEach(a => { const f = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32), new THREE.MeshStandardMaterial({ map: t })); f.position.set(Math.sin(a) * 5.05, 33, Math.cos(a) * 5.05); f.rotation.y = a; g.add(f); });
  return g; }
// Max's house: facade at z = 0 with a window hole (x ±3, y 5…10), room behind it (floor y 2.6)
const WY0 = 5, WY1 = 10, FL = 3.6;
function house(scene, o = {}) {
  const g = new THREE.Group(); scene.add(g); const wall = o.wall ?? 0xf0b23a;
  box(g, 10, 16, .6, wall, -8, 8, 0, .05); box(g, 10, 16, .6, wall, 8, 8, 0, .05); box(g, 6, WY0, .6, wall, 0, WY0 / 2, 0, .05); box(g, 6, 16 - WY1, .6, wall, 0, (16 + WY1) / 2, 0, .05);
  const roof = box(g, 24, 1, 14, 0xd6332f, 0, 16.5, -6, .1); box(g, .6, 16, 12, wall, -12.7, 8, -6, .05); box(g, .6, 16, 12, wall, 12.7, 8, -6, .05);
  const sill = box(g, 7.4, .5, 1.6, 0xffffff, 0, WY0 - .1, .6, .05); box(g, 7, .4, .5, 0xffffff, 0, WY1 + .2, .3, .05);
  [-1, 1].forEach(s => box(g, .4, WY1 - WY0 + .6, .5, 0xffffff, s * 3.2, (WY0 + WY1) / 2, .3, .05));
  box(g, 24, FL, 12, 0x8a6a4a, 0, FL / 2, -6.3, .05); box(g, 24, 16, .4, 0x7fb8e8, 0, 8, -12, .05);
  const poster = sign('SPELLING\nBEE!', 4, 3, '#ff5fa2', '#ffffff'); poster.position.set(-5, 9, -11.7); g.add(poster);
  const bed = box(g, 6, 1.4, 4, 0x2f7bd8, 6, FL + .7, -9, .2); box(g, 6, .4, 4, 0xffffff, 6, FL + 1.5, -9, .2);
  const perch = new THREE.Group(); perch.position.set(-6, FL, -8); g.add(perch); box(perch, .3, 4, .3, 0x8a5a35, 0, 2, 0, .05); box(perch, 3, .3, .3, 0x8a5a35, 0, 4, 0, .05);
  const sash = new THREE.Group(); g.add(sash); box(sash, 6.2, .3, .35, 0xffffff, 0, -2.5, 0, .04); box(sash, 6.2, .3, .35, 0xffffff, 0, 2.5, 0, .04); box(sash, .3, 5, .35, 0xffffff, 0, 0, 0, .04); [-1, 1].forEach(s => box(sash, .3, 5, .35, 0xffffff, s * 3, 0, 0, .04)); const pane = box(sash, 6, 5, .08, GLASS(), 0, 0, 0, .02); pane.castShadow = false;
  const pt = new THREE.PointLight(0xfff0d0, 90, 30); pt.position.set(0, 12, -6); g.add(pt);
  g.userData.setSash = (k) => { sash.position.set(0, lerp(WY1 + 3.2, (WY0 + WY1) / 2, k), 0); }; g.userData.setSash(0);
  if (o.street !== false) { ground(scene, 0x6fc25a, 1400); patch(scene, 0, 14, 1400, 10, 0x5a5f6a, .03); for (let i = -6; i <= 6; i++) { if (i === 0) continue; building(scene, i * 26, -8, 14, 12 + (i * 37 % 9), 12, COLS[(i + 20) % 8]); } tree(scene, -16, 4, 0x4fae4a, 1.2); tree(scene, 17, 4, 0x4fae4a, 1.1); }
  return g;
}
function bakeryFront(scene, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, 20, 3, 8, 0xff8fab, 0, 1.5, 0, .1); box(g, 20, 6, 8, 0xff8fab, 0, 13, 0, .1); box(g, 3, 7, 8, 0xff8fab, -8.5, 6.5, 0, .1); box(g, 3, 7, 8, 0xff8fab, 8.5, 6.5, 0, .1);
  const glass = box(g, 14, 7, .15, GLASS(), 0, 6.5, 4, .02); glass.castShadow = false;
  const sg = sign('BAKERY', 12, 2.6, '#ffffff', '#e8506a', { border: '#e8506a' }); sg.position.set(0, 12.5, 4.15); g.add(sg);
  const aw = box(g, 16, .3, 3, 0xffffff, 0, 10.2, 5.2, .05); aw.rotation.x = .35; for (let i = 0; i < 6; i++) { const s = box(g, 1.3, .32, 3.02, 0xe8506a, -6.5 + i * 2.6, 10.22, 5.2, .02); s.rotation.x = .35; }
  box(g, 12, 2.4, 4, 0xffffff, 0, 4.2, 0, .1); [-4, -1.3, 1.4, 4].forEach(px => pie(g, px, 5.4, .5));
  return { g, glass }; }
function bakeryIn() { const sh = makeShell({ sky: 0xffe0ea, fog: null, sun: 1.4, hemi: 1.3, shadowSize: 20 }); const { scene } = sh; room(scene, 30, 24, 14, 0xffd6e4, M(0xc8a07a, { roughness: .9 }));
  const pl = new THREE.PointLight(0xfff0e0, 150, 50); pl.position.set(0, 12, 6); scene.add(pl);
  box(scene, 16, 3.6, 4, 0xffffff, 0, 1.8, 0, .1); box(scene, 16.4, .3, 4.4, 0xe8506a, 0, 3.75, 0, .05);
  const pies = [-6, -3, 0, 3, 6].map(x => pie(scene, x, 3.9, 0));
  const sg = sign('CREAM PIES', 9, 2, '#e8506a', '#ffffff'); sg.position.set(0, 10, -11.8); scene.add(sg);
  for (let i = 0; i < 4; i++) box(scene, 4, .3, 2, 0xffffff, -9 + i * 6, 7, -11.5, .05);
  return { sh, scene, pies }; }
function gym() { const sh = makeShell({ sky: 0xbfe4ff, fog: null, sun: 1.5, hemi: 1.35, shadowSize: 34 }); const { scene } = sh; room(scene, 60, 50, 20, 0xfff0c8, M(0xd8a060, { roughness: .8 }));
  const pl = new THREE.PointLight(0xffffff, 300, 80); pl.position.set(0, 18, 8); scene.add(pl);
  box(scene, 30, 2.2, 12, 0x8e44ad, 0, 1.1, -18, .1); box(scene, 30.4, .3, 12.4, 0xffd23a, 0, 2.25, -18, .05);
  const bn = sign('SPELLING BEE', 22, 4, '#2f7bd8', '#ffffff', { border: '#ffd23a' }); bn.position.set(0, 14, -24.6); scene.add(bn);
  const mic = new THREE.Group(); mic.position.set(0, 2.4, -14.5); scene.add(mic); box(mic, .2, 4.2, .2, 0x333333, 0, 2.1, 0, .03); box(mic, .5, .7, .5, 0x222222, 0, 4.4, 0, .2); box(mic, 1.2, .2, 1.2, 0x333333, 0, .1, 0, .05);
  const kids = []; for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) { const c = kid('happy', i + row * 7, .62); scene.add(c.g); c.g.position.set(-15 + i * 5, 0, -2 + row * 6); c.g.rotation.y = PI; resetPose(c); c.legL.rotation.x = c.legR.rotation.x = -HALF; c.hips.position.y = 2.4; box(scene, 2, 1.4, 2, 0x555b66, -15 + i * 5, .7, -2 + row * 6, .05); kids.push(c); }
  const table = box(scene, 6, 2.4, 2.6, 0xffffff, 9, 3.4, -20, .1); const tr = trophy(scene, 1.3); tr.position.set(9, 4.6, -20);
  return { sh, scene, kids, tr, mic, crowd(T, mode) { kids.forEach((c, i) => { resetPose(c); c.legL.rotation.x = c.legR.rotation.x = -HALF; c.hips.position.y = 2.4; if (mode === 'cheer') { const s = Math.sin(T * 14 + i); c.armL.rotation.z = -2.6 - s * .25; c.armR.rotation.z = 2.6 + s * .25; c.hips.position.y = 2.4 + Math.abs(s) * .5; c.setFace('grin'); } else if (mode === 'shock') { c.setFace('shock'); c.armL.rotation.z = -.8; c.armR.rotation.z = .8; } else c.setFace('happy'); }); } };
}
function sunsetSky(sh) { const s = new THREE.Mesh(new THREE.CircleGeometry(30, 40), new THREE.MeshBasicMaterial({ color: 0xffd27a, fog: false })); sh.scene.add(s); return s; }
function podiumSet() { const { sh, scene } = town({ seed: 9 });
  box(scene, 8, 4, 4, 0x6d4c41, 0, 2, -2, .1); const sg = sign('MAYOR', 5, 1.2, '#ffd23a', '#3b2e8a'); sg.position.set(0, 2.6, .05); scene.add(sg);
  const bg = new THREE.Group(); bg.position.set(0, 6.6, -2); scene.add(bg); bowl(bg, 2.6); const f = goldfish(bg); f.g.position.y = -.4; f.g.rotation.y = -HALF;
  const mic = box(scene, .2, 3, .2, 0x333333, 1.8, 5.5, -.6, .03); box(scene, .45, .6, .45, 0x222222, 1.8, 7.1, -.6, .2);
  const cr = [0, 1, 2, 3, 4].map(i => { const c = townie('happy', i + 3); scene.add(c.g); c.g.position.set(-10 + i * 5, 0, 12 + (i % 2) * 2.5); c.g.rotation.y = PI; return c; });
  const bb = bubbles(scene, 8); return { sh, scene, f, bg, cr, bb }; }
function swapLine(T, t0, k, p1, p2, B, R, SP) { const on = T > t0 && T < t0 + .6; B(p1, p2, T, on); R(on ? (T - t0) * 14 : 0, p1.clone().lerp(p2, .5), on ? .85 * (1 - (T - t0) / .6) : 0); SP(T - t0, p1.clone().lerp(p2, .5), .8); }

// ======================= SHOTS =======================
export const TOTAL = 67.0;

// 1 HOOK – parrot-Max presses against the closed window, Kiwi (in Max's body) grins inside with the trophy
S(0, 1.4, () => {
  const { sh, scene } = town({ gap: true,  seed: 2 }); const H = house(scene, { street: false }); H.position.z = -14; const pb = maxBird(scene, 1.05); const k = max('grin', true); scene.add(k.g); const tr = trophy(k.armR, .6); tr.position.set(0, -2.3, .5); tr.rotation.x = PI;
  return { ...sh, update(T) {
    H.userData.setSash(1); k.g.position.set(.8, FL, -16); idlePose(k, T, .3); k.armR.rotation.x = -PI; k.armL.rotation.z = -2.5 + Math.sin(T * 10) * .35;
    pb.g.position.set(-.5, WY0 + 1.6 + Math.abs(Math.sin(T * 9)) * .3, -13.2); pb.g.rotation.y = PI; pb.perch(); pb.flap(T, 1, 30); pb.body.rotation.z = Math.sin(T * 12) * .15;
    const u = ease(seg(T, 0, 1.4)); look(sh.camera, lerp(5, 3.5, u), lerp(7.6, 7.3, u), lerp(-3, -5, u), 0, 6.8, -15, shake(T, .02, .3, .6), T); sh.focus(0, 0, -14);
    return { popups: P(T, .05, 'STUCK?!', '#3dd16b', .13, true), punch: .02, flash: T < .1 ? .7 : 0, speed: .3 };
  } };
});
// 2 …in a parrot's body – close on parrot-Max, shocked, flapping
S(1.4, 2.45, () => {
  const { sh, scene } = town({ seed: 3 }); const pb = maxBird(scene, 1.4);
  return { ...sh, update(T) {
    pb.g.position.set(0, 4 + Math.sin(T * 6) * .2, 2); pb.perch(); pb.flap(T, 1.1, 34); pb.talk(T); pb.eyes.forEach(e => e.scale.setScalar(1.5));
    const u = ease(seg(T, 1.4, 2.45)); look(sh.camera, lerp(2.5, 1, u), 4.8, lerp(12, 9.5, u), 0, 4.3, 2, shake(T, 1.45, .15, .4), T); sh.focus(0, 0, 2);
    return { popups: P(T, 1.5, 'PARROT BODY!', '#ffffff', .13, true), punch: 1.5 };
  } };
});
// 3 …and his own parrot did it! – Kiwi in Max's body winks behind the glass
S(2.45, 4.2, () => {
  const { sh, scene } = town({ gap: true,  seed: 4 }); const H = house(scene, { street: false }); H.position.z = -14; const k = max('grin', true); scene.add(k.g);
  return { ...sh, update(T) {
    H.userData.setSash(1); k.g.position.set(0, FL, -15.5); idlePose(k, T, .3); k.armR.rotation.z = 2.4 + Math.sin(T * 12) * .3; k.head.rotation.z = Math.sin(T * 6) * .15;
    const u = ease(seg(T, 2.45, 4.2)); look(sh.camera, lerp(-2, -.5, u), 6.6, lerp(-5, -7, u), 0, 5.6, -15.5, 0, T); sh.focus(0, 0, -14);
    return { popups: P(T, 2.55, 'HIS OWN', '#ffffff', .13, true, .6).concat(P(T, 3.2, 'PARROT!', '#3dd16b', .13, true)), punch: T > 3.1 ? 3.2 : 2.55 };
  } };
});
// 4 In a town where… – wide town, zap rings popping above houses
S(4.2, 5.9, () => {
  const { sh, scene } = roofs({ seed: 12 }); const Rs = [0, 1, 2, 3].map(() => ringFX(scene));
  return { ...sh, update(T) {
    Rs.forEach((R, i) => { const t = (T * 1.2 + i * .25) % 1; R(1 + t * 9, V(-30 + i * 22, RT + 8, -20 - i * 10), .8 * (1 - t)); });
    const u = ease(seg(T, 4.2, 5.9)); look(sh.camera, lerp(-40, -10, u), lerp(50, 44, u), lerp(70, 60, u), 0, RT, -30, 0, T); sh.focus(0, 0, -20);
    return { popups: P(T, 4.25, 'IN A TOWN WHERE...', '#ffffff', .13, true) };
  } };
});
// 5 …you swap bodies with your pet for one day every year – kid + dog, ZAP, SWAP DAY
S(5.9, 7.85, () => {
  const { sh, scene } = town({ seed: 5 }); const c = kid('happy', 3, .75); scene.add(c.g); const d = dog(scene, { s: .8 }); const B = bolt(scene), R = ringFX(scene), SP = sparkles(scene);
  const sg = sign('SWAP DAY', 8, 2.2, '#ffd23a', '#3b2e8a', { border: '#3b2e8a' }); sg.position.set(0, 11, -8); scene.add(sg); box(scene, .4, 10, .4, 0x9aa0a8, 0, 5, -8.3, .05);
  return { ...sh, update(T) {
    c.g.position.set(-2.2, 0, 2); c.g.rotation.y = HALF; d.g.position.set(2.2, 0, 2); d.g.rotation.y = -HALF; idlePose(c, T, .4); d.idle(T);
    const sw = T > 6.5; if (sw) { c.setFace('shock'); c.g.position.y = 0; d.bark(T); } swapLine(T, 6.45, 1, WP(c.head).add(V(0, .5, 0)), WP(d.head).add(V(0, .3, 0)), B, R, SP);
    const u = ease(seg(T, 5.9, 7.85)); look(sh.camera, lerp(-3, 1, u), 6, lerp(22, 20, u), 0, 5, 0, shake(T, 6.45, .25, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 6.5, 'SWAP DAY!', '#ffd23a', .13, true), punch: 6.45, flash: T > 6.45 && T < 6.6 ? .5 : 0, flashColor: '255,225,77' };
  } };
});
// 6 The mailman turns into his dog – dog with mail cap and bag, mailman body on all fours barking
S(7.85, 9.5, () => {
  const { sh, scene } = town({ seed: 6 }); const d = dog(scene, { cap: true }); const m = mailman('grin'); scene.add(m.g);
  return { ...sh, update(T) {
    d.g.position.set(-1.5, 0, 2); d.g.rotation.y = .4; d.idle(T); d.head.rotation.y = Math.sin(T * 3) * .3;
    m.g.position.set(4, 0, 0); m.g.rotation.y = -.5; resetPose(m); m.hips.rotation.x = 1.1; m.hips.position.y = 1.6; m.armL.rotation.x = m.armR.rotation.x = -1.3 + Math.sin(T * 14) * .3; m.legL.rotation.x = -.5; m.legR.rotation.x = -.5; m.head.rotation.x = -.9;
    const u = ease(seg(T, 7.85, 9.5)); look(sh.camera, lerp(-6, -3, u), 5.5, lerp(14, 12, u), 0.5, 3.2, 1, 0, T); sh.focus(0, 0, 1);
    return { popups: P(T, 8.1, 'MAILMAN...', '#2f7bd8', .13, true, .95).concat(P(T, 9.1, 'DOG!', '#ffffff', .13, true)), punch: T > 9.05 ? 9.1 : 8.1 };
  } };
});
// 7 …and chases his own mail truck – dog chasing the truck down the street
S(9.5, 11.25, () => {
  const { sh, scene } = town({ seed: 7 }); const d = dog(scene, { cap: true }); const tk = vehicle(scene, 0xffffff, 10); const sg = sign('MAIL', 4, 1.4, '#2f7bd8', '#ffffff'); sg.position.set(0, 2.2, 1.85); tk.add(sg);
  const letters = [0, 1, 2, 3, 4].map(i => box(scene, .9, .05, .6, 0xffffff, 0, 0, 0, .02));
  return { ...sh, update(T) {
    const x = (T - 9.5) * 12; tk.position.set(x + 9, 0, -2.5); d.g.position.set(x, 0, -2.5); d.g.rotation.y = HALF; d.run(T); d.bark(T);
    letters.forEach((l, i) => { const u = (T * 1.3 + i / 5) % 1; l.position.set(x + 4 - u * 8, 4 + Math.sin(u * PI) * 3, -2.5 + (i - 2) * .8); l.rotation.set(u * 9, i, u * 5); });
    const u = ease(seg(T, 9.5, 11.25)); look(sh.camera, x + lerp(-2, 4, u), 5.5, 14, x + 3, 3, -2.5, shake(T, 9.6, .05, 1.6), T); sh.focus(x, 0, 0);
    return { popups: P(T, 9.6, 'CHASE!', '#e8322c', .13, true), punch: 9.6, speed: .4 };
  } };
});
// 8 Grandma turns into her cat – cat with grandma bun sleeping on the sofa, grandma body licks her hand
function livingRoom() { const sh = makeShell({ sky: 0xffe8c0, fog: null, sun: 1.3, hemi: 1.3, shadowSize: 18 }); const { scene } = sh; room(scene, 26, 20, 12, 0xcde8c8, M(0xb07a50, { roughness: .9 }));
  const pl = new THREE.PointLight(0xfff0d0, 90, 40); pl.position.set(2, 10, 6); scene.add(pl);
  box(scene, 10, 2, 4, 0xe2725b, 0, 1, -5, .3); box(scene, 10, 3.5, 1.2, 0xe2725b, 0, 2.5, -7, .3); [-5, 5].forEach(x => box(scene, 1.2, 2.8, 4, 0xe2725b, x, 1.6, -5, .3));
  const clk = new THREE.Group(); clk.position.set(-7, 8, -9.8); scene.add(clk); const face = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), M(0xffffff)); clk.add(face); box(clk, 3.6, 3.6, .2, 0x8a5a35, 0, 0, -.15, .2); const hh = new THREE.Group(); clk.add(hh); box(hh, .2, 1.1, .05, 0x222222, 0, .5, .05, .02); const mh = new THREE.Group(); clk.add(mh); box(mh, .14, 1.4, .05, 0x222222, 0, .65, .06, .02);
  const cat = grannyCat(scene); cat.g.position.set(0, 2, -5); const zz = zzz(scene);
  return { sh, scene, cat, zz, hh, mh }; }
S(11.25, 13.0, () => {
  const L = livingRoom(); const { sh } = L; const gm = makeChar({ skin: SKINS.pale, shirt: 0xcdb4db, pants: 0x6d4c41, dress: 0x4fc3ff, hair: 'bun', hairColor: 0xe8e8e8, face: 'grin', shoes: 0x6d4c41 }); gm.g.scale.setScalar(.8); L.scene.add(gm.g);
  return { ...sh, update(T) {
    L.cat.tail.rotation.y = .5 + Math.sin(T * 2) * .2; L.zz(T, WP(L.cat.head).add(V(.3, 1.4, 0)), .8); L.hh.rotation.z = -1; L.mh.rotation.z = -T * .4;
    gm.g.position.set(5, 0, 1); gm.g.rotation.y = -.5; resetPose(gm); gm.hips.rotation.x = 1.2; gm.hips.position.y = 1.5; gm.armL.rotation.x = -1.4; gm.armR.rotation.x = -2.6 + Math.abs(Math.sin(T * 8)) * .4; gm.head.rotation.x = -.8; gm.legL.rotation.x = gm.legR.rotation.x = -.6;
    const u = ease(seg(T, 11.25, 13.0)); look(sh.camera, lerp(3, 5, u), 7, lerp(12, 10, u), 1.5, 3.2, -3, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 11.35, 'GRANDMA...', '#cdb4db', .13, true, .9).concat(P(T, 12.3, 'CAT!', '#ffffff', .13, true)), punch: T > 12.25 ? 12.3 : 11.35 };
  } };
});
// 9 …and naps for twenty hours – clock hands spinning, cat still asleep
S(13.0, 14.35, () => {
  const L = livingRoom(); const { sh } = L;
  return { ...sh, update(T) {
    L.cat.tail.rotation.y = .5; L.zz(T, WP(L.cat.head).add(V(.3, 1.4, 0)), 1); L.hh.rotation.z = -(T - 13) * 5; L.mh.rotation.z = -(T - 13) * 60;
    const u = ease(seg(T, 13.0, 14.35)); look(sh.camera, lerp(-3, -1, u), lerp(8, 7, u), lerp(9, 8, u), -4, 5.4, -6.5, 0, T); sh.focus(0, 0, -5);
    return { popups: P(T, 13.2, '20 HOURS!', '#ffd23a', .13, true), punch: 13.2, speed: .3 };
  } };
});
// 10 The mayor turns into a goldfish – fish in a bowl with top hat on the podium
S(14.35, 15.85, () => {
  const L = podiumSet(); const { sh } = L;
  return { ...sh, update(T) {
    L.f.g.position.x = Math.sin(T * 2) * .6; L.f.tail.rotation.y = Math.sin(T * 14) * .5; L.bb(T, WP(L.f.g).add(V(0, .6, 0))); L.cr.forEach((c, i) => idlePose(c, T + i, .4));
    const u = ease(seg(T, 14.35, 15.85)); look(sh.camera, lerp(3, 1, u), 8, lerp(12, 9.5, u), 0, 6.4, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 14.5, 'THE MAYOR...', '#ffd23a', .13, true, .9).concat(P(T, 15.45, 'GOLDFISH!', '#ff8a1a', .13, true)), punch: T > 15.4 ? 15.45 : 14.5 };
  } };
});
// 11 …and gives his speech from a bowl – crowd view, bubbles
S(15.85, 17.45, () => {
  const L = podiumSet(); const { sh } = L;
  return { ...sh, update(T) {
    L.f.g.position.x = Math.sin(T * 3) * .5; L.f.tail.rotation.y = Math.sin(T * 16) * .5; L.bb(T, WP(L.f.g).add(V(0, .6, 0))); L.cr.forEach((c, i) => { idlePose(c, T + i, .4); c.armR.rotation.z = T > 16.6 ? 2.5 + Math.sin(T * 12 + i) * .3 : .1; });
    const u = ease(seg(T, 15.85, 17.45)); look(sh.camera, lerp(-5, -3, u), lerp(9.5, 9, u), lerp(15, 13, u), 0, 6, -2, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 16.0, 'BLUB BLUB!', '#4fc3ff', .13, true), punch: 16.0 };
  } };
});
// 12 Shy Max is scared of the big spelling bee – at the school gate, knees shaking
S(17.45, 19.65, () => {
  const { sh, scene } = town({ seed: 13 }); const m = max('shock'); scene.add(m.g); const sg = sign('SPELLING BEE\nTODAY!', 9, 3.4, '#2f7bd8', '#ffffff', { border: '#ffd23a' }); sg.position.set(-1, 9, -7); scene.add(sg); [-5, 3].forEach(x => box(scene, .4, 8, .4, 0x9aa0a8, x, 4, -7.3, .05));
  return { ...sh, update(T) {
    m.g.position.set(0, 0, 2); idlePose(m, T, .3); m.g.position.x = Math.sin(T * 40) * .06; m.legL.rotation.z = Math.sin(T * 40) * .08; m.armL.rotation.z = -.35; m.armR.rotation.z = .35; m.head.rotation.x = .1;
    const u = ease(seg(T, 17.45, 19.65)); look(sh.camera, lerp(2.5, 1, u), lerp(4.6, 5, u), lerp(12, 9.5, u), 0, lerp(3.2, 3.6, u), 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 17.75, 'SHY MAX', '#2f7bd8', .13, true, 1.1).concat(P(T, 18.95, 'SPELLING BEE!', '#ffd23a', .13, true)), punch: T > 18.9 ? 18.95 : 17.75, vignette: .3 };
  } };
});
// 13 …so he swaps with his parrot, Kiwi – bedroom, Kiwi on the perch, nose to beak
S(19.65, 21.65, () => {
  const { sh, scene } = town({ gap: true,  seed: 14 }); const H = house(scene, { street: false }); const m = max('determined'); scene.add(m.g); const kw = parrot(scene, 1.05);
  return { ...sh, update(T) {
    H.userData.setSash(0); m.g.position.set(-3.3, FL, -6.5); m.g.rotation.y = -HALF + .7; idlePose(m, T, .3); m.armL.rotation.x = -1.2;
    kw.g.position.set(-6, FL + 5.3, -8); kw.g.rotation.y = HALF * .8; kw.perch(); kw.fold(); kw.head.rotation.y = Math.sin(T * 5) * .3; kw.talk(T, T > 21 ? 1 : 0);
    const u = ease(seg(T, 19.65, 21.65)); look(sh.camera, lerp(-1, 0, u), lerp(7.6, 7.4, u), lerp(3, 1.5, u), -4.8, 6.4, -7.3, 0, T); sh.focus(-4, 0, -7);
    return { popups: P(T, 20.5, 'PARROT', '#3dd16b', .13, true, .5).concat(P(T, 21.06, 'KIWI!', '#3dd16b', .13, true)), punch: T > 21 ? 21.06 : 20.5 };
  } };
});
// 14 Zap! – yellow bolt between nose and beak
S(21.65, 22.35, () => {
  const { sh, scene } = town({ gap: true,  seed: 14 }); const H = house(scene, { street: false }); const m = max('shock'); scene.add(m.g); const kw = parrot(scene, 1.05); const B = bolt(scene), R = ringFX(scene), SP = sparkles(scene, 40);
  return { ...sh, update(T) {
    H.userData.setSash(0); m.g.position.set(-3.6, FL, -7.2); m.g.rotation.y = -HALF; idlePose(m, T, .2); m.g.position.y = FL + Math.abs(Math.sin(T * 30)) * .2;
    kw.g.position.set(-6, FL + 5.3, -8); kw.g.rotation.y = HALF * .8; kw.perch(); kw.flap(T, 1, 40);
    const a = WP(m.head).add(V(-.6, .5, 0)), b = WP(kw.head).add(V(.4, 0, 0)); B(a, b, T, true); R(.5 + (T - 21.7) * 6, a.clone().lerp(b, .5), .8); SP(T - 21.7, a.clone().lerp(b, .5), .7);
    look(sh.camera, -2.5, 7.4, .5, -4.8, 6.6, -7.5, shake(T, 21.7, .4, .6), T); sh.focus(-4, 0, -7);
    return { popups: P(T, 21.72, 'ZAP!', '#ffe14d', .13, true), punch: 21.7, flash: T < 21.85 ? .6 : 0, flashColor: '255,225,77' };
  } };
});
// 15 Max has wings – parrot-Max flaps in shock, Kiwi-Max looks at his hands
S(22.35, 23.35, () => {
  const { sh, scene } = town({ gap: true,  seed: 14 }); const H = house(scene, { street: false }); const k = max('grin', true); scene.add(k.g); const pb = maxBird(scene, 1.05); const ft = feathers(scene, 14);
  return { ...sh, update(T) {
    H.userData.setSash(0); k.g.position.set(-3.6, FL, -7.2); k.g.rotation.y = -HALF * .6; idlePose(k, T, .3); k.armL.rotation.x = k.armR.rotation.x = -1.4; k.head.rotation.x = .3;
    pb.g.position.set(-6, FL + 5.5 + Math.abs(Math.sin(T * 8)) * .4, -8); pb.g.rotation.y = HALF * .9; pb.perch(); pb.flap(T, 1.2, 30); pb.eyes.forEach(e => e.scale.setScalar(1.6)); ft(T - 22.4, WP(pb.g));
    look(sh.camera, lerp(-1, -1.6, seg(T, 22.35, 23.35)), 8.2, 1.2, -5, 7.4, -7.6, 0, T); sh.focus(-4, 0, -7);
    return { popups: P(T, 22.5, 'WINGS!', '#3dd16b', .13, true), punch: 22.5 };
  } };
});
// 16 …and Kiwi walks to school in Max's sneakers – strutting with a bird head-bob
S(23.35, 25.5, () => {
  const { sh, scene } = town({ seed: 15 }); const k = max('grin', true); scene.add(k.g);
  return { ...sh, update(T) {
    const x = (T - 23.35) * 3.5; k.g.position.set(x, 0, 3); k.g.rotation.y = HALF; runPose(k, T * 8, .45); k.head.position.z = Math.sin(T * 16) * .35; k.armL.rotation.z = -.9 + Math.sin(T * 16) * .3; k.armR.rotation.z = .9 - Math.sin(T * 16) * .3;
    const u = ease(seg(T, 23.35, 25.5)); const showShoes = T > 24.5;
    if (showShoes) look(sh.camera, x + 3, 1.6, 7, x, 1, 3, 0, T); else look(sh.camera, x + lerp(7, 5, u), 4.6, lerp(10, 8, u), x, 3.6, 3, 0, T); sh.focus(x, 0, 3);
    return { popups: P(T, 23.45, 'KIWI', '#3dd16b', .13, true, 1.05).concat(P(T, 24.6, 'SNEAKERS!', '#ff3b3b', .13, true)), punch: T > 24.5 ? 24.6 : 23.45 };
  } };
});
// 17 CTA 1 – parrot-Max on the sill flaps at the viewer
S(25.5, 28.0, () => {
  const { sh, scene } = town({ gap: true,  seed: 16 }); const H = house(scene, { street: false }); H.position.z = -14; const pb = maxBird(scene, 1.3);
  return { ...sh, update(T) {
    H.userData.setSash(0); pb.g.position.set(0, WY0 + 1.9, -13.1); pb.perch(); pb.flap(T, .9, 20); pb.talk(T, .6); pb.g.rotation.y = Math.sin(T * 2) * .2;
    const u = ease(seg(T, 25.5, 28.0)); look(sh.camera, lerp(2, 1, u), 6.4, lerp(-5, -6.2, u), 0, 6.5, -13.2, 0, T); sh.focus(0, 0, -14);
    return { cta: { kind: 'comment', t0: 25.56, text: 'COMMENT "WINGS"', sub: 'would you swap with your pet?' } };
  } };
});
// 18 Max flies over the rooftops – chase camera behind him
function flyShot(t0, t1, path, camOff, pops, o = {}) {
  S(t0, t1, () => {
    const W = roofs({ seed: o.seed ?? 11, sunset: o.sunset, sky: o.sky }); const { sh, scene } = W; const pb = maxBird(scene, 1.4); const sun = o.sunset ? sunsetSky(sh) : null; const pg = o.pigeons ? [0, 1, 2, 3, 4, 5, 6].map(() => pigeon(scene, 1.1)) : [];
    return { ...sh, update(T) {
      const u = seg(T, t0, t1); const p = path(u, T); const p2 = path(Math.min(1, u + .02), T + .02); pb.g.position.copy(p); pb.g.rotation.y = Math.atan2(p2.x - p.x, p2.z - p.z); pb.fly(T, 1); pb.g.rotation.z = o.bank ? Math.sin(T * 3) * .3 : 0;
      pg.forEach((q, i) => { const a = i * .9 + T * 2; q.g.position.set(p.x + Math.cos(a) * 5 + (o.pigeons === 'front' ? 0 : 0), p.y + Math.sin(a * 1.3) * 2 + 1, p.z - 10 + (1 - seg(T, t0, t1)) * -6 + Math.sin(a) * 3); q.g.lookAt(p); q.fly(T + i, 1); });
      const c = camOff(u, p, T); look(sh.camera, c[0], c[1], c[2], c[3] ?? p.x, c[4] ?? p.y, c[5] ?? p.z, o.shake ? .08 : 0, T); sh.focus(p.x, 0, p.z);
      if (sun) { sun.position.set(p.x + 60, lerp(70, 40, o.sunK ?? .5), p.z - 400); sun.lookAt(sh.camera.position); }
      return { popups: pops(T), punch: o.punch, speed: o.speed ?? .4 };
    } };
  });
}
flyShot(28.0, 29.7, (u) => V(lerp(-60, -10, u), RT + 14 + Math.sin(u * 6) * 2, lerp(20, -20, u)), (u, p) => [p.x - 8, p.y + 4, p.z + 14], T => P(T, 28.1, 'FLY!', '#3dd16b', .13, true), { punch: 28.1 });
// 19 …around the clock tower – orbit the tower
flyShot(29.7, 30.95, (u) => { const a = lerp(-.4, 1.9, u); return V(40 + Math.sin(a) * 10, 34, -60 + Math.cos(a) * 10); }, (u, p) => [40 + 24, 37, -60 + 24, (40 + p.x) / 2, 34, (p.z - 60) / 2], T => P(T, 29.8, 'CLOCK TOWER!', '#ffd23a', .13, true), { punch: 29.8, speed: .2 });
// 20 …and straight into a flock of angry pigeons
flyShot(30.95, 32.9, (u) => V(lerp(-10, 20, u), RT + 16, lerp(0, -20, u)), (u, p) => [p.x - 4, p.y + 2, p.z + 12], T => P(T, 31.55, 'PIGEONS!', '#8a93a0', .13, true, .9).concat(P(T, 32.35, 'ANGRY!', '#e8322c', .13, true)), { pigeons: true, punch: 31.55, seed: 13 });
// 21 pigeons mob him, feathers everywhere (…pigeons!)
S(32.9, 33.85, () => {
  const { sh, scene } = roofs({ seed: 14 }); const pb = maxBird(scene, 1.4); const pg = [0, 1, 2, 3, 4, 5].map(() => pigeon(scene, 1.15)); const ft = feathers(scene, 30);
  return { ...sh, update(T) {
    const p = V(0, RT + 14, 0); pb.g.position.copy(p).add(V(Math.sin(T * 20) * .3, 0, 0)); pb.perch(); pb.flap(T, 1.3, 36); pb.body.rotation.z = Math.sin(T * 17) * .4; pb.eyes.forEach(e => e.scale.setScalar(1.6));
    pg.forEach((q, i) => { const a = i / 6 * PI * 2 + T * 3; q.g.position.set(Math.cos(a) * 3.2, p.y + Math.sin(a * 2) * 1.2 + .5, Math.sin(a) * 3.2); q.g.lookAt(p); q.perch(); q.flap(T + i, 1, 30); q.talk(T + i); });
    ft(T - 32.95, p);
    look(sh.camera, 2, p.y + 2.5, 16, 0, p.y, 0, shake(T, 32.95, .3, .8), T); sh.focus(0, 0, 0);
    return { popups: P(T, 32.95, 'PECK PECK!', '#ffffff', .13, true), punch: 32.95 };
  } };
});
// 22 He spins, he falls – spiral down toward the street
flyShot(33.85, 35.25, (u, T) => V(Math.sin(u * 14) * 3 * (1 - u), lerp(RT + 18, RT + 4, easeIn(u)), Math.cos(u * 14) * 3 * (1 - u) - 100 + u * 0), (u, p) => [p.x + 4, RT + 22, p.z + 12, p.x, p.y, p.z], T => P(T, 33.95, 'SPIN!', '#ffffff', .13, true, .65).concat(P(T, 34.7, 'FALL!', '#e8322c', .13, true)), { punch: 33.95, bank: true, seed: 15, speed: .6 });
// 23 …and crashes through the bakery window – glass shatters
S(35.25, 36.85, () => {
  const { sh, scene } = town({ gap: true,  seed: 17 }); const B = bakeryFront(scene, 0, -12); const pb = maxBird(scene, 1.3); const sd = shards(scene, 36);
  return { ...sh, update(T) {
    const k = seg(T, 35.25, 35.55); const p = V(lerp(8, 0, k), lerp(14, 6.5, k), lerp(8, -8, k)); pb.g.position.copy(p); pb.g.rotation.y = PI + .5; pb.fly(T, 1); pb.g.rotation.z = T * 8;
    pb.g.visible = T < 35.58;
    B.glass.visible = T < 35.55; sd(T - 35.55, V(0, 6.5, -8));
    const u = ease(seg(T, 35.25, 36.85)); look(sh.camera, lerp(10, 7, u), 6, lerp(16, 12, u), 0, 6.2, -8, shake(T, 35.55, .4, .7), T); sh.focus(0, 0, -8);
    return { popups: P(T, 35.4, 'CRASH!', '#ffffff', .13, true), punch: 35.55, flash: T > 35.55 && T < 35.7 ? .4 : 0 };
  } };
});
// 24 …right into a cream pie! – inside the bakery, face first in the pie, baker shocked
S(36.85, 38.3, () => {
  const L = bakeryIn(); const { sh, scene } = L; const pb = maxBird(scene, 1.1); const bk = baker('shock'); scene.add(bk.g); const cream = new THREE.Group(); pb.head.add(cream); [[0, .3, .6, 1.1, .5], [-.4, 0, .6, .5, .5], [.35, -.2, .6, .5, .4]].forEach(([x, y, z, w, h]) => box(cream, w, h, .4, 0xfffaf0, x, y, z, .15));
  const splat = sparkles(scene, 24, 0xfffaf0);
  return { ...sh, update(T) {
    const k = seg(T, 36.85, 37.45); const land = V(0, 5.2, 0); pb.g.position.copy(V(lerp(0, 0, k), lerp(11, land.y, easeIn(k)), lerp(8, 0, k))); pb.g.rotation.y = PI; pb.g.rotation.x = 0;
    if (T < 37.45) { pb.fly(T, 1); cream.visible = false; } else { pb.perch(); pb.fold(); pb.g.rotation.y = 0; pb.g.position.set(0, 5.0, 0); cream.visible = T > 37.6; pb.body.rotation.x = T < 37.6 ? .9 : 0; }
    L.pies[2].visible = T < 37.5; splat(T - 37.47, V(0, 4.6, 0), .6);
    bk.g.position.set(4.5, 0, -3.5); bk.g.rotation.y = -.4; idlePose(bk, T, .3); bk.armL.rotation.z = -2.5; bk.armR.rotation.z = 2.5;
    const u = ease(seg(T, 36.85, 38.3)); look(sh.camera, lerp(3, 2, u), lerp(8, 7.4, u), lerp(11, 8.5, u), .5, 5.6, -.5, shake(T, 37.47, .3, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 37.5, 'CREAM PIE!', '#ff8fab', .13, true), punch: 37.47 };
  } };
});
// 25 Meanwhile at school… – gym with the spelling bee, teacher at the mic
S(38.3, 40.4, () => {
  const G = gym(); const { sh, scene } = G; const t = teacher('calm'); scene.add(t.g); const k = max('grin', true); scene.add(k.g);
  return { ...sh, update(T) {
    G.crowd(T, 'idle'); t.g.position.set(-8, 2.4, -19); t.g.rotation.y = .5; idlePose(t, T, .4); t.armR.rotation.x = T > 39.4 ? -1.4 : 0; k.g.position.set(0, 2.4, -16); idlePose(k, T, .3); k.head.position.z = Math.sin(T * 10) * .2;
    const u = ease(seg(T, 38.3, 40.4)); look(sh.camera, lerp(-12, -8, u), lerp(12, 10, u), lerp(22, 16, u), -2, 5, -17, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 38.35, 'MEANWHILE...', '#ffffff', .13, true, 1.0).concat(P(T, 39.45, 'TEACHER', '#9b6bd6', .13, true)), punch: T > 39.4 ? 39.45 : 38.35 };
  } };
});
// 26 …spell "hippopotamus" – teacher close-up, crowd gasps
S(40.4, 41.85, () => {
  const G = gym(); const { sh, scene } = G; const t = teacher('determined'); scene.add(t.g); const hp = new THREE.Group(); scene.add(hp);
  const hippo = box(hp, 5, 3, 3, 0x9aa0c8, 0, 0, 0, .5); box(hp, 2.6, 2.2, 2.4, 0x9aa0c8, 3, .6, 0, .4); box(hp, .4, .4, .2, 0xffffff, 3.4, 1.3, 1.1, .05); box(hp, .2, .2, .05, 0x111111, 3.45, 1.3, 1.21, .02); [-1.6, 1.6].forEach(x => [-1, 1].forEach(z => box(hp, .9, 1.4, .9, 0x9aa0c8, x, -2, z, .2)));
  return { ...sh, update(T) {
    G.crowd(T, T > 41 ? 'shock' : 'idle'); t.g.position.set(-2.6, 2.4, -17); idlePose(t, T, .3); t.armR.rotation.x = -1.5 + Math.sin(T * 8) * .1;
    hp.scale.setScalar(.55); hp.position.set(-1.2, 10.6, -21); hp.rotation.y = .4 + Math.sin(T * 2) * .1; hp.visible = T > 40.7;
    const u = ease(seg(T, 40.4, 41.85)); look(sh.camera, lerp(-.5, -1.5, u), 6.6, lerp(-6, -8.5, u), -2.6, 6.6, -17, 0, T); sh.focus(0, 0, -17);
    return { popups: P(T, 40.7, 'HIPPOPOTAMUS!', '#4f7fd9', .13, true), punch: 40.7 };
  } };
});
// 27 Kiwi doesn't even blink – Kiwi-Max at the mic, letters popping
S(41.85, 43.5, () => {
  const G = gym(); const { sh, scene } = G; const k = max('calm', true); scene.add(k.g);
  return { ...sh, update(T) {
    G.crowd(T, 'shock'); k.g.position.set(0, 2.4, -13.5); k.g.rotation.y = 0; idlePose(k, T, .2); k.head.position.z = Math.sin(T * 12) * .15; k.setFace(T > 42.6 ? 'grin' : 'calm');
    const u = ease(seg(T, 41.85, 43.5)); look(sh.camera, lerp(1.5, .5, u), 5.6, lerp(-5.5, -7.5, u), 0, 5.4, -13.5, 0, T); sh.focus(0, 0, -13);
    const L = ['H', 'I', 'P', 'P', 'O', '...']; const i = Math.floor(clamp((T - 42.2) / .2, 0, 5.99));
    return { popups: T < 42.2 ? P(T, 41.95, 'NO BLINK!', '#ffffff', .13, true) : [{ text: L.slice(0, i + 1).join('-'), color: '#ffd23a', y: .13, t0: 42.2 + i * .2, big: true }], punch: T > 42.15 ? 42.2 : 41.95 };
  } };
});
// 28 …and wins the golden trophy! – confetti, crowd cheers
S(43.5, 45.15, () => {
  const G = gym(); const { sh, scene } = G; const k = max('grin', true); scene.add(k.g); const tr = trophy(k.armR, .8); tr.position.set(0, -2.3, .4); tr.rotation.x = PI; const cf = confettiSystem(scene, 60, V(0, 16, -12)); G.tr.visible = false;
  return { ...sh, update(T) {
    G.crowd(T, 'cheer'); k.g.position.set(0, 2.4, -13.5); idlePose(k, T, .3); k.armR.rotation.x = -PI + Math.sin(T * 6) * .1; k.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .4; cf((T - 43.6) % 3);
    const u = ease(seg(T, 43.5, 45.15)); look(sh.camera, lerp(-3, 2, u), lerp(7, 6.2, u), lerp(-4, -5.5, u), 0, 6, -13.5, 0, T); sh.focus(0, 0, -13);
    return { popups: P(T, 43.65, 'WINNER!', '#ffd23a', .13, true, .8).concat(P(T, 44.45, 'GOLDEN TROPHY!', '#ffc83a', .13, true)), punch: T > 44.4 ? 44.45 : 43.65 };
  } };
});
// 29 CTA 2 – Kiwi-Max holding up the trophy on stage, orbit
S(45.15, 47.75, () => {
  const G = gym(); const { sh, scene } = G; const k = max('grin', true); scene.add(k.g); const tr = trophy(k.armR, .8); tr.position.set(0, -2.3, .4); tr.rotation.x = PI; const cf = confettiSystem(scene, 50, V(0, 16, -12)); G.tr.visible = false;
  return { ...sh, update(T) {
    G.crowd(T, 'cheer'); k.g.position.set(0, 2.4, -13.5); idlePose(k, T, .3); k.armR.rotation.x = -PI; k.armL.rotation.z = -2.4 + Math.sin(T * 10) * .3; cf((T - 45.2) % 3);
    const a = lerp(-.5, .5, ease(seg(T, 45.15, 47.75))); look(sh.camera, Math.sin(a) * 9, 6.6, -13.5 + Math.cos(a) * 9, 0, 5.2, -13.5, 0, T); sh.focus(0, 0, -13);
    return { cta: { kind: 'follow', t0: 45.2, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' } };
  } };
});
// 30 At sunset the swap ends – orange sky over the town, the sun sinking
S(47.75, 49.6, () => {
  const { sh, scene } = town({ seed: 20, sky: 0xf4a070, sunset: true }); const sun = sunsetSky(sh);
  return { ...sh, update(T) {
    const u = ease(seg(T, 47.75, 49.6)); sun.position.set(40, lerp(60, 35, u), -420); look(sh.camera, lerp(-10, -4, u), lerp(12, 9, u), 30, 10, 14, -30, 0, T); sun.lookAt(sh.camera.position); sh.focus(0, 0, 0);
    return { popups: P(T, 47.9, 'SUNSET!', '#ff8a2a', .13, true, .9).concat(P(T, 48.8, 'SWAP ENDS!', '#ffffff', .13, true)), punch: T > 48.75 ? 48.8 : 47.9, vignette: .25 };
  } };
});
// 31 …you have to touch noses to swap back – mailman and dog touch noses, ZAP back
S(49.6, 51.3, () => {
  const { sh, scene } = town({ seed: 21, sky: 0xf4a070, sunset: true }); const m = mailman('happy'); scene.add(m.g); const d = dog(scene, { cap: true, s: .9 }); const B = bolt(scene), R = ringFX(scene), SP = sparkles(scene);
  return { ...sh, update(T) {
    const k = ease(seg(T, 49.6, 50.5)); m.g.position.set(-2.6, 0, 2); m.g.rotation.y = HALF; resetPose(m); m.hips.rotation.x = .7 * k; m.hips.position.y = 2 - .3 * k; m.head.rotation.x = -.4 * k; d.g.position.set(lerp(4.5, 2.6, k), 0, 2); d.g.rotation.y = -HALF; d.idle(T); d.body.position.y = 2.1 + 1.2 * k; d.body.rotation.x = -.5 * k;
    swapLine(T, 50.55, 1, WP(m.head).add(V(.7, .6, 0)), WP(d.head).add(V(-.8, .2, 0)), B, R, SP); if (T > 50.6) { m.setFace('grin'); }
    const u = ease(seg(T, 49.6, 51.3)); look(sh.camera, lerp(1, 0, u), 5.5, lerp(13, 11, u), 0, 4.4, 2, shake(T, 50.55, .2, .4), T); sh.focus(0, 0, 2);
    return { popups: P(T, 49.7, 'TOUCH NOSES!', '#ff8fab', .13, true), punch: 50.55, flash: T > 50.55 && T < 50.7 ? .45 : 0, flashColor: '255,225,77' };
  } };
});
// 32 Max races home – flying over sunset roofs
flyShot(51.3, 52.95, (u) => V(lerp(-80, -20, u), RT + 12, lerp(30, 0, u)), (u, p) => [p.x - 10, p.y + 3, p.z + 12], T => P(T, 51.4, 'RACE HOME!', '#ff8a2a', .13, true, .9).concat(P(T, 52.45, 'FASTER!', '#ffffff', .13, true)), { sunset: true, sky: 0xf4a070, punch: 52.45, sunK: .6, speed: .6 });
// 33 …faster! – low fast chase between the houses
flyShot(52.95, 53.75, (u) => V(lerp(-20, 30, u), RT + 6, lerp(0, -12, u)), (u, p) => [p.x + 8, p.y + 1, p.z + 8], T => P(T, 53.0, 'FASTER!!', '#ff2d55', .13, true), { sunset: true, sky: 0xf4a070, punch: 53.0, sunK: .8, speed: 1, shake: true });
// 34 …and lands on the windowsill just in time!
S(53.75, 55.65, () => {
  const { sh, scene } = town({ gap: true,  seed: 22, sky: 0xf4a070, sunset: true }); const H = house(scene, { street: false }); H.position.z = -14; const pb = maxBird(scene, 1.3); const sun = sunsetSky(sh);
  return { ...sh, update(T) {
    H.userData.setSash(0); const k = easeOut(seg(T, 53.75, 54.6)); pb.g.position.set(lerp(-14, 0, k), lerp(14, WY0 + 1.9, k), lerp(-4, -13.1, k)); pb.g.rotation.y = lerp(HALF, PI, k);
    if (k < 1) pb.fly(T, 1); else { pb.perch(); pb.flap(T, .6, 24); }
    sun.position.set(-60, 14, -300);
    const u = ease(seg(T, 53.75, 55.65)); look(sh.camera, lerp(6, 3, u), 7, lerp(4, -3, u), 0, 6.8, -13.5, shake(T, 54.6, .15, .4), T); sun.lookAt(sh.camera.position); sh.focus(0, 0, -14);
    return { popups: P(T, 54.3, 'WINDOWSILL!', '#ffffff', .13, true, .8).concat(P(T, 55.1, 'JUST IN TIME!', '#3dd16b', .13, true)), punch: T > 55.05 ? 55.1 : 54.6 };
  } };
});
// 35 But then… – from behind parrot-Max: Kiwi-Max inside turns around slowly
S(55.65, 56.65, () => {
  const { sh, scene } = town({ gap: true,  seed: 22, sky: 0xf4a070, sunset: true }); const H = house(scene, { street: false }); H.position.z = -14; const pb = maxBird(scene, 1.3); const k = max('calm', true); scene.add(k.g);
  return { ...sh, update(T) {
    H.userData.setSash(0); pb.g.position.set(-.8, WY0 + 1.9, -13.1); pb.g.rotation.y = PI; pb.perch(); pb.fold(); k.g.position.set(.6, FL, -16.5); idlePose(k, T, .2); k.g.rotation.y = lerp(PI, 0, ease(seg(T, 55.7, 56.5)));
    look(sh.camera, lerp(-2.5, -2, seg(T, 55.65, 56.65)), 9.2, -3.5, .3, 6.8, -16, 0, T); sh.focus(0, 0, -14);
    return { popups: P(T, 55.75, 'BUT THEN...', '#ffffff', .13, true), vignette: .5 };
  } };
});
// 36 Kiwi slams the window shut – sash drops, parrot-Max bonks the glass
S(56.65, 58.5, () => {
  const { sh, scene } = town({ gap: true,  seed: 23, sky: 0xf4a070, sunset: true }); const H = house(scene, { street: false }); H.position.z = -14; const pb = maxBird(scene, 1.3); const k = max('grin', true); scene.add(k.g); const ft = feathers(scene, 12);
  return { ...sh, update(T) {
    const s = easeIn(seg(T, 57.0, 57.2)); H.userData.setSash(s); k.g.position.set(1.1, FL, -15.3); idlePose(k, T, .2); k.armL.rotation.x = k.armR.rotation.x = T < 57.2 ? -2.8 + s * 1.2 : -.4;
    const bonk = T > 57.35; pb.g.position.set(-1.7, WY0 + 1.9 + (bonk ? Math.abs(Math.sin((T - 57.35) * 10)) * .3 * Math.exp(-(T - 57.35) * 2) : 0), bonk ? -12.75 : -13.1); pb.g.rotation.y = PI; pb.perch(); if (bonk) { pb.flap(T, .8, 28); pb.body.rotation.z = Math.sin(T * 9) * .2; } else pb.fold(); ft(T - 57.35, V(-1.7, WY0 + 3, -13));
    const u = ease(seg(T, 56.65, 58.5)); look(sh.camera, lerp(6, 5, u), 8, lerp(-2.5, -3.5, u), .2, 6.9, -14.5, shake(T, 57.2, .35, .5), T); sh.focus(0, 0, -14);
    return { popups: P(T, 57.15, 'SLAM!', '#e8322c', .13, true), punch: 57.2 };
  } };
});
// 37 He loves being a boy… – inside the room: Kiwi-Max jumps on the bed with the trophy, parrot-Max knocks on the glass behind
S(58.5, 61.2, () => {
  const { sh, scene } = town({ gap: true,  seed: 24, sky: 0xf4a070, sunset: true }); const H = house(scene, { street: false }); const k = max('grin', true); scene.add(k.g); const tr = trophy(k.armR, .6); tr.position.set(0, -2.3, .4); tr.rotation.x = PI; const pb = maxBird(scene, 1.15);
  return { ...sh, update(T) {
    H.userData.setSash(1); const j = Math.abs(Math.sin(T * 5)); k.g.position.set(2.2, FL + j * 1.6, -3.6); k.g.rotation.y = PI - .3; cheerPose(k, T); k.armR.rotation.z = 0; k.armR.rotation.x = -PI; k.hips.position.y = 2;
    pb.g.position.set(-.5, WY0 + 1.9, .6); pb.g.rotation.y = PI; pb.perch(); pb.body.rotation.x = Math.max(0, Math.sin(T * 7)) * .3; pb.wr.rotation.z = 2.2 + Math.sin(T * 14) * .4; pb.talk(T, .5);
    const u = ease(seg(T, 58.5, 61.2)); look(sh.camera, lerp(-1.2, -1.8, u), 8, lerp(-10.8, -11.4, u), .6, 6.6, 0, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 59.5, 'BOY FOREVER!', '#3dd16b', .13, true), punch: 59.5 };
  } };
});
// 38 Would you swap back? – sad parrot-Max outside the closed window
S(61.2, 62.9, () => {
  const { sh, scene } = town({ gap: true,  seed: 25, sky: 0xf4a070, sunset: true }); const H = house(scene, { street: false }); H.position.z = -14; const pb = maxBird(scene, 1.35);
  return { ...sh, update(T) {
    H.userData.setSash(1); pb.g.position.set(0, WY0 + 1.9, -12.9); pb.perch(); pb.fold(); pb.head.rotation.x = .25; pb.eyes.forEach(e => e.position.y = .04);
    const u = ease(seg(T, 61.2, 62.9)); look(sh.camera, lerp(1.5, .5, u), 7.3, lerp(-3.5, -5, u), 0, 6.9, -13, 0, T); sh.focus(0, 0, -14);
    return { popups: P(T, 61.9, 'SWAP BACK?', '#ffd23a', .13, true), punch: 61.9, vignette: .3 };
  } };
});
// 39 Follow for part two! + end card – Kiwi-Max waves from the window, parrot-Max on his head
S(62.9, TOTAL, () => {
  const { sh, scene } = town({ gap: true,  seed: 26, sky: 0xf4a070, sunset: true }); const H = house(scene, { street: false }); H.position.z = -14; const k = max('grin', true); scene.add(k.g); const pb = maxBird(scene, .9); const cf = confettiSystem(scene, 40, V(0, 14, -12));
  return { ...sh, update(T) {
    H.userData.setSash(0); k.g.position.set(0, FL, -14.8); wavePose(k, T); pb.g.position.set(-2.6, WY0 + 1.4, -13.1); pb.perch(); pb.flap(T, .5, 18); pb.g.rotation.y = .3; cf((T - 62.9) % 2.6);
    const u = ease(seg(T, 62.9, 66)); look(sh.camera, lerp(1, 3, u), lerp(7, 8.5, u), lerp(-4.5, 2, u), 0, lerp(6.2, 7.5, u), -14, 0, T); sh.focus(0, 0, -14);
    const end = T > 64.1;
    return { popups: end ? [] : P(T, 62.96, 'FOLLOW!', '#ff2d55', .13, true), punch: T < 63.3 ? 62.96 : undefined, endcard: end ? T - 64.1 : undefined };
  } };
});
function wavePose(c, T) { idlePose(c, T, .3); c.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; }
