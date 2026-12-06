// RC20 – In a town where every door leads to a random place. Timed to rc20/words.json
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, makeShell, look, randomChar, pick, confettiSystem, room } from '../kit.js';

export const TOTAL = 68.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 0.4;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = false, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];

const MARCO = { skin: SKINS.tan, shirt: 0xd62828, pants: 0x2b2d42, hair: 'cap', capColor: 0xd62828, shoes: 0xf5f5f5, face: 'happy' };
const COLS = [0xef476f, 0x06d6a0, 0x118ab2, 0xffd166, 0xf78c6b, 0x8338ec, 0x3a86ff, 0xfb5607];
const DOORC = [0x8338ec, 0xef476f, 0x06d6a0, 0x3a86ff, 0xfb5607, 0xffd166];

// ---------- helpers ----------
function textSprite(txt, col = '#ffffff', s = 1.5, w = 128) {
  const t = canvasTex(w, 128, g => { g.font = `700 ${w > 128 ? 80 : 100}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#1a2a4a'; g.strokeText(txt, w / 2, 70); g.fillStyle = col; g.fillText(txt, w / 2, 70); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); sp.scale.set(s * w / 128, s, 1); return sp;
}
function marco(face = 'happy') { return makeChar({ ...MARCO, face }); }
function pizzaBox(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 2.4, .4, 2.4, 0xf1e3c6, 0, 0, 0, .05);
  const t = canvasTex(256, 256, c => { c.fillStyle = '#f1e3c6'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#d62828'; c.beginPath(); c.arc(128, 128, 90, 0, 7); c.fill(); c.font = `700 56px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PIZZA', 128, 132); });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshStandardMaterial({ map: t })); top.rotation.x = -Math.PI / 2; top.position.y = .21; g.add(top);
  return g;
}
function holdBox(c, T, pb, up = false) { // pizza held in front (or above the head)
  if (up) { c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; c.g.updateMatrixWorld(true); const a = new THREE.Vector3(); c.armL.localToWorld(a.set(0, -2.1, 0)); const b = new THREE.Vector3(); c.armR.localToWorld(b.set(0, -2.1, 0)); pb.position.copy(a.add(b).multiplyScalar(.5)).add(new THREE.Vector3(0, .3, 0)); pb.rotation.set(0, c.g.rotation.y, 0); }
  else { c.armL.rotation.x = -1.4; c.armR.rotation.x = -1.4; c.g.updateMatrixWorld(true); const a = new THREE.Vector3(); c.armL.localToWorld(a.set(0, -1.6, 0)); const b = new THREE.Vector3(); c.armR.localToWorld(b.set(0, -1.6, 0)); pb.position.copy(a.add(b).multiplyScalar(.5)).add(new THREE.Vector3(0, .5, 0)); pb.rotation.set(0, c.g.rotation.y, 0); }
}
const portalTex = (c1, c2) => canvasTex(256, 512, g => { const grd = g.createRadialGradient(128, 256, 10, 128, 256, 300); grd.addColorStop(0, '#ffffff'); grd.addColorStop(.25, c1); grd.addColorStop(.7, c2); grd.addColorStop(1, '#1b0b3a'); g.fillStyle = grd; g.fillRect(0, 0, 256, 512); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 10; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(128, 256, 30 + i * 40, i, i + 2.2); g.stroke(); } });
function door(parent, x, z, col = 0x8338ec, ry = 0, pc = ['#ffd166', '#ef476f']) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, .6, 8.4, .9, 0xf4f4f4, -2.3, 4.2, 0, .1); box(g, .6, 8.4, .9, 0xf4f4f4, 2.3, 4.2, 0, .1); box(g, 5.2, .6, .9, 0xf4f4f4, 0, 8.4, 0, .1);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4, 8), new THREE.MeshBasicMaterial({ map: portalTex(pc[0], pc[1]) })); glow.position.set(0, 4, -.05); g.add(glow);
  const piv = new THREE.Group(); piv.position.set(-2, 0, .15); g.add(piv);
  box(piv, 4, 7.9, .3, col, 2, 3.95, 0, .08); box(piv, 3, 2.6, .1, 0xffffff, 2, 5.6, .17, .05).material = M(col, { emissive: 0xffffff, emissiveIntensity: .15 }); box(piv, .4, .4, .5, 0xffd166, 3.5, 3.8, .2, .15);
  const back = box(g, 4, 8, .1, 0x1b0b3a, 0, 4, -.3, .02);
  return { g, piv, glow, open(k, T = 0) { piv.rotation.y = -k * 1.9; glow.visible = k > .02; glow.rotation.z = Math.sin(T * 3) * .03; } };
}
function particles(scene, n, col, size = .2, seed = 3) { const r = rng(seed); const out = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 0), M(col, { emissive: col, emissiveIntensity: .3, flatShading: true })); m.userData = { a: r() * 6.3, b: r(), c: r() }; scene.add(m); out.push(m); } return out; }
function shark(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 7, 2.4, 2.4, 0x6c8aa0, 0, 0, 0, .7); box(g, 5.5, .9, 2.2, 0xf2f2f2, .6, -.85, 0, .4);
  const fin = box(g, 1.8, 2.2, .35, 0x6c8aa0, -.4, 1.8, 0, .15); fin.rotation.z = -.5;
  box(g, 1.6, .3, 1.6, 0x6c8aa0, .6, -.9, 1.5, .12).rotation.x = .5; box(g, 1.6, .3, 1.6, 0x6c8aa0, .6, -.9, -1.5, .12).rotation.x = -.5;
  const tail = new THREE.Group(); tail.position.x = -3.4; g.add(tail); const t1 = box(tail, .4, 2.6, .3, 0x6c8aa0, -.6, .9, 0, .12); t1.rotation.z = .5; const t2 = box(tail, .4, 1.8, .3, 0x6c8aa0, -.6, -.6, 0, .12); t2.rotation.z = -.5;
  [1.21, -1.21].forEach(z => { box(g, .4, .4, .1, 0x111111, 2.4, .45, z, .05); box(g, .15, .15, .05, 0xffffff, 2.45, .55, z * 1.04, .03); });
  const jaw = new THREE.Group(); jaw.position.set(1.6, -.6, 0); g.add(jaw); box(jaw, 2.2, .5, 2.1, 0x6c8aa0, 1, -.1, 0, .2); for (let i = 0; i < 5; i++) { box(jaw, .22, .4, .2, 0xffffff, 1.9, .25, -.8 + i * .4, .03); box(g, .22, .4, .2, 0xffffff, 3.35, -.5, -.8 + i * .4, .03); }
  const mouth = box(g, 1.4, .3, 1.8, 0x7a1f2b, 2.6, -.75, 0, .1);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  g.swim = (T, open = 0) => { tail.rotation.y = Math.sin(T * 6) * .35; jaw.rotation.z = -open * .7; };
  return g;
}
// lion
const lionFaceCache = {};
function lionFace(type) {
  if (lionFaceCache[type]) return lionFaceCache[type];
  const t = canvasTex(256, 256, g => {
    g.clearRect(0, 0, 256, 256); g.fillStyle = '#f6d08a'; g.beginPath(); g.ellipse(128, 175, 70, 50, 0, 0, 7); g.fill();
    const eye = (x) => { g.fillStyle = '#1b1b1b'; g.beginPath(); g.ellipse(x, 92, 14, type === 'roar' ? 10 : 18, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 4, 86, 5, 0, 7); g.fill(); };
    eye(82); eye(174);
    if (type === 'roar') { g.strokeStyle = '#1b1b1b'; g.lineWidth = 10; g.beginPath(); g.moveTo(56, 64); g.lineTo(104, 80); g.moveTo(200, 64); g.lineTo(152, 80); g.stroke(); }
    g.fillStyle = '#4a2a1a'; g.beginPath(); g.moveTo(104, 128); g.lineTo(152, 128); g.lineTo(128, 152); g.closePath(); g.fill();
    if (type === 'roar') { g.fillStyle = '#5a0f1a'; g.beginPath(); g.ellipse(128, 196, 46, 40, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; [[96, 166], [160, 166], [96, 226], [160, 226]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.lineTo(x, y + (y < 200 ? 20 : -20)); g.closePath(); g.fill(); }); }
    else { g.strokeStyle = '#4a2a1a'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(108, 158, 20, .2, Math.PI - .4); g.stroke(); g.beginPath(); g.arc(148, 158, 20, .4, Math.PI - .2); g.stroke(); if (type === 'happy') { g.fillStyle = '#ff6b8a'; g.beginPath(); g.ellipse(128, 192, 16, 20, 0, 0, 7); g.fill(); } }
  });
  lionFaceCache[type] = new THREE.MeshBasicMaterial({ map: t, transparent: true }); return lionFaceCache[type];
}
function lion(parent, opts = {}) {
  const g = new THREE.Group(); parent.add(g); const O = 0xe9a23b, MN = 0x9c4a1a;
  const body = new THREE.Group(); body.position.y = 3.2; g.add(body);
  box(body, 3, 2.6, 5.4, O, 0, 0, 0, .5);
  const head = new THREE.Group(); head.position.set(0, 1.4, 3.0); body.add(head);
  box(head, 4.2, 4.2, 1.6, MN, 0, 0, -.4, .6); box(head, 2.8, 2.6, 2.2, O, 0, 0, .5, .5);
  box(head, .8, .8, .5, O, -1.3, 1.6, .2, .2); box(head, .8, .8, .5, O, 1.3, 1.6, .2, .2);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), lionFace(opts.face ?? 'calm')); face.position.set(0, 0, 1.62); head.add(face);
  const legs = []; [[-1, 2], [1, 2], [-1, -2], [1, -2]].forEach(([x, z]) => { const p = new THREE.Group(); p.position.set(x, -1, z); body.add(p); box(p, 1, 2.6, 1, O, 0, -1.1, 0, .25); box(p, 1.1, .5, 1.3, 0xf6d08a, 0, -2.3, .15, .2); legs.push(p); });
  const tail = new THREE.Group(); tail.position.set(0, .6, -2.7); body.add(tail); box(tail, .35, .35, 3, O, 0, 0, -1.4, .15); box(tail, .7, .7, .7, MN, 0, 0, -3, .3);
  let napkin = null; if (opts.napkin) { napkin = box(head, 2.6, 1.6, .2, 0xffffff, 0, -2.1, 1.0, .1); const tri = box(head, .8, .5, .25, 0xffffff, 0, -1.2, 1.05, .05); }
  g.traverse(m => { if (m.isMesh && m !== face) { m.castShadow = true; } });
  return { g, body, head, legs, tail, setFace(f) { face.material = lionFace(f); },
    run(T, k = 1) { const s = Math.sin(T * 14); legs[0].rotation.x = s * .9 * k; legs[3].rotation.x = s * .9 * k; legs[1].rotation.x = -s * .9 * k; legs[2].rotation.x = -s * .9 * k; body.position.y = 3.2 + Math.abs(Math.cos(T * 14)) * .5 * k; body.rotation.x = Math.sin(T * 14) * .06 * k; tail.rotation.x = .3 + Math.sin(T * 10) * .4; },
    idle(T) { legs.forEach(l => l.rotation.x = 0); body.position.y = 3.2 + Math.sin(T * 2) * .05; body.rotation.x = 0; tail.rotation.y = Math.sin(T * 2) * .5; head.rotation.set(0, 0, 0); },
    roar(T) { this.idle(T); head.rotation.x = -.25 + Math.sin(T * 30) * .03; body.rotation.x = -.1; } };
}
function snowfall(scene, n = 120, seed = 4, area = 30, cy = 10) { const r = rng(seed); const out = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.12 + r() * .1, 0), M(0xffffff, { emissive: 0xffffff, emissiveIntensity: .5 })); m.userData = { x: (r() - .5) * area, y: r() * 20, z: (r() - .5) * area * .5, s: 2 + r() * 4 }; scene.add(m); out.push(m); } return (T, cx = 0, cz = 0, wind = 6) => out.forEach(m => { const u = m.userData; const y = ((u.y - T * u.s) % 20 + 20) % 20; m.position.set(cx + ((u.x + T * wind) % 30 + 30) % 30 - 15, cy - 6 + y, cz + u.z); }); }

// ---------- environments ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xa8e1ff, fog: o.fog ?? [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.ground ?? 0xcfe3a0, 1200); patch(scene, 0, 12, 1200, 9, 0x5f6673, .02);
  for (let i = -40; i < 40; i++) patch(scene, i * 6, 12, 2.6, .35, 0xffffff, .03);
  patch(scene, 0, 4.5, 1200, 6, 0xe3d9c6, .025);
  const cols = o.cols ?? COLS;
  for (let i = 0; i < 16; i++) building(scene, -96 + i * 12.5, -4, 11.5, 12 + (i * 5) % 10, 10, cols[(i + (o.seed ?? 0)) % cols.length]);
  if (o.front !== false) for (let i = 0; i < 12; i++) building(scene, -84 + i * 15, 46, 13, 12 + (i * 3) % 8, 10, cols[(i + 2) % cols.length]);
  const doors = [];
  if (o.doors !== false) for (let i = 0; i < 16; i++) { const d = door(scene, -96 + i * 12.5, 1.2, DOORC[(i + (o.seed ?? 0)) % DOORC.length], 0, [['#ffd166', '#ef476f'], ['#90e0ef', '#3a86ff'], ['#b5ff8a', '#06d6a0'], ['#ffb3c6', '#8338ec']][i % 4]); d.open(0); doors.push(d); }
  [-36, -11, 14, 39].forEach(x => tree(scene, x, 7.5, 0x8ac926, .75));
  return { sh, scene, doors };
}
function desert() {
  const sh = makeShell({ sky: 0xffd59e, fog: [90, 380], sun: 3.0, hemi: 1.2 }); const { scene } = sh;
  ground(scene, 0xf0c36a, 1200); const r = rng(2);
  for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(10 + r() * 14, 20, 10), M(0xe8b65a, { roughness: 1 })); d.scale.y = .25; d.position.set((r() - .5) * 200, 0, -30 - r() * 160); d.receiveShadow = true; scene.add(d); }
  const cactus = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); box(g, 1.2, 7, 1.2, 0x3a9e4f, 0, 3.5, 0, .4); box(g, 2.2, .9, .9, 0x3a9e4f, -1.2, 3.2, 0, .3); box(g, .9, 2.6, .9, 0x3a9e4f, -2, 4.3, 0, .3); box(g, 2, .9, .9, 0x3a9e4f, 1.1, 4.4, 0, .3); box(g, .9, 2, .9, 0x3a9e4f, 1.8, 5.2, 0, .3); };
  cactus(-9, -4); cactus(10, -8, 1.3); cactus(-20, -20, 1.5); cactus(22, -26, 1.2);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(18, 20, 4), M(0xdcae5c, { flatShading: true })); p.position.set(-60 + i * 50, 10, -150); p.rotation.y = Math.PI / 4; scene.add(p); }
  const sun = new THREE.Mesh(new THREE.SphereGeometry(10, 20, 14), M(0xffffff, { emissive: 0xfff2b0, emissiveIntensity: 1 })); sun.position.set(40, 70, -200); scene.add(sun);
  return { sh, scene };
}
function volcanoLand() {
  const sh = makeShell({ sky: 0xff8a5c, fog: [80, 300], sun: 2.2, hemi: 1.0 }); const { scene } = sh;
  ground(scene, 0x4a2c22, 1200);
  for (let i = 0; i < 6; i++) patch(scene, -30 + i * 13, -6 + (i % 2) * 8, 4, 30, 0xff5a1f, .03).material = M(0xff5a1f, { emissive: 0xff3a00, emissiveIntensity: .8 });
  const v = new THREE.Mesh(new THREE.CylinderGeometry(9, 40, 46, 9), M(0x5a3a2e, { flatShading: true })); v.position.set(0, 23, -70); v.castShadow = true; scene.add(v);
  const lav = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 1, 9), M(0xff6a00, { emissive: 0xff4a00, emissiveIntensity: 1 })); lav.position.set(0, 46.2, -70); scene.add(lav);
  const blobs = particles(scene, 40, 0xff7b00, 1.4, 6);
  const rocks = []; const r = rng(3); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5 + r() * 2, 0), M(0x3a2620, { flatShading: true })); m.position.set((r() - .5) * 50, 1, -10 - r() * 30); m.castShadow = true; scene.add(m); rocks.push(m); }
  const erupt = (T, k = 1) => blobs.forEach((m, i) => { const u = m.userData; const t = (T * .7 + u.b) % 1.6; m.position.set(Math.cos(u.a) * t * 22 * (.5 + u.c), 47 + t * 40 * k - 30 * t * t, -70 + Math.sin(u.a) * t * 14); m.visible = k > 0; });
  return { sh, scene, erupt };
}
function underwater() {
  const sh = makeShell({ sky: 0x1479b8, fog: [6, 70], sun: 1.6, hemi: 1.6 }); const { scene } = sh;
  ground(scene, 0xe6cf98, 400);
  const r = rng(5); for (let i = 0; i < 26; i++) { const h = 3 + r() * 6; const w = box(scene, .5, h, .5, pick([0x2a9d8f, 0x52b788, 0x40916c]), (r() - .5) * 50, h / 2, -6 - r() * 30, .2); w.userData.p = r() * 6; }
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1 + r() * 1.5, 0), M(pick([0xff8fab, 0xffb703, 0xf28482]), { flatShading: true })); m.position.set((r() - .5) * 40, .6, -4 - r() * 26); scene.add(m); }
  const bubbles = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.15 + r() * .2, 8, 6), new THREE.MeshStandardMaterial({ color: 0xdff6ff, transparent: true, opacity: .6, emissive: 0xffffff, emissiveIntensity: .2 })); m.userData = { x: (r() - .5) * 30, z: (r() - .5) * 20, s: 1 + r() * 3, o: r() * 30 }; scene.add(m); bubbles.push(m); }
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: 0x9fe7ff, transparent: true, opacity: .55, side: THREE.DoubleSide })); surf.rotation.x = Math.PI / 2; surf.position.y = 30; scene.add(surf);
  const bub = (T, cx = 0, cz = 0) => bubbles.forEach(m => { const u = m.userData; m.position.set(cx + u.x + Math.sin(T * 2 + u.o) * .3, (u.o + T * u.s) % 30, cz + u.z); });
  return { sh, scene, bub, surf };
}
function aquarium() { // tank seen from outside
  const sh = makeShell({ sky: 0x0b1d3a, fog: null, sun: 1.6, hemi: 1.5, shadowSize: 30 }); const { scene } = sh;
  room(scene, 60, 50, 30, 0x16325c, M(0x22304a, { roughness: .9 }));
  const water = new THREE.Mesh(new THREE.BoxGeometry(30, 16, 14), new THREE.MeshStandardMaterial({ color: 0x2fa8e0, transparent: true, opacity: .45, roughness: .1, emissive: 0x0a5a8a, emissiveIntensity: .4 })); water.position.set(0, 9, -6); scene.add(water);
  box(scene, 31, 1, 15, 0x9aa5b1, 0, .5, -6, .1); [[-15.2, 1.2], [15.2, 1.2]].forEach(([x]) => { box(scene, .5, 17, .5, 0xc0c8d0, x, 9, 1.2, .1); box(scene, .5, 17, .5, 0xc0c8d0, x, 9, -13.2, .1); }); box(scene, 31, .4, .5, 0xc0c8d0, 0, 17.2, 1.2, .1);
  for (let i = 0; i < 8; i++) { const h = 2 + (i % 3) * 1.5; box(scene, .5, h, .5, 0x2a9d8f, -12 + i * 3.4, 1 + h / 2, -10, .2); }
  const s = sign('SHARK TANK', 10, 2.4, '#ef476f', '#ffffff'); s.position.set(0, 21, -24.7); scene.add(s);
  const spl = particles(scene, 30, 0xdff6ff, .35, 9);
  return { sh, scene, water, spl };
}
function zooCage() {
  const sh = makeShell({ sky: 0xbde0fe, fog: [100, 400] }); const { scene } = sh;
  ground(scene, 0xd9b26f, 1200); patch(scene, 0, 0, 40, 30, 0xc9a25f, .02);
  [-30, -14, 18, 34].forEach(x => tree(scene, x, -24, 0x52b788, 1.1));
  const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(6, 0), M(0x9c8f7a, { flatShading: true })); rock.position.set(-10, 1, -10); rock.scale.y = .6; rock.castShadow = true; scene.add(rock);
  const bars = []; for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 14, 8), M(0x3a3f48, { metalness: .5, roughness: .4 })); b.position.set(-20 + i * 1.6, 7, 12); b.castShadow = true; scene.add(b); bars.push(b); }
  box(scene, 42, .6, .6, 0x3a3f48, 0, 14, 12, .1); box(scene, 42, .6, .6, 0x3a3f48, 0, 1, 12, .1);
  const s = sign('LION', 6, 1.8, '#f4a261', '#3a1d0a'); s.position.set(-14, 11, 12.4); scene.add(s);
  return { sh, scene, bars };
}
function mountain() {
  const sh = makeShell({ sky: 0x7cc6f7, fog: [120, 600], shadowSize: 20, hemi: 1.4 }); const { scene } = sh;
  const peak = new THREE.Mesh(new THREE.ConeGeometry(30, 60, 7), M(0x8d8f95, { flatShading: true })); peak.position.set(0, -30, 0); peak.receiveShadow = true; scene.add(peak);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(12.5, 25, 7), M(0xffffff, { flatShading: true })); cap.position.set(0, -12.2, 0); cap.receiveShadow = true; scene.add(cap);
  box(scene, 4, .4, 4, 0xffffff, 0, -.2, 0, .2);
  const r = rng(7); for (let i = 0; i < 9; i++) { const h = 40 + r() * 40; const p = new THREE.Mesh(new THREE.ConeGeometry(25 + r() * 15, h, 6), M(0x9aa0a8, { flatShading: true })); p.position.set((r() - .5) * 300, -60 + h / 2 - 20, -80 - r() * 150); scene.add(p); const c = new THREE.Mesh(new THREE.ConeGeometry(8, 14, 6), M(0xffffff, { flatShading: true })); c.position.set(p.position.x, p.position.y + h / 2 - 7, p.position.z); scene.add(c); }
  for (let i = 0; i < 12; i++) { const g = new THREE.Group(); g.position.set((r() - .5) * 160, -18 - r() * 8, -20 - r() * 100); scene.add(g); [[0, 0, 0, 5], [5, -1, 1, 3.5], [-5, -1, 0, 3.6]].forEach(([a, b, c, rr]) => { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(rr, 1), M(0xffffff, { flatShading: true, emissive: 0xffffff, emissiveIntensity: .25 })); k.position.set(a, b, c); g.add(k); }); }
  return { sh, scene };
}
function jungle() {
  const sh = makeShell({ sky: 0x9be7a8, fog: [30, 150], hemi: 1.3 }); const { scene } = sh;
  ground(scene, 0x3f8f3a, 800); const r = rng(8);
  for (let i = 0; i < 40; i++) { const x = (r() - .5) * 80, z = -5 - r() * 60; if (Math.abs(x) < 7 && z > -12) continue; tree(scene, x, z, pick([0x2d6a4f, 0x40916c, 0x52b788, 0x1b4332]), 1.2 + r() * .9); }
  for (let i = 0; i < 18; i++) { const l = box(scene, 3, .15, 1.2, 0x2d6a4f, (r() - .5) * 30, .8, 4 + r() * 8, .05); l.rotation.set(r() - .5, r() * 6, .5); }
  for (let i = 0; i < 10; i++) box(scene, .25, 14, .25, 0x2d6a4f, (r() - .5) * 40, 14, -4 - r() * 14, .05);
  const parrot = new THREE.Group(); scene.add(parrot); box(parrot, .8, 1.2, .7, 0xe63946, 0, 0, 0, .3); box(parrot, .6, .6, .6, 0xe63946, 0, .8, .1, .2); box(parrot, .3, .3, .4, 0xffd166, 0, .75, .5, .1); box(parrot, .2, 1.2, .9, 0x3a86ff, -.5, 0, -.1, .1); box(parrot, .2, 1.2, .9, 0x3a86ff, .5, 0, -.1, .1);
  return { sh, scene, parrot };
}
function kitchen() {
  const sh = makeShell({ sky: 0xfff6e0, fog: null, sun: 1.4, hemi: 1.5, shadowSize: 25 }); const { scene } = sh;
  room(scene, 30, 24, 12, 0xffe5b4, M(0xffffff, { map: (() => { const t = canvasTex(256, 256, g => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#e8e8e8' : '#ffffff'; g.fillRect(i * 32, j * 32, 32, 32); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); return t; })() }));
  box(scene, 14, 4, 3, 0x8ecae6, -4, 2, -10.5, .1); box(scene, 14.4, .4, 3.4, 0xf4f4f4, -4, 4.2, -10.5, .05);
  const fr = new THREE.Group(); fr.position.set(7, 0, -10); scene.add(fr); box(fr, 5, 10, 3.6, 0xf4f4f4, 0, 5, 0, .4);
  const inside = box(fr, 4.4, 9.4, .1, M(0xdff6ff, { emissive: 0xbfe9ff, emissiveIntensity: .8 }), 0, 5, 1.85, .02);
  const piv = new THREE.Group(); piv.position.set(-2.5, 0, 1.9); fr.add(piv); box(piv, 5, 9.6, .4, 0xe9ecef, 2.5, 5, 0, .3); box(piv, .3, 3, .4, 0x6c757d, 4.4, 6, .35, .1);
  return { sh, scene, fridge: fr, fpiv: piv };
}
function bathroom() {
  const sh = makeShell({ sky: 0xe0fbfc, fog: null, sun: 1.3, hemi: 1.5, shadowSize: 25 }); const { scene } = sh;
  room(scene, 26, 22, 12, 0xc2f0f7, M(0x9fd3e8, { roughness: .6 }));
  box(scene, 8, 2.6, 4, 0xffffff, -6, 1.3, -8, .8); box(scene, 2.4, 3.4, 2.4, 0xffffff, 6, 1.7, -9, .4); box(scene, 3, .6, 2, 0xffffff, 6, 3.6, -8.6, .2);
  box(scene, 4, 3, .2, M(0xcfefff, { emissive: 0xffffff, emissiveIntensity: .3 }), 0, 7, -10.8, .05);
  return { sh, scene };
}
function school() {
  const { sh, scene } = town({ seed: 3, doors: false, front: false });
  building(scene, 0, -4, 30, 16, 10, 0xe76f51); const s = sign('SCHOOL', 10, 2.2, '#264653', '#ffd166'); s.position.set(0, 13, 1.2); scene.add(s);
  const d = door(scene, 0, 1.2, 0x264653, 0, ['#b5ff8a', '#06d6a0']); d.open(0);
  return { sh, scene, d };
}
function doorstep() {
  const sh = makeShell({ sky: 0xffc9a8, fog: [80, 300], sun: 2.2, hemi: 1.3 }); const { scene } = sh;
  ground(scene, 0x8ac06a, 800); patch(scene, 0, 8, 6, 16, 0xd9cbb0, .03);
  building(scene, 0, -6, 24, 11, 10, 0xffd166); const roof = new THREE.Mesh(new THREE.ConeGeometry(17, 7, 4), M(0xc1121f, { flatShading: true })); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .55); roof.position.set(0, 14.8, -6); scene.add(roof);
  box(scene, 8, .6, 4, 0xbfb7a8, 0, .3, 1.2, .1);
  const d = door(scene, 0, -.9, 0x2a9d8f, 0, ['#fff3c4', '#f4a261']); d.glow.material = new THREE.MeshBasicMaterial({ color: 0x2a1a10 }); d.open(0);
  const bell = box(scene, .5, .7, .3, 0xffd166, 3.2, 4.2, -.4, .1);
  const sgn = sign('No. 7', 3, 1.2, '#ffffff', '#264653'); sgn.position.set(-3.6, 6.8, -.85); scene.add(sgn);
  tree(scene, -16, 4, 0xf4a261, 1); tree(scene, 16, 3, 0x8ac926, 1);
  return { sh, scene, d, bell };
}
function diner() { // inside the house: lion at the table
  const sh = makeShell({ sky: 0xffe8cc, fog: null, sun: 1.4, hemi: 1.5, shadowSize: 25 }); const { scene } = sh;
  room(scene, 30, 26, 12, 0xffd6a5, M(0xb5835a, { roughness: .9 }));
  box(scene, 10, .5, 6, 0xffffff, 0, 3.4, 2, .1); box(scene, 10.4, .2, 6.4, 0xe63946, 0, 3.7, 2, .05); [[-4.5, -.5], [4.5, -.5], [-4.5, 4.5], [4.5, 4.5]].forEach(([x, z]) => box(scene, .5, 3.2, .5, 0x6b4226, x, 1.6, z, .05));
  const fork = box(scene, .2, 2, .2, 0xcfd4da, -3, 4, 4.2, .05); const knife = box(scene, .2, 2, .2, 0xcfd4da, 3, 4, 4.2, .05);
  const pic = sign('HOME SWEET\nHOME', 6, 3, '#f4a261', '#ffffff'); pic.position.set(-8, 8, -12.8); scene.add(pic);
  return { sh, scene, fork, knife };
}
function clockSprite() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); sp.scale.set(6, 3, 1); let last = '';
  sp.set = (txt, col = '#ff3b3b') => { if (txt === last) return; last = txt; g.clearRect(0, 0, 256, 128); g.fillStyle = '#111'; g.beginPath(); g.roundRect(6, 6, 244, 116, 24); g.fill(); g.font = `700 84px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(txt, 128, 70); t.needsUpdate = true; };
  return sp;
}
function steam(scene, n = 10) { const out = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.4, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .6, flatShading: true })); scene.add(m); out.push(m); } return (T, p) => out.forEach((m, i) => { const u = (T * .8 + i / n) % 1; m.position.set(p.x + Math.sin(i * 3 + T * 2) * .6, p.y + u * 4, p.z + Math.cos(i * 2) * .4); m.scale.setScalar(.5 + u * 1.5); m.material.opacity = .6 * (1 - u); }); }
// poses
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.5 + Math.sin(T * 9) * .08; c.armR.rotation.z = .15; c.head.rotation.y = 0; }
function flailPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 16); c.armL.rotation.z = -2.2 - s * .5 * k; c.armR.rotation.z = 2.2 + s * .5 * k; c.legL.rotation.x = s * .7 * k; c.legR.rotation.x = -s * .7 * k; }
function swimPose(c, T) { resetPose(c); const s = Math.sin(T * 10); c.armL.rotation.x = -2.6 + s * .8; c.armR.rotation.x = -2.6 - s * .8; c.legL.rotation.x = s * .5; c.legR.rotation.x = -s * .5; }
function divePose(c) { resetPose(c); c.armL.rotation.x = -2.9; c.armR.rotation.x = -2.9; c.legL.rotation.x = .2; c.legR.rotation.x = .2; }
function walker(c, T, k = .6) { runPose(c, T * 8, k); }

// ======================= SHOTS =======================
// 1. HOOK: Marco falls into the shark tank, pizza held high
S(0, 2.4, () => {
  const A = aquarium(); const { sh, scene } = A; const camera = sh.camera;
  const m = marco('shock'); scene.add(m.g); const pb = pizzaBox(scene); const sk = shark(scene); sk.position.set(-2, 6, -6);
  return { ...sh, update(T) {
    const y = Math.max(13.2, 21 - T * 6); m.g.position.set(0, y - 5, -5); flailPose(m, T); holdBox(m, T, pb, true);
    sk.position.set(lerp(-5, -.5, seg(T, 0, 1.6)), 10 + Math.sin(T * 3) * .3, -6); sk.rotation.z = .35; sk.swim(T, .5 + .5 * Math.sin(T * 8));
    A.spl.forEach((p, i) => { const u = Math.max(0, T - 1.4); p.visible = u > 0; const a = p.userData.a; p.position.set(Math.cos(a) * u * 8, 17 + u * 10 * p.userData.b - 12 * u * u, -6 + Math.sin(a) * u * 4); });
    const k = easeOut(seg(T, 0, 2.4)); const cy = (y - 5 + 9) / 2 + 2.5; look(camera, lerp(4, 2, k), cy + 1, lerp(15, 12, k), 0, cy, -6, .08, T); sh.focus(0, 8, -6);
    return { popups: P(T, .05, 'SHARK TANK?!', '#ef476f', .13, true), punch: 0, speed: .5, vignette: .25 };
  } };
});
// 2. ...wait till you see who ordered it – mystery door
S(2.4, 5.0, () => {
  const D = doorstep(); const { sh, scene } = D; const camera = sh.camera;
  const pb = pizzaBox(scene); pb.position.set(0, .9, 3.2);
  const eyes = []; [-.7, .7].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), M(0xfff36b, { emissive: 0xfff36b, emissiveIntensity: 2 })); e.position.set(x, 5.2, -1.4); scene.add(e); eyes.push(e); });
  const q = textSprite('?', '#ffd166', 3, 128); scene.add(q);
  return { ...sh, update(T) {
    D.d.open(.25 * ease(seg(T, 2.6, 3.4)), T); eyes.forEach(e => e.visible = T > 3.4 && Math.sin(T * 5) > -.85); q.position.set(4, 9 + Math.sin(T * 3) * .3, 0);
    const k = ease(seg(T, 2.4, 5.0)); look(camera, lerp(-4, 0, k), lerp(5, 5.2, k), lerp(20, 13, k), 0, 4.8, -1, 0, T); sh.focus(0, 0, 0);
    return { popups: [...P(T, 2.45, 'WHO ORDERED IT?', '#ffffff', .13, true)], punch: T > 3.68 ? 3.68 : 2.4, vignette: .55 };
  } };
});
// 3. In a town where every door...
S(5.0, 6.52, () => {
  const { sh, scene, doors } = town({ seed: 1 }); const camera = sh.camera;
  const ppl = []; for (let i = 0; i < 5; i++) { const c = randomChar('happy', {}); c.g.position.set(-24 + i * 12.5, 0, 5); scene.add(c.g); ppl.push(c); }
  return { ...sh, update(T) {
    ppl.forEach((c, i) => walker(c, T + i, .5)); doors.forEach((d, i) => d.open(.4 + .4 * Math.sin(T * 3 + i), T));
    const k = ease(seg(T, 5.0, 6.52)); look(camera, lerp(-26, -8, k), 6, 26, lerp(-22, -4, k), 4, 1, 0, T); sh.focus(-10, 0, 4);
    return { popups: P(T, 5.05, 'EVERY DOOR...', '#ffffff', .13, true), punch: 5.0 };
  } };
});
// 4. ...leads to a random place (someone steps in, vanishes in a flash)
S(6.52, 8.55, () => {
  const { sh, scene, doors } = town({ seed: 2 }); const camera = sh.camera; const d = doors[8]; const dx = -96 + 8 * 12.5;
  const c = randomChar('grin', { shirt: 0x06d6a0, hair: 'curly' }); scene.add(c.g); c.g.rotation.y = Math.PI;
  return { ...sh, update(T) {
    d.open(ease(seg(T, 6.6, 7.0)), T); const w = seg(T, 6.9, 7.5); c.g.position.set(dx, 0, lerp(6, 0, w)); c.g.visible = T < 7.5; walker(c, T);
    const k = easeOut(seg(T, 6.52, 8.55)); look(camera, dx + lerp(6, 2, k), 5, lerp(22, 15, k), dx, 4.5, 1, 0, T); sh.focus(dx, 0, 2);
    return { popups: [...P(T, 7.2, 'RANDOM PLACE!', '#ffd166', .13, true)], punch: 7.5, flash: T > 7.5 ? .5 * Math.exp(-(T - 7.5) * 6) : 0, flashColor: '255,230,150' };
  } };
});
// 5. bathroom door
S(8.55, 10.0, () => {
  const { sh, scene } = bathroom(); const camera = sh.camera;
  const d = door(scene, 0, -10.4, 0xffffff, 0, ['#ffffff', '#90e0ef']); d.g.position.z = -10.6;
  const c = makeChar({ skin: SKINS.light, shirt: 0xffafcc, pants: 0xffafcc, hair: 'bald', face: 'happy', glasses: true }); scene.add(c.g); c.g.rotation.y = Math.PI;
  const towel = box(c.head, 1.5, .5, 1.5, 0xffffff, 0, 1.4, 0, .2);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, lerp(-4, -7.5, seg(T, 8.55, 9.4))); walker(c, T, .4); d.open(ease(seg(T, 9.2, 9.7)), T);
    const k = ease(seg(T, 8.55, 10.0)); look(camera, lerp(4, 2, k), 6, lerp(6, 3, k), 0, 5, -10, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 8.6, 'BATHROOM DOOR...', '#ffffff', .13, true), punch: 8.55 };
  } };
});
// 6. ...top of a mountain
S(10.0, 11.5, () => {
  const { sh, scene } = mountain(); const camera = sh.camera; const snow = snowfall(scene, 60, 2, 30, 6);
  const c = makeChar({ skin: SKINS.light, shirt: 0xffafcc, pants: 0xffafcc, hair: 'bald', face: 'shock', glasses: true }); scene.add(c.g); box(c.head, 1.5, .5, 1.5, 0xffffff, 0, 1.4, 0, .2);
  return { ...sh, update(T) {
    flailPose(c, T, .4); c.g.rotation.z = Math.sin(T * 20) * .03; snow(T, 0, 0, 8);
    const a = lerp(-.6, .5, ease(seg(T, 10.0, 11.5))); look(camera, Math.sin(a) * 18, 7, Math.cos(a) * 18, 0, 3, 0, .05, T); sh.focus(0, 0, 0);
    return { popups: P(T, 10.2, 'MOUNTAIN TOP!', '#90e0ef', .13, true), punch: 10.0, flash: .35 * Math.exp(-(T - 10.0) * 6) };
  } };
});
// 7. kids walk into school...
S(11.5, 12.82, () => {
  const { sh, scene, d } = school(); const camera = sh.camera; const kids = [];
  for (let i = 0; i < 4; i++) { const k = randomChar('happy', { shirt: pick([0xffd166, 0x3a86ff, 0xef476f, 0x06d6a0]) }); k.g.scale.setScalar(.65); k.g.rotation.y = Math.PI; scene.add(k.g); kids.push(k); }
  return { ...sh, update(T) {
    d.open(ease(seg(T, 11.6, 12.0)), T); kids.forEach((k, i) => { const z = lerp(9 + i * 2.2, -.5, seg(T, 11.5 + i * .12, 12.8 + i * .12)); k.g.position.set((i % 2 ? .9 : -.9), 0, z); k.g.visible = z > 0; walker(k, T + i, .7); });
    const k = ease(seg(T, 11.5, 12.82)); look(camera, lerp(-8, -5, k), 5, lerp(22, 20, k), 0, 5, 2, 0, T); sh.focus(0, 0, 3);
    return { popups: P(T, 11.55, 'SCHOOL...', '#ffffff', .13, true), punch: 11.5 };
  } };
});
// 8. ...jungle
S(12.82, 14.05, () => {
  const J = jungle(); const { sh, scene } = J; const camera = sh.camera; const kids = [];
  for (let i = 0; i < 4; i++) { const k = randomChar('shock', { shirt: [0xffd166, 0x3a86ff, 0xef476f, 0x06d6a0][i] }); k.g.scale.setScalar(.65); k.g.position.set(-3 + i * 2, 0, 2 + (i % 2)); scene.add(k.g); kids.push(k); }
  return { ...sh, update(T) {
    kids.forEach((k, i) => flailPose(k, T + i, .6)); J.parrot.position.set(lerp(-14, 14, seg(T, 12.82, 14.05)), 7 + Math.sin(T * 6) * .6, 0);
    const k = easeOut(seg(T, 12.82, 14.05)); look(camera, lerp(2, 0, k), 4, lerp(16, 12, k), 0, 2.5, 0, .03, T); sh.focus(0, 0, 0);
    return { popups: P(T, 13.32, 'JUNGLE!', '#b5ff8a', .13, true), punch: 13.32, flash: .35 * Math.exp(-(T - 12.82) * 6) };
  } };
});
// 9. open the fridge...
S(14.05, 15.3, () => {
  const K = kitchen(); const { sh, scene } = K; const camera = sh.camera;
  const c = randomChar('happy', { shirt: 0xf78c6b, hair: 'long', hairColor: 0x111111 }); c.g.position.set(1.2, 0, -5.5); c.g.rotation.y = Math.PI * .8; scene.add(c.g);
  return { ...sh, update(T) {
    idlePose(c, T); c.armR.rotation.x = -1.2; K.fpiv.rotation.y = -1.6 * ease(seg(T, 14.6, 15.2));
    const k = ease(seg(T, 14.05, 15.3)); look(camera, lerp(-3.5, -2.5, k), 7, lerp(7, 5.5, k), 4.5, 5, -8, 0, T); sh.focus(6, 0, -8);
    return { popups: P(T, 14.1, 'THE FRIDGE...', '#ffffff', .13, true), punch: 14.05 };
  } };
});
// 10. ...snowstorm blows out
S(15.3, 16.62, () => {
  const K = kitchen(); const { sh, scene } = K; const camera = sh.camera; K.fpiv.rotation.y = -1.6;
  const c = randomChar('shock', { shirt: 0xf78c6b, hair: 'long', hairColor: 0x111111 }); c.g.position.set(1.2, 0, -5.5); c.g.rotation.y = Math.PI * .8; scene.add(c.g);
  const ice = box(scene, 4.2, 9, 4, M(0xcfefff, { transparent: true, opacity: .45 }), 1.2, 4.4, -5.5, .4);
  const flakes = particles(scene, 110, 0xffffff, .22, 11);
  return { ...sh, update(T) {
    flailPose(c, T, .3); c.g.rotation.z = -.2 * seg(T, 15.3, 16); ice.visible = T > 16.0; c.setFace('shock');
    flakes.forEach(m => { const u = m.userData; const t = ((T - 15.3) * 1.4 + u.b) % 1; m.position.set(7 + (u.c - .5) * 4 - t * 14, 1 + u.b * 9 + Math.sin(T * 8 + u.a) * .5, -8 + t * 12 + (u.a - 3) * .5); });
    look(camera, -6, 6, 8, 4, 4.5, -6, .12, T); sh.focus(4, 0, -6);
    return { popups: P(T, 15.33, 'SNOWSTORM!', '#90e0ef', .13, true), punch: 15.33, speed: .5, flash: T > 16 ? .3 * Math.exp(-(T - 16) * 6) : 0, flashColor: '200,240,255' };
  } };
});
// 11. nobody knows where they'll end up – people popping out of doors
S(16.62, 18.5, () => {
  const { sh, scene, doors } = town({ seed: 4 }); const camera = sh.camera; const r = rng(4); const ppl = [];
  for (let i = 4; i < 12; i++) for (let j = 0; j < 2; j++) { const c = randomChar('shock', {}); c.i = i; c.ph = j * .5 + r() * .4; scene.add(c.g); ppl.push(c); }
  return { ...sh, update(T) {
    doors.forEach(d => d.open(1, T)); ppl.forEach(c => { const u = ((T - 16.62 + c.ph) % 1.0) / 1.0; const x = -96 + c.i * 12.5; c.g.position.set(x, Math.sin(u * Math.PI) * 6, lerp(.5, 9, u)); c.g.rotation.x = u * 4; flailPose(c, T + c.ph); });
    const k = ease(seg(T, 16.62, 18.5)); look(camera, lerp(-26, -12, k), 7, 24, lerp(-22, -8, k), 4.5, 3, .03, T); sh.focus(-25, 0, 4);
    return { popups: P(T, 16.64, 'NOBODY KNOWS!', '#ffd166', .13, true), punch: 17.6, speed: .3 };
  } };
});
// 12. CTA comment
S(18.5, 21.4, () => {
  const { sh, scene, doors } = town({ seed: 5 }); const camera = sh.camera; const d = doors[8]; const dx = 4;
  const c = randomChar('grin', { shirt: 0xfb5607, hair: 'spiky', hairColor: 0x111111 }); c.g.position.set(dx, 0, 5); scene.add(c.g);
  return { ...sh, update(T) {
    pointPose(c, T); d.open(1, T);
    if (T < 20.0) { const u = seg(T, 18.5, 20.0); look(camera, dx + lerp(2.4, 1.4, u), 5.6, lerp(21, 19, u), dx, 5.2, 4); } else { const u = seg(T, 20.0, 21.4); look(camera, dx - lerp(3, 2.2, u), 5.2, lerp(19, 18, u), dx, 5.0, 4); }
    sh.focus(dx, 0, 4);
    return { popups: P(T, 18.52, 'WOULD YOU?', '#ffffff', .13, true), cta: { kind: 'comment', t0: 18.56, text: 'COMMENT "DOOR"', sub: 'would you open one?' }, punch: 20.0 };
  } };
});
// 13. Meet Marco
S(21.4, 22.45, () => {
  const { sh, scene } = town({ seed: 6 }); const camera = sh.camera;
  const m = marco('grin'); m.g.position.set(0, 0, 6); scene.add(m.g); const pb = pizzaBox(scene);
  return { ...sh, update(T) {
    idlePose(m, T, .3); holdBox(m, T, pb);
    const u = easeOut(seg(T, 21.4, 22.45)); look(camera, lerp(3, 1.4, u), 5.6, lerp(16, 12, u), 0, 5.4, 6); sh.focus(0, 0, 6);
    return { popups: P(T, 21.45, 'MEET MARCO', '#ef476f', .13, true), punch: 21.4 };
  } };
});
// 14. the only pizza guy in town (on his scooter)
S(22.45, 24.12, () => {
  const { sh, scene } = town({ seed: 7 }); const camera = sh.camera;
  const sc = new THREE.Group(); scene.add(sc); box(sc, 4.4, .6, 1.2, 0xd62828, 0, 1.4, 0, .2); box(sc, .4, 3, .4, 0x3a3f48, 2, 2.6, 0, .1); box(sc, 1.8, 1.6, 1.8, 0xd62828, -1.8, 2.6, 0, .2);
  [-1.6, 1.8].forEach(x => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, .5, 14), M(0x1a1a1a)); w.rotation.x = Math.PI / 2; w.position.set(x, .8, 0); sc.add(w); });
  const m = marco('grin'); sc.add(m.g); m.g.position.set(-.2, 0, 0); m.g.rotation.y = Math.PI / 2;
  const tag = sign('PIZZA', 1.6, .8, '#ffffff', '#d62828'); tag.position.set(-1.8, 2.7, .95); sc.add(tag);
  return { ...sh, update(T) {
    const x = lerp(-30, 12, seg(T, 22.45, 24.12)); sc.position.set(x, 0, 12); resetPose(m); m.hips.position.y = 1.5; m.legL.rotation.x = -1.3; m.legR.rotation.x = -1.3; m.armL.rotation.x = -1.4; m.armR.rotation.x = -1.4;
    look(camera, x + 6, 4, 26, x, 3.5, 12, .02, T); sh.focus(x, 0, 12);
    return { popups: P(T, 22.48, 'ONLY PIZZA GUY', '#ffd166', .13, true), punch: 22.45, speed: .4 };
  } };
});
// 15. ten minutes!
S(24.12, 25.65, () => {
  const { sh, scene } = town({ seed: 8 }); const camera = sh.camera; const cl = clockSprite(); scene.add(cl);
  const m = marco('shock'); m.g.position.set(0, 0, 6); scene.add(m.g); const pb = pizzaBox(scene);
  return { ...sh, update(T) {
    idlePose(m, T, .3); holdBox(m, T, pb); cl.position.set(0, 7.9 + Math.sin(T * 8) * .1, 7); const s = Math.max(0, 600 - Math.floor((T - 24.6) * 3)); cl.set(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
    const u = easeOut(seg(T, 24.12, 24.6)); look(camera, 0, 6.5, lerp(20, 16, u), 0, 5.6, 6, .04, T); sh.focus(0, 0, 6);
    return { popups: P(T, 24.6, '10 MINUTES!', '#ef476f', .13, true), punch: 24.6 };
  } };
});
// 16. one hot pizza – runs to the first door
S(25.65, 27.2, () => {
  const { sh, scene, doors } = town({ seed: 9 }); const camera = sh.camera; const d = doors[8]; const dx = 4;
  const m = marco('determined'); scene.add(m.g); const pb = pizzaBox(scene); const st = steam(scene, 8); m.g.rotation.y = Math.PI * .8;
  return { ...sh, update(T) {
    const k = seg(T, 25.65, 27.2); m.g.position.set(lerp(dx + 12, dx + .5, k), 0, lerp(9, 2, k)); runPose(m, T * 12); holdBox(m, T, pb); st(T, pb.position); d.open(ease(seg(T, 26.6, 27.0)), T);
    look(camera, dx + 14, 6, 20, lerp(dx + 10, dx, k), 4, 3, .03, T); sh.focus(dx + 6, 0, 4);
    return { popups: P(T, 26.0, 'HOT PIZZA!', '#ff8c42', .13, true), punch: 26.44, speed: .3 };
  } };
});
// 17. first door: desert
S(27.2, 29.15, () => {
  const { sh, scene } = desert(); const camera = sh.camera;
  const dr = door(scene, 0, -2, 0x8338ec, 0, ['#b5ff8a', '#3a86ff']);
  const m = marco('tired'); scene.add(m.g); const pb = pizzaBox(scene); const st = steam(scene, 8);
  return { ...sh, update(T) {
    dr.open(1, T); const k = seg(T, 27.2, 28.0); m.g.position.set(0, 0, lerp(-1, 4, easeOut(k))); if (T < 28) runPose(m, T * 10, .7); else { idlePose(m, T); m.head.rotation.y = Math.sin(T * 3) * .5; } holdBox(m, T, pb); st(T, pb.position);
    const u = ease(seg(T, 27.2, 29.15)); look(camera, lerp(8, -6, u), 5, 18, 0, 4.5, 2, 0, T); sh.focus(0, 0, 2);
    return { popups: [...P(T, 27.25, 'DOOR #1', '#ffffff', .13, true, .9), ...P(T, 28.16, 'DESERT!', '#ffb703', .13, true)], punch: T > 28.16 ? 28.16 : 27.2, flash: .4 * Math.exp(-(T - 27.2) * 6), flashColor: '255,220,140' };
  } };
});
// 18. second door: volcano
S(29.15, 30.62, () => {
  const V = volcanoLand(); const { sh, scene } = V; const camera = sh.camera;
  const dr = door(scene, 0, -2, 0xef476f, 0, ['#ffd166', '#ff5a1f']);
  const m = marco('shock'); scene.add(m.g); const pb = pizzaBox(scene);
  return { ...sh, update(T) {
    dr.open(1, T); m.g.position.set(0, 0, lerp(-1, 4, easeOut(seg(T, 29.15, 29.8)))); flailPose(m, T, .3); holdBox(m, T, pb, true); V.erupt(T, 1);
    const u = ease(seg(T, 29.15, 30.62)); look(camera, lerp(-6, 4, u), 4, 16, 0, lerp(5, 14, u), -20, .05, T); sh.focus(0, 0, 0);
    return { popups: P(T, 29.2, 'DOOR #2', '#ffffff', .13, true), punch: 29.15, flash: .4 * Math.exp(-(T - 29.15) * 6), flashColor: '255,140,80' };
  } };
});
S(30.62, 31.65, () => {
  const V = volcanoLand(); const { sh, scene } = V; const camera = sh.camera;
  return { ...sh, update(T) {
    V.erupt(T * 1.6, 1.4); look(camera, 0, 20, 30, 0, 40, -70, .25 * Math.exp(-(T - 30.68) * 2), T); sh.focus(0, 20, -50);
    return { popups: P(T, 30.68, 'VOLCANO!', '#ff5a1f', .13, true), punch: 30.68, flash: .25 * Math.exp(-(T - 30.68) * 5), flashColor: '255,90,30', speed: .4 };
  } };
});
// 19. the cheese is melting
S(31.65, 33.32, () => {
  const V = volcanoLand(); const { sh, scene } = V; const camera = sh.camera;
  const m = marco('shock'); m.g.position.set(0, 0, 4); scene.add(m.g); const pb = pizzaBox(scene); const st = steam(scene, 12);
  const drip = []; for (let i = 0; i < 6; i++) { const d = box(scene, .25, .8, .25, 0xffd166, 0, 0, 0, .1); drip.push(d); }
  return { ...sh, update(T) {
    resetPose(m); m.hips.position.y = 2 + Math.abs(Math.sin(T * 12)) * .3; m.legL.rotation.x = Math.sin(T * 12) * .5; m.legR.rotation.x = -Math.sin(T * 12) * .5; holdBox(m, T, pb); st(T, pb.position); V.erupt(T, 1);
    drip.forEach((d, i) => { const u = (T * 1.2 + i / 6) % 1; d.position.set(pb.position.x - 1 + i * .4, pb.position.y - .2 - u * 1.5, pb.position.z + 1.1); d.scale.y = .5 + u; });
    const u = easeOut(seg(T, 31.65, 32.1)); look(camera, 1, 6, lerp(13, 9, u), 0, 5.2, 4, .04, T); sh.focus(0, 0, 4);
    return { popups: P(T, 31.84, 'CHEESE MELTING!', '#ffd166', .13, true), punch: 31.84, vignette: .2, flashColor: '255,120,40', flash: .08 + .04 * Math.sin(T * 10) };
  } };
});
// 20. third door: the shark tank (from above)
S(33.32, 35.58, () => {
  const A = aquarium(); const { sh, scene } = A; const camera = sh.camera;
  const dr = door(scene, 0, -6, 0x06d6a0, 0, ['#90e0ef', '#3a86ff']); dr.g.position.y = 24; dr.g.rotation.x = Math.PI / 2; dr.g.scale.setScalar(.8);
  const m = marco('shock'); scene.add(m.g); const pb = pizzaBox(scene); const sk = shark(scene);
  return { ...sh, update(T) {
    dr.open(1, T); const u = Math.max(0, T - 33.6); const y = Math.max(9, 22 - 10 * u * u - 2 * u); m.g.position.set(0, y - 2, -6); flailPose(m, T); holdBox(m, T, pb, true);
    sk.position.set(lerp(-14, -2, seg(T, 33.6, 35.4)), 6, -6); sk.swim(T, seg(T, 34.4, 35) * (.6 + .4 * Math.sin(T * 9)));
    A.spl.forEach(p => { const v = Math.max(0, T - 34.4); p.visible = v > 0 && v < 1.2; const a = p.userData.a; p.position.set(Math.cos(a) * v * 8, 17 + v * 9 * p.userData.b - 12 * v * v, -6 + Math.sin(a) * v * 4); });
    const k = ease(seg(T, 33.32, 35.58)); look(camera, lerp(-6, 6, k), lerp(20, 14, k), 26, 0, lerp(18, 11, k), -6, .05, T); sh.focus(0, 8, -6);
    return { popups: [...P(T, 33.36, 'DOOR #3', '#ffffff', .13, true, 1.0), ...P(T, 34.4, 'THE SHARK TANK!', '#3a86ff', .13, true)], punch: T > 34.4 ? 34.4 : 33.32, flash: T > 34.4 ? .3 * Math.exp(-(T - 34.4) * 6) : 0, flashColor: '160,220,255' };
  } };
});
// 21. underwater: swims up and jumps out
S(35.58, 37.15, () => {
  const U = underwater(); const { sh, scene } = U; const camera = sh.camera;
  const m = marco('shock'); scene.add(m.g); const pb = pizzaBox(scene); const sk = shark(scene);
  return { ...sh, update(T) {
    const t = T - 35.58; const y = 6 + t * 12 + t * t * 4; m.g.position.set(0, y, 0); swimPose(m, T); holdBox(m, T, pb, true); U.bub(T, 0, 0);
    sk.position.set(-5 + t * 3, y - 7, -1); sk.rotation.z = .5; sk.swim(T, .5 + .5 * Math.sin(T * 10));
    look(camera, 10, y - 2, 16, 0, y + 2, 0, .05, T); sh.focus(0, y, 0);
    return { popups: [...P(T, 35.76, 'SWIM!', '#90e0ef', .13, true, .7), ...P(T, 36.48, 'JUMP!', '#ffffff', .13, true)], punch: T > 36.48 ? 36.48 : 35.58, speed: .4, vignette: .3 };
  } };
});
// 22. crashes into the lion's cage
S(37.15, 39.38, () => {
  const Z = zooCage(); const { sh, scene } = Z; const camera = sh.camera;
  const m = marco('shock'); scene.add(m.g); const pb = pizzaBox(scene); const L = lion(scene, { face: 'calm' }); L.g.position.set(-6, 0, -2); L.g.rotation.y = .7;
  const drops = particles(scene, 20, 0x90e0ef, .2, 3);
  return { ...sh, update(T) {
    const u = seg(T, 37.15, 37.75); const x = lerp(14, 2, u); const y = u < 1 ? 14 * Math.sin(u * Math.PI * .5) * (1 - u) + (1 - u) * 6 : 0; m.g.position.set(x, Math.max(0, y), 4);
    if (u < 1) { flailPose(m, T); m.g.rotation.z = u * 3; } else { resetPose(m); m.g.rotation.z = 0; m.hips.position.y = 1.2; m.legL.rotation.x = -1.4; m.legR.rotation.x = -1.4; m.armL.rotation.z = -.6; m.armR.rotation.z = .6; }
    holdBox(m, T, pb, true); L.idle(T); L.head.rotation.y = T > 38.3 ? .6 : 0; L.setFace(T > 38.3 ? 'roar' : 'calm');
    drops.forEach(d => { const v = Math.max(0, T - 37.75); d.visible = v > 0 && v < .8; d.position.set(2 + Math.cos(d.userData.a) * v * 6, 1 + v * 6 * d.userData.b - 9 * v * v, 4 + Math.sin(d.userData.a) * v * 3); });
    const k = ease(seg(T, 37.15, 39.38)); look(camera, lerp(10, 4, k), 6, 26, lerp(6, -1, k), 3.5, 2, T > 37.75 && T < 38.2 ? .3 : .02, T); sh.focus(0, 0, 2);
    return { popups: [...P(T, 37.2, 'CRASH!', '#ffffff', .13, true, 1.1), ...P(T, 38.32, "LION'S CAGE!", '#f4a261', .13, true)], punch: T > 38.32 ? 38.32 : 37.75 };
  } };
});
// 23. ROAR
S(39.38, 40.45, () => {
  const Z = zooCage(); const { sh, scene } = Z; const camera = sh.camera; const L = lion(scene, { face: 'roar' }); L.g.position.set(0, 0, 0);
  const rings = []; for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .1, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); scene.add(r); rings.push(r); }
  return { ...sh, update(T) {
    L.roar(T); rings.forEach((r, i) => { const u = (T * 2.4 + i / 4) % 1; r.position.set(0, 4.8, 6); r.scale.setScalar(.6 + u * 5); r.material.opacity = .8 * (1 - u); });
    look(camera, 0, 5.2, lerp(16, 12, easeOut(seg(T, 39.38, 39.8))), 0, 4.8, 3, .25, T); sh.focus(0, 0, 0);
    return { popups: P(T, 39.84, 'ROAAAR!', '#ef476f', .13, true), punch: 39.84, flash: .2 * Math.exp(-(T - 39.84) * 6), flashColor: '255,120,60' };
  } };
});
// 24. ...and chases him
S(40.45, 41.6, () => {
  const Z = zooCage(); const { sh, scene } = Z; const camera = sh.camera; Z.bars.forEach(b => b.visible = false);
  const m = marco('shock'); scene.add(m.g); const pb = pizzaBox(scene); const L = lion(scene, { face: 'roar' });
  m.g.rotation.y = Math.PI / 2; L.g.rotation.y = Math.PI / 2;
  return { ...sh, update(T) {
    const t = T - 40.45; const x = -4 + t * 16; m.g.position.set(x, 0, 4); runPose(m, T * 15); holdBox(m, T, pb, true); L.g.position.set(x - 8 + t * 1.5, 0, 4); L.run(T);
    look(camera, x + 2, 5, 20, x - 2, 3.5, 4, .05, T); sh.focus(x, 0, 4);
    return { popups: P(T, 40.48, 'RUN!!!', '#ffd166', .13, true), punch: 40.45, speed: .7 };
  } };
});
// 25. CTA follow – chase toward the camera
S(41.6, 44.38, () => {
  const { sh, scene } = town({ seed: 10 }); const camera = sh.camera;
  const m = marco('shock'); scene.add(m.g); const pb = pizzaBox(scene); const L = lion(scene, { face: 'roar' });
  return { ...sh, update(T) {
    const t = T - 41.6; const x = -40 + t * 14; m.g.position.set(x, 0, 8); m.g.rotation.y = Math.PI / 2 - .5; runPose(m, T * 15); holdBox(m, T, pb, true); L.g.position.set(x - 7, 0, 8.5); L.g.rotation.y = Math.PI / 2 - .3; L.run(T);
    look(camera, x + 12, 5, 22, x - 1, 4, 8, .04, T); sh.focus(x, 0, 8);
    return { popups: P(T, 41.62, 'CHASE!', '#ef476f', .13, true, 1.0), cta: { kind: 'follow', t0: 41.64, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, speed: .5 };
  } };
});
// 26. door after door (environment flicker)
S(44.38, 46.2, () => {
  const { sh, scene, doors } = town({ seed: 11 }); const camera = sh.camera;
  const m = marco('shock'); scene.add(m.g); const pb = pizzaBox(scene); const L = lion(scene, { face: 'roar' });
  const skies = [0xa8e1ff, 0xffd59e, 0xff8a5c, 0x9be7a8, 0x1479b8, 0xe0fbfc];
  return { ...sh, update(T) {
    const t = T - 44.38; const x = -60 + t * 22; m.g.position.set(x, 0, 4); m.g.rotation.y = Math.PI / 2; runPose(m, T * 16); holdBox(m, T, pb, true); L.g.position.set(x - 7, 0, 4.5); L.g.rotation.y = Math.PI / 2; L.run(T);
    doors.forEach((d, i) => { const dx = -96 + i * 12.5; d.open(Math.abs(dx - x) < 6 ? 1 : 0, T); });
    const ph = Math.floor(t / .3); scene.background.setHex(skies[ph % skies.length]); if (scene.fog) scene.fog.color.setHex(skies[ph % skies.length]);
    look(camera, x + 4, 6, 20, x, 4, 3, .05, T); sh.focus(x, 0, 4);
    return { popups: [...P(T, 44.42, 'SLAM!', '#ffffff', .13, true, .8), ...P(T, 45.44, 'DOOR AFTER DOOR!', '#ffd166', .13, true)], punch: T > 45.44 ? 45.44 : 44.38, speed: .6, flash: (t % .3) < .06 ? .25 : 0 };
  } };
});
// 27. montage: desert, snow, jungle – lion always behind
function chaseIn(t0, t1, envFn, pop, col) {
  S(t0, t1, () => {
    const E = envFn(); const { sh, scene } = E; const camera = sh.camera; const snow = E.snow ? snowfall(scene, 80, 3, 40, 6) : null;
    const m = marco('shock'); scene.add(m.g); const pb = pizzaBox(scene); const L = lion(scene, { face: 'roar' });
    return { ...sh, update(T) {
      const t = T - t0; const z = -10 + t * 14; m.g.position.set(0, 0, z); runPose(m, T * 16); holdBox(m, T, pb, true); L.g.position.set(.5, 0, z - 6.5); L.run(T); if (snow) snow(T, 0, z, 10);
      look(camera, 4, 5, z + 12, 0, 4, z - 3, .06, T); sh.focus(0, 0, z);
      return { popups: P(T, t0 + .03, pop, col, .13, true), punch: t0, speed: .6 };
    } };
  });
}
chaseIn(46.2, 47.0, desert, 'DESERT!', '#ffb703');
chaseIn(47.0, 47.62, () => { const sh = makeShell({ sky: 0xdff3ff, fog: [60, 300] }); ground(sh.scene, 0xffffff, 1200); const r = rng(5); for (let i = 0; i < 24; i++) { const x = (r() - .5) * 60; if (Math.abs(x) < 6) continue; tree(sh.scene, x, -40 + r() * 50, 0xeef6ff, 1 + r() * .5); } return { sh, scene: sh.scene, snow: true }; }, 'SNOW!', '#90e0ef');
chaseIn(47.62, 48.5, jungle, 'JUNGLE!', '#b5ff8a');
// 28. always right behind him – close
S(48.5, 49.62, () => {
  const { sh, scene } = jungle(); const camera = sh.camera;
  const m = marco('shock'); scene.add(m.g); const pb = pizzaBox(scene); const L = lion(scene, { face: 'roar' });
  return { ...sh, update(T) {
    const t = T - 48.5; const z = t * 14; m.g.position.set(0, 0, z); runPose(m, T * 16); holdBox(m, T, pb, true); L.g.position.set(-.5, 0, z - 4.5); L.run(T);
    m.head.rotation.y = 2.4; look(camera, -10, 6, z + 6, 0, 4, z - 2, .08, T); sh.focus(0, 0, z);
    return { popups: P(T, 48.56, 'RIGHT BEHIND HIM!', '#ef476f', .13, true), punch: 48.5, speed: .5, vignette: .3 };
  } };
});
// 29. one last door...
S(49.62, 51.1, () => {
  const { sh, scene } = desert(); const camera = sh.camera; const dr = door(scene, 0, 0, 0xffd166, 0, ['#ffffff', '#ffafcc']);
  const m = marco('determined'); scene.add(m.g); m.g.rotation.y = Math.PI; const pb = pizzaBox(scene); const L = lion(scene, { face: 'roar' }); L.g.rotation.y = Math.PI;
  return { ...sh, update(T) {
    const k = seg(T, 49.62, 51.1); dr.open(ease(seg(T, 50.1, 50.6)), T); const z = lerp(16, 2.5, k); m.g.position.set(0, 0, z); runPose(m, T * 15); holdBox(m, T, pb, true); L.g.position.set(0, 0, z + 9); L.run(T);
    look(camera, 34, 7, 7, 0, 4, 7, .03, T); sh.focus(0, 0, z);
    return { popups: P(T, 49.68, 'ONE LAST DOOR...', '#ffd166', .13, true), punch: 50.4, vignette: .35 };
  } };
});
// 30. dives through (slow-mo)
S(51.1, 52.3, () => {
  const { sh, scene } = desert(); const camera = sh.camera; const dr = door(scene, 0, 0, 0xffd166, 0, ['#ffffff', '#ffafcc']); dr.open(1);
  const m = marco('determined'); scene.add(m.g); m.g.rotation.y = Math.PI; const pb = pizzaBox(scene);
  return { ...sh, update(T) {
    const k = seg(T, 51.1, 52.3); divePose(m); m.g.rotation.x = -1.4; m.g.position.set(0, 3 + Math.sin(k * Math.PI) * 1.5, lerp(6, -1, k)); holdBox(m, T, pb, true); dr.open(1, T);
    look(camera, 9, 6, 13, 0, 4.5, 1, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 51.12, 'DIVE!', '#ffffff', .13, true), punch: 51.1, flash: T > 52.0 ? (T - 52.0) * 2.5 : 0 };
  } };
});
// 31. lands on the doorstep – just in time
S(52.3, 54.1, () => {
  const D = doorstep(); const { sh, scene } = D; const camera = sh.camera; const cl = clockSprite(); scene.add(cl);
  const m = marco('grin'); scene.add(m.g); m.g.rotation.y = Math.PI; const pb = pizzaBox(scene);
  return { ...sh, update(T) {
    const k = seg(T, 52.3, 52.7); m.g.position.set(0, lerp(4, 0, easeIn(k)), lerp(10, 5, k)); if (k < 1) { divePose(m); m.g.rotation.x = -1.2 * (1 - k); } else { m.g.rotation.x = 0; idlePose(m, T, .3); } holdBox(m, T, pb, k >= 1 && T > 53.1);
    cl.position.set(2.2, 9.2, 3); cl.set(T > 53.36 ? '0:01' : '0:02', '#06d6a0');
    const u = ease(seg(T, 52.3, 54.1)); look(camera, lerp(-6, -3, u), 5, lerp(22, 19, u), 0, 5, 3, k < 1 ? 0 : .02, T); sh.focus(0, 0, 3);
    return { popups: [...P(T, 52.36, 'DOORSTEP!', '#06d6a0', .13, true, 1.0), ...P(T, 53.36, 'JUST IN TIME!', '#ffd166', .13, true)], punch: T > 53.36 ? 53.36 : 52.7, flash: .5 * Math.exp(-(T - 52.3) * 5) };
  } };
});
// 32. rings the bell
S(54.1, 55.15, () => {
  const D = doorstep(); const { sh, scene } = D; const camera = sh.camera;
  const m = marco('happy'); m.g.position.set(1.5, 0, 3); m.g.rotation.y = Math.PI * .85; scene.add(m.g); const dd = textSprite('DING DONG!', '#ffd166', 1.0, 384); scene.add(dd);
  return { ...sh, update(T) {
    idlePose(m, T, .2); m.armR.rotation.x = -1.6; m.armR.rotation.z = -.3; dd.position.set(3.2, 7.4, 0); dd.visible = T > 54.5;
    look(camera, 10, 5.5, 9, 2.4, 4.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 54.24, 'RING!', '#ffffff', .13, true), punch: 54.5 };
  } };
});
// 33. the door opens... (whisper)
S(55.15, 57.0, () => {
  const D = doorstep(); const { sh, scene } = D; const camera = sh.camera;
  const m = marco('happy'); m.g.position.set(3.2, 0, 4); m.g.rotation.y = Math.PI * 1.15; scene.add(m.g); const pb = pizzaBox(scene);
  const eyes = []; [-.7, .7].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), M(0xfff36b, { emissive: 0xfff36b, emissiveIntensity: 2 })); e.position.set(x, 5.2, -1.6); scene.add(e); eyes.push(e); });
  return { ...sh, update(T) {
    idlePose(m, T, .2); holdBox(m, T, pb); D.d.open(.7 * ease(seg(T, 55.4, 56.8)), T); eyes.forEach(e => e.visible = T > 56.2);
    const u = ease(seg(T, 55.15, 57.0)); look(camera, lerp(-2, -1.2, u), 5.5, lerp(15, 12, u), .6, 5, -1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 55.5, 'THE DOOR OPENS...', '#ffffff', .13, false), vignette: .5 };
  } };
});
// 34. ...and there's the lion, wearing a napkin
S(57.0, 59.42, () => {
  const Dn = diner(); const { sh, scene } = Dn; const camera = sh.camera;
  const L = lion(scene, { face: 'happy', napkin: true }); L.g.position.set(0, 1.4, -1.6);
  return { ...sh, update(T) {
    L.idle(T); L.head.rotation.z = Math.sin(T * 3) * .08; Dn.fork.position.y = 4.2 + Math.abs(Math.sin(T * 6)) * .5; Dn.knife.position.y = 4.2 + Math.abs(Math.cos(T * 6)) * .5;
    if (T < 58.28) { const u = easeOut(seg(T, 57.0, 57.5)); look(camera, 0, 7, lerp(20, 14, u), 0, 6.4, 0, .08 * (1 - u), T); } else { const u = ease(seg(T, 58.28, 59.42)); look(camera, lerp(-4, -2, u), 7, 12, 0, 6.2, 0); }
    sh.focus(0, 0, 0);
    return { popups: [...P(T, 57.52, 'THE LION?!', '#f4a261', .13, true, .76), ...P(T, 58.28, 'WEARING A NAPKIN!', '#ffffff', .13, true)], punch: T > 58.28 ? 58.28 : 57.52, flash: .3 * Math.exp(-(T - 57.52) * 6) };
  } };
});
// 35. He ordered the pizza!
S(59.42, 61.15, () => {
  const D = doorstep(); const { sh, scene } = D; const camera = sh.camera; D.d.open(1);
  const m = marco('shock'); m.g.position.set(2.2, 0, 4); m.g.rotation.y = Math.PI * 1.15; scene.add(m.g);
  const L = lion(scene, { face: 'happy', napkin: true }); L.g.position.set(-1.5, 0, 1.4); L.g.rotation.y = .3; const pb = pizzaBox(scene);
  const hearts = []; for (let i = 0; i < 6; i++) { const h = textSprite('♥', '#ff3b6b', 1.2, 128); scene.add(h); hearts.push(h); }
  return { ...sh, update(T) {
    L.idle(T); flailPose(m, T, .2); const k = ease(seg(T, 59.6, 60.2)); pb.position.set(lerp(1.6, -1.5, k), 6.4 + Math.sin(T * 4) * .1 * k, lerp(4, 6, k));
    hearts.forEach((h, i) => { const u = (T * .8 + i / 6) % 1; h.position.set(-1.5 + Math.sin(i * 2 + T) * 2, 8 + u * 4, 4); h.material.opacity = 1 - u; h.visible = T > 60.08; });
    const u = ease(seg(T, 59.42, 61.15)); look(camera, lerp(3, 0, u), 6, lerp(18, 16, u), 0, 5.6, 2, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 59.46, 'HE ORDERED IT!', '#ffd166', .13, true), punch: 60.08 };
  } };
});
// 36. end card: lion eats pizza at the table, Marco gets a tip
S(61.15, 68.0, () => {
  const Dn = diner(); const { sh, scene } = Dn; const camera = sh.camera;
  const L = lion(scene, { face: 'happy', napkin: true }); L.g.position.set(-2.2, 1.4, -1.6);
  const m = marco('grin'); m.g.position.set(3.4, 0, 2.5); m.g.rotation.y = -.6; scene.add(m.g);
  const pz = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, .2, 24), M(0xffb703)); pz.position.set(-2.2, 3.95, 2.5); scene.add(pz);
  for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .1, 10), M(0xc1121f)); p.position.set(-2.2 + Math.cos(i) * 1.2, 4.07, 2.5 + Math.sin(i) * 1.2); scene.add(p); }
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .15, 16), M(0xffd166, { metalness: .6, roughness: .3, emissive: 0x664400, emissiveIntensity: .3 })); scene.add(coin);
  return { ...sh, update(T) {
    L.idle(T); L.head.rotation.x = .15 + Math.abs(Math.sin(T * 5)) * .15; cheerPose(m, T * .5); m.hips.position.y = 2;
    coin.position.set(lerp(-1, 3.4, seg(T, 62.5, 63.5)), 8 + Math.sin(seg(T, 62.5, 63.5) * Math.PI) * 3, 2.5); coin.rotation.x = T * 8; coin.visible = T > 62.5 && T < 63.6;
    const u = ease(seg(T, 61.15, 68.0)); look(camera, lerp(.5, 1.5, u), lerp(7.5, 8, u), lerp(20, 22, u), .6, lerp(5.6, 5.2, u), 1); sh.focus(0, 0, 0);
    return { endcard: T - 61.15, popups: P(T, 61.2, 'WOULD YOU OPEN IT?', '#ffd166', .3, false, 2.4) };
  } };
});
