// RC18 – In a town where kids rule and adults go to school. Timed to rc18/words.json
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room } from '../kit.js';

export const TOTAL = 69.6;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 0.4;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const BRUNO = { skin: SKINS.tan, shirt: 0xe76f51, pants: 0x3b5bdb, hair: 'cap', capColor: 0x264653, shoes: 0x6d4c41, face: 'angry', mustache: true };
const LULU = { skin: SKINS.tan, shirt: 0xff5fa2, pants: 0xffffff, dress: 0xff5fa2, hair: 'long', hairColor: 0x5a3220, shoes: 0xffd23a, face: 'grin' };
const TEACH = { skin: SKINS.light, shirt: 0x2ec4b6, pants: 0x3d405b, hair: 'bun', hairColor: 0xc0392b, glasses: true, shoes: 0xffffff, face: 'determined' };
const COLS = [0xff9f1c, 0x2ec4b6, 0xe71d36, 0x8ac926, 0x6a4c93, 0x1982c4, 0xffca3a, 0xff595e];
const KIDSHIRTS = [0xffca3a, 0x8ac926, 0x1982c4, 0xff595e, 0x6a4c93, 0xff9f1c, 0x2ec4b6];

// ---------- characters ----------
function big(o) { const c = makeChar(o); c.g.scale.setScalar(1.22); return c; }
function kid(o = {}, s = .6) {
  const r = o.seed !== undefined ? rng(o.seed) : Math.random;
  const c = makeChar({ skin: pick(Object.values(SKINS)), shirt: KIDSHIRTS[Math.floor(r() * KIDSHIRTS.length)], pants: pick([0x23314d, 0x3b5bdb, 0x6d4c41]), hair: pick(['spiky', 'curly', 'bun', 'long', 'side', 'default']), hairColor: pick([0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b]), face: 'grin', ...o });
  c.g.scale.setScalar(s); return c;
}
function kidCop(face = 'angry') { const c = makeChar({ skin: pick(Object.values(SKINS)), shirt: 0x2850b8, pants: 0x1b2440, hair: 'cap', capColor: 0x1b2a6b, badge: true, face }); c.g.scale.setScalar(.6); return c; }
function crown(c) {
  const g = new THREE.Group(); g.position.set(0, 1.55, 0); c.head.add(g);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .35, 16, 1, true), M(0xffd23a, { metalness: .5, roughness: .3, side: THREE.DoubleSide })); g.add(b);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const s = new THREE.Mesh(new THREE.ConeGeometry(.14, .4, 6), M(0xffd23a, { metalness: .5, roughness: .3 })); s.position.set(Math.cos(a) * .58, .35, Math.sin(a) * .58); g.add(s); }
  const j = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), M(0xe71d36)); j.position.set(0, 0, .62); g.add(j); return g;
}
function sash(c) { const s = box(c.hips, .5, 2.6, .1, 0xe71d36, 0, 1.0, .55, .04); s.rotation.z = .75; return s; }
function backpack(c, col = 0xffca3a) { return box(c.hips, 1.5, 1.6, .7, col, 0, 1.0, -.85, .2); }
function star(parent, s = 1) {
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .45 : 1; const a = i / 10 * Math.PI * 2 + Math.PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath();
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .25, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 1 }), M(0xffd23a, { metalness: .4, roughness: .3, emissive: 0xffb703, emissiveIntensity: .35 }));
  m.scale.setScalar(s); m.castShadow = true; parent.add(m); return m;
}
function textSprite(txt, col = '#ffffff', s = 1.5) {
  const t = canvasTex(128, 128, g => { g.font = `700 100px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1a2a4a'; g.strokeText(txt, 64, 70); g.fillStyle = col; g.fillText(txt, 64, 70); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); sp.scale.setScalar(s); return sp;
}
function scooter(parent, col = 0xe71d36) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 2.4, .2, .7, col, 0, .38, 0, .06);
  [[-1.0], [1.0]].forEach(([x]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .25, 12), M(0x1a1a1a)); w.rotation.x = Math.PI / 2; w.position.set(x, .3, 0); w.castShadow = true; g.add(w); });
  box(g, .15, 2.3, .15, 0x9aa0a8, 1.05, 1.5, 0, .04); box(g, .15, .15, 1.5, 0x222222, 1.05, 2.6, 0, .04);
  return g;
}
function rider(sc, c) { sc.add(c.g); c.g.position.set(-.2, .48, 0); c.g.rotation.y = Math.PI / 2; return c; }
// ---- poses ----
function ridePose(c, T) { resetPose(c); c.armL.rotation.x = -1.25; c.armR.rotation.x = -1.25; c.legR.rotation.x = .35; c.legL.rotation.x = -.1; c.hips.rotation.x = .15; c.hips.position.y = 2 + Math.sin(T * 14) * .05; }
function kickPose(c, T) { ridePose(c, T); c.legR.rotation.x = Math.sin(T * 9) * .9 + .2; }
function sitPose(c, T = 0) { resetPose(c); c.hips.position.y = 1.15; c.legL.rotation.x = -1.45; c.legR.rotation.x = -1.45; c.armL.rotation.x = -1.1; c.armR.rotation.x = -1.1; c.hips.position.y += Math.sin(T * 2) * .02; }
function sleepPose(c, T, k = 1) { sitPose(c); c.head.rotation.z = .35 * k; c.head.rotation.x = .25 * k; c.hips.position.y = 1.15 + Math.sin(T * 3) * .06 * k; c.hips.rotation.x = .12 * k; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5 + Math.sin(T * 9) * .08; c.armR.rotation.z = .15; c.head.rotation.y = 0; }
function scoldPose(c, T) { idlePose(c, T, .2); c.armR.rotation.x = -2.6 + Math.sin(T * 14) * .25; c.armL.rotation.z = -.5; c.hips.position.y = 2 + Math.abs(Math.sin(T * 7)) * .15; }
function flyPose(c) { resetPose(c); c.armL.rotation.z = -2.5; c.armR.rotation.z = 2.5; c.legL.rotation.x = -.8; c.legR.rotation.x = .5; c.hips.rotation.x = .3; }
function jumpPose(c) { resetPose(c); c.legL.rotation.x = -1.1; c.legR.rotation.x = -.3; c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; c.hips.rotation.x = .15; }
function wheelPose(c, T) { resetPose(c); c.armL.rotation.x = -1.4; c.armR.rotation.x = -1.4; c.armL.rotation.z = .25 + Math.sin(T * 10) * .2; c.armR.rotation.z = -.25 + Math.sin(T * 10) * .2; c.hips.rotation.x = -.1; }
function holdPose(c, T) { idlePose(c, T, .2); c.armL.rotation.x = -1.6; c.armR.rotation.x = -1.6; c.armL.rotation.z = .2; c.armR.rotation.z = -.2; }
function kneelPose(c) { resetPose(c); c.hips.position.y = 1.35; c.legL.rotation.x = -1.5; c.legR.rotation.x = .1; c.legR.position.y = 0; }

// ---------- environments ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xaee3ff, fog: o.fog ?? [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.ground ?? 0xd8e2a8, 1200); patch(scene, 0, 12, 1200, 9, 0x5f6673, .02);
  for (let i = -40; i < 40; i++) patch(scene, i * 6, 12, 2.6, .35, 0xffd23a, .03);
  const cols = o.cols ?? COLS;
  for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, -10, 11.5, 12 + (i * 5) % 10, 10, cols[(i + (o.seed ?? 0)) % cols.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 46, 13, 12 + (i * 3) % 8, 10, cols[(i + 2) % cols.length]);
  [-30, -6, 18, 42].forEach(x => tree(scene, x, -1.5, 0x8ac926, .9));
  [-42, -18, 6, 30].forEach(x => lamp(scene, x, -1));
  return { sh, scene };
}
// school facade with an open window in the middle (window opening x -3..3, y 3.5..8.5 at z=0)
function schoolFront(o = {}) {
  const sh = makeShell({ sky: 0xaee3ff, fog: [150, 480], shadowSize: 40 }); const { scene } = sh;
  ground(scene, 0x8ac926, 1200); patch(scene, 0, 20, 1200, 9, 0x5f6673, .02); patch(scene, 0, 7, 50, 12, 0xe9dcc0, .03);
  const col = 0xf4a261;
  box(scene, 22, 18, 1, col, -14, 9, 0, .05); box(scene, 22, 18, 1, col, 14, 9, 0, .05);
  box(scene, 6, 3.5, 1, col, 0, 1.75, 0, .05); box(scene, 6, 7.5, 1, col, 0, 14.25, 0, .05);
  box(scene, 6.6, .4, 1.4, 0xffffff, 0, 3.5, .1, .05); box(scene, 6.6, .4, 1.4, 0xffffff, 0, 10.6, .1, .05);
  box(scene, .4, 7.4, 1.4, 0xffffff, -3.1, 7, .1, .05); box(scene, .4, 7.4, 1.4, 0xffffff, 3.1, 7, .1, .05);
  // interior
  box(scene, 8, 12, .4, 0x6c7aa6, 0, 6, -7, .05); box(scene, 8, 1.2, 8, 0xc9a27a, 0, 2.0, -3.5, .02);
  box(scene, .3, 12, 8, 0x7d8bb8, -4, 6, -3.5, .02); box(scene, .3, 12, 8, 0x7d8bb8, 4, 6, -3.5, .02);
  const bb = sign('NAP TIME', 5, 2, '#2d6a4f', '#ffffff'); bb.position.set(0, 8.6, -6.7); scene.add(bb);
  // other windows
  for (const x of [-20, -12, 12, 20]) for (const y of [5.5, 12.5]) { box(scene, 4.2, 3.6, .3, 0xffffff, x, y, .55, .05); box(scene, 3.6, 3.0, .3, M(0xbde0fe, { roughness: .2 }), x, y, .65, .05); }
  for (const y of [14.6]) { box(scene, 4.2, 3.6, .3, 0xffffff, 0, y, .55, .05); box(scene, 3.6, 3.0, .3, M(0xbde0fe, { roughness: .2 }), 0, y, .65, .05); }
  box(scene, 52, 1, 2, 0xe76f51, 0, 18.5, 0, .1);
  const s = sign('KIDS SCHOOL\nFOR GROWN-UPS', 16, 4, '#ffca3a', '#7a2e0e'); s.position.set(0, 21, .2); scene.add(s);
  box(scene, 5, 7, .4, 0x8d5524, 16, 3.5, .6, .1);
  [-28, 28].forEach(x => tree(scene, x, 6, 0x8ac926, 1.1));
  return { sh, scene };
}
function classroom() {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.6, hemi: 1.5, shadowSize: 30 }); const { scene } = sh;
  room(scene, 44, 34, 16, 0xffe8a3, M(0xc9a27a, { roughness: .9 }));
  const bb = sign('', 16, 6, '#2d6a4f', '#ffffff'); bb.position.set(0, 8, -16.8); scene.add(bb);
  const doodle = canvasTex(256, 128, g => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 256, 128); g.font = `700 34px ${FONT}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('2 + 2 = FISH', 128, 46); g.fillStyle = '#ffd23a'; g.fillText('BE NICE!', 128, 96); });
  const dm = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ map: doodle, transparent: true })); dm.position.set(0, 8, -16.6); scene.add(dm);
  // side window with sky
  box(scene, .3, 7, 11, 0xffffff, 21.8, 8, 0, .05); box(scene, .2, 6.2, 10.2, M(0x9fd8ff, { emissive: 0x9fd8ff, emissiveIntensity: .4 }), 21.7, 8, 0, .05);
  // alphabet strip + art
  const ab = sign('A B C  1 2 3', 24, 1.4, '#ff595e', '#ffffff'); ab.position.set(0, 13.2, -16.8); scene.add(ab);
  const desks = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = -10.5 + i * 7, z = -4 + r * 8; box(scene, 3.4, .25, 2.2, 0x1982c4, x, 1.9, z - 1.6, .06); box(scene, .2, 1.8, .2, 0x666666, x, .9, z - 1.6, .03); box(scene, 1.8, .9, 1.4, 0xffca3a, x, .45, z, .08); desks.push([x, z]); }
  return { sh, scene, desks };
}
function adultsInClass(scene, desks, skip = []) {
  const list = [];
  desks.forEach(([x, z], i) => { if (skip.includes(i)) return; const c = randomChar(pick(['tired', 'neutral', 'shock']), {}); c.g.position.set(x, 0, z); c.g.rotation.y = Math.PI; c.g.scale.setScalar(.95); scene.add(c.g); c.ph = i; list.push(c); });
  return list;
}
function iceTruck(parent) {
  const t = vehicle(parent, 0xffafcc, 11, false);
  const s = sign('ICE CREAM', 6, 1.4, '#ffffff', '#ff006e'); s.position.set(-.4, 2.0, 1.85); t.add(s);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.9, 2.4, 14), M(0xe0a458)); cone.rotation.z = Math.PI; cone.position.set(-.4, 6.0, 0); cone.castShadow = true; t.add(cone);
  [0xfff1e6, 0xff8fab, 0x9bf6ff].forEach((c, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(1.0 - i * .12, 16, 12), M(c)); b.position.set(-.4, 7.5 + i * 1.1, 0); b.castShadow = true; t.add(b); });
  return t;
}
function iceCream(parent, x, y, z, s = 1, n = 3) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.4, 12), M(0xe0a458)); cone.rotation.z = Math.PI; cone.position.y = .7; g.add(cone);
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.6, 14, 10), M([0xff8fab, 0xfff1e6, 0x9bf6ff, 0xcaffbf, 0x7b4b2a][i % 5])); b.position.y = 1.55 + i * .85; b.castShadow = true; g.add(b); }
  return g;
}
function playground(scene) {
  // sandbox at x 4..12, z 4..10
  box(scene, 9, .7, .5, 0xe76f51, 8, .35, 3.5, .1); box(scene, 9, .7, .5, 0xe76f51, 8, .35, 10.5, .1); box(scene, .5, .7, 7.5, 0xe76f51, 3.5, .35, 7, .1); box(scene, .5, .7, 7.5, 0xe76f51, 12.5, .35, 7, .1);
  patch(scene, 8, 7, 8.5, 6.5, 0xf6d98b, .1);
  const castle = new THREE.Group(); castle.position.set(7, 0, 7); scene.add(castle); box(castle, 1.6, 1.2, 1.6, 0xe9c46a, 0, .7, 0, .1); box(castle, .6, .7, .6, 0xe9c46a, -.6, 1.55, -.6, .1); box(castle, .6, .7, .6, 0xe9c46a, .6, 1.55, .6, .1);
  // slide
  const sl = new THREE.Group(); sl.position.set(20, 0, 2); scene.add(sl);
  box(sl, 3, .3, 3, 0x1982c4, 0, 6, 0, .05); [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].forEach(([a, b]) => box(sl, .3, 6, .3, 0xffca3a, a, 3, b, .05));
  const ramp = box(sl, 2.2, .3, 9, 0xff595e, 0, 3, 5.2, .1); ramp.rotation.x = .72;
  // swings
  const sw = new THREE.Group(); sw.position.set(-16, 0, 2); scene.add(sw);
  box(sw, 10, .4, .4, 0x8ac926, 0, 7, 0, .05); box(sw, .4, 7, .4, 0x8ac926, -5, 3.5, 0, .05); box(sw, .4, 7, .4, 0x8ac926, 5, 3.5, 0, .05);
  const seats = [-2.5, 2.5].map(x => { const p = new THREE.Group(); p.position.set(x, 7, 0); sw.add(p); box(p, .08, 5, .08, 0x444444, -.6, -2.5, 0, .02); box(p, .08, 5, .08, 0x444444, .6, -2.5, 0, .02); box(p, 1.6, .2, .8, 0xff595e, 0, -5, 0, .05); return p; });
  return { seats };
}

// ======================= SHOTS =======================
// 1. HOOK: Bruno crashes out of the school window, mid-air
function windowJump(T, t0, B, shards) {
  const u = seg(T, t0, t0 + 1.3); const x = 0, y = lerp(2.6, 0, easeIn(u)) + Math.sin(u * Math.PI) * 4, z = lerp(-2, 13, u);
  B.g.position.set(x, y, z); B.g.rotation.x = Math.sin(u * Math.PI) * .25; if (u < 1) flyPose(B); else { runPose(B, T * 14); B.g.rotation.x = 0; }
  shards.forEach((s, i) => { const k = Math.max(0, T - t0 - .15); s.m.position.set(s.v.x * k, 6 + s.v.y * k - 9 * k * k, .5 + s.v.z * k); s.m.rotation.set(k * s.v.x, k * 5, k * s.v.y); if (s.m.position.y < .1) s.m.position.y = .1; s.m.visible = T > t0 + .12; });
  return u;
}
function shardSet(scene) { const r = rng(3); const out = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.5 + r() * .5, .08, .4 + r() * .4), M(0xbde0fe, { roughness: .1, transparent: true, opacity: .8 })); scene.add(m); out.push({ m, v: new THREE.Vector3((r() - .5) * 10, 2 + r() * 6, 4 + r() * 8) }); } return out; }
S(0, 2.5, () => {
  const { sh, scene } = schoolFront(); const camera = sh.camera;
  const B = big({ ...BRUNO, face: 'shock' }); scene.add(B.g); backpack(B, 0x8ac926); const sh2 = shardSet(scene);
  const kids = []; for (let i = 0; i < 5; i++) { const k = kidCop(); k.g.position.set(-6 + i * 3, 0, 4 + (i % 2)); k.g.rotation.y = 0; scene.add(k.g); kids.push(k); }
  return { ...sh, update(T) {
    windowJump(T, -.55, B, sh2); kids.forEach((k, i) => { cheerPose(k, T + i); k.setFace('shock'); });
    const k = easeOut(seg(T, 0, 2.5)); look(camera, lerp(-9, -5, k), lerp(3, 3.5, k), lerp(30, 32, k), 0, lerp(6.5, 4, k), 5, .05, T); sh.focus(0, 0, 6);
    return { popups: P(T, .05, 'OUT THE WINDOW?!', '#ffd23a', .13, true), punch: 0, speed: .4, vignette: .2 };
  } };
});
// 2. fifty kids on scooters chasing him
function chaseScene(seed, n = 14) {
  const { sh, scene } = town({ seed }); const r = rng(seed + 50);
  const riders = []; for (let i = 0; i < n; i++) { const sc = scooter(scene, pick([0xe71d36, 0x1982c4, 0x8ac926, 0xffca3a])); const c = i % 3 === 0 ? kidCop() : kid({ face: 'angry' }); rider(sc, c); sc.x0 = -r() * 22 - 6; sc.z0 = 8 + (i % 4) * 2.2 + r() * .6; sc.c = c; sc.ph = r() * 9; riders.push(sc); }
  return { sh, scene, riders };
}
S(2.5, 5.1, () => {
  const C = chaseScene(1, 16); const { sh, scene } = C; const camera = sh.camera;
  const B = big({ ...BRUNO, face: 'shock' }); scene.add(B.g); backpack(B, 0x8ac926); B.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    const t = T - 2.5; const bx = 6 + t * 9; B.g.position.set(bx, 0, 12); runPose(B, T * 15);
    C.riders.forEach(sc => { sc.position.set(sc.x0 + t * 9.5 + bx - 6, 0, sc.z0); kickPose(sc.c, T + sc.ph); });
    if (T < 3.8) look(camera, bx + 10, 4, 30, bx - 4, 3, 10); else { const u = seg(T, 3.8, 5.1); look(camera, bx + 16, 2.5, 18, bx - 6, 2.5, 11, .05, T); }
    sh.focus(bx - 6, 0, 10);
    return { popups: [...P(T, 2.55, 'AND...', '#ffffff', .13, false, .6), ...P(T, 3.2, '50 KIDS CHASING!', '#ff595e', .13, true)], speed: .6, punch: T > 3.8 ? 3.8 : 2.5 };
  } };
});
// 3. "In a town where kids rule" – wide town full of kids
S(5.1, 6.7, () => {
  const { sh, scene } = town({ seed: 2, front: false }); const camera = sh.camera;
  const ks = []; const r = rng(8); for (let i = 0; i < 18; i++) { const k = kid({ face: pick(['grin', 'happy']) }); k.g.position.set(-24 + r() * 48, 0, 2 + r() * 18); k.g.rotation.y = r() * 6; scene.add(k.g); k.ph = r() * 9; ks.push(k); }
  const flag = sign('KIDS RULE!', 10, 2.6, '#ff595e', '#ffffff'); flag.position.set(0, 14, -4); scene.add(flag);
  const conf = confettiSystem(scene, 70, new THREE.Vector3(0, 12, 6));
  return { ...sh, update(T) {
    ks.forEach((k, i) => i % 2 ? cheerPose(k, T + k.ph) : (runPose(k, T * 10 + k.ph, .6), k.g.position.x += Math.sin(k.g.rotation.y) * .04)); conf((T - 5.1) * .8);
    const k = ease(seg(T, 5.1, 6.7)); look(camera, lerp(-8, 2, k), lerp(24, 12, k), lerp(50, 40, k), 0, lerp(4, 6, k), 8); sh.focus(0, 0, 8);
    return { popups: P(T, 5.2, 'KIDS RULE TOWN', '#ffca3a', .13, true), punch: 5.1 };
  } };
});
// 4. adults with backpacks march into school
S(6.7, 8.45, () => {
  const { sh, scene } = schoolFront(); const camera = sh.camera;
  const ad = []; for (let i = 0; i < 6; i++) { const c = randomChar('tired', {}); backpack(c, pick([0xffca3a, 0x8ac926, 0xff595e, 0x1982c4])); scene.add(c.g); c.i = i; ad.push(c); }
  return { ...sh, update(T) {
    const t = T - 6.7; ad.forEach(c => { const x = -6 + c.i * 3.4 + t * 2.4; c.g.position.set(Math.min(x, 16), 0, 9 - Math.max(0, x - 10) * .8); c.g.rotation.y = Math.PI / 2 + (x > 10 ? -.7 : 0); runPose(c, T * 8 + c.i, .4); c.hips.rotation.x = .25; });
    const u = ease(seg(T, 6.7, 8.45)); look(camera, lerp(-6, 2, u), 5, lerp(30, 26, u), 4, 4.5, 6); sh.focus(4, 0, 6);
    return { popups: [...P(T, 6.75, 'GROWN-UPS', '#ffffff', .13, true, .9), ...P(T, 7.6, 'GO TO SCHOOL!', '#ff9f1c', .13, true)], punch: 7.6 };
  } };
});
// 5. the mayor is seven – back view on the balcony, face hidden
S(8.45, 10.44, () => {
  const { sh, scene } = town({ seed: 3, front: false }); const camera = sh.camera;
  const hall = box(scene, 24, 14, 6, 0xfff1e6, 0, 7, -4, .1); box(scene, 26, 1, 8, 0xe76f51, 0, 14.5, -4, .1);
  box(scene, 10, .5, 4, 0xffffff, 0, 6, 0.5, .05); box(scene, 10, 1.2, .3, 0xffffff, 0, 6.8, 2.4, .05);
  const s = sign('CITY HALL', 10, 2, '#e76f51', '#ffffff'); s.position.set(0, 12, -.9); scene.add(s);
  const L = makeChar(LULU); L.g.scale.setScalar(.6); L.g.position.set(0, 6.25, .8); L.g.rotation.y = 0; scene.add(L.g); crown(L); sash(L);
  const crowdL = []; const r = rng(4); for (let i = 0; i < 16; i++) { const c = i % 2 ? kid({ seed: i }) : randomChar('happy', {}); c.g.position.set(-14 + r() * 28, 0, 8 + r() * 10); c.g.rotation.y = Math.PI; scene.add(c.g); c.ph = r() * 9; crowdL.push(c); }
  return { ...sh, update(T) {
    idlePose(L, T); L.armR.rotation.z = 2.5 + Math.sin(T * 9) * .3; crowdL.forEach(c => cheerPose(c, T + c.ph));
    const u = ease(seg(T, 8.45, 10.44)); look(camera, lerp(-3, 2, u), lerp(11.5, 10.5, u), lerp(-5.5, -5, u), 0, 5.5, 14); sh.focus(0, 0, 8);
    return { popups: [...P(T, 8.5, 'THE MAYOR?', '#ffffff', .13, true, .85), ...P(T, 9.36, 'AGE: 7', '#ffca3a', .13, true)], punch: 9.36 };
  } };
});
// 6. police ride scooters
S(10.44, 12.04, () => {
  const { sh, scene } = town({ seed: 4 }); const camera = sh.camera;
  const cops = []; for (let i = 0; i < 4; i++) { const sc = scooter(scene, 0x1982c4); const c = rider(sc, kidCop('determined')); sc.c = c; sc.i = i; cops.push(sc); }
  const light = new THREE.Mesh(new THREE.BoxGeometry(.5, .3, .3), new THREE.MeshBasicMaterial({ color: 0xff0000 })); cops[0].add(light); light.position.set(1.05, 2.85, 0);
  return { ...sh, update(T) {
    const t = T - 10.44; cops.forEach(sc => { sc.position.set(-16 + t * 14 - sc.i * 3, 0, 10 + (sc.i % 2) * 2.4); kickPose(sc.c, T + sc.i); });
    light.material.color.setHex(Math.floor(T * 8) % 2 ? 0xff0000 : 0x2266ff);
    look(camera, 2, 1.6, 21, cops[0].position.x - 1, 2.2, 10, .03, T); sh.focus(cops[0].position.x, 0, 10);
    return { popups: P(T, 10.6, 'SCOOTER POLICE', '#4cc9f0', .13, true), speed: .5, punch: 10.44 };
  } };
});
// 7. dinner is ice cream every single day
S(12.04, 14.64, () => {
  const { sh, scene } = town({ seed: 5, sky: 0xffd6a5 }); const camera = sh.camera;
  box(scene, 12, .35, 4, 0xffffff, 0, 2.6, 8, .05); box(scene, 12.1, .8, 4.1, 0xff8fab, 0, 2.2, 8, .05); [[-5.5, 6.3], [5.5, 6.3], [-5.5, 9.7], [5.5, 9.7]].forEach(([a, b]) => box(scene, .3, 2.4, .3, 0x6b4a2f, a, 1.2, b, .05));
  const dn = []; [-3.6, 0, 3.6].forEach((x, i) => { const k = kid({ seed: 20 + i, face: 'love' }, .62); k.g.position.set(x, 0, 11); k.g.rotation.y = Math.PI; scene.add(k.g); dn.push(k); iceCream(scene, x, 2.75, 8.6, 1.1, 3 + i); });
  const dad = randomChar('shock', {}); dad.g.position.set(-8, 0, 8.5); dad.g.rotation.y = Math.PI / 2; scene.add(dad.g); iceCream(scene, -6.6, 2.75, 8.4, .5, 1);
  const tr = iceTruck(scene); tr.position.set(10, 0, 0);
  return { ...sh, update(T) {
    dn.forEach((k, i) => { idlePose(k, T + i); k.armR.rotation.x = -1.6 + Math.sin(T * 10 + i) * .4; }); idlePose(dad, T);
    if (T < 13.36) { const u = ease(seg(T, 12.04, 13.36)); look(camera, lerp(7, 5, u), lerp(8, 7, u), lerp(-2, 0, u), -1, 3.5, 10); }
    else { const u = seg(T, 13.36, 14.64); look(camera, lerp(-12, -9, u), 6, lerp(24, 22, u), 0, 4, 7); }
    sh.focus(0, 0, 8);
    return { popups: [...P(T, 12.1, 'DINNER =', '#ffffff', .13, true, .6), ...P(T, 12.72, 'ICE CREAM!', '#ff8fab', .13, true, .64), ...P(T, 13.36, 'EVERY. SINGLE. DAY.', '#ffca3a', .13, false)], punch: T > 13.36 ? 13.36 : 12.72 };
  } };
});
// 8. grown-ups squeezed into tiny class chairs
S(14.64, 16.3, () => {
  const C = classroom(); const { sh, scene } = C; const camera = sh.camera;
  const ad = adultsInClass(scene, C.desks);
  return { ...sh, update(T) {
    ad.forEach(c => { sitPose(c, T + c.ph); c.armR.rotation.x = -1.2 + Math.sin(T * 6 + c.ph) * .2; });
    const u = ease(seg(T, 14.64, 16.3)); look(camera, lerp(-6, 0, u), 11.5, lerp(-14, -15.5, u), 0, 2.5, 2); sh.focus(0, 0, 0);
    return { popups: P(T, 14.7, 'GROWN-UPS IN CLASS', '#4cc9f0', .13, true), punch: 14.64 };
  } };
});
// 9. finger painting from an eight-year-old teacher
S(16.3, 18.96, () => {
  const C = classroom(); const { sh, scene } = C; const camera = sh.camera;
  const ad = adultsInClass(scene, C.desks);
  const tch = makeChar(TEACH); tch.g.scale.setScalar(.6); tch.g.position.set(-4, 0, -13.5); scene.add(tch.g);
  const paint = canvasTex(256, 256, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); [['#ff595e', 60, 70], ['#ffca3a', 150, 90], ['#1982c4', 100, 170], ['#8ac926', 190, 190]].forEach(([c, x, y]) => { g.fillStyle = c; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + i * 7 - 14, y - i * 9, 14, 0, 7); g.fill(); } }); });
  const easel = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshStandardMaterial({ map: paint })); easel.position.set(3, 4.4, -14.5); scene.add(easel); box(scene, 4.4, 4.4, .2, 0x8d5524, 3, 4.4, -14.65, .05);
  return { ...sh, update(T) {
    ad.forEach(c => { sitPose(c, T + c.ph); c.armR.rotation.x = -1.4 + Math.sin(T * 9 + c.ph) * .3; c.setFace(T > 17.68 ? 'shock' : 'tired'); });
    pointPose(tch, T); tch.g.rotation.y = .5; tch.armR.rotation.x = -2.0 + Math.sin(T * 6) * .3;
    if (T < 17.68) { const u = ease(seg(T, 16.3, 17.68)); look(camera, lerp(5, 3, u), 4.2, lerp(-5, -7, u), 2, 4, -14); }
    else { const u = easeOut(seg(T, 17.68, 18.96)); look(camera, lerp(-2, -3, u), 2.6, lerp(-6, -8, u), -4, 2.2, -13.5); }
    sh.focus(0, 0, -10);
    return { popups: [...P(T, 16.4, 'FINGER PAINTING 101', '#ff595e', .13, false, 1.28), ...P(T, 17.68, 'TEACHER: AGE 8', '#ffca3a', .13, true)], punch: 17.68 };
  } };
});
// 10. comment CTA – the kid teacher points at the viewer
S(18.96, 21.36, () => {
  const C = classroom(); const { sh, scene } = C; const camera = sh.camera;
  const tch = makeChar({ ...TEACH, face: 'grin' }); tch.g.scale.setScalar(.6); tch.g.position.set(0, 0, -11); scene.add(tch.g);
  const ad = adultsInClass(scene, C.desks, [1, 2]);
  return { ...sh, update(T) {
    pointPose(tch, T); ad.forEach(c => sitPose(c, T + c.ph));
    if (T < 20.2) { const u = seg(T, 18.96, 20.2); look(camera, lerp(1.6, .9, u), 2.6, lerp(-1, -2.5, u), 0, 2.2, -11); }
    else { const u = seg(T, 20.2, 21.36); look(camera, lerp(-1.6, -1.2, u), 2.4, lerp(-3.5, -4, u), 0, 2.3, -11); }
    sh.focus(0, 0, -8);
    return { popups: P(T, 19.0, 'KID OR GROWN-UP?', '#ffffff', .13, false), cta: { kind: 'comment', t0: 19.16, text: 'COMMENT "KID"', sub: 'want to live here?' }, punch: 20.2 };
  } };
});
// 11. meet Bruno – a giant in a tiny chair
S(21.36, 23.1, () => {
  const C = classroom(); const { sh, scene } = C; const camera = sh.camera;
  const ad = adultsInClass(scene, C.desks, [5]);
  const [bx, bz] = C.desks[5]; const B = big({ ...BRUNO, face: 'angry' }); B.g.position.set(bx, 0, bz); B.g.rotation.y = Math.PI; scene.add(B.g);
  return { ...sh, update(T) {
    ad.forEach(c => sitPose(c, T + c.ph)); sitPose(B, T); B.hips.position.y = .9; B.armL.rotation.z = .4; B.armR.rotation.z = -.4;
    const u = easeOut(seg(T, 21.36, 23.1)); look(camera, lerp(bx - 6, bx - 2, u), lerp(8, 6, u), lerp(bz - 16, bz - 11, u), bx, 3.6, bz); sh.focus(bx, 0, bz);
    return { popups: P(T, 21.4, 'MEET BRUNO', '#ff9f1c', .13, true), punch: 21.36 };
  } };
});
// 12a. giant truck driver (flashback)
S(23.1, 24.2, () => {
  const { sh, scene } = town({ seed: 6 }); const camera = sh.camera;
  const tr = vehicle(scene, 0x1982c4, 16, true); tr.position.set(0, 0, 4); tr.rotation.y = 0;
  const B = big({ ...BRUNO, face: 'grin' }); B.g.position.set(4, 0, 9); scene.add(B.g);
  return { ...sh, update(T) {
    resetPose(B); B.armR.rotation.z = 2.4 + Math.sin(T * 8) * .3; B.armL.rotation.x = -.3;
    const u = ease(seg(T, 23.1, 24.2)); look(camera, lerp(12, 8, u), 4, lerp(24, 22, u), 2, 4.5, 6); sh.focus(2, 0, 6);
    return { popups: P(T, 23.15, 'TRUCK DRIVER', '#4cc9f0', .13, true), punch: 23.1, flash: .05 };
  } };
});
// 12b. ...and he hates school
S(24.2, 25.35, () => {
  const C = classroom(); const { sh, scene } = C; const camera = sh.camera;
  const [bx, bz] = C.desks[5]; const B = big({ ...BRUNO, face: 'angry' }); B.g.position.set(bx, 0, bz); B.g.rotation.y = Math.PI; scene.add(B.g);
  const ad = adultsInClass(scene, C.desks, [5]);
  return { ...sh, update(T) {
    ad.forEach(c => sitPose(c, T + c.ph)); sitPose(B, T); B.hips.position.y = .9; B.armL.rotation.x = -1.0 + Math.sin(T * 12) * .3; B.armR.rotation.x = -1.0 - Math.sin(T * 12) * .3;
    const u = easeOut(seg(T, 24.2, 25.35)); look(camera, bx + 1.5, 7, lerp(bz - 14, bz - 12, u), bx, 5.0, bz, .04, T); sh.focus(bx, 0, bz);
    return { popups: P(T, 24.25, 'HATES SCHOOL!', '#ff595e', .13, true), punch: 24.2, vignette: .25 };
  } };
});
// 13. today's test is... nap time
S(25.35, 27.8, () => {
  const C = classroom(); const { sh, scene } = C; const camera = sh.camera;
  const s = sign('TEST:\nNAP TIME', 12, 5, '#2d6a4f', '#ffffff', { border: 'rgba(0,0,0,0)' }); s.position.set(0, 8, -16.5); scene.add(s);
  const tch = makeChar(TEACH); tch.g.scale.setScalar(.6); tch.g.position.set(-7, 0, -14); tch.g.rotation.y = .4; scene.add(tch.g);
  return { ...sh, update(T) {
    pointPose(tch, T); tch.armR.rotation.x = -2.2;
    if (T < 26.9) { const u = ease(seg(T, 25.35, 26.9)); look(camera, lerp(-3, 0, u), 7.6, lerp(2, -2, u), 0, 8, -16); }
    else { const u = easeOut(seg(T, 26.9, 27.8)); look(camera, 0, 8, lerp(-6, -8, u), 0, 7.6, -16); }
    sh.focus(0, 0, -12);
    return { popups: [...P(T, 25.4, 'TODAY\'S TEST...', '#ffffff', .13, true, 1.5), ...P(T, 26.92, 'NAP TIME?!', '#ffca3a', .13, true)], punch: T > 26.9 ? 26.9 : 25.35 };
  } };
});
// 14. asleep in two seconds
function zs(scene, n = 5) { const out = []; for (let i = 0; i < n; i++) { const z = textSprite('Z', '#ffffff', 1.4 + i * .3); scene.add(z); out.push(z); } return out; }
function zUpdate(list, T, x, y, z, k = 1) { list.forEach((s, i) => { const u = ((T * .8 + i / list.length) % 1); s.position.set(x + Math.sin(u * 6 + i) * 1.2 + u * 2, y + u * 5, z); s.material.opacity = k * (1 - u); s.visible = k > 0; }); }
S(27.8, 29.8, () => {
  const C = classroom(); const { sh, scene } = C; const camera = sh.camera;
  const [bx, bz] = C.desks[5]; const B = big({ ...BRUNO, face: 'tired' }); B.g.position.set(bx, 0, bz); B.g.rotation.y = Math.PI; scene.add(B.g);
  const ad = adultsInClass(scene, C.desks, [5]); const Z = zs(scene);
  const clock = sign('0:02', 3.2, 1.6, '#111111', '#3ee86b'); clock.position.set(bx + 3.6, 6, bz - 3); clock.rotation.y = Math.PI; scene.add(clock);
  return { ...sh, update(T) {
    ad.forEach(c => sitPose(c, T + c.ph)); const k = seg(T, 28.2, 29.0); sleepPose(B, T, k); B.hips.position.y = .9 + Math.sin(T * 3) * .06 * k; B.setFace(k > .5 ? 'sleep' : 'tired');
    zUpdate(Z, T, bx, 8, bz, seg(T, 28.8, 29.2));
    const u = ease(seg(T, 27.8, 29.8)); look(camera, lerp(bx - 5, bx - 2, u), 7, lerp(bz - 15, bz - 13, u), bx, 5.6, bz); sh.focus(bx, 0, bz);
    return { popups: [...P(T, 27.85, 'ZZZ...', '#ffffff', .13, true, 1.1), ...P(T, 29.04, '2 SECONDS!', '#ffca3a', .13, true)], punch: 29.04 };
  } };
});
// 15. snores so loud the windows shake
S(29.8, 32.2, () => {
  const C = classroom(); const { sh, scene } = C; const camera = sh.camera;
  const [bx, bz] = C.desks[5]; const B = big({ ...BRUNO, face: 'sleep' }); B.g.position.set(bx, 0, bz); B.g.rotation.y = Math.PI; scene.add(B.g);
  const ad = adultsInClass(scene, C.desks, [5]); const Z = zs(scene, 7);
  const win = box(scene, .3, 6.2, 10.2, M(0xbde0fe, { roughness: .1, emissive: 0x9fd8ff, emissiveIntensity: .3 }), 21.5, 8, 0, .05);
  return { ...sh, update(T) {
    ad.forEach(c => { sitPose(c, T + c.ph); c.setFace('shock'); c.armL.rotation.x = -2.6; c.armR.rotation.x = -2.6; c.armL.rotation.z = .6; c.armR.rotation.z = -.6; });
    sleepPose(B, T); B.hips.position.y = .9 + Math.abs(Math.sin(T * 5)) * .25; zUpdate(Z, T * 2.5, bx, 8, bz);
    const sk = .5 + .5 * Math.abs(Math.sin(T * 5)); win.position.y = 8 + Math.sin(T * 60) * .25 * sk; win.rotation.x = Math.sin(T * 47) * .05 * sk;
    if (T < 31.2) look(camera, bx - 3, 7.5, bz - 13, bx, 5.6, bz, .15 * sk, T); else { const u = seg(T, 31.2, 32.2); look(camera, lerp(2, 4, u), 8, lerp(13, 12, u), 21, 7.5, -1, .2 * sk, T); }
    sh.focus(bx, 0, bz);
    return { popups: [...P(T, 29.85, 'SNOOOORE!', '#ff9f1c', .13, true, 1.35), ...P(T, 31.24, 'WINDOWS SHAKE!', '#4cc9f0', .13, true)], punch: T > 31.2 ? 31.2 : 29.8, speed: .3 };
  } };
});
// 16. Detention!
S(32.2, 33.2, () => {
  const C = classroom(); const { sh, scene } = C; const camera = sh.camera;
  const tch = makeChar({ ...TEACH, face: 'angry' }); tch.g.scale.setScalar(.6); tch.g.position.set(0, 0, -8); scene.add(tch.g);
  return { ...sh, update(T) {
    scoldPose(tch, T); const u = easeOut(seg(T, 32.2, 32.6)); look(camera, 0, 2.2, lerp(-1, -3.6, u), 0, 2.4, -8, .05, T); sh.focus(0, 0, -8);
    return { popups: P(T, 32.24, 'DETENTION!', '#ff3b3b', .13, true), punch: 32.2, flash: .12, flashColor: '255,40,40', vignette: .4 };
  } };
});
// 17. Bruno sees something through the window
S(33.2, 35.3, () => {
  const { sh, scene } = schoolFront(); const camera = sh.camera;
  const B = big({ ...BRUNO, face: 'tired' }); B.g.position.set(0, 2.62, -1.8); scene.add(B.g);
  return { ...sh, update(T) {
    idlePose(B, T, .3); B.setFace(T > 34.0 ? 'shock' : 'tired'); if (T > 34.0) { B.armL.rotation.x = -1.3; B.armR.rotation.x = -1.3; }
    if (T < 34.0) { const u = ease(seg(T, 33.2, 34.0)); look(camera, 0, 6, lerp(30, 26, u), 0, 7.5, 0); }
    else { const u = easeOut(seg(T, 34.0, 35.3)); look(camera, .5, 7.8, lerp(19, 15, u), 0, 7.4, -1); }
    sh.focus(0, 0, 0);
    return { popups: [...P(T, 33.25, 'BUT THEN...', '#ffffff', .13, true, .75), ...P(T, 34.0, 'WHAT IS THAT?!', '#ffca3a', .13, true)], punch: 34.0, vignette: .3 };
  } };
});
// 18. the ice cream truck has no driver
S(35.3, 37.3, () => {
  const { sh, scene } = town({ seed: 7 }); const camera = sh.camera;
  const tr = iceTruck(scene);
  return { ...sh, update(T) {
    const t = T - 35.3; const x = -6 + t * t * 1.5 + t * 2; tr.position.set(x, 0, 12); tr.rotation.z = Math.sin(T * 7) * .02;
    if (T < 36.4) look(camera, x + 12, 5, 30, x, 4, 12); else { const u = seg(T, 36.4, 37.3); look(camera, x + 1, 5.6, lerp(26, 24, u), x - .4, 4.6, 12); }
    sh.focus(x, 0, 12);
    return { popups: [...P(T, 35.35, 'ICE CREAM TRUCK', '#ff8fab', .13, true, 1.1), ...P(T, 36.48, 'NO DRIVER!', '#ff3b3b', .13, true)], punch: T > 36.4 ? 36.4 : 35.3, vignette: .2 };
  } };
});
// 19. rolling straight toward...
S(37.3, 39.0, () => {
  const sh = makeShell({ sky: 0xaee3ff, fog: [150, 480], shadowSize: 50 }); const { scene, camera } = sh;
  ground(scene, 0xd8e2a8, 1200);
  const hill = new THREE.Group(); hill.rotation.z = -.12; scene.add(hill); patch(hill, 0, 0, 160, 10, 0x5f6673, .05);
  for (let i = 0; i < 10; i++) { building(hill, -70 + i * 15, -14, 12, 12 + (i * 5) % 8, 10, COLS[i % 8]); building(hill, -64 + i * 15, 16, 12, 10 + (i * 3) % 8, 10, COLS[(i + 3) % 8]); }
  const tr = iceTruck(hill);
  return { ...sh, update(T) {
    const t = T - 37.3; const x = -40 + t * 20 + t * t * 4; tr.position.set(x, Math.abs(Math.sin(T * 13)) * .2, 0); tr.rotation.x = Math.sin(T * 9) * .03;
    const wp = new THREE.Vector3(x, 3, 0); hill.localToWorld(wp);
    look(camera, wp.x + 18, wp.y + 3, wp.z + 16, wp.x, wp.y, wp.z, .1, T); sh.focus(wp.x, 0, wp.z);
    return { popups: P(T, 37.4, 'STRAIGHT TOWARD...', '#ffca3a', .13, false), speed: .6, punch: 37.3 };
  } };
});
// 20. the playground!
S(39.0, 40.6, () => {
  const { sh, scene } = town({ seed: 8, front: false, ground: 0x8ac926 }); const camera = sh.camera;
  const pg = playground(scene);
  const tod = kid({ seed: 3, face: 'happy' }, .45); tod.g.position.set(5.5, .1, 7.5); tod.g.rotation.y = -1.2; scene.add(tod.g);
  const sw = [kid({ seed: 5 }, .5), kid({ seed: 6 }, .5)]; sw.forEach((k, i) => { pg.seats[i].add(k.g); k.g.position.set(0, -5.6, 0); k.g.scale.setScalar(.5 / 1); });
  const tr = iceTruck(scene); tr.rotation.y = 0;
  return { ...sh, update(T) {
    pg.seats.forEach((p, i) => p.rotation.x = Math.sin(T * 2.4 + i) * .5); sw.forEach(k => { sitPose(k); k.armL.rotation.x = -2.6; k.armR.rotation.x = -2.6; });
    idlePose(tod, T); tod.armR.rotation.x = -1 + Math.sin(T * 8) * .5; if (T > 40.0) { tod.setFace('shock'); }
    tr.position.set(-40 + (T - 39.0) * 14, 0, 7);
    if (T < 39.6) look(camera, 4, 9, 30, 2, 2, 6); else { const u = seg(T, 39.6, 40.6); look(camera, lerp(16, 14, u), 4, lerp(22, 20, u), -2, 2.6, 7, .05, T); }
    sh.focus(0, 0, 6);
    return { popups: P(T, 39.6, 'THE PLAYGROUND!', '#ff595e', .13, true), punch: 39.6, vignette: .2 };
  } };
});
// 21. Bruno jumps out the window (the hook, now explained)
S(40.6, 42.2, () => {
  const { sh, scene } = schoolFront(); const camera = sh.camera;
  const B = big({ ...BRUNO, face: 'determined' }); scene.add(B.g); const sh2 = shardSet(scene);
  return { ...sh, update(T) {
    const u = windowJump(T, 40.75, B, sh2);
    if (T < 41.3) look(camera, 2, 6, 20, 0, 6.5, 0); else { const k = seg(T, 41.3, 42.2); look(camera, lerp(14, 12, k), 3, lerp(22, 24, k), 0, 4, 8, .05, T); }
    sh.focus(0, 0, 4);
    return { popups: P(T, 41.08, 'HE JUMPS!', '#ffca3a', .13, true), punch: 41.08, speed: u > 0 && u < 1 ? .6 : .2 };
  } };
});
// 22. the scooter police chase him
S(42.2, 43.85, () => {
  const C = chaseScene(9, 10); const { sh, scene } = C; const camera = sh.camera;
  const B = big({ ...BRUNO, face: 'determined' }); scene.add(B.g); B.g.rotation.y = Math.PI / 2;
  C.riders.forEach((sc, i) => { sc.remove(sc.c.g); const c = kidCop(); rider(sc, c); sc.c = c; });
  return { ...sh, update(T) {
    const t = T - 42.2; const bx = t * 9; B.g.position.set(bx, 0, 12); runPose(B, T * 15);
    C.riders.forEach(sc => { sc.position.set(sc.x0 + t * 10 + bx * 0, 0, sc.z0); sc.position.x = bx - 3 + sc.x0 * .35; kickPose(sc.c, T + sc.ph); });
    look(camera, bx - 4, 5, 33, bx - 4.5, 3, 11); sh.focus(bx - 5, 0, 10);
    return { popups: P(T, 42.3, 'SCOOTER CHASE!', '#4cc9f0', .13, true), speed: .6, punch: 42.2 };
  } };
});
// 23. "Stop! You're skipping class!"
S(43.85, 45.8, () => {
  const { sh, scene } = town({ seed: 10 }); const camera = sh.camera;
  const sc = scooter(scene, 0x1982c4); const c = rider(sc, kidCop('angry'));
  const mega = new THREE.Mesh(new THREE.ConeGeometry(.35, .8, 12, 1, true), M(0xffffff, { side: THREE.DoubleSide })); mega.rotation.x = -Math.PI / 2; mega.position.set(0, -1.6, .4); c.armR.add(mega);
  return { ...sh, update(T) {
    const t = T - 43.85; sc.position.set(t * 6, 0, 11); ridePose(c, T); c.armR.rotation.x = -1.9; c.head.rotation.x = -.1;
    if (T < 44.5) look(camera, sc.position.x + 5, 3, 16, sc.position.x, 2.4, 11, .04, T); else { const u = seg(T, 44.5, 45.8); look(camera, sc.position.x + 3.6, 2.6, lerp(15, 14, u), sc.position.x + .3, 2.4, 11, .06, T); }
    sh.focus(sc.position.x, 0, 11);
    return { popups: [...P(T, 43.9, 'STOP!', '#ff3b3b', .13, true, .6), ...P(T, 44.52, 'SKIPPING CLASS!', '#ffca3a', .13, true)], punch: T > 44.52 ? 44.52 : 43.9, speed: .3 };
  } };
});
// 24. follow CTA – Bruno runs at the camera, kids behind
S(45.8, 48.7, () => {
  const C = chaseScene(11, 10); const { sh, scene } = C; const camera = sh.camera;
  const B = big({ ...BRUNO, face: 'determined' }); scene.add(B.g); B.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    const t = T - 45.8; const bx = t * 8; B.g.position.set(bx, 0, 12); runPose(B, T * 15);
    C.riders.forEach(sc => { sc.position.set(bx - 10 + sc.x0 * .5, 0, sc.z0); kickPose(sc.c, T + sc.ph); });
    const a = lerp(.9, .5, seg(T, 45.8, 48.7)); look(camera, bx + Math.sin(a) * 17, 4.5, 12 + Math.cos(a) * 17, bx - 3, 4, 11); sh.focus(bx - 4, 0, 11);
    return { popups: P(T, 45.85, 'RUN, BRUNO!', '#ff9f1c', .13, true), cta: { kind: 'follow', t0: 45.86, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, speed: .4 };
  } };
});
// 25. Bruno leaps onto the truck and grabs the wheel
S(48.7, 50.95, () => {
  const { sh, scene } = town({ seed: 12 }); const camera = sh.camera;
  const tr = iceTruck(scene); const B = big({ ...BRUNO, face: 'determined' }); scene.add(B.g);
  return { ...sh, update(T) {
    const t = T - 48.7; const tx = t * 7; tr.position.set(tx, 0, 10);
    const j = seg(T, 49.0, 49.8);
    if (j <= 0) { B.g.position.set(tx - 2, 0, 16); B.g.rotation.y = Math.PI / 2; runPose(B, T * 15); }
    else if (j < 1) { B.g.position.set(tx + lerp(-2, 1.4, j), Math.sin(j * Math.PI) * 4 + j * 1.0, lerp(16, 12.6, j)); B.g.rotation.y = Math.PI / 2; jumpPose(B); }
    else { B.g.position.set(tx + 1.4, 1.0, 12.6); B.g.rotation.y = -Math.PI / 2 + .2; wheelPose(B, T); }
    if (T < 50.2) look(camera, tx + 4, 6, 36, tx, 6, 12); else { const u = seg(T, 50.2, 50.95); look(camera, tx - 4, 6.5, 20, tx + 1, 5.5, 12, .05, T); }
    sh.focus(tx, 0, 12);
    return { popups: [...P(T, 49.1, 'LEAP!', '#ffca3a', .13, true, 1.1), ...P(T, 50.24, 'GRAB THE WHEEL!', '#4cc9f0', .13, true)], speed: .4, punch: T > 50.2 ? 50.2 : 49.1 };
  } };
});
// 26. ...and stops it one inch before the sandbox
S(50.95, 53.55, () => {
  const { sh, scene } = town({ seed: 8, front: false, ground: 0x8ac926 }); const camera = sh.camera;
  playground(scene);
  const tod = kid({ seed: 3, face: 'shock' }, .45); tod.g.position.set(5.5, .1, 7.5); tod.g.rotation.y = -1.2; scene.add(tod.g);
  const tr = iceTruck(scene); const B = big({ ...BRUNO, face: 'determined' }); tr.add(B.g); B.g.scale.setScalar(1.22); B.g.position.set(1.4, 1.0, 2.6); B.g.rotation.y = -Math.PI / 2 + .2;
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 50.95, 52.0)); const x = lerp(-30, -2.3, k); tr.position.set(x, 0, 7); tr.rotation.z = T > 51.9 && T < 52.4 ? Math.sin((T - 51.9) * 30) * .04 * (1 - seg(T, 51.9, 52.4)) : 0;
    wheelPose(B, T); B.hips.rotation.x = -.25;
    idlePose(tod, T); tod.armL.rotation.z = -2.4; tod.armR.rotation.z = 2.4;
    if (T < 52.0) look(camera, x + 14, 5, 26, x + 2, 4.5, 8, .06, T); else { const u = seg(T, 52.0, 53.55); look(camera, lerp(10, 9, u), 2.4, lerp(18, 16, u), 3.5, 1.8, 7); }
    sh.focus(2, 0, 7);
    return { popups: [...P(T, 51.24, 'STOOOP!', '#ff3b3b', .13, true, .8), ...P(T, 52.08, '1 INCH!', '#ffca3a', .13, true)], speed: T < 52 ? .5 : 0, punch: T > 52.0 ? 52.0 : 51.24 };
  } };
});
// 27. the kids go wild
S(53.55, 55.2, () => {
  const { sh, scene } = town({ seed: 8, front: false, ground: 0x8ac926 }); const camera = sh.camera;
  playground(scene); const tr = iceTruck(scene); tr.position.set(-2.3, 0, 7);
  const B = big({ ...BRUNO, face: 'grin' }); B.g.position.set(1, 0, 13); scene.add(B.g);
  const ks = []; const r = rng(17); for (let i = 0; i < 12; i++) { const k = kid({ seed: 40 + i }); k.g.position.set(-8 + r() * 18, 0, 14 + r() * 6); k.g.rotation.y = (r() - .5); scene.add(k.g); k.ph = r() * 9; ks.push(k); }
  const conf = confettiSystem(scene, 80, new THREE.Vector3(1, 12, 14));
  return { ...sh, update(T) {
    cheerPose(B, T); ks.forEach(k => cheerPose(k, T + k.ph)); conf((T - 53.55) * .9);
    const u = ease(seg(T, 53.55, 55.2)); look(camera, lerp(-5, 4, u), 6, lerp(34, 31, u), 1, 4, 14); sh.focus(1, 0, 13);
    return { popups: P(T, 53.65, 'HERO!', '#8ac926', .13, true), punch: 53.55 };
  } };
});
// 28. then the mayor walks up... (feet / back only)
S(55.2, 56.75, () => {
  const { sh, scene } = town({ seed: 8, front: false, ground: 0x8ac926 }); const camera = sh.camera;
  const B = big({ ...BRUNO, face: 'happy' }); B.g.position.set(0, 0, 4); scene.add(B.g);
  const L = makeChar(LULU); L.g.scale.setScalar(.6); scene.add(L.g); crown(L); sash(L); L.g.rotation.y = Math.PI;
  const guards = [kidCop('determined'), kidCop('determined')]; guards.forEach(g => { scene.add(g.g); g.g.rotation.y = Math.PI; });
  return { ...sh, update(T) {
    idlePose(B, T); const z = lerp(16, 9, seg(T, 55.2, 56.75)); L.g.position.set(0, 0, z); runPose(L, T * 7, .35);
    guards.forEach((g, i) => { g.g.position.set(i ? 2.2 : -2.2, 0, z + 1.5); runPose(g, T * 7 + i, .35); });
    look(camera, .4, 2.4, z + 9, 0, 3.4, z - 4); sh.focus(0, 0, 8);
    return { popups: P(T, 55.68, 'THE MAYOR...', '#ffffff', .13, true), vignette: .45, punch: 55.2 };
  } };
});
// 29. reveal: it's his daughter Lulu
S(56.75, 58.75, () => {
  const { sh, scene } = town({ seed: 8, front: false, ground: 0x8ac926 }); const camera = sh.camera;
  const B = big({ ...BRUNO, face: 'shock' }); B.g.position.set(1.5, 0, 4); B.g.rotation.y = -.3; scene.add(B.g);
  const L = makeChar(LULU); L.g.scale.setScalar(.6); L.g.position.set(-1.4, 0, 8.5); L.g.rotation.y = .5; scene.add(L.g); crown(L); sash(L);
  return { ...sh, update(T) {
    idlePose(L, T); L.armR.rotation.z = 2.3 + Math.sin(T * 9) * .3; idlePose(B, T); B.armL.rotation.x = -.6; B.armR.rotation.x = -.6;
    if (T < 57.6) { const u = easeOut(seg(T, 56.75, 57.6)); look(camera, lerp(-3, -2, u), 2.6, lerp(16, 13.5, u), -1.4, 2.4, 8.5); }
    else { const u = ease(seg(T, 57.6, 58.75)); look(camera, lerp(-6, -4, u), 4.5, lerp(22, 20, u), 0, 4, 6); }
    sh.focus(0, 0, 6);
    return { popups: [...P(T, 56.8, 'IT\'S...', '#ffffff', .13, true, .8), ...P(T, 57.6, 'HIS DAUGHTER LULU!', '#ff5fa2', .13, true)], punch: T > 57.6 ? 57.6 : 56.75, vignette: .25 };
  } };
});
// 30. gold star
S(58.75, 60.45, () => {
  const { sh, scene } = town({ seed: 8, front: false, ground: 0x8ac926 }); const camera = sh.camera;
  const B = big({ ...BRUNO, face: 'love' }); B.g.position.set(1.5, 0, 4); scene.add(B.g); kneelPose(B);
  const L = makeChar(LULU); L.g.scale.setScalar(.6); L.g.position.set(-1.4, 0, 7); L.g.rotation.y = .7; scene.add(L.g); crown(L); sash(L);
  const st = star(scene, .6);
  return { ...sh, update(T) {
    kneelPose(B); B.head.rotation.x = .1; holdPose(L, T);
    const u = easeOut(seg(T, 59.0, 59.6)); const hp = new THREE.Vector3(); B.torso.getWorldPosition(hp);
    st.position.set(lerp(-.2, hp.x - .6, u), lerp(2.6, hp.y + .3, u), lerp(8.2, hp.z + .8, u)); st.rotation.y = (1 - u) * 6;
    const k = seg(T, 58.75, 60.45); look(camera, lerp(-4, -2.4, k), 4.4, lerp(17, 15, k), 0, 3.8, 5.5); sh.focus(0, 0, 6);
    return { popups: P(T, 59.6, 'GOLD STAR!', '#ffd23a', .13, true), punch: 59.6, flash: T > 59.6 ? .12 * Math.exp(-(T - 59.6) * 5) : 0, flashColor: '255,220,80' };
  } };
});
// 31. ...and a brand new rule
S(60.45, 62.0, () => {
  const { sh, scene } = town({ seed: 8, front: false, ground: 0x8ac926 }); const camera = sh.camera;
  const L = makeChar({ ...LULU, face: 'determined' }); L.g.scale.setScalar(.6); L.g.position.set(0, 0, 8); scene.add(L.g); crown(L); sash(L);
  const s = sign('NEW RULE', 4.6, 2.2, '#ffffff', '#e71d36'); scene.add(s);
  return { ...sh, update(T) {
    holdPose(L, T); L.armL.rotation.x = -2.6; L.armR.rotation.x = -2.6; s.position.set(0, 4.4 + Math.sin(T * 6) * .1, 8.4);
    const u = easeOut(seg(T, 60.45, 62.0)); look(camera, lerp(2, .5, u), 3, lerp(22, 18, u), 0, 3.8, 8); sh.focus(0, 0, 8);
    return { popups: P(T, 60.9, 'A NEW RULE...', '#ffffff', .13, true), punch: 60.9, vignette: .3 };
  } };
});
// 32. "Dad, go clean your room."
S(62.0, 63.72, () => {
  const { sh, scene } = town({ seed: 8, front: false, ground: 0x8ac926 }); const camera = sh.camera;
  const B = big({ ...BRUNO, face: 'tired' }); B.g.position.set(1.8, 0, 4); B.g.rotation.y = -.3; scene.add(B.g);
  const L = makeChar({ ...LULU, face: 'grin' }); L.g.scale.setScalar(.6); L.g.position.set(-1.4, 0, 8); L.g.rotation.y = .5; scene.add(L.g); crown(L); sash(L);
  const s = star(B.hips, .3); s.position.set(.5, 1.4, .55);
  return { ...sh, update(T) {
    pointPose(L, T); L.g.rotation.y = .9; idlePose(B, T); B.hips.rotation.x = .15; B.head.rotation.x = .3;
    if (T < 62.8) { const u = easeOut(seg(T, 62.0, 62.8)); look(camera, lerp(-3.5, -3, u), 2.6, lerp(15, 13.5, u), .8, 5.2, 4); }
    else { const u = ease(seg(T, 62.8, 63.72)); look(camera, lerp(-5, -4, u), 4.5, lerp(20, 19, u), 0, 4, 6); }
    sh.focus(0, 0, 6);
    return { popups: [...P(T, 62.04, '"DAD..."', '#ff5fa2', .13, true, .76), ...P(T, 62.8, 'CLEAN YOUR ROOM!', '#ffca3a', .13, true)], punch: T > 62.8 ? 62.8 : 62.0 };
  } };
});
// 33. would you survive?
S(63.72, 65.8, () => {
  const { sh, scene } = schoolFront(); const camera = sh.camera;
  const B = big({ ...BRUNO, face: 'tired' }); B.g.position.set(-1.8, 0, 9); scene.add(B.g); backpack(B, 0x8ac926);
  const L = makeChar(LULU); L.g.scale.setScalar(.6); L.g.position.set(2, 0, 10); scene.add(L.g); crown(L); sash(L);
  return { ...sh, update(T) {
    idlePose(B, T); B.armR.rotation.z = .9; pointPose(L, T);
    const u = ease(seg(T, 63.72, 65.8)); look(camera, lerp(3, 0, u), 4.5, lerp(30, 25, u), 0, 4.5, 8); sh.focus(0, 0, 8);
    return { popups: P(T, 63.8, 'WOULD YOU SURVIVE?', '#ffca3a', .13, false), punch: 63.72 };
  } };
});
// 34. end: Bruno with a broom in front of a mountain of toys
S(65.8, 69.6, () => {
  const sh = makeShell({ sky: 0xffd6e8, fog: null, sun: 1.8, hemi: 1.5, shadowSize: 25 }); const { scene, camera } = sh;
  room(scene, 30, 24, 14, 0xa0c4ff, M(0xe9c46a, { roughness: .9 }));
  const r = rng(77); for (let i = 0; i < 60; i++) { const s = .6 + r() * 1.0; const b = box(scene, s, s, s, pick([0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0x6a4c93]), (r() - .5) * 10 - 4, s / 2 + r() * 2.5 * (1 - Math.abs(r() - .5)), -6 + (r() - .5) * 6, .1); b.rotation.set(r() * 3, r() * 3, r() * 3); }
  const bedFrame = box(scene, 6, 1.5, 9, 0x8d5524, 8, .75, -6, .1); box(scene, 5.6, .6, 8.6, 0xffffff, 8, 1.7, -6, .1);
  const B = big({ ...BRUNO, face: 'tired' }); B.g.position.set(1, 0, 2); scene.add(B.g);
  const broom = new THREE.Group(); B.armR.add(broom); box(broom, .18, 5, .18, 0x8d5524, 0, -1.2, 0, .03); box(broom, 1.2, .9, .4, 0xffca3a, 0, -3.8, 0, .1); broom.rotation.x = .3;
  return { ...sh, update(T) {
    resetPose(B); B.armR.rotation.x = -.5 + Math.sin(T * 8) * .35; B.armL.rotation.x = -.6; B.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .06;
    const u = ease(seg(T, 65.8, 69.6)); look(camera, lerp(5, 3, u), lerp(7, 8, u), lerp(20, 17, u), 0, 4.5, 0); sh.focus(0, 0, 0);
    return { endcard: T - 65.8, popups: P(T, 65.85, 'PART 2: THE ROOM', '#ff5fa2', .3, false, 1.4) };
  } };
});
