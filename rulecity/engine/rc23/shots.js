// RC23 – In a town where every hug makes you swap jobs. Timed to rc23/words.json
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, room, dustSystem } from '../kit.js';

export const TOTAL = 72.5;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 3.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const COLS = [0x4ecdc4, 0xffd166, 0xf78c6b, 0x5e60ce, 0x06d6a0, 0x118ab2, 0xef476f, 0xa0c4ff];
const FRANK = { skin: SKINS.tan, shirt: 0xc1121f, pants: 0x2b2b2b, hair: 'bald', mustache: true, shoes: 0x111111, face: 'determined' };
const PIP = { skin: SKINS.light, shirt: 0x8ecae6, pants: 0x8ecae6, hair: 'curly', hairColor: 0xf2c26b, shoes: 0xffffff, face: 'grin' };
const CHEF = { skin: SKINS.pale, shirt: 0xffffff, pants: 0x34495e, hair: 'bun', hairColor: 0x8a4b20, face: 'happy' };
const PILOT = { skin: SKINS.brown, shirt: 0x1d3557, pants: 0x1d3557, hair: 'cap', capColor: 0x1d3557, tie: 0xffd166, face: 'grin' };
const DENT = { skin: SKINS.light, shirt: 0xe0fbfc, pants: 0x98c1d9, hair: 'side', hairColor: 0x111111, glasses: true, face: 'calm' };
const CLOWN = { skin: SKINS.pale, shirt: 0xffd166, sleeve: 0x06d6a0, pants: 0xef476f, hair: 'curly', hairColor: 0xff3b3b, shoes: 0xef476f, face: 'grin' };
const GRAN = { skin: SKINS.pale, shirt: 0xb5838d, dress: 0xb5838d, pants: 0x6d597a, hair: 'bun', hairColor: 0xdddddd, glasses: true, face: 'determined' };
const BUSD = { skin: SKINS.dark, shirt: 0x2a9d8f, pants: 0x264653, hair: 'cap', capColor: 0x264653, face: 'happy' };
const MAYOR = { skin: SKINS.light, shirt: 0x6d4c41, vest: 0x3d2b1f, pants: 0x2b2b2b, hair: 'tophat', mustache: true, face: 'shock' };

// ---------- characters & props ----------
function helmet(c, col = 0xd62828) {
  const g = new THREE.Group(); g.position.set(0, 1.42, 0); c.head.add(g);
  box(g, 1.55, .55, 1.55, col, 0, 0, 0, .25); box(g, 1.75, .12, 2.1, col, 0, -.22, -.15, .06); box(g, .5, .5, .1, 0xffd166, 0, .02, .8, .05);
  return g;
}
function diaper(c) { return box(c.hips, 2.15, 1.05, 1.15, 0xffffff, 0, .15, 0, .3); }
function pacifier(c) { const g = new THREE.Group(); g.position.set(0, .42, .72); c.head.add(g); box(g, .5, .3, .1, 0xff8fab, 0, 0, 0, .05); const r = new THREE.Mesh(new THREE.TorusGeometry(.18, .05, 6, 14), M(0xff5d8f)); r.position.z = .1; g.add(r); return g; }
function bonnet(c) { const g = new THREE.Group(); g.position.set(0, .9, -.1); c.head.add(g); box(g, 1.55, 1.2, 1.4, 0xffc8dd, 0, .25, 0, .4); return g; }
function chefHat(c) { const g = new THREE.Group(); g.position.set(0, 1.5, 0); c.head.add(g); box(g, 1.3, .3, 1.3, 0xffffff, 0, 0, 0, .1); const t = new THREE.Mesh(new THREE.SphereGeometry(.85, 14, 10), M(0xffffff)); t.position.y = .75; t.scale.y = .9; g.add(t); return g; }
function pilotCap(c) { const g = new THREE.Group(); g.position.set(0, 1.45, 0); c.head.add(g); box(g, 1.5, .45, 1.5, 0x1d3557, 0, 0, 0, .12); box(g, 1.4, .1, .6, 0x111111, 0, -.2, .8, .04); box(g, .4, .25, .08, 0xffd166, 0, .05, .76, .02); return g; }
function redNose(c) { const n = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 8), M(0xff2020)); n.position.set(0, .62, .72); c.head.add(n); return n; }
const frank = (f = 'determined', o = {}) => { const c = makeChar({ ...FRANK, face: f }); c.g.scale.setScalar(1.15); if (o.helmet !== false) c.helm = helmet(c); if (o.baby) { c.dia = diaper(c); pacifier(c); bonnet(c); } return c; };
const pip = (f = 'grin', o = {}) => { const c = makeChar({ ...PIP, face: f, ...(o.chief ? { shirt: 0xc1121f, pants: 0x2b2b2b } : {}) }); c.g.scale.setScalar(.5); if (o.helmet) c.helm = helmet(c); else c.dia = diaper(c); return c; };
const ch = (o, f) => makeChar({ ...o, face: f ?? o.face });

function textSprite(txt, col = '#ffffff', s = 1.5, w = 128) {
  const t = canvasTex(w, 128, g => { g.font = `700 ${w > 128 ? 80 : 100}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1a2a4a'; g.strokeText(txt, w / 2, 70); g.fillStyle = col; g.fillText(txt, w / 2, 70); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); sp.scale.set(s * w / 128, s, 1); return sp;
}
function heartTex() { return canvasTex(128, 128, g => { g.fillStyle = '#ff2d55'; g.strokeStyle = '#7a0018'; g.lineWidth = 8; g.beginPath(); g.moveTo(64, 112); g.bezierCurveTo(4, 70, 20, 14, 64, 40); g.bezierCurveTo(108, 14, 124, 70, 64, 112); g.fill(); g.stroke(); }); }
let HT = null;
function hearts(scene, n = 10, size = 1.2) {
  HT = HT || heartTex(); const r = rng(n * 7); const hs = [];
  for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: HT, transparent: true, depthTest: false })); sp.scale.setScalar(size); sp.visible = false; scene.add(sp); hs.push({ sp, a: r() * Math.PI * 2, v: 3 + r() * 5, up: 2 + r() * 5 }); }
  return (t, x, y, z) => hs.forEach(h => { if (t < 0 || t > 1.4) { h.sp.visible = false; return; } h.sp.visible = true; const k = easeOut(t / 1.4); h.sp.position.set(x + Math.cos(h.a) * h.v * k, y + h.up * k, z + Math.sin(h.a) * h.v * k * .5); h.sp.material.opacity = 1 - t / 1.4; h.sp.scale.setScalar(size * (.6 + k)); });
}
function swirl(scene, col = 0xff5fa2) {
  const g = new THREE.Group(); scene.add(g);
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(2.2 + i * .9, .14, 6, 40), M(i % 2 ? 0xffd166 : col, { emissive: i % 2 ? 0xffd166 : col, emissiveIntensity: .7 })); r.rotation.x = Math.PI / 2; g.add(r); }
  return g;
}
function fireTruck(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 13, 3, 4, 0xd62828, 0, 2.6, 0, .35); box(g, 13.05, .45, 4.05, 0xffffff, 0, 2.3, 0, .05);
  box(g, 1, 2.2, 4, 0xd62828, 6, 4.9, 0, .3); box(g, .15, 1.6, 3.4, M(0x9fd2ff, { roughness: .1 }), 6.5, 5.1, 0, .05); // windshield
  box(g, 1.4, .8, 3, 0x333333, 5.1, 4.4, 0, .1);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(.55, .12, 6, 18), M(0x111111)); wheel.position.set(4.4, 5.2, .6); wheel.rotation.y = Math.PI / 2; wheel.rotation.x = -.5; g.add(wheel);
  const lightR = new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff0000, emissiveIntensity: 1 }), lightB = new THREE.MeshStandardMaterial({ color: 0x3a86ff, emissive: 0x0050ff, emissiveIntensity: 1 });
  box(g, .6, .5, 1.6, lightR, 6, 6.25, -.9, .1); box(g, .6, .5, 1.6, lightB, 6, 6.25, .9, .1);
  const lad = new THREE.Group(); lad.position.set(-5.5, 4.4, 0); g.add(lad);
  box(lad, 10, .3, .25, 0xdddddd, 5, 0, -1, .05); box(lad, 10, .3, .25, 0xdddddd, 5, 0, 1, .05); for (let i = 0; i < 12; i++) box(lad, .2, .2, 2, 0xdddddd, .4 + i * .82, 0, 0, .04);
  const hose = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 2.6, 14), M(0xffd166)); hose.rotation.x = Math.PI / 2; hose.position.set(-3.5, 3.2, 2.3); g.add(hose);
  [[-4.5, 2.1], [4.2, 2.1], [-4.5, -2.1], [4.2, -2.1], [-2.2, 2.1], [-2.2, -2.1]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, .6, 16), M(0x1a1a1a)); w.rotation.x = Math.PI / 2; w.position.set(x, 1.05, z); w.castShadow = true; g.add(w); });
  const s = sign('FIRE 1', 4, 1.3, '#ffd166', '#d62828'); s.position.set(-1, 2.9, 2.06); g.add(s);
  const blink = T => { const on = Math.floor(T * 6) % 2; lightR.emissiveIntensity = on ? 2.5 : .2; lightB.emissiveIntensity = on ? .2 : 2.5; };
  return { g, lad, blink, seat: new THREE.Vector3(3.9, 4.0, 0) };
}
function flame(parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  const parts = [[0xff4800, 1.4, 3.6, 0], [0xff9500, 1.0, 2.8, .2], [0xffe14d, .6, 1.8, .35]].map(([c, r, h, z]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.3, flatShading: true })); m.position.set(0, h / 2, z); g.add(m); return m; });
  g.userData.u = (T, k = 1) => { parts.forEach((m, i) => { m.scale.set(k * (1 + Math.sin(T * 13 + i * 2) * .12), k * (1 + Math.sin(T * 17 + i) * .25), k); }); g.visible = k > .02; };
  return g;
}
function smoke(scene, n = 12) {
  const parts = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x555555, transparent: true, opacity: .6, flatShading: true })); scene.add(m); parts.push(m); }
  return (T, x, y, z, k = 1) => parts.forEach((m, i) => { const a = ((T * .5 + i / n) % 1); m.position.set(x + Math.sin(i * 3 + T) * 1.5 * a, y + a * 10, z + Math.cos(i * 2) * a); m.scale.setScalar((.8 + a * 2.2) * k); m.material.opacity = .6 * (1 - a) * k; m.visible = k > .02; });
}
function water(scene, n = 40) {
  const parts = []; const mat = new THREE.MeshStandardMaterial({ color: 0x7fd8ff, emissive: 0x2a8bd8, emissiveIntensity: .4, transparent: true, opacity: .85 });
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.35, 8, 6), mat); scene.add(m); parts.push(m); }
  return (T, a, b, h = 5, on = true) => parts.forEach((m, i) => { const u = (T * 1.6 + i / n) % 1; m.visible = on; m.position.set(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(u * Math.PI) * h, lerp(a.z, b.z, u) + Math.sin(i * 7) * .3); m.scale.setScalar(.7 + u * 1.2); });
}
function stroller(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 5, 2.4, 3.4, 0x8ecae6, 0, 2.7, 0, .5); box(g, 5.1, .3, 3.5, 0xffffff, 0, 3.9, 0, .1);
  const hood = box(g, 2.2, 2.4, 3.5, 0x219ebc, -1.6, 4.6, 0, .6); hood.rotation.z = .3;
  box(g, .2, 2.6, .2, 0x333333, -2.9, 4.6, -1.3, .05); box(g, .2, 2.6, .2, 0x333333, -2.9, 4.6, 1.3, .05); box(g, .25, .25, 3, 0x333333, -3.3, 5.9, 0, .05);
  [[-1.8, 1.6], [1.8, 1.6], [-1.8, -1.6], [1.8, -1.6]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.TorusGeometry(.6, .18, 8, 18), M(0x222222)); w.position.set(x, .78, z); g.add(w); w.castShadow = true; });
  return g;
}
function sitIn(c) { resetPose(c); c.legL.rotation.x = -1.4; c.legR.rotation.x = -1.4; }
function cryPose(c, T) { sitIn(c); c.armL.rotation.z = -2.5 + Math.sin(T * 18) * .3; c.armR.rotation.z = 2.5 - Math.sin(T * 18) * .3; c.head.rotation.z = Math.sin(T * 9) * .15; }
function tears(scene) {
  const ds = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), M(0x7fd0ff, { emissive: 0x3aa0ff, emissiveIntensity: .4 })); scene.add(m); ds.push(m); }
  return (T, p) => ds.forEach((m, i) => { const u = (T * 1.8 + i / 10) % 1; const sd = i % 2 ? 1 : -1; m.position.set(p.x + sd * (.6 + u * 2.5), p.y + Math.sin(u * Math.PI) * 1.2 - u * 1.5, p.z + .4); });
}
function hugPose(c, k = 1) { c.armL.rotation.x = -1.4 * k; c.armR.rotation.x = -1.4 * k; c.armL.rotation.y = .6 * k; c.armR.rotation.y = -.6 * k; }
function openArms(c, T) { c.armL.rotation.z = -1.4 + Math.sin(T * 8) * .15; c.armR.rotation.z = 1.4 - Math.sin(T * 8) * .15; c.armL.rotation.x = -.6; c.armR.rotation.x = -.6; }
function flailPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 16); c.armL.rotation.z = -2.2 - s * .5 * k; c.armR.rotation.z = 2.2 + s * .5 * k; c.legL.rotation.x = s * .7 * k; c.legR.rotation.x = -s * .7 * k; }
function salute(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -2.6; c.armR.rotation.z = .9; }
function plane(parent, col = 0xffffff) {
  const g = new THREE.Group(); parent.add(g);
  const f = new THREE.Mesh(new THREE.CapsuleGeometry(1.6, 10, 6, 14), M(col)); f.rotation.z = Math.PI / 2; f.castShadow = true; g.add(f);
  box(g, 3, .3, 15, col, -.5, -.3, 0, .1); box(g, 1.6, .25, 5.5, col, -5.6, .4, 0, .08); box(g, 1.8, 3, .3, 0xef476f, -5.8, 1.8, 0, .1);
  for (let i = 0; i < 6; i++) box(g, .6, .6, .1, 0x9fd2ff, -3 + i * 1.2, .6, 1.58, .05);
  box(g, 1.4, 1, .1, 0x9fd2ff, 6, .6, .9, .05); box(g, 1.4, 1, .1, 0x9fd2ff, 6, .6, -.9, .05);
  return g;
}
function cat(parent) {
  const g = new THREE.Group(); parent.add(g); const o = 0xf4a259;
  box(g, 1.6, .9, .9, o, 0, .9, 0, .25); box(g, .9, .8, .8, o, .9, 1.4, 0, .25);
  box(g, .25, .3, .2, o, .7, 1.95, -.25, .05); box(g, .25, .3, .2, o, .7, 1.95, .25, .05);
  [[-.6, -.3], [-.6, .3], [.5, -.3], [.5, .3]].forEach(([x, z]) => box(g, .25, .55, .25, o, x, .3, z, .06));
  const tail = box(g, .2, 1.2, .2, o, -.85, 1.4, 0, .06); tail.rotation.z = .5;
  box(g, .1, .14, .05, 0x111111, 1.36, 1.5, -.18, .02); box(g, .1, .14, .05, 0x111111, 1.36, 1.5, .18, .02);
  return g;
}
function bell(parent) { const b = new THREE.Mesh(new THREE.SphereGeometry(1.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(0xd62828, { metalness: .4, roughness: .3, side: THREE.DoubleSide })); parent.add(b); b.castShadow = true; return b; }

// ---------- environments ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xa8e1ff, fog: o.fog ?? [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.ground ?? 0xcfe3a0, 1200); patch(scene, 0, 14, 1200, 9, 0x5f6673, .02);
  for (let i = -40; i < 40; i++) patch(scene, i * 6, 14, 2.6, .35, 0xffffff, .03);
  patch(scene, 0, 5, 1200, 8, 0xe3d9c6, .025);
  const cols = o.cols ?? COLS;
  if (o.back !== false) for (let i = 0; i < 16; i++) { if (o.gap && Math.abs(-96 + i * 12.5) < o.gap) continue; building(scene, -96 + i * 12.5, -4, 11.5, 12 + (i * 5) % 10, 10, cols[(i + (o.seed ?? 0)) % cols.length]); }
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 48, 13, 12 + (i * 3) % 8, 10, cols[(i + 2) % cols.length]);
  if (o.trees !== false) [-36, -11, 14, 39].forEach(x => { tree(scene, x, 9.5, 0x8ac926, .7); });
  if (o.lamps ?? (o.back !== false)) [-24, 2, 27].forEach(x => lamp(scene, x, 9.2));
  return { sh, scene };
}
function fireStation(scene, x = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, -3); scene.add(g);
  box(g, 26, 13, 8, 0xb22222, 0, 6.5, 0, .1); box(g, 27, .9, 9, 0xf2f2f2, 0, 13.4, 0, .1);
  [-8, 0, 8].forEach(dx => { box(g, 6.6, 8.6, .3, 0xffffff, dx, 4.3, 4.05, .05); box(g, 6, 8, .3, 0xdedede, dx, 4, 4.2, .05); for (let k = 0; k < 6; k++) box(g, 6, .12, .1, 0xb0b0b0, dx, 1 + k * 1.3, 4.38, .02); });
  const s = sign('FIRE STATION', 12, 2, '#ffd166', '#b22222'); s.position.set(0, 11, 4.1); g.add(s);
  const b = bell(g); b.position.set(10.5, 12.4, 4.6); b.scale.setScalar(1.5); const cl = new THREE.Mesh(new THREE.SphereGeometry(.4, 10, 8), M(0xffd166, { metalness: .5 })); cl.position.set(0, -.2, 0); b.add(cl);
  return g;
}
function bakery(scene, x = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, -2); scene.add(g);
  box(g, 16, 11, 6, 0xffe5b4, 0, 5.5, 0, .1); box(g, 17, .8, 7, 0xb5835a, 0, 11.4, 0, .1);
  for (let k = 0; k < 8; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(2, .3, 3.4), M(k % 2 ? 0xffffff : 0xef476f)); st.position.set(-7 + k * 2, 7.6, 4.1); st.rotation.x = .35; st.castShadow = true; g.add(st); }
  const s = sign('BAKERY', 8, 2, '#7f5539', '#ffe5b4'); s.position.set(0, 9.4, 3.1); g.add(s);
  box(g, 3.6, 6, .3, 0x7f5539, -3, 3, 3.05, .05); box(g, 5, 3.6, .2, M(0x9fd2ff, { roughness: .1 }), 3.5, 4, 3.05, .05);
  const fl = [[-5, 11.8, 0, 1.3], [0, 11.8, 1, 1.6], [5, 11.8, 0, 1.2], [3.5, 4.5, 3.4, .8], [-6.5, 6, 3.4, .7]].map(([a, b, c, s]) => { const f = flame(g, s); f.position.set(a, b, c); return f; });
  return { g, fl };
}
function kitchen() {
  const sh = makeShell({ sky: 0xfff1d6, fog: null, sun: 1.4, hemi: 1.5, shadowSize: 20 }); const { scene } = sh;
  room(scene, 28, 24, 12, 0xbde0fe, M(0xf1faee, { roughness: .9 }));
  box(scene, 14, 3.4, 3, 0xe9ecef, 0, 1.7, -6, .1); box(scene, 4, .3, 3, 0x222222, -2, 3.5, -6, .05);
  for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.TorusGeometry(.5, .08, 6, 16), M(0xff4d00, { emissive: 0xff2200, emissiveIntensity: 1 })); k.rotation.x = Math.PI / 2; k.position.set(-3 + (i % 2) * 2, 3.7, -6.7 + Math.floor(i / 2) * 1.4); scene.add(k); }
  const s = sign('KITCHEN', 6, 1.4, '#ef476f', '#ffffff'); s.position.set(0, 9, -11.8); scene.add(s);
  return { sh, scene };
}
function dentistRoom() {
  const sh = makeShell({ sky: 0xf0fbff, fog: null, sun: 1.3, hemi: 1.6, shadowSize: 20 }); const { scene } = sh;
  room(scene, 28, 24, 12, 0xcaf0f8, M(0xffffff, { roughness: .8 }));
  const chair = new THREE.Group(); scene.add(chair); box(chair, 3, 1, 6, 0x48cae4, 0, 2.2, 0, .3); const back = box(chair, 3, 4, 1, 0x48cae4, 0, 4, -2.8, .3); back.rotation.x = -.5; box(chair, 1, 2, 1, 0xadb5bd, 0, 1, 0, .1);
  const lampA = box(scene, .3, 5, .3, 0xadb5bd, 3, 7, -2, .05); box(scene, 2, .6, 1.2, M(0xffffff, { emissive: 0xfff6c4, emissiveIntensity: .8 }), 2, 9.4, -1, .2);
  const s = sign('SMILE!', 5, 1.5, '#0077b6', '#ffffff'); s.position.set(-6, 8, -11.8); scene.add(s);
  return { sh, scene, chair };
}
function townHall(scene) {
  const g = new THREE.Group(); g.position.set(0, 0, -6); scene.add(g);
  box(g, 26, 12, 8, 0xf1e3c8, 0, 6, 0, .1); box(g, 28, 1, 10, 0xd4a373, 0, 12.5, 0, .1);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(15, 5, 4), M(0xd4a373)); roof.rotation.y = Math.PI / 4; roof.position.y = 15.5; roof.scale.z = .4; g.add(roof);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 11, 12), M(0xffffff)); c.position.set(-10 + i * 4, 5.5, 4.6); c.castShadow = true; g.add(c); }
  const s = sign('TOWN HALL', 10, 1.8, '#3d405b', '#ffffff'); s.position.set(0, 10.6, 5.2); g.add(s);
  return g;
}
function sky(o = {}) {
  const sh = makeShell({ sky: 0x7cc6fe, fog: [120, 400], shadowSize: 30, hemi: 1.5 }); const { scene } = sh;
  const cl = []; const r = rng(o.seed ?? 3);
  for (let i = 0; i < 26; i++) { const g = new THREE.Group(); for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + r() * 2, 1), M(0xffffff, { flatShading: true })); m.position.set(k * 2.6 - 4, r() * 1.5, r() * 2); g.add(m); } g.position.set(-120 + r() * 240, -20 + r() * 50, -60 + r() * 50); scene.add(g); cl.push(g); }
  return { sh, scene, cl };
}

// ======================= SHOTS =======================
// 1 HOOK – baby Pip drives the fire truck straight at the camera
S(0, 1.6, () => {
  const { sh, scene } = town({ seed: 1 }); const camera = sh.camera;
  const tr = fireTruck(scene); const p = pip('grin', { helmet: true, chief: true }); tr.g.add(p.g); p.g.position.copy(tr.seat); p.g.rotation.y = Math.PI / 2; p.g.scale.setScalar(.6);
  const crowd = []; for (let i = 0; i < 6; i++) { const c = randomChar('shock'); c.g.position.set(-10 + i * 5, 0, 5 + (i % 2) * 2); scene.add(c.g); crowd.push(c); }
  const dust = dustSystem(scene, 20);
  return { ...sh, update(T) {
    const x = -20 + T * 22; tr.g.position.set(x, 0, 14); tr.blink(T); resetPose(p); p.armL.rotation.x = -1.3; p.armR.rotation.x = -1.3 + Math.sin(T * 10) * .3;
    crowd.forEach((c, i) => { flailPose(c, T + i, .7); c.g.rotation.y = 1.2; });
    dust(T % 1.2, x - 6, 14);
    look(camera, x + 13, 8, 25, x + 3, 5, 14, .14, T); sh.focus(x, 0, 14);
    return { popups: P(T, .05, 'BABY FIRE CHIEF?!', '#ffd166', .13, true), punch: 0, speed: .8, vignette: .2 };
  } };
});
// 2 close on Pip at the wheel
S(1.6, 3.0, () => {
  const { sh, scene } = town({ seed: 2 }); const camera = sh.camera;
  const tr = fireTruck(scene); const p = pip('grin', { helmet: true, chief: true }); tr.g.add(p.g); p.g.position.copy(tr.seat); p.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    const x = (T - 1.6) * 18; tr.g.position.set(x, 0, 14); tr.blink(T); resetPose(p); p.armL.rotation.x = -1.3; p.armR.rotation.x = -1.3; p.hips.rotation.y = Math.sin(T * 12) * .2;
    const k = ease(seg(T, 1.6, 3.0)); look(camera, x + lerp(9, 6, k), lerp(8.5, 7.5, k), 14 + lerp(7, 5, k), x + 3.9, 5.4, 14, .05, T); sh.focus(x, 0, 14);
    return { popups: P(T, 1.62, 'FIRE TRUCK!', '#ff2d55', .13, true), punch: 1.6, speed: .4 };
  } };
});
// 3 Pip on top of the ladder saluting – better than anyone
S(3.0, 4.9, () => {
  const { sh, scene } = town({ seed: 3 }); const camera = sh.camera;
  const tr = fireTruck(scene); tr.g.position.set(0, 0, 14); tr.lad.rotation.z = .9;
  const p = pip('grin', { helmet: true, chief: true }); scene.add(p.g); const conf = confettiSystem(scene, 60, new THREE.Vector3(0, 14, 14));
  return { ...sh, update(T) {
    tr.blink(T); tr.g.updateMatrixWorld(true); const v = new THREE.Vector3(); tr.lad.localToWorld(v.set(9.6, .2, 0)); p.g.position.copy(v); salute(p, T);
    conf(T - 3.4);
    const a = lerp(-.4, .5, ease(seg(T, 3.0, 4.9))); look(camera, v.x + Math.sin(a) * 9, v.y - 2, v.z + Math.cos(a) * 9, v.x, v.y + 1.2, v.z, 0, T); sh.focus(0, 0, 14);
    return { popups: P(T, 3.32, 'BETTER THAN ANYONE!', '#ffd166', .13, true), punch: 3.32 };
  } };
});
// 4 In a town where every hug... two strangers hug, hearts
S(4.9, 6.4, () => {
  const { sh, scene } = town({ seed: 4 }); const camera = sh.camera;
  const a = randomChar('love'), b = randomChar('love'); scene.add(a.g, b.g); a.g.position.set(-1.3, 0, 7); b.g.position.set(1.3, 0, 7); a.g.rotation.y = Math.PI / 2; b.g.rotation.y = -Math.PI / 2;
  const hh = hearts(scene, 12, 1.3);
  return { ...sh, update(T) {
    resetPose(a); resetPose(b); hugPose(a); hugPose(b); const sq = Math.sin(T * 10) * .05; a.g.position.x = -1.3 + sq; b.g.position.x = 1.3 - sq;
    hh(T - 5.36, 0, 5.5, 7);
    const k = ease(seg(T, 4.9, 6.4)); look(camera, lerp(-6, 6, k), 6, 20, 0, 4.5, 7, 0, T); sh.focus(0, 0, 7);
    return { popups: P(T, 5.36, 'EVERY HUG...', '#ff5fa2', .13, true), punch: 4.92 };
  } };
});
// 5 ...makes you swap jobs: swirl, hats swap
S(6.4, 8.1, () => {
  const { sh, scene } = town({ seed: 5 }); const camera = sh.camera;
  const a = makeChar({ ...PILOT, face: 'shock' }), b = makeChar({ ...CHEF, face: 'shock' }); scene.add(a.g, b.g); a.g.position.set(-2.4, 0, 7); b.g.position.set(2.4, 0, 7);
  const sw = swirl(scene); sw.position.set(0, 3, 7);
  const capA = pilotCap(b), hatB = chefHat(a); // after swap
  const capOrig = new THREE.Group(), hatOrig = new THREE.Group();
  return { ...sh, update(T) {
    const after = T > 7.04; a.head.children.forEach(c => { }); a.g.rotation.y = after ? T * 0 + .3 : .3; b.g.rotation.y = -.3;
    hatB.visible = after; capA.visible = after;
    flailPose(a, T, after ? .6 : 0); flailPose(b, T + 1, after ? .6 : 0); if (!after) { idlePose(a, T); idlePose(b, T); }
    sw.rotation.y = T * 6; sw.scale.setScalar(after ? lerp(1, 2.4, seg(T, 7.04, 7.6)) : lerp(.3, 1, seg(T, 6.4, 7.0))); sw.visible = T < 7.7;
    a.g.position.y = b.g.position.y = T > 6.8 && T < 7.3 ? Math.sin(seg(T, 6.8, 7.3) * Math.PI) * 2.5 : 0;
    const k = ease(seg(T, 6.4, 8.1)); look(camera, 0, lerp(9, 5.5, k), lerp(24, 17, k), 0, 4, 7, T > 7.04 && T < 7.4 ? .15 : 0, T); sh.focus(0, 0, 7);
    return { popups: P(T, 7.04, 'SWAP JOBS!', '#ffd166', .13, true), punch: 7.04, flash: T > 7.04 ? .5 * Math.exp(-(T - 7.04) * 6) : 0, flashColor: '255,120,200' };
  } };
});
// 6 a chef hugs a pilot at the airport gate
S(8.1, 9.9, () => {
  const { sh, scene } = town({ seed: 6, front: false }); const camera = sh.camera;
  const s = sign('AIRPORT', 7, 1.6, '#118ab2', '#ffffff'); s.position.set(0, 9, 1.5); scene.add(s);
  const pl = plane(scene); pl.position.set(-14, 6, -14); pl.scale.setScalar(1.4);
  const c = makeChar({ ...CHEF, face: 'love' }), p = makeChar({ ...PILOT, face: 'love' }); scene.add(c.g, p.g); const h1 = chefHat(c), h2 = pilotCap(p);
  c.g.position.set(-1.3, 0, 7); p.g.position.set(1.3, 0, 7); c.g.rotation.y = Math.PI / 2; p.g.rotation.y = -Math.PI / 2;
  const hh = hearts(scene, 10, 1.2);
  return { ...sh, update(T) {
    const k = seg(T, 8.1, 8.64); c.g.position.x = lerp(-4, -1.3, k); p.g.position.x = lerp(4, 1.3, k);
    resetPose(c); resetPose(p); if (k < 1) { runPose(c, T * 12, .5); runPose(p, T * 12 + 1, .5); } else { hugPose(c); hugPose(p); }
    const sw = T > 9.3; h1.visible = !sw; h2.visible = !sw; if (sw && !c.sw) { c.sw = pilotCap(c); p.sw = chefHat(p); c.setFace('shock'); p.setFace('shock'); }
    hh(T - 8.7, 0, 5.5, 7);
    const u = ease(seg(T, 8.1, 9.9)); look(camera, lerp(5, -4, u), 5, 17, 0, 4.4, 7, 0, T); sh.focus(0, 0, 7);
    return { popups: [...P(T, 8.32, 'CHEF + PILOT', '#ffffff', .13, true, .95), ...P(T, 9.3, 'SWAP!', '#ffd166', .13, true)], punch: sw ? 9.3 : 8.12, flash: T > 9.3 ? .4 * Math.exp(-(T - 9.3) * 6) : 0 };
  } };
});
// 7 the chef flies the plane – loop-the-loop
S(9.9, 11.2, () => {
  const { sh, scene, cl } = sky({ seed: 7 }); const camera = sh.camera;
  const pl = plane(scene); const c = makeChar({ ...CHEF, face: 'grin' }); chefHat(c); c.g.scale.setScalar(.45); pl.add(c.g); c.g.position.set(6, -.6, 0); c.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    const u = T - 9.9; pl.position.set(u * 30 - 20, Math.sin(u * 3) * 4, 0); pl.rotation.set(Math.sin(u * 5) * .6, 0, Math.cos(u * 3) * .4); cheerPose(c, T);
    look(camera, pl.position.x - 3, pl.position.y + 4, 15, pl.position.x + 2, pl.position.y, 0, .1, T); sh.focus(pl.position.x, 0, 0);
    return { popups: P(T, 10.28, 'SHE FLIES!', '#ffd166', .13, true), speed: .7, punch: 9.92 };
  } };
});
// 8 the pilot burns the pancakes
S(11.2, 12.5, () => {
  const K = kitchen(); const { sh, scene } = K; const camera = sh.camera;
  const p = makeChar({ ...PILOT, face: 'shock' }); scene.add(p.g); chefHat(p); p.g.position.set(-.5, 0, -2); p.g.rotation.y = .5;
  const pan = new THREE.Group(); scene.add(pan); box(pan, 2, .25, 2, 0x222222, 0, 0, 0, .1); box(pan, 2, .15, .3, 0x222222, 1.8, 0, 0, .05);
  const cakes = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, .2, 14), M(0x2b1a10)); scene.add(m); return m; });
  const sm = smoke(scene, 10); const fl = flame(scene, .5); fl.position.set(-2, 3.8, -6);
  return { ...sh, update(T) {
    flailPose(p, T, .6); pan.position.set(-2, 4, -5.5);
    cakes.forEach((m, i) => { const u = (T * 1.4 + i / 3) % 1; m.position.set(-2 + Math.sin(i * 2) * 1.5 * u, 4.3 + Math.sin(u * Math.PI) * 5, -5.5 + u * 2); m.rotation.x = u * 10; });
    sm(T, -2, 4.5, -6); fl.userData.u(T, 1);
    look(camera, 3, 7, 6, -2, 4.5, -4.5, .04, T); sh.focus(0, 0, -4);
    return { popups: P(T, 11.64, 'BURNT!', '#3d2b1f', .13, true), punch: 11.64, vignette: .2 };
  } };
});
// 9 a dentist hugs a clown
S(12.5, 14.3, () => {
  const D = dentistRoom(); const { sh, scene } = D; const camera = sh.camera;
  const d = makeChar({ ...DENT, face: 'love' }), c = makeChar({ ...CLOWN, face: 'love' }); scene.add(d.g, c.g); redNose(c);
  d.g.position.set(-1.3, 0, 5); c.g.position.set(1.3, 0, 5); d.g.rotation.y = Math.PI / 2; c.g.rotation.y = -Math.PI / 2; const hh = hearts(scene, 10, 1.1);
  return { ...sh, update(T) {
    resetPose(d); resetPose(c); hugPose(d, seg(T, 12.6, 13.1)); hugPose(c, seg(T, 12.6, 13.1)); hh(T - 13.12, 0, 5.5, 5);
    const k = ease(seg(T, 12.5, 14.3)); look(camera, lerp(-5, 5, k), 5.5, 16, 0, 4.4, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 12.76, 'DENTIST + CLOWN', '#ffffff', .13, true), punch: 12.52 };
  } };
});
// 10 bad idea – the clown with a giant drill, scared patient
S(14.3, 15.3, () => {
  const D = dentistRoom(); const { sh, scene } = D; const camera = sh.camera;
  const pat = randomChar('shock'); scene.add(pat.g); pat.g.position.set(0, 1.6, .6); pat.g.rotation.x = -.4;
  const c = makeChar({ ...CLOWN, face: 'grin' }); redNose(c); scene.add(c.g); c.g.position.set(3.6, 0, 3); c.g.rotation.y = -1.2;
  const drill = new THREE.Group(); scene.add(drill); box(drill, .8, .8, 3, 0xffd166, 0, 0, 0, .2); const bit = new THREE.Mesh(new THREE.ConeGeometry(.3, 1.6, 8), M(0xadb5bd, { metalness: .6 })); bit.rotation.x = Math.PI / 2; bit.position.z = 2.2; drill.add(bit);
  return { ...sh, update(T) {
    sitIn(pat); pat.armL.rotation.z = -2.4; pat.armR.rotation.z = 2.4 + Math.sin(T * 30) * .1; idlePose(c, T, .2); c.armR.rotation.x = -1.4;
    c.g.updateMatrixWorld(true); const v = new THREE.Vector3(); c.armR.localToWorld(v.set(0, -1.9, .4)); drill.position.copy(v); drill.lookAt(0, 4, 1); bit.rotation.y = T * 40;
    look(camera, -2, 5.5, 12, 1.2, 4.3, 1.5, .06, T); sh.focus(0, 0, 2);
    return { popups: P(T, 14.48, 'BAD IDEA!', '#ff2d55', .13, true), punch: 14.48, vignette: .3 };
  } };
});
// 11 grandma hugs a bus driver
S(15.3, 17.1, () => {
  const { sh, scene } = town({ seed: 8 }); const camera = sh.camera;
  const bus = vehicle(scene, 0xffd166, 14, true); bus.position.set(-2, 0, 2.4);
  const g = makeChar({ ...GRAN, face: 'love' }), d = makeChar({ ...BUSD, face: 'shock' }); scene.add(g.g, d.g);
  g.g.position.set(-1.2, 0, 7.5); d.g.position.set(1.2, 0, 7.5); g.g.rotation.y = Math.PI / 2; d.g.rotation.y = -Math.PI / 2; const hh = hearts(scene, 10, 1.1);
  return { ...sh, update(T) {
    resetPose(g); resetPose(d); hugPose(g); if (T > 15.9) d.setFace('love'); hugPose(d, seg(T, 15.8, 16.1)); g.g.position.y = Math.abs(Math.sin(T * 8)) * .3; hh(T - 15.9, 0, 5.5, 7.5);
    const k = ease(seg(T, 15.3, 17.1)); look(camera, lerp(8, 3, k), lerp(4, 5, k), lerp(-4, 18, k) * 0 + 19, 0, 4, 7.5, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 15.52, 'GRANDMA + BUS', '#ffffff', .13, true), punch: 15.32 };
  } };
});
// 12 grandma races the bus through town at full speed
S(17.1, 19.3, () => {
  const { sh, scene } = town({ seed: 9 }); const camera = sh.camera;
  const bus = vehicle(scene, 0xffd166, 14, true); const g = makeChar({ ...GRAN, face: 'grin' }); bus.add(g.g); g.g.position.set(5.2, 1.2, 0); g.g.rotation.y = Math.PI / 2;
  const pass = [0, 1, 2].map(i => { const c = randomChar('shock'); bus.add(c.g); c.g.position.set(-3 + i * 2.6, 1.4, 0); c.g.rotation.y = Math.PI / 2; return c; });
  const dust = dustSystem(scene, 24);
  return { ...sh, update(T) {
    const x = -40 + (T - 17.1) * 34; bus.position.set(x, Math.abs(Math.sin(T * 9)) * .4, 14); bus.rotation.z = Math.sin(T * 7) * .04;
    cheerPose(g, T); pass.forEach((c, i) => flailPose(c, T + i, .8)); dust(T % 1.2, x - 8, 14);
    const sw = T > 18.35; look(camera, sw ? x + 14 : x - 4, sw ? 2.5 : 6, sw ? 22 : 26, x + 3, 4, 14, .15, T); sh.focus(x, 0, 14);
    return { popups: P(T, 18.4, 'FULL SPEED!', '#ffd166', .13, true), punch: sw ? 18.35 : 17.12, speed: 1 };
  } };
});
// 13 even the mayor is scared of hugs
S(19.3, 21.3, () => {
  const { sh, scene } = town({ seed: 10, back: false }); const camera = sh.camera; townHall(scene);
  const m = makeChar({ ...MAYOR }); scene.add(m.g); m.g.position.set(0, 0, 4);
  const s = sign('NO HUGS!', 4, 1.6, '#ff2d55', '#ffffff'); scene.add(s);
  const fans = [0, 1, 2, 3].map(i => { const c = randomChar('love'); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    flailPose(m, T, .3); m.armR.rotation.z = 0; m.armR.rotation.x = -1.6; m.g.position.x = Math.sin(T * 10) * .2;
    m.g.updateMatrixWorld(true); const v = new THREE.Vector3(); s.position.set(0, 8.2 + Math.sin(T * 10) * .2, 4.5);
    fans.forEach((c, i) => { const a = [-.75, -.45, .45, .75][i]; const r = lerp(12, 3.6, ease(seg(T, 19.3, 21.3))); c.g.position.set(Math.sin(a) * r, 0, 4 + Math.cos(a) * r); c.g.lookAt(0, 0, 4); runPose(c, T * 6 + i, .4); openArms(c, T); });
    look(camera, 0, 6, 18, 0, 4.8, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 20.12, 'SCARED OF HUGS!', '#ffd166', .13, true), punch: 20.12 };
  } };
});
// 14 CTA comment – Pip opens his arms to the viewer
S(21.3, 23.8, () => {
  const { sh, scene } = town({ seed: 11 }); const camera = sh.camera;
  const p = pip('love'); scene.add(p.g); p.g.position.set(0, 0, 8); const hh = hearts(scene, 8, .8);
  return { ...sh, update(T) {
    idlePose(p, T, .3); openArms(p, T); p.g.position.z = 8 + (T - 21.3) * .8; hh((T - 21.5) % 1.4, 0, 3.2, p.g.position.z);
    const sw = T > 22.6; look(camera, sw ? 2 : 0, sw ? 2.2 : 3, p.g.position.z + (sw ? 6 : 8), 0, 2.2, p.g.position.z, 0, T); sh.focus(0, 0, 8);
    return { cta: { kind: 'comment', t0: 21.36, text: 'COMMENT "HUG"', sub: 'would you hug your boss?' }, popups: P(T, 21.68, 'HUG?', '#ff5fa2', .13, true), punch: sw ? 22.6 : 21.32 };
  } };
});
// 15a Big Frank, the bravest firefighter
S(23.8, 25.3, () => {
  const { sh, scene } = town({ seed: 12, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const f = frank('determined'); scene.add(f.g); f.g.position.set(0, 0, 6);
  return { ...sh, update(T) {
    resetPose(f); f.armL.rotation.z = -.9; f.armR.rotation.z = .9; f.armL.rotation.x = -.4; f.armR.rotation.x = -.4; f.hips.position.y = 2 + Math.sin(T * 4) * .05;
    const k = easeOut(seg(T, 23.8, 25.3)); look(camera, lerp(0, 3, k), lerp(2, 4, k), lerp(30, 17, k), 0, lerp(7, 5.5, k), 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 24.08, 'BIG FRANK', '#ffd166', .13, true), punch: 24.08 };
  } };
});
// 15b bravest – Frank lifts a whole car
S(25.3, 26.65, () => {
  const { sh, scene } = town({ seed: 13, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const f = frank('grin'); scene.add(f.g); f.g.position.set(0, 0, 7); const car = vehicle(scene, 0x06d6a0, 8);
  return { ...sh, update(T) {
    resetPose(f); f.armL.rotation.z = -2.9; f.armR.rotation.z = 2.9; const k = easeOut(seg(T, 25.3, 25.8));
    car.position.set(0, lerp(0, 9.2, k), 7); car.rotation.z = Math.sin(T * 3) * .05;
    look(camera, -6, 3, 20, 0, 6.5, 7, 0, T); sh.focus(0, 0, 7);
    return { popups: P(T, 25.44, 'BRAVEST!', '#ff2d55', .13, true), punch: 25.44 };
  } };
});
// 16 tiny nephew Pip toddles in
S(26.65, 28.45, () => {
  const { sh, scene } = town({ seed: 14, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const p = pip('grin'); scene.add(p.g); p.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    const x = lerp(-8, 0, seg(T, 26.65, 28.45)); p.g.position.set(x, 0, 8); runPose(p, T * 10, .5); p.g.rotation.z = Math.sin(T * 10) * .08;
    look(camera, x + 3, 1.6, 15, x + 1, 1.8, 8, 0, T); sh.focus(x, 0, 8);
    return { popups: P(T, 28.12, 'TINY PIP', '#8ecae6', .13, true), punch: 28.12 };
  } };
});
// 17 Pip runs to Frank with open arms
S(28.45, 30.3, () => {
  const { sh, scene } = town({ seed: 15, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const f = frank('happy'); scene.add(f.g); f.g.position.set(4, 0, 6); f.g.rotation.y = -Math.PI / 2;
  const p = pip('love'); scene.add(p.g); p.g.rotation.y = Math.PI / 2; const hh = hearts(scene, 6, .7);
  return { ...sh, update(T) {
    const x = lerp(-10, 1.5, seg(T, 28.45, 30.3)); p.g.position.set(x, 0, 6); runPose(p, T * 14, .7); openArms(p, T); idlePose(f, T, .3);
    if (T > 29.6) f.setFace('shock'); hh((T - 28.6) % 1.4, x, 3, 6);
    look(camera, x - 2, 2.2, 17, x + 2, 2.6, 6, 0, T); sh.focus(x, 0, 6);
    return { popups: P(T, 29.32, 'OPEN ARMS!', '#ff5fa2', .13, true), punch: 28.47, speed: .3 };
  } };
});
// 18 Frank yells NO!
S(30.3, 31.8, () => {
  const { sh, scene } = town({ seed: 16, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const f = frank('shock'); scene.add(f.g); f.g.position.set(0, 0, 6);
  return { ...sh, update(T) {
    resetPose(f); f.armL.rotation.z = -2.4 + Math.sin(T * 25) * .2; f.armR.rotation.z = 2.4 - Math.sin(T * 25) * .2;
    const p = easeOut(seg(T, 30.9, 31.15)); look(camera, 0, 7, lerp(18, 11, p), 0, 6.8, 6, T > 30.96 ? .18 : .02, T); sh.focus(0, 0, 6);
    return { popups: P(T, 30.96, 'NOOO!', '#ff2d55', .13, true), punch: 30.96, vignette: .3 };
  } };
});
// 19 too late – HUG! heart explosion + swap swirl
S(31.8, 33.55, () => {
  const { sh, scene } = town({ seed: 17, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const f = frank('shock'); scene.add(f.g); f.g.position.set(.9, 0, 6); f.g.rotation.y = -Math.PI / 2;
  const p = pip('love'); scene.add(p.g); p.g.rotation.y = Math.PI / 2; const hh = hearts(scene, 16, 1.4); const sw = swirl(scene); sw.position.set(0, 3, 6);
  return { ...sh, update(T) {
    const k = seg(T, 31.8, 32.6); p.g.position.set(lerp(-5, -.4, k), lerp(0, 2.2, Math.sin(k * Math.PI) > 0 && k < 1 ? Math.sin(k * Math.PI) : 0) + (k >= 1 ? 2.6 : 0), 6);
    resetPose(p); hugPose(p); resetPose(f); hugPose(f, seg(T, 32.5, 32.8));
    hh(T - 32.76, 0, 5, 6); sw.visible = T > 32.76; sw.rotation.y = T * 8; sw.scale.setScalar(lerp(.5, 2.4, seg(T, 32.76, 33.5)));
    look(camera, lerp(-8, -4, ease(k)), 4.5, 15, 0, 4.5, 6, T > 32.76 ? .2 : 0, T); sh.focus(0, 0, 6);
    return { popups: [...P(T, 31.84, 'TOO LATE!', '#ffffff', .13, true, .9), ...P(T, 32.76, 'HUG!', '#ff2d55', .13, true)], punch: T > 32.76 ? 32.76 : 31.82, flash: T > 32.76 ? .7 * Math.exp(-(T - 32.76) * 5) : 0, flashColor: '255,120,200' };
  } };
});
// 20 Frank in a diaper, crying in a stroller
S(33.55, 36.2, () => {
  const { sh, scene } = town({ seed: 18, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const st = stroller(scene); st.position.set(0, 0, 7); const f = frank('tired', { helmet: false, baby: true }); scene.add(f.g); f.g.position.set(.6, 1.6, 7); f.g.rotation.y = .3;
  const tr = tears(scene);
  return { ...sh, update(T) {
    cryPose(f, T); st.rotation.z = Math.sin(T * 6) * .03; f.g.updateMatrixWorld(true); const v = new THREE.Vector3(); f.head.localToWorld(v.set(0, .9, .5)); tr(T, v);
    const sw = T > 34.9; const k = ease(seg(T, 33.55, 36.2)); look(camera, sw ? 6 : lerp(-3, -1, k), sw ? 8 : 6, sw ? 14 : 20, .5, 6, 7, 0, T); sh.focus(0, 0, 7);
    return { popups: [...P(T, 34.52, 'DIAPER!', '#ffffff', .13, true, 1.1), ...P(T, 35.62, 'WAAAH!', '#8ecae6', .13, true)], punch: sw ? 34.9 : 33.57 };
  } };
});
// 21 baby Pip wears the fire helmet
S(36.2, 38.4, () => {
  const { sh, scene } = town({ seed: 19, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const p = pip('grin', { helmet: true, chief: true }); scene.add(p.g); p.g.position.set(0, 0, 8); p.helm.scale.setScalar(1.3);
  const spark = textSprite('★', '#ffd166', 1.4, 128); scene.add(spark);
  return { ...sh, update(T) {
    if (T > 37.4) salute(p, T); else idlePose(p, T, .4);
    spark.position.set(.9, 3.6 + Math.sin(T * 6) * .2, 8.5); spark.visible = T > 37.5; spark.material.rotation = T * 3;
    const k = easeOut(seg(T, 36.2, 37.6)); look(camera, lerp(5, 1.5, k), lerp(3.5, 2.6, k), lerp(14, 13, k) - 0, 0, lerp(2.2, 2.5, k), 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 37.48, 'CHIEF PIP!', '#ffd166', .13, true), punch: 37.48 };
  } };
});
// 22 the alarm rings
S(38.4, 39.6, () => {
  const { sh, scene } = town({ seed: 20, back: false }); const camera = sh.camera; const st = fireStation(scene, 0);
  return { ...sh, update(T) {
    const b = st.children.find(c => c.geometry && c.geometry.type === 'SphereGeometry'); if (b) b.rotation.z = Math.sin(T * 40) * .35;
    look(camera, 3, 8, 17, 10.5, 12, 1.4, .12, T); sh.focus(7, 8, 1);
    const red = Math.floor(T * 8) % 2 ? .28 : 0;
    return { popups: P(T, 38.83, 'ALARM!', '#ff2d55', .13, true), punch: 38.83, flash: red, flashColor: '255,0,0' };
  } };
});
// 23 the bakery is on fire
S(39.6, 41.3, () => {
  const { sh, scene } = town({ seed: 21, back: false, front: false }); const camera = sh.camera; const B = bakery(scene, 0);
  const sm = smoke(scene, 14); const baker = makeChar({ skin: SKINS.light, shirt: 0xffffff, pants: 0xdddddd, hair: 'cap', capColor: 0xffffff, face: 'shock' }); scene.add(baker.g); baker.g.position.set(-4, 0, 8);
  return { ...sh, update(T) {
    B.fl.forEach(f => f.userData.u(T, 1)); sm(T, 0, 12, -2); flailPose(baker, T, .9);
    const k = ease(seg(T, 39.6, 41.3)); look(camera, lerp(-8, 6, k), lerp(5, 9, k), 24, 0, 7, 0, .04, T); sh.focus(0, 0, 0);
    return { popups: P(T, 40.6, 'FIRE!', '#ff9500', .13, true), punch: 40.6, vignette: .25 };
  } };
});
// 24 Pip jumps into the truck and floors it
S(41.3, 43.95, () => {
  const { sh, scene } = town({ seed: 22, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const tr = fireTruck(scene); tr.g.position.set(-8, 0, 12);
  const p = pip('determined', { helmet: true, chief: true }); scene.add(p.g); const dust = dustSystem(scene, 20);
  return { ...sh, update(T) {
    tr.blink(T); const j = seg(T, 41.5, 42.3); const go = easeIn(seg(T, 42.96, 43.95));
    const tx = -8 + go * 30; tr.g.position.x = tx;
    if (j < 1) { p.g.position.set(lerp(-1, tx + 4.3, j), Math.sin(j * Math.PI) * 5 + j * 3.4, lerp(8, 11.7, j)); p.g.rotation.y = 0; flailPose(p, T, .5); }
    else { p.g.position.set(tx + 4.3, 3.4, 11.7); p.g.rotation.y = Math.PI / 2; resetPose(p); p.armL.rotation.x = -1.3; p.armR.rotation.x = -1.3; }
    if (T > 43) dust((T - 43) % 1.2, tx - 6, 12);
    const sw = T > 42.9; look(camera, sw ? tx - 8 : -2, sw ? 4 : 5, sw ? 22 : 24, sw ? tx + 3 : -4, 4, 11, sw ? .12 : 0, T); sh.focus(tx, 0, 12);
    return { popups: [...P(T, 41.6, 'JUMP!', '#ffffff', .13, true, 1.3), ...P(T, 42.96, 'FLOORS IT!', '#ffd166', .13, true)], punch: sw ? 42.96 : 41.32, speed: sw ? .8 : 0 };
  } };
});
// 25a Frank chases in the stroller
S(43.95, 45.3, () => {
  const { sh, scene } = town({ seed: 23 }); const camera = sh.camera;
  const st = stroller(scene); st.rotation.y = 0; const f = frank('shock', { helmet: false, baby: true }); scene.add(f.g);
  return { ...sh, update(T) {
    const x = -20 + (T - 43.95) * 20; st.position.set(x, Math.abs(Math.sin(T * 14)) * .3, 14); f.g.position.set(x + .5, 1.6 + st.position.y, 14); f.g.rotation.y = Math.PI / 2;
    cryPose(f, T); f.armR.rotation.x = -1.6; f.armR.rotation.z = 0;
    look(camera, x + 12, 4, 24, x, 5, 14, .1, T); sh.focus(x, 0, 14);
    return { popups: P(T, 44.16, 'STROLLER CHASE!', '#8ecae6', .13, true), punch: 43.97, speed: .7 };
  } };
});
// 25b screaming close-up, stroller flying over a bump
S(45.3, 47.1, () => {
  const { sh, scene } = town({ seed: 24 }); const camera = sh.camera;
  const st = stroller(scene); const f = frank('shock', { helmet: false, baby: true }); scene.add(f.g);
  return { ...sh, update(T) {
    const x = (T - 45.3) * 18; const jump = Math.sin(seg(T, 45.8, 46.6) * Math.PI) * 4;
    st.position.set(x, jump, 14); st.rotation.z = jump * .05; f.g.position.set(x + .5, 1.6 + jump, 14); f.g.rotation.y = Math.PI / 2 - .6;
    flailPose(f, T, 1); f.legL.rotation.x = -1.4; f.legR.rotation.x = -1.4;
    look(camera, x + 7, 6.5 + jump * .5, 22, x + .5, 6.5 + jump, 14, .15, T); sh.focus(x, 0, 14);
    return { popups: P(T, 45.92, 'AAAAH!', '#ff2d55', .13, true), punch: 45.92, speed: .6 };
  } };
});
// 26 CTA follow – Pip on the truck points at the viewer
S(47.1, 49.73, () => {
  const { sh, scene } = town({ seed: 25 }); const camera = sh.camera;
  const tr = fireTruck(scene); const p = pip('grin', { helmet: true, chief: true }); tr.g.add(p.g); p.g.position.copy(tr.seat); p.g.rotation.y = Math.PI / 2 + .9;
  return { ...sh, update(T) {
    const x = (T - 47.1) * 10; tr.g.position.set(x, 0, 14); tr.blink(T); resetPose(p); p.armR.rotation.x = -1.5 + Math.sin(T * 9) * .08; p.armL.rotation.x = -1.2;
    const sw = T > 48.4; look(camera, x + (sw ? 9 : 12), sw ? 6 : 5.5, sw ? 21 : 24, x + 4, 4.8, 14, 0, T); sh.focus(x, 0, 14);
    return { cta: { kind: 'follow', t0: 47.15, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' }, popups: P(T, 48.0, 'PART 2!', '#ff2d55', .13, true), punch: sw ? 48.4 : 47.12, speed: .2 };
  } };
});
// 27 Pip blasts the hose
S(49.73, 51.0, () => {
  const { sh, scene } = town({ seed: 26, back: false, front: false }); const camera = sh.camera; const B = bakery(scene, 0);
  const p = pip('determined', { helmet: true, chief: true }); scene.add(p.g); p.g.position.set(-7, 0, 12); p.g.rotation.y = 2.6;
  const noz = new THREE.Mesh(new THREE.CylinderGeometry(.2, .3, 1.6, 8), M(0xffd166)); scene.add(noz);
  const w = water(scene, 45);
  return { ...sh, update(T) {
    B.fl.forEach((f, i) => f.userData.u(T, 1 - seg(T, 50.1 + i * .15, 51.0) * .5)); resetPose(p); p.armL.rotation.x = -1.4; p.armR.rotation.x = -1.4; p.g.position.x = -7 - Math.sin(T * 30) * .08;
    p.g.updateMatrixWorld(true); const v = new THREE.Vector3(); p.armR.localToWorld(v.set(-1.4, -1.9, 0)); noz.position.copy(v); noz.lookAt(0, 11, -1); noz.rotateX(Math.PI / 2);
    w(T, v, new THREE.Vector3(0, 11, -1), 3, T > 50.08);
    look(camera, -14, 4, 22, -3, 6, 4, .06, T); sh.focus(-3, 0, 4);
    return { popups: P(T, 50.08, 'SPLASH!', '#7fd8ff', .13, true), punch: 50.08 };
  } };
});
// 28 Pip swings on the ladder
S(51.0, 52.05, () => {
  const { sh, scene } = town({ seed: 27, back: false, front: false }); const camera = sh.camera; const B = bakery(scene, 0);
  const tr = fireTruck(scene); tr.g.position.set(-9, 0, 12); tr.g.rotation.y = .4; tr.lad.rotation.z = .55;
  const p = pip('grin', { helmet: true, chief: true }); scene.add(p.g);
  return { ...sh, update(T) {
    tr.blink(T); B.fl.forEach(f => f.userData.u(T, .5)); tr.g.updateMatrixWorld(true); const v = new THREE.Vector3(); tr.lad.localToWorld(v.set(9.8, 0, 0));
    const a = Math.sin((T - 51) * 6) * 1.1; p.g.position.set(v.x + Math.sin(a) * 2.6, v.y - Math.cos(a) * 2.6 - 1.2, v.z); p.g.rotation.z = a; resetPose(p); p.armL.rotation.z = -2.9; p.armR.rotation.z = 2.9;
    look(camera, v.x + 10, v.y - 2, v.z + 14, v.x, v.y - 2, v.z, .05, T); sh.focus(v.x, 0, v.z);
    return { popups: P(T, 51.04, 'WHEEE!', '#ffd166', .13, true), punch: 51.02 };
  } };
});
// 29 the fire is out in ten seconds
S(52.05, 54.15, () => {
  const { sh, scene } = town({ seed: 28, back: false, front: false }); const camera = sh.camera; const B = bakery(scene, 0);
  const sm = smoke(scene, 12); const w = water(scene, 40); const clock = textSprite('10', '#ffffff', 3, 256); scene.add(clock);
  return { ...sh, update(T) {
    const k = seg(T, 52.1, 53.6); B.fl.forEach(f => f.userData.u(T, .5 * (1 - k))); sm(T, 0, 12, -2, 1 - k * .5);
    w(T, new THREE.Vector3(-14, 8, 12), new THREE.Vector3(0, 11, 0), 4, k < 1);
    const n = Math.max(0, 10 - Math.floor(seg(T, 52.1, 53.6) * 10)); if (clock.userData.n !== n) { clock.userData.n = n; clock.material.map = canvasTex(256, 128, g => { g.font = `700 90px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1a2a4a'; g.strokeText(n + 's', 128, 70); g.fillStyle = n ? '#ffffff' : '#06d6a0'; g.fillText(n + 's', 128, 70); }); }
    clock.position.set(0, 17, 0);
    const u = ease(seg(T, 52.05, 54.15)); look(camera, lerp(10, -6, u), 8, 28, 0, 9, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 53.04, 'TEN SECONDS!', '#06d6a0', .13, true), punch: 53.04 };
  } };
});
// 30 Pip saves the baker's cat
S(54.15, 56.1, () => {
  const { sh, scene } = town({ seed: 29, back: false, front: false }); const camera = sh.camera; bakery(scene, 0).fl.forEach(f => f.visible = false);
  const p = pip('love', { helmet: true, chief: true }); scene.add(p.g); p.g.position.set(1, 0, 8); const c = cat(scene); const hh = hearts(scene, 8, .8);
  return { ...sh, update(T) {
    resetPose(p); p.armL.rotation.x = -2.6; p.armR.rotation.x = -2.6; p.hips.position.y = 2 + Math.abs(Math.sin(T * 7)) * .3;
    p.g.updateMatrixWorld(true); const v = new THREE.Vector3(); p.head.localToWorld(v.set(0, 2.6, 0)); c.position.set(v.x - .3, v.y, v.z); c.rotation.y = Math.sin(T * 3) * .4;
    hh(T - 55.36, 1, 4, 8);
    const k = ease(seg(T, 54.15, 56.1)); look(camera, lerp(-3, 3, k), 3.5, 16, 1, 3.6, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 55.36, 'CAT SAVED!', '#f4a259', .13, true), punch: 55.36 };
  } };
});
// 31 the whole town cheers
S(56.1, 57.72, () => {
  const { sh, scene } = town({ seed: 30 }); const camera = sh.camera;
  const crowd = []; for (let i = 0; i < 18; i++) { const c = randomChar(pick(['grin', 'happy', 'love'])); c.g.position.set(-14 + (i % 9) * 3.4, 0, 6 + Math.floor(i / 9) * 3.5); scene.add(c.g); crowd.push(c); }
  const p = pip('grin', { helmet: true, chief: true }); scene.add(p.g); p.g.position.set(0, 0, 13); const conf = confettiSystem(scene, 90, new THREE.Vector3(0, 12, 10));
  return { ...sh, update(T) {
    crowd.forEach((c, i) => cheerPose(c, T + i * .3)); cheerPose(p, T); p.g.position.y = Math.abs(Math.sin(T * 5)) * 2.4; conf(T - 56.2);
    const k = easeOut(seg(T, 56.1, 57.72)); look(camera, 0, lerp(12, 6, k), lerp(32, 26, k), 0, 4, 9, 0, T); sh.focus(0, 0, 9);
    return { popups: P(T, 56.24, 'HOORAY!', '#ffd166', .13, true), punch: 56.24, flash: T > 56.24 ? .3 * Math.exp(-(T - 56.24) * 5) : 0 };
  } };
});
// 32a (whisper) Pip toddles over to Frank... low angle
S(57.72, 59.45, () => {
  const { sh, scene } = town({ seed: 31, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const p = pip('love', { helmet: true, chief: true }); scene.add(p.g); p.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    const x = lerp(-9, -2, seg(T, 57.72, 59.45)); p.g.position.set(x, 0, 7); runPose(p, T * 6, .35); openArms(p, T); p.g.rotation.z = Math.sin(T * 6) * .07;
    look(camera, x - 3, .9, 12, x + 1, 1.6, 7, 0, T); sh.focus(x, 0, 7);
    return { popups: P(T, 58.36, 'UH OH...', '#ffffff', .13, false), vignette: .5 };
  } };
});
// 32b Frank in the stroller sees him coming – slow push in
S(59.45, 61.3, () => {
  const { sh, scene } = town({ seed: 32, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const st = stroller(scene); st.position.set(3, 0, 7); const f = frank('shock', { helmet: false, baby: true }); scene.add(f.g); f.g.position.set(3.5, 1.6, 7); f.g.rotation.y = -.5;
  const p = pip('love', { helmet: true, chief: true }); scene.add(p.g); p.g.position.set(-3, 0, 8); p.g.rotation.y = 1.2;
  const sweat = textSprite('💧', '#7fd0ff', 1, 128); scene.add(sweat);
  return { ...sh, update(T) {
    sitIn(f); f.armL.rotation.x = -1; f.armR.rotation.x = -1; f.head.rotation.y = -.4; idlePose(p, T, .2); openArms(p, T); p.g.position.x = lerp(-3, -1, seg(T, 59.45, 61.3));
    f.g.updateMatrixWorld(true); const v = new THREE.Vector3(); f.head.localToWorld(v.set(.8, 1.2, .5)); sweat.position.copy(v); sweat.position.y -= (T * 2) % 1;
    const k = easeIn(seg(T, 59.45, 61.3)); look(camera, lerp(-2, 1, k), lerp(5, 6.4, k), lerp(20, 13, k), 2.5, lerp(4.5, 6.2, k), 7, .01 + k * .02, T); sh.focus(0, 0, 7);
    return { popups: P(T, 60.16, 'OPEN ARMS...', '#ff5fa2', .13, false), vignette: .55 };
  } };
});
// 33 but Frank runs away!
S(61.3, 63.0, () => {
  const { sh, scene } = town({ seed: 33 }); const camera = sh.camera;
  const f = frank('shock', { helmet: false, baby: true }); scene.add(f.g); f.g.rotation.y = Math.PI / 2;
  const p = pip('love', { helmet: true, chief: true }); scene.add(p.g); p.g.rotation.y = Math.PI / 2; const dust = dustSystem(scene, 18);
  return { ...sh, update(T) {
    const x = (T - 61.3) * 22; f.g.position.set(x, 0, 12); runPose(f, T * 16, 1.1); f.armL.rotation.z = -2.4; f.armR.rotation.z = 2.4;
    p.g.position.set(x - 9 + (T - 61.3) * -6, 0, 12); runPose(p, T * 8, .4); openArms(p, T); dust(T % 1.2, x - 3, 12);
    look(camera, x + 9, 4, 24, x - 3, 4, 12, .14, T); sh.focus(x, 0, 12);
    return { popups: P(T, 61.52, 'NOPE!', '#ff2d55', .13, true), punch: 61.52, speed: .9 };
  } };
});
// 34 Pip is the new fire chief
S(63.0, 65.0, () => {
  const { sh, scene } = town({ seed: 34, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const tr = fireTruck(scene); tr.g.position.set(-6, 0, 12); tr.lad.rotation.z = .3;
  const p = pip('grin', { helmet: true, chief: true }); scene.add(p.g); p.g.position.set(4, 0, 9);
  const badge = textSprite('CHIEF', '#ffd166', 1.4, 256); scene.add(badge); const conf = confettiSystem(scene, 80, new THREE.Vector3(4, 10, 9));
  return { ...sh, update(T) {
    tr.blink(T); salute(p, T); badge.position.set(4, 4.4, 9.2); badge.visible = T > 63.76; badge.scale.setScalar(1.0 * Math.min(1, (T - 63.76) * 5)); badge.scale.x *= 2; conf(T - 63.76);
    const k = easeOut(seg(T, 63.0, 64.0)); look(camera, lerp(10, 5, k), lerp(2, 3, k), lerp(20, 15, k), 3, 3.2, 9, 0, T); sh.focus(0, 0, 9);
    return { popups: P(T, 63.76, 'NEW FIRE CHIEF!', '#ffd166', .13, true), punch: 63.76 };
  } };
});
// 35 Frank finally gets a nap
S(65.0, 66.8, () => {
  const { sh, scene } = town({ seed: 35, back: false, sky: 0xffc89a }); const camera = sh.camera; fireStation(scene, 0);
  const st = stroller(scene); st.position.set(0, 0, 8); const f = frank('sleep', { helmet: false, baby: true }); scene.add(f.g); f.g.position.set(.5, 1.6, 8); f.g.rotation.y = .3;
  const zs = [0, 1, 2].map(i => { const z = textSprite('Z', '#ffffff', 1.2 + i * .3, 128); scene.add(z); return z; });
  return { ...sh, update(T) {
    sitIn(f); f.head.rotation.z = .35; f.armL.rotation.x = -.3; st.rotation.z = Math.sin(T * 2) * .05;
    zs.forEach((z, i) => { const u = (T * .6 + i / 3) % 1; z.position.set(2 + u * 2, 8 + u * 4, 8); z.material.opacity = 1 - u; });
    const k = ease(seg(T, 65.0, 66.8)); look(camera, lerp(-5, -2, k), 7, lerp(18, 15, k), .5, 6, 8, 0, T); sh.focus(0, 0, 8);
    return { popups: P(T, 65.44, 'NAP TIME!', '#8ecae6', .13, true), punch: 65.44 };
  } };
});
// 36 end card – Chief Pip on the truck, Frank sleeping in the stroller
S(66.8, 72.5, () => {
  const { sh, scene } = town({ seed: 36, back: false }); const camera = sh.camera; fireStation(scene, 0);
  const tr = fireTruck(scene); tr.g.position.set(-2, 0, 11); const p = pip('grin', { helmet: true, chief: true }); tr.g.add(p.g); p.g.position.copy(tr.seat); p.g.rotation.y = Math.PI / 2 + .8;
  const st = stroller(scene); st.position.set(6, 0, 15); st.rotation.y = -.6; const f = frank('sleep', { helmet: false, baby: true }); scene.add(f.g); f.g.position.set(6.3, 1.6, 15); f.g.rotation.y = -.3;
  const zs = [0, 1, 2].map(i => { const z = textSprite('Z', '#ffffff', 1 + i * .3, 128); scene.add(z); return z; }); const hh = hearts(scene, 8, .9);
  return { ...sh, update(T) {
    tr.blink(T); salute(p, T); sitIn(f); f.head.rotation.z = .35;
    zs.forEach((z, i) => { const u = (T * .6 + i / 3) % 1; z.position.set(7.5 + u * 2, 8 + u * 4, 15); z.material.opacity = 1 - u; });
    hh((T - 66.8) % 1.4, 2.3, 6, 11);
    const u = ease(seg(T, 66.8, 72.5)); look(camera, lerp(2, 4, u), lerp(7, 7.5, u), lerp(30, 32, u), 3, lerp(5.5, 5, u), 11); sh.focus(0, 0, 11);
    return { endcard: T - 66.8, popups: P(T, 66.85, 'WHO WOULD YOU HUG?', '#ffd166', .3, false, 3.0) };
  } };
});
