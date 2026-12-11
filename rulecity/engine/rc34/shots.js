// =====================================================================
// RC34 – In a town where the ground turns into a trampoline every Friday at noon (mailman Otis bounces over the city to deliver the wedding ring – twist: the bride bounced away first). Timed to rc34/words.json (voice atempo 1.15)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, dustSystem, room } from '../kit.js';

export const TOTAL = 66.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
// parabolic bounce: height at time T for a hop of `period` seconds and peak `h`
const hop = (T, period = .8, h = 4, ph = 0) => { const u = ((T + ph) / period) % 1; return h * 4 * u * (1 - u); };

// ---------- characters ----------
function otis(f = 'happy') {
  const c = makeChar({ skin: SKINS.brown, shirt: 0x4a78b5, pants: 0x1f2f4f, hair: 'cap', capColor: 0x24406e, shoes: 0x2b2b2b, face: f });
  box(c.torso, 1.7, 1.4, .6, 0x8a5a35, 0, -.15, -.8, .15); box(c.torso, 1.2, .6, .1, 0xffffff, 0, .45, -.75, .03);
  const st = box(c.torso, .25, 2.3, .1, 0x6b3f20, .1, 0, .53, .04); st.rotation.z = .6;
  box(c.torso, .5, .35, .08, 0xffd23a, .55, .55, .54, .03); // badge
  return c;
}
function bride(f = 'happy') {
  const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, dress: 0xffffff, pants: 0xffffff, hair: 'veil', hairColor: 0xf2c26b, shoes: 0xffffff, face: f });
  c.bq = bouquet(c.armR); c.bq.position.set(0, -2.1, .3); return c;
}
function bouquet(parent) {
  const g = new THREE.Group(); parent.add(g); box(g, .25, 1, .25, 0x3a8a3a, 0, -.2, 0, .05);
  [[0, .5, 0, 0xff5fa2], [.3, .4, .1, 0xff3b3b], [-.3, .4, .1, 0xffd23a], [0, .45, .3, 0xffffff], [.15, .7, -.1, 0xff8fab], [-.15, .7, -.1, 0xff5fa2]].forEach(([x, y, z, col]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), M(col)); s.position.set(x, y, z); s.castShadow = true; g.add(s); });
  return g;
}
function groom(f = 'happy') { const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, vest: 0x1b1b1b, sleeve: 0x1b1b1b, tie: 0xd6332f, pants: 0x1b1b1b, hair: 'side', hairColor: 0x2a1d14, face: f }); box(c.torso, .3, .3, .1, 0xff5fa2, -.55, .6, .58, .05); return c; }
function pearl(f = 'grin') { const c = makeChar({ skin: SKINS.pale, shirt: 0x9b6bd6, dress: 0x9b6bd6, pants: 0x9b6bd6, hair: 'bun', hairColor: 0xdddddd, glasses: true, shoes: 0x6d4c41, face: f }); return c; }
function mayor(f = 'happy') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0x23314d, sleeve: 0x23314d, tie: 0xffd23a, pants: 0x23314d, hair: 'bald', mustache: true, face: f }); const sash = box(c.torso, .4, 2.4, .1, 0xd6332f, 0, 0, .54, .04); sash.rotation.z = -.6; return c; }
function wig() { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; box(g, .6, .6, .6, 0xff7f2a, Math.cos(a) * .5, (i % 2) * .15, Math.sin(a) * .5, .25); } box(g, .8, .8, .8, 0xff7f2a, 0, .3, 0, .3); return g; }
function dog() {
  const g = new THREE.Group(); const col = 0xc98b4a;
  box(g, 2.4, 1.2, 1.1, col, 0, 1.6, 0, .25); const head = box(g, 1.1, 1.1, 1.1, col, 1.4, 2.4, 0, .25); box(g, .5, .4, .6, 0x2b2b2b, 2.0, 2.3, 0, .1);
  box(g, .25, .6, .5, 0x6b3f20, 1.2, 3.0, .45, .08); box(g, .25, .6, .5, 0x6b3f20, 1.2, 3.0, -.45, .08);
  const eye = M(0x111111); [.3, -.3].forEach(z => { const e = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), eye); e.position.set(1.96, 2.6, z); g.add(e); });
  const legs = [[.8, .35], [.8, -.35], [-.8, .35], [-.8, -.35]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 1.2, z); g.add(p); box(p, .35, 1.1, .35, col, 0, -.55, 0, .08); return p; });
  const tail = box(g, .25, .9, .25, col, -1.3, 2.3, 0, .08); tail.rotation.z = .7;
  g.userData.legs = legs; g.userData.tail = tail; g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}
function pigeon() {
  const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(.6, 10, 8), M(0x9aa3ad)); b.scale.set(1.4, .9, .9); g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), M(0x6c7a8a)); h.position.set(.8, .4, 0); g.add(h); box(g, .3, .12, .15, 0xffa31a, 1.15, .35, 0, .03);
  const wl = new THREE.Group(), wr = new THREE.Group(); g.add(wl); g.add(wr); box(wl, .9, .08, 1.2, 0x8a939d, 0, 0, .6, .03); box(wr, .9, .08, 1.2, 0x8a939d, 0, 0, -.6, .03);
  g.userData.flap = T => { wl.rotation.x = Math.sin(T * 30) * .9; wr.rotation.x = -Math.sin(T * 30) * .9; }; return g;
}
function ringBox(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
  box(g, .8, .45, .8, 0xd6332f, 0, .22, 0, .1);
  const lidP = new THREE.Group(); lidP.position.set(0, .45, -.4); g.add(lidP); box(lidP, .82, .25, .82, 0xd6332f, 0, .1, .4, .1);
  const ring = makeRing(); ring.position.set(0, .7, 0); g.add(ring);
  g.userData.lid = lidP; g.userData.ring = ring; return g;
}
function makeRing(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s);
  const t = new THREE.Mesh(new THREE.TorusGeometry(.26, .07, 10, 24), M(0xffd23a, { metalness: .8, roughness: .25 })); g.add(t);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.14, 0), M(0xbff4ff, { emissive: 0x7fdfff, emissiveIntensity: .8, metalness: .2, roughness: .1 })); gem.position.y = .33; g.add(gem); return g;
}
function sparkles(scene, n = 24, col = [0xffffff, 0xffe066, 0xbff4ff]) {
  const r = rng(n * 7); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.12 + r() * .15, 0), new THREE.MeshBasicMaterial({ color: col[i % col.length] })); scene.add(m); ps.push({ m, a: r() * 6.28, rr: .6 + r() * 1.6, h: r() * 2, sp: 1 + r() * 2 }); }
  return (T, x, y, z, k = 1) => ps.forEach(p => { p.m.visible = k > 0; const a = p.a + T * p.sp * 2; p.m.position.set(x + Math.cos(a) * p.rr * k, y + Math.sin(T * p.sp * 3 + p.a) * p.h * .5 * k, z + Math.sin(a) * p.rr * k); p.m.rotation.set(T * 3, T * 4, 0); p.m.scale.setScalar(Math.max(.01, k)); });
}

// ---------- poses ----------
function jumpPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 6); c.armL.rotation.z = -2.3 - s * .3 * k; c.armR.rotation.z = 2.3 + s * .3 * k; c.legL.rotation.x = -.5 * k; c.legR.rotation.x = .3 * k; c.head.rotation.x = -.15; }
function tuckPose(c) { resetPose(c); c.legL.rotation.x = -1.3; c.legR.rotation.x = -1.3; c.armL.rotation.x = -1.2; c.armR.rotation.x = -1.2; c.hips.position.y = 2.6; }
function landPose(c) { resetPose(c); c.hips.position.y = 1.4; c.legL.rotation.x = -.9; c.legR.rotation.x = -.9; c.armL.rotation.z = -1.3; c.armR.rotation.z = 1.3; }
function divePose(c, T) { resetPose(c); c.hips.rotation.x = 1.25; c.armL.rotation.x = -2.9; c.armR.rotation.x = -2.9; c.legL.rotation.x = .3 + Math.sin(T * 12) * .2; c.legR.rotation.x = .1 - Math.sin(T * 12) * .2; c.head.rotation.x = -.6; }
function pointCam(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55 + Math.sin(T * 8) * .06; }
function pointUp(c, T, k = 1) { idlePose(c, T, .2); c.armR.rotation.z = 2.9 * k; c.head.rotation.x = -.5 * k; }
function shockPose(c, T) { idlePose(c, T, .2); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; }
function waveP(c, T) { idlePose(c, T, .2); c.armR.rotation.z = 2.5 + Math.sin(T * 10) * .35; }
function holdUp(c, T) { idlePose(c, T, .2); c.armR.rotation.z = 2.95; c.armL.rotation.z = -.4; }

// ---------- props ----------
function trampTex(rep = [1, 1]) { const t = canvasTex(256, 256, g => { g.fillStyle = '#1f2b46'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(110,200,255,.45)'; g.lineWidth = 5; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); return t; }
// a deformable trampoline street; update(dimples [{x,z,d,r}], T, wave)
function bouncy(scene, w = 160, d = 15, z0 = 0) {
  const geo = new THREE.PlaneGeometry(w, d, Math.round(w / 1.6), 20); geo.rotateX(-HALF);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: trampTex([w / 8, d / 8]), roughness: .7 })); mesh.position.set(0, .06, z0); mesh.receiveShadow = true; scene.add(mesh);
  box(scene, w, .6, 1.2, 0x2f9cf0, 0, .3, z0 - d / 2 - .6, .25); box(scene, w, .6, 1.2, 0x2f9cf0, 0, .3, z0 + d / 2 + .6, .25);
  const base = geo.attributes.position.array.slice();
  return (dimples = [], T = 0, wave = 0) => { const p = geo.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = base[i], z = base[i + 2]; let y = wave * Math.sin(x * .25 + T * 7) * Math.cos(z * .3) * .5; for (const dm of dimples) { const r2 = (x - dm.x) ** 2 + (z - (dm.z - z0)) ** 2; y -= dm.d * Math.exp(-r2 / (dm.r * dm.r)); } p[i + 1] = y; } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
}
function fence(scene, x, z, n = 6, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); for (let i = 0; i < n; i++) box(g, .45, 3, .3, 0xffffff, (i - n / 2) * .8, 1.5, 0, .08); box(g, n * .8, .3, .2, 0xffffff, -.4, 2.2, .2, .05); box(g, n * .8, .3, .2, 0xffffff, -.4, 1.0, .2, .05); return g; }
function chapel(scene, x, z, ry = 0, o = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  box(g, 12, 9, 16, 0xfdf6f0, 0, 4.5, 0, .1);
  const roofs = []; [-1, 1].forEach(s => { const r = box(g, 7.6, .6, 17, 0xe85d75, s * 3.2, 11.2, 0, .15); r.rotation.z = -s * .62; roofs.push(r); });
  box(g, 3.4, 6, 3.4, 0xfdf6f0, 0, 14, 6.2, .1); const cone = new THREE.Mesh(new THREE.ConeGeometry(2.7, 4, 4), M(0xe85d75)); cone.rotation.y = Math.PI / 4; cone.position.set(0, 19, 6.2); cone.castShadow = true; g.add(cone);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.1, 1.4, 14), M(0xffc928, { metalness: .7, roughness: .3 })); bell.position.set(0, 14.2, 8); g.add(bell);
  box(g, 3.4, 5, .3, 0x8a5a35, 0, 2.5, 8.05, .1);
  const win = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), M(0xff8fc8, { emissive: 0xff5fa2, emissiveIntensity: .3 })); win.position.set(0, 7, 8.06); g.add(win);
  const s = sign('WEDDING 12:00', 7, 1.4, '#ff5fa2', '#ffffff'); s.position.set(0, 11.4, 8.4); g.add(s); if (o.nosign) s.visible = false;
  [-4, 4].forEach(px => { const hb = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), M(0xff8fab)); hb.position.set(px, 1, 9); g.add(hb); });
  g.userData.bell = bell; g.userData.roofs = roofs; return g;
}
function chapelInside(scene, o = {}) {
  box(scene, 4, .1, 26, 0xd6332f, 0, .06, 2, .02);
  for (let i = 0; i < 4; i++) [-1, 1].forEach(s => bench(scene, s * 6, 4 + i * 5, Math.PI, 0xffffff));
  const arch = new THREE.Mesh(new THREE.TorusGeometry(5, .4, 8, 30, Math.PI), M(0xffffff)); arch.position.set(0, 0, -11); arch.castShadow = true; scene.add(arch);
  const fl = [0xff5fa2, 0xffd23a, 0xff8fab, 0xffffff]; for (let i = 0; i < 16; i++) { const a = i / 15 * Math.PI; const f = new THREE.Mesh(new THREE.SphereGeometry(.55, 10, 8), M(fl[i % 4])); f.position.set(Math.cos(a) * 5, Math.sin(a) * 5, -10.6); scene.add(f); }
  box(scene, 3, 3, 1.5, 0xf2e6d8, 0, 1.5, -12, .1); // altar
}
function waterTower(scene, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); [[-3, -3], [3, -3], [-3, 3], [3, 3]].forEach(([a, b]) => box(g, .6, 16, .6, 0x8a939d, a, 8, b, .1)); const tk = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 6, 24), M(0x8ecae6)); tk.position.y = 19; tk.castShadow = true; g.add(tk); const rf = new THREE.Mesh(new THREE.ConeGeometry(5.4, 2.5, 24), M(0xe85d75)); rf.position.y = 23.2; rf.castShadow = true; g.add(rf); const s = sign('RULE CITY', 7, 1.6, '#2f7bd8', '#ffffff'); s.position.set(0, 19, 5.1); g.add(s); return g; }
function cloudBank(scene, n = 30, y = 0, seed = 2, spread = 120) { const r = rng(seed); const mat = M(0xffffff, { roughness: 1, flatShading: true }); for (let i = 0; i < n; i++) { const c = new THREE.Group(); c.position.set((r() - .5) * spread, y + r() * 3, (r() - .7) * spread); for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + r() * 3, 1), mat); s.position.set((k - 2) * 2.5, r() * 1.5, (r() - .5) * 3); c.add(s); } scene.add(c); } }
function mountains(scene, seed = 4) { const r = rng(seed); for (let i = 0; i < 14; i++) { const h = 30 + r() * 40, x = -150 + i * 22 + r() * 10, z = -70 - r() * 60; const m = new THREE.Mesh(new THREE.ConeGeometry(h * .7, h, 6), M(0x7a8a99, { flatShading: true })); m.position.set(x, h / 2, z); m.castShadow = true; scene.add(m); const cap = new THREE.Mesh(new THREE.ConeGeometry(h * .7 * .32, h * .32, 6), M(0xffffff, { flatShading: true })); cap.position.set(x, h * .84 + .2, z); scene.add(cap); } }
function clockFace(h, m) { return canvasTex(256, 256, g => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#1b1f2a'; g.stroke(); g.fillStyle = '#1b1f2a'; g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - HALF; g.fillText(String(i), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); } const hand = (a, l, w) => { g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * l, 128 + Math.sin(a) * l); g.stroke(); }; hand((h % 12 + m / 60) / 12 * Math.PI * 2 - HALF, 55, 12); g.strokeStyle = '#e63946'; hand(m / 60 * Math.PI * 2 - HALF, 80, 8); }); }
function clockTower(scene, x, z, h = 12, m = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(g, 8, 26, 8, 0xc9a27a, 0, 13, 0, .1); box(g, 9, 1, 9, 0xf2f2f2, 0, 26.5, 0, .1); const roof = new THREE.Mesh(new THREE.ConeGeometry(6.5, 7, 4), M(0x8e3b46)); roof.rotation.y = Math.PI / 4; roof.position.y = 30.5; roof.castShadow = true; g.add(roof); const tex = clockFace(h, m); const face = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveIntensity: .15, emissiveMap: tex })); face.position.set(0, 20, 4.05); g.add(face); return g; }
function postOffice(scene, x, z) { building(scene, x, z, 16, 12, 10, 0xe8eef7); const s = sign('POST OFFICE', 11, 2.2, '#24406e', '#ffd23a'); s.position.set(x, 9, z + 5.2); scene.add(s); box(scene, 3, 5, .3, 0x24406e, x, 2.5, z + 5.05, .05); const mb = box(scene, 1.6, 3, 1.6, 0x2f7bd8, x + 5, 1.5, z + 7, .3); return mb; }

// ---------- environments ----------
function city(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  if (o.soft) { patch(scene, 0, -707.5, 1400, 1400, o.grass ?? 0x7cc66a, 0); patch(scene, 0, 707.5, 1400, 1400, o.grass ?? 0x7cc66a, 0); patch(scene, 0, 0, 1400, 16, 0x141c2e, -8); } else ground(scene, o.grass ?? 0x7cc66a, 1400);
  let mat = () => {};
  if (o.soft) mat = bouncy(scene, 160, 15, 0); else { patch(scene, 0, 0, 1400, 15, 0x5a5f6a); for (let x = -200; x < 200; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04); }
  patch(scene, 0, -10, 1400, 5, 0xc9c3b6, .03); patch(scene, 0, 10, 1400, 5, 0xc9c3b6, .03);
  const seed = o.seed ?? 0;
  for (let i = 0; i < 34; i++) if (!(o.gap && Math.abs(-210 + i * 12.5) < 14)) building(scene, -210 + i * 12.5, -19, 11.5, 11 + ((i * 7 + seed) % 12), 10, COLS[(i + seed) % COLS.length]);
  if (o.front) for (let i = 0; i < 34; i++) building(scene, -210 + i * 12.5, 21, 11.5, 11 + ((i * 5 + seed) % 10), 10, COLS[(i + 3 + seed) % COLS.length]);
  for (let x = -120; x < 120; x += 24) { tree(scene, x + 6, -12.5, 0x5bbf4a, .8); lamp(scene, x + 18, -11); }
  let crowd = () => {};
  if (o.crowd) { const r = rng(seed + 9); const cs = []; for (let i = 0; i < o.crowd; i++) { const c = randomChar(pick(['happy', 'grin', 'shock'])); c.g.position.set((o.cx0 ?? -40) + i * ((o.cx1 ?? 40) - (o.cx0 ?? -40)) / o.crowd + r() * 2, 0, -9.5 - r() * 2); c.g.rotation.y = r() * .4 - .2; scene.add(c.g); cs.push({ c, ph: r() * 6, z: c.g.position.z }); } crowd = (T, mode = 0) => cs.forEach(({ c, ph }) => { if (mode === 2) { jumpPose(c, T + ph); c.g.position.y = hop(T, .9, 5, ph); } else if (mode === 1) { cheerPose(c, T + ph); c.g.position.y = 0; } else { idlePose(c, T + ph, .5); c.g.position.y = 0; } }); }
  return { sh, scene, crowd, mat };
}
function skyEnv(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x8fd0ff, fog: [120, 420], shadowSize: 40, sun: 2.4, hemi: 1.4 }); const { scene } = sh;
  if (o.town !== false) { ground(scene, 0x7cc66a, 1400); const r = rng(o.seed ?? 3); for (let i = 0; i < 140; i++) { const x = (r() - .5) * 400, z = (r() - .5) * 400; building(scene, x, z, 8 + r() * 5, 8 + r() * 20, 8 + r() * 5, COLS[i % COLS.length]); } for (let i = -10; i < 10; i++) patch(scene, i * 40, 0, 40, 10, 0x1f2b46, .05); }
  if (o.clouds !== undefined) cloudBank(scene, 40, o.clouds, o.seed ?? 2, 260);
  return { sh, scene };
}
function inside(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xfff3e6, fog: null, sun: 1.6, hemi: 1.1, shadowSize: 18 }); const { scene } = sh;
  room(scene, 40, 30, 16, o.wall ?? 0xffe0ec, M(o.floor ?? 0xd8b48a));
  const lt = new THREE.PointLight(0xfff0d0, 260, 60); lt.position.set(0, 13, 6); scene.add(lt);
  return { sh, scene };
}
function chapelIn(o = {}) {
  const sh = makeShell({ sky: 0xfff3f6, fog: null, sun: 1.6, hemi: 1.15, shadowSize: 22 }); const { scene } = sh;
  room(scene, 30, 34, 18, 0xffeef3, M(0xe9d7c3)); chapelInside(scene);
  const lt = new THREE.PointLight(0xfff0d0, 320, 70); lt.position.set(0, 15, 2); scene.add(lt);
  const guests = []; if (o.guests) { const r = rng(o.guests); for (let i = 0; i < o.guests; i++) { const c = randomChar(pick(['happy', 'grin'])); const s = i % 2 ? 1 : -1; c.g.position.set(s * (4 + r() * 4), 0, 6 + Math.floor(i / 2) * 3.5); c.g.rotation.y = Math.PI + (r() - .5) * .4; scene.add(c.g); guests.push({ c, ph: r() * 6 }); } }
  return { sh, scene, guests };
}

// ======================= SHOTS =======================
// 1 HOOK – Otis mid-air high above the city, ring box in hand, wind & speed lines
S(0, 1.25, () => {
  const { sh, scene } = skyEnv({ seed: 1 }); const camera = sh.camera; const o = otis('determined'); scene.add(o.g); const rb = ringBox(o.armR, .9); rb.position.set(0, -2.3, .4); rb.userData.lid.rotation.x = -1.6; const sp = sparkles(scene, 16);
  return { ...sh, update(T) {
    const y = 34 + T * 6, x = T * 8; o.g.position.set(x, y, 0); o.g.rotation.y = .9; jumpPose(o, T * 2); o.armR.rotation.z = 1.2; o.armR.rotation.x = -1; sp(T, x + 1.5, y + 3, 1, 1);
    const k = easeOut(seg(T, 0, 1.25)); look(camera, x + lerp(4, 9, k), y + lerp(9, 6, k), lerp(9, 13, k), x, y + 3.5, 0, .15, T); sh.focus(x, y, 0);
    return { popups: P(T, .05, 'BOUNCING MAILMAN?!', '#ffffff', .13, true), punch: 0, speed: .8, vignette: .2 };
  } };
});
// 2 over the whole city – wide aerial, Otis tiny arcing across rooftops
S(1.25, 2.57, () => {
  const { sh, scene } = skyEnv({ seed: 2 }); const camera = sh.camera; const o = otis('grin'); o.g.scale.setScalar(1.6); scene.add(o.g); o.g.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = seg(T, 1.25, 2.57); const x = lerp(-40, 40, u); o.g.position.set(x, 18 + 26 * 4 * u * (1 - u), 0); jumpPose(o, T * 2);
    look(camera, x - 10, 70, 80, x, 25, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 1.28, 'OVER THE CITY!', '#ffd23a', .13, true), punch: 1.27, speed: .3 };
  } };
});
// 3 to save a wedding – chapel, bell swinging, hearts
S(2.57, 3.41, () => {
  const { sh, scene } = city({ seed: 3, gap: true }); const camera = sh.camera; const ch = chapel(scene, 0, -22); const cf = confettiSystem(scene, 40, new THREE.Vector3(0, 16, -14), [0xff5fa2, 0xffffff, 0xffd23a]);
  return { ...sh, update(T) {
    ch.userData.bell.rotation.z = Math.sin(T * 10) * .5; cf(T - 2.6);
    const k = easeOut(seg(T, 2.57, 3.41)); look(camera, lerp(-8, -3, k), lerp(5, 7, k), lerp(26, 20, k), 0, 10, -16, 0, T); sh.focus(0, 0, -16);
    return { popups: P(T, 2.6, 'A WEDDING!', '#ff5fa2', .13, true), punch: 2.59 };
  } };
});
// 4 but somebody bounced even higher – a white figure rockets up past the camera (mystery)
S(3.41, 5.14, () => {
  const { sh, scene } = skyEnv({ seed: 4, sky: 0x6c8fb8 }); sh.sun.intensity = 1.2; const camera = sh.camera; const b = bride('grin'); b.g.position.set(0, 0, -6); scene.add(b.g); const o = otis('shock'); o.g.position.set(4, 30, 4); o.g.rotation.y = -.6; scene.add(o.g);
  return { ...sh, update(T) {
    const u = seg(T, 3.5, 4.9); b.g.position.y = lerp(16, 74, u); jumpPose(b, T * 2); b.g.rotation.y = T * 3; shockPose(o, T); o.g.position.y = 30 + Math.sin(T * 2) * .3;
    look(camera, 16, 32, 20, 0, lerp(33, 46, u), -3, shake(T, 4.0, .3, .8), T); sh.focus(0, 30, 0);
    return { popups: P(T, 3.45, 'BUT SOMEBODY...', '#ffffff', .13, true, .9).concat(P(T, 4.38, '...BOUNCED HIGHER?!', '#ffd23a', .13, true)), punch: T > 4.3 ? 4.38 : 3.43, vignette: .55, speed: .5 };
  } };
});
// 5 In a town where the ground turns into… – street starts to ripple
S(5.14, 6.6, () => {
  const { sh, scene, crowd, mat } = city({ seed: 5, soft: true, crowd: 8, cx0: -16, cx1: 16 }); const camera = sh.camera;
  return { ...sh, update(T) {
    const u = seg(T, 5.14, 6.6); mat([], T, u * 1.4); crowd(T, 0);
    look(camera, lerp(-14, 6, u), lerp(16, 9, u), 26, 0, 1, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.15, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 5.15 };
  } };
});
// 6 …a trampoline! – people pop up from the street
S(6.6, 7.6, () => {
  const { sh, scene, crowd, mat } = city({ seed: 6, soft: true, crowd: 10, cx0: -18, cx1: 18 }); const camera = sh.camera; const cs = []; for (let i = 0; i < 5; i++) { const c = randomChar(pick(['grin', 'shock'])); c.g.position.set(-8 + i * 4, 0, 2 - (i % 2) * 3); scene.add(c.g); cs.push(c); }
  return { ...sh, update(T) {
    const dm = cs.map((c, i) => { const h = hop(T, .7, 6, i * .13); c.g.position.y = h; jumpPose(c, T + i); return { x: c.g.position.x, z: c.g.position.z, d: Math.max(0, 1.6 - h) * .9, r: 2.2 }; }); mat(dm, T, .4); crowd(T, 2);
    const k = ease(seg(T, 6.6, 7.6)); look(camera, lerp(-3, 3, k), 5, 22, 0, 5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 6.65, 'TRAMPOLINE!', '#2f9cf0', .13, true), punch: 6.66 };
  } };
});
// 7 every Friday at noon – clock tower hits 12
S(7.6, 8.6, () => {
  const { sh, scene } = city({ seed: 7, soft: true }); const camera = sh.camera; clockTower(scene, 0, -8, 12, 0); const s = sign('FRIDAY', 6, 1.8, '#ffd23a', '#1b1f2a'); s.position.set(0, 15, -3.8); scene.add(s);
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 7.6, 8.6)); look(camera, lerp(6, 3, k), lerp(8, 18, k), lerp(30, 24, k), 0, 18, -8, shake(T, 8.07, .3), T); sh.focus(0, 0, -8);
    return { popups: P(T, 7.65, 'FRIDAY...', '#ffffff', .13, true, .42).concat(P(T, 8.07, '12:00 NOON!', '#ffd23a', .13, true)), punch: T > 8.05 ? 8.07 : 7.62 };
  } };
});
// 8 Cars bounce like popcorn
S(8.6, 10.08, () => {
  const { sh, scene, mat } = city({ seed: 8, soft: true }); const camera = sh.camera; const cars = [0xe94b3c, 0x2f7bd8, 0xf2c230, 0x3dd16b, 0xff7f50].map((c, i) => { const v = vehicle(scene, c, 8); v.position.set(-16 + i * 8, 0, (i % 2 ? 3 : -3)); return v; });
  return { ...sh, update(T) {
    const dm = cars.map((v, i) => { const h = hop(T, .55, 9, i * .11); v.position.y = h; v.rotation.z = Math.sin(T * 6 + i) * .4; v.rotation.x = Math.cos(T * 5 + i) * .25; return { x: v.position.x, z: v.position.z, d: Math.max(0, 2 - h) * .8, r: 3 }; }); mat(dm, T, .2);
    const k = ease(seg(T, 8.6, 10.08)); look(camera, lerp(-8, 8, k), 6, 28, 0, 6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 8.65, 'CARS...', '#ffffff', .13, true, .7).concat(P(T, 9.39, 'LIKE POPCORN!', '#ffd23a', .13, true)), punch: T > 9.35 ? 9.39 : 8.62 };
  } };
});
// 9 Dogs fly over fences
S(10.08, 11.47, () => {
  const { sh, scene } = city({ seed: 9, soft: true }); const camera = sh.camera; const f = fence(scene, 0, 13, 10); const d = dog(); scene.add(d); const d2 = dog(); d2.scale.setScalar(.7); scene.add(d2);
  return { ...sh, update(T) {
    const u = ((T - 10.08) / 1.1) % 1; d.position.set(lerp(-8, 9, u), 1 + 9 * 4 * u * (1 - u), 13); d.rotation.z = lerp(.5, -.5, u); d.userData.legs.forEach((l, i) => l.rotation.z = (i < 2 ? -1 : 1) * .9); d.userData.tail.rotation.z = .7 + Math.sin(T * 20) * .3;
    const u2 = ((T - 9.7) / 1.1) % 1; d2.position.set(lerp(-9, 8, u2), 1 + 6 * 4 * u2 * (1 - u2), 15); d2.rotation.z = lerp(.5, -.5, u2);
    look(camera, 2, 7, 38, 0, 6, 13, 0, T); sh.focus(0, 0, 13);
    return { popups: P(T, 10.1, 'FLYING DOGS!', '#ffffff', .13, true), punch: 10.1 };
  } };
});
// 10 Grandma Pearl jumps to the bakery – giant arc
S(11.47, 12.95, () => {
  const { sh, scene, mat } = city({ seed: 10, soft: true }); const camera = sh.camera; const p = pearl('grin'); p.g.rotation.y = HALF; scene.add(p.g); const s = sign('BAKERY', 7, 1.8, '#f4a261', '#ffffff'); s.position.set(30, 12, -13.8); scene.add(s);
  return { ...sh, update(T) {
    const u = seg(T, 11.6, 12.95); const x = lerp(-6, 30, u); p.g.position.set(x, u > 0 ? 20 * 4 * u * (1 - u) : 0, 0); jumpPose(p, T * 2); mat(u < .05 ? [{ x: -6, z: 0, d: 1.5, r: 2.5 }] : [], T, 0);
    look(camera, x - 8, 8 + p.g.position.y * .7, 24, x + 3, 5 + p.g.position.y, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 11.5, 'GRANDMA PEARL', '#cdb4ff', .13, true, .9).concat(P(T, 12.45, 'TO THE BAKERY!', '#f4a261', .13, true)), punch: T > 12.4 ? 12.45 : 11.49, speed: .3 };
  } };
});
// 11 …and back in one hop – lands back with a baguette, grin
S(12.95, 14.38, () => {
  const { sh, scene, mat, crowd } = city({ seed: 11, soft: true, crowd: 6, cx0: -12, cx1: 12 }); const camera = sh.camera; const p = pearl('grin'); scene.add(p.g); const br = box(p.armL, .5, 2.8, .5, 0xd9a05b, 0, -2.2, .4, .25); br.rotation.x = .3;
  return { ...sh, update(T) {
    const u = seg(T, 12.95, 13.65); const land = T > 13.65; p.g.position.set(0, land ? 0 : lerp(14, 0, easeIn(u)), 0); if (land) { landPose(p); p.armR.rotation.z = 2.4; } else jumpPose(p, T); mat(land ? [{ x: 0, z: 0, d: 1.6 * Math.max(0, 1 - (T - 13.65) * 2), r: 3 }] : [], T, 0); crowd(T, land ? 1 : 0);
    const k = ease(seg(T, 12.95, 14.38)); look(camera, lerp(3, -2, k), 5, lerp(16, 12, k), 0, 4, 0, shake(T, 13.65, .25), T); sh.focus(0, 0, 0);
    return { popups: P(T, 13.65, 'ONE HOP!', '#ff5fa2', .13, true), punch: T > 13.6 ? 13.65 : 12.97 };
  } };
});
// 12 And the mayor's wig? – mayor bouncing, wig lifting off
S(14.38, 15.37, () => {
  const { sh, scene, mat } = city({ seed: 12, soft: true }); const camera = sh.camera; const m = mayor('shock'); scene.add(m.g); const w = wig(); scene.add(w);
  return { ...sh, update(T) {
    const h = hop(T, .9, 6, .2); m.g.position.y = h; jumpPose(m, T); m.armL.rotation.z = -2.9; const off = seg(T, 14.8, 15.37); w.position.set(0, h + 6.3 + off * 6, 0); w.rotation.z = off * 4;
    mat([{ x: 0, z: 0, d: Math.max(0, 1.6 - h) * .9, r: 2.5 }], T, 0);
    look(camera, 2, 5 + h * .6, 14, 0, 4 + h + off * 3, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 14.4, "THE MAYOR'S WIG?", '#ff7f2a', .13, true), punch: 14.4 };
  } };
});
// 13 Gone forever! – wig sails away into the sky, bald mayor
S(15.37, 16.58, () => {
  const { sh, scene } = city({ seed: 13, soft: true }); const camera = sh.camera; const m = mayor('shock'); scene.add(m.g); const w = wig(); scene.add(w);
  return { ...sh, update(T) {
    shockPose(m, T); const u = seg(T, 15.37, 16.58); w.position.set(lerp(1, 30, u), lerp(9, 60, u), lerp(0, -40, u)); w.rotation.set(T * 6, T * 4, 0);
    look(camera, lerp(-3, -6, u), lerp(4, 3, u), lerp(13, 16, u), lerp(0, 8, u), lerp(5, 13, u), lerp(0, -10, u), 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 15.4, 'GONE FOREVER!', '#ffffff', .13, true), punch: 15.4 };
  } };
});
// 14 Otis is a mailman – post office, name card
S(16.58, 17.84, () => {
  const { sh, scene } = city({ seed: 14 }); const camera = sh.camera; postOffice(scene, 0, -16); const o = otis('happy'); o.g.position.set(0, 0, 2); scene.add(o.g);
  return { ...sh, update(T) {
    waveP(o, T);
    const k = easeOut(seg(T, 16.58, 17.84)); look(camera, lerp(-6, -2, k), lerp(7, 5, k), lerp(22, 14, k), 0, 5, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 16.6, 'THIS IS OTIS', '#ffffff', .13, true, .42).concat(P(T, 17.04, 'THE MAILMAN!', '#4fc3ff', .13, true)), punch: T > 17 ? 17.04 : 16.6 };
  } };
});
// 15 one tiny package – close-up, tiny box on palm
S(17.84, 19.41, () => {
  const { sh, scene } = city({ seed: 15 }); const camera = sh.camera; const o = otis('grin'); scene.add(o.g); const pk = box(o.armR, .6, .5, .6, 0xc69c6d, 0, -2.25, .55, .05); box(pk, .62, .1, .2, 0xff3b3b, 0, 0, 0, .02); const sp = sparkles(scene, 12);
  return { ...sh, update(T) {
    idlePose(o, T, .2); o.armR.rotation.x = -1.3; o.head.rotation.x = .25; const wp = new THREE.Vector3(); pk.getWorldPosition(wp); sp(T, wp.x, wp.y + .6, wp.z, .7);
    const k = ease(seg(T, 17.84, 19.41)); look(camera, lerp(2, 1, k), lerp(6, 5.4, k), lerp(9, 6.5, k), 1, 4.2, .5, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 18.5, 'ONE TINY PACKAGE', '#ffd23a', .13, true), punch: 18.5 };
  } };
});
// 16 the wedding ring! – box opens, ring sparkles
S(19.41, 20.84, () => {
  const { sh, scene } = inside({ wall: 0xd6ecff, floor: 0xb98a5a }); const camera = sh.camera; const rb = ringBox(scene, 2.2); rb.position.set(0, 0, 0); box(scene, 6, 1, 6, 0x8a5a35, 0, -.5, 0, .1); const sp = sparkles(scene, 26); const lt = new THREE.PointLight(0xfff2c0, 0, 20); lt.position.set(0, 4, 3); scene.add(lt);
  return { ...sh, update(T) {
    const u = easeOut(seg(T, 19.5, 19.95)); rb.userData.lid.rotation.x = -1.9 * u; rb.userData.ring.rotation.y = T * 3; rb.userData.ring.position.y = .7 + u * .3; sp(T, 0, 2.2, 0, u); lt.intensity = u * 120;
    const k = ease(seg(T, 19.41, 20.84)); look(camera, lerp(2.5, -1.5, k), 4.5, lerp(6, 5, k), 0, 1.8, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 19.97, 'THE WEDDING RING!', '#ffd23a', .13, true), punch: T > 19.9 ? 19.97 : 19.43, vignette: .3 };
  } };
});
// 17 The wedding starts at twelve – groom waiting at the altar, nervous
S(20.84, 22.1, () => {
  const { sh, scene, guests } = chapelIn({ guests: 8 }); const camera = sh.camera; const gr = groom('tired'); gr.g.position.set(-2, 0, -8); scene.add(gr.g);
  return { ...sh, update(T) {
    idlePose(gr, T, 1); gr.head.rotation.y = Math.sin(T * 5) * .5; guests.forEach(({ c, ph }) => idlePose(c, T + ph, .4));
    const k = ease(seg(T, 20.84, 22.1)); look(camera, lerp(4, 1, k), 6, lerp(6, 2, k), -1, 4.5, -9, 0, T); sh.focus(0, 0, -8);
    return { popups: P(T, 20.86, 'WEDDING AT 12:00', '#ff5fa2', .13, true), punch: 20.86 };
  } };
});
// 18 It's eleven fifty-nine! – clock face 11:59 slam zoom, Otis shocked
S(22.1, 23.46, () => {
  const { sh, scene } = city({ seed: 18 }); const camera = sh.camera; clockTower(scene, 0, -14, 11, 59); const o = otis('shock'); o.g.position.set(2, 0, 4); o.g.rotation.y = Math.PI - .2; scene.add(o.g);
  return { ...sh, update(T) {
    shockPose(o, T); const u = easeOut(seg(T, 22.1, 22.6)); const v = ease(seg(T, 22.9, 23.46));
    look(camera, lerp(4, 0, u) + v * 3, lerp(10, 20, u) - v * 12, lerp(30, 10, u) + v * 6, 0, lerp(14, 20, u) - v * 14, -14 + v * 16, shake(T, 22.5, .2), T); sh.focus(0, 0, -6);
    return { popups: P(T, 22.12, "IT'S 11:59!!", '#ff2d55', .13, true), punch: 22.12, vignette: .3 };
  } };
});
// 19 Boing! The street goes soft – Otis sinks deep into the trampoline street
S(23.46, 25.41, () => {
  const { sh, scene, mat, crowd } = city({ seed: 19, soft: true, crowd: 8, cx0: -16, cx1: 16 }); const camera = sh.camera; const o = otis('shock'); scene.add(o.g);
  return { ...sh, update(T) {
    const sink = T < 24.35 ? easeOut(seg(T, 23.5, 24.35)) * 3 : 3 - easeIn(seg(T, 24.6, 25.41)) * 3; o.g.position.y = -sink * .8; if (sink > 1) tuckPose(o); else shockPose(o, T); mat([{ x: 0, z: 0, d: sink, r: 4 }], T, .5); crowd(T, 2);
    const k = ease(seg(T, 23.46, 25.41)); look(camera, lerp(-5, 4, k), lerp(9, 4, k), lerp(14, 16, k), 0, 2, 0, shake(T, 23.49, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 23.49, 'BOING!', '#2f9cf0', .13, true, .88).concat(P(T, 24.4, 'THE STREET GOES SOFT', '#ffffff', .13, true)), punch: T > 24.35 ? 24.4 : 23.49 };
  } };
});
// 20 Otis launches into the sky – rocket launch, camera tilts up
S(25.41, 27.3, () => {
  const { sh, scene, mat, crowd } = city({ seed: 20, soft: true, crowd: 10, cx0: -20, cx1: 20, front: true }); const camera = sh.camera; const o = otis('grin'); scene.add(o.g); const ds = dustSystem(scene, 20, 0x6ec8ff);
  return { ...sh, update(T) {
    const u = seg(T, 25.45, 27.3); const y = 60 * easeOut(u); o.g.position.y = y; jumpPose(o, T * 2); o.armL.rotation.z = -2.9; o.armR.rotation.z = 2.9; ds(T - 25.45, 0, 0); mat([{ x: 0, z: 0, d: 3 * (1 - seg(T, 25.45, 25.7)), r: 4 }], T, 1.2 * (1 - u)); crowd(T, 1);
    look(camera, 6, 3 + y * .75, 17, 0, 4 + y, 0, shake(T, 25.45, .4), T); sh.focus(0, y * .5, 0);
    return { popups: P(T, 25.82, 'LAUNCH!', '#ffd23a', .13, true), punch: 25.45, speed: .8 * (1 - u * .5) };
  } };
});
// 21 CTA 1 – Otis floating mid-air points at the viewer
S(27.3, 29.2, () => {
  const { sh, scene } = skyEnv({ seed: 21 }); const camera = sh.camera; const o = otis('grin'); scene.add(o.g); const rb = ringBox(o.armL, .8); rb.position.set(0, -2.3, .4);
  return { ...sh, update(T) {
    const y = 40 + Math.sin(T * 2) * .6; o.g.position.set(0, y, 0); pointCam(o, T); o.legL.rotation.x = -.6; o.legR.rotation.x = .3;
    const k = ease(seg(T, 27.3, 29.2)); look(camera, lerp(-2, 2, k), y + 5, lerp(13, 11, k), 0, y + 4.2, 0, 0, T); sh.focus(0, y, 0);
    return { cta: { kind: 'comment', t0: 27.36, text: 'COMMENT "BOING"', sub: 'would you jump with him?' }, popups: P(T, 27.36, 'YOUR TURN!', '#ffd23a', .13, true), punch: 27.36 };
  } };
});
// 22 He bounces off a bus
S(29.2, 30.46, () => {
  const { sh, scene, mat } = city({ seed: 22, soft: true }); const camera = sh.camera; const bus = vehicle(scene, 0xf2c230, 14, true); bus.position.set(0, 0, 2); const o = otis('grin'); o.g.rotation.y = HALF; scene.add(o.g);
  return { ...sh, update(T) {
    const u = seg(T, 29.2, 30.46); const x = lerp(-14, 14, u); const hit = 1 - Math.min(1, Math.abs(u - .45) * 4); o.g.position.set(x, 6.6 + Math.abs(u - .45) * 2 * 20 * (Math.abs(u - .45) * 1.2 + .2), 2); bus.scale.y = 1 - hit * .25; bus.position.y = hop(T, .6, 1.2); if (hit > .3) tuckPose(o); else jumpPose(o, T * 2); mat([{ x: 0, z: 2, d: hit * 1.5, r: 5 }], T, .2);
    look(camera, x * .5, 11, 32, x * .7, 9.5, 2, shake(T, 29.77, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 29.77, 'BUS BOUNCE!', '#ffd23a', .13, true), punch: 29.77 };
  } };
});
// 23 over the water tower
S(30.46, 31.46, () => {
  const { sh, scene } = city({ seed: 23 }); const camera = sh.camera; waterTower(scene, 0, -2); const o = otis('determined'); o.g.rotation.y = HALF; scene.add(o.g);
  return { ...sh, update(T) {
    const u = seg(T, 30.46, 31.46); const x = lerp(-12, 12, u); o.g.position.set(x, 28 + 8 * 4 * u * (1 - u), -2); jumpPose(o, T * 2);
    look(camera, x * .3 - 4, 28, 48, x * .5, 31, -2, 0, T); sh.focus(0, 20, -2);
    return { popups: P(T, 30.5, 'WATER TOWER!', '#4fc3ff', .13, true), punch: 30.5 };
  } };
});
// 24 right through a flock of pige– pigeons!
S(31.46, 33.74, () => {
  const { sh, scene } = skyEnv({ seed: 24 }); const camera = sh.camera; const o = otis('shock'); o.g.rotation.y = HALF; scene.add(o.g); const r = rng(24); const ps = []; for (let i = 0; i < 18; i++) { const p = pigeon(); p.position.set(r() * 20 - 4, 30 + r() * 8, (r() - .5) * 8); scene.add(p); ps.push({ p, v: new THREE.Vector3((r() - .5) * 14, 4 + r() * 10, (r() - .5) * 14), o: p.position.clone() }); }
  const fe = []; for (let i = 0; i < 14; i++) { const f = box(scene, .5, .08, .25, 0xdfe4ea, 0, 0, 0, .03); fe.push({ f, a: r() * 6.28, s: r() }); }
  return { ...sh, update(T) {
    const u = seg(T, 31.46, 33.74); const x = lerp(-14, 22, u); o.g.position.set(x, 32, 0); jumpPose(o, T * 2); o.armL.rotation.z = -1.4; o.armR.rotation.z = 1.4;
    ps.forEach(({ p, v, o: p0 }) => { const t = Math.max(0, T - 32.1 - (p0.x + 4) * .03); p.position.set(p0.x + v.x * t, p0.y + v.y * t, p0.z + v.z * t); p.rotation.y = Math.atan2(-v.z, v.x); p.userData.flap(T); });
    fe.forEach(({ f, a, s }) => { const t = Math.max(0, T - 32.3); f.visible = t > 0; f.position.set(x - 3 + Math.cos(a) * t * 3, 33 + Math.sin(a) * t * 2 - t * t, Math.sin(a * 2) * t * 2); f.rotation.set(T * 5 * s, T * 3, 0); });
    look(camera, x - 6, 35, 16, x + 2, 33, 0, shake(T, 32.4, .3), T); sh.focus(x, 30, 0);
    return { popups: P(T, 32.42, 'PIGE- PIGEONS!', '#ffffff', .13, true), punch: 32.42, speed: .4 };
  } };
});
// 25 The ring slips out of the box!
S(33.74, 35.27, () => {
  const { sh, scene } = skyEnv({ seed: 25 }); const camera = sh.camera; const o = otis('shock'); scene.add(o.g); const rb = ringBox(o.armR, .9); rb.position.set(0, -2.3, .4); rb.userData.lid.rotation.x = -1.8; const ring = makeRing(1.4); scene.add(ring); const sp = sparkles(scene, 14);
  return { ...sh, update(T) {
    o.g.position.set(0, 40, 0); shockPose(o, T); o.armR.rotation.z = 1.2; o.armR.rotation.x = -.9; const wp = new THREE.Vector3(); rb.getWorldPosition(wp); const u = Math.max(0, T - 34.1); rb.userData.ring.visible = u <= 0; ring.visible = u > 0;
    ring.position.set(wp.x + u * 1.5, wp.y + .8 + u * 3 - u * u * 7, wp.z + u); ring.rotation.set(T * 8, T * 5, 0); sp(T, ring.position.x, ring.position.y, ring.position.z, u > 0 ? .6 : 0);
    look(camera, 4, 46, 11, ring.visible ? ring.position.x * .5 : 1, lerp(44, 40, seg(T, 34.1, 35.2)), 0, 0, T); sh.focus(0, 40, 0);
    return { popups: P(T, 34.13, 'THE RING!!', '#ff2d55', .13, true), punch: 34.13, vignette: .3 };
  } };
});
// 26 Otis dives… – headfirst dive, speed lines
S(35.27, 36.42, () => {
  const { sh, scene } = skyEnv({ seed: 26 }); const camera = sh.camera; const o = otis('determined'); scene.add(o.g); const ring = makeRing(1.4); scene.add(ring);
  return { ...sh, update(T) {
    const u = T - 35.27; const y = 40 - u * 14; o.g.position.set(0, y, 0); o.g.rotation.x = .5; divePose(o, T); ring.position.set(0, y - 6 - u * 2, 1.5); ring.rotation.set(T * 8, T * 5, 0);
    look(camera, 10, y + 3, 16, 0, y - 2.5, 0, .1, T); sh.focus(0, y, 0);
    return { popups: P(T, 35.3, 'DIVE!', '#ffffff', .13, true), punch: 35.3, speed: 1 };
  } };
});
// 27 …and catches it with his teeth! – close-up, ring in mouth, sparkle
S(36.42, 37.7, () => {
  const { sh, scene } = skyEnv({ seed: 27 }); const camera = sh.camera; const o = otis('grin'); scene.add(o.g); const ring = makeRing(.8); o.head.add(ring); ring.position.set(0, .45, .75); ring.rotation.x = .2; const sp = sparkles(scene, 20);
  return { ...sh, update(T) {
    const y = 26; o.g.position.set(0, y, 0); jumpPose(o, T); o.armL.rotation.z = -2.8; o.armR.rotation.z = 2.8; const wp = new THREE.Vector3(); ring.getWorldPosition(wp); sp(T, wp.x, wp.y, wp.z, seg(T, 36.9, 37.2));
    const k = easeOut(seg(T, 36.42, 37.7)); look(camera, lerp(3, .8, k), y + 5.4, lerp(8, 4.6, k), 0, y + 4.6, 0, shake(T, 37.0, .15), T); sh.focus(0, y, 0);
    return { popups: P(T, 36.42, 'CATCH!', '#ffffff', .13, true, .58).concat(P(T, 37.0, 'WITH HIS TEETH!', '#ffd23a', .13, true)), punch: T > 36.95 ? 37.0 : 36.44 };
  } };
});
// 28 The chapel bells start ringing
S(37.7, 39.23, () => {
  const { sh, scene, crowd } = city({ seed: 28, crowd: 8, cx0: -14, cx1: 14, gap: true }); const camera = sh.camera; const ch = chapel(scene, 0, -26); const ring = new THREE.Mesh(new THREE.TorusGeometry(2, .15, 8, 30), new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true })); ring.position.set(0, 14.2, -17); scene.add(ring);
  return { ...sh, update(T) {
    ch.userData.bell.rotation.z = Math.sin(T * 9) * .7; const w = (T * 2) % 1; ring.scale.setScalar(1 + w * 3); ring.material.opacity = 1 - w; crowd(T, 0);
    const k = ease(seg(T, 37.7, 39.23)); look(camera, lerp(-4, 3, k), lerp(14, 12, k), lerp(-6, -9, k), 0, 14, -18, shake(T, 38.1, .2, 1), T); sh.focus(0, 0, -20);
    return { popups: P(T, 38.12, 'DING DONG!', '#ffd23a', .13, true), punch: 38.12 };
  } };
});
// 29 Ten seconds left! – giant countdown, clock face
S(39.23, 40.27, () => {
  const { sh, scene } = city({ seed: 29 }); const camera = sh.camera; clockTower(scene, 0, -14, 11, 59);
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 39.23, 40.27)); look(camera, 0, 20, lerp(16, 8, k), 0, 20, -14, shake(T, 39.25, .2), T); sh.focus(0, 0, -14);
    return { popups: P(T, 39.25, '10 SECONDS LEFT!', '#ff2d55', .13, true), punch: 39.25, vignette: .45 };
  } };
});
// 30 He bounces higher and higher – rooftop to rooftop, rising
S(40.27, 42.0, () => {
  const { sh, scene } = skyEnv({ seed: 30 }); const camera = sh.camera; const o = otis('determined'); o.g.rotation.y = HALF; scene.add(o.g);
  return { ...sh, update(T) {
    const u = T - 40.27; const x = u * 14; const base = u * 22; const h = hop(T, .55, 8); o.g.position.set(x, 14 + base + h, 0); if (h < 2.5) tuckPose(o); else jumpPose(o, T * 2);
    look(camera, x - 8, 14 + base + 2, 22, x, 16 + base + 4, 0, 0, T); sh.focus(x, base, 0);
    return { popups: P(T, 40.3, 'HIGHER...', '#ffffff', .13, true, .95).concat(P(T, 41.25, 'AND HIGHER!', '#ffd23a', .13, true)), punch: T > 41.2 ? 41.25 : 40.3, speed: .5 };
  } };
});
// 31 above the clouds!
S(42.0, 42.85, () => {
  const { sh, scene } = skyEnv({ seed: 31, town: false, clouds: 0, sky: 0x6fb8ff }); const camera = sh.camera; const o = otis('grin'); scene.add(o.g);
  return { ...sh, update(T) {
    const u = seg(T, 42.0, 42.85); const y = lerp(-4, 14, easeOut(u)); o.g.position.set(0, y, 0); jumpPose(o, T * 2);
    look(camera, 8, 6, 20, 0, y + 3, 0, 0, T); sh.focus(0, y, 0);
    return { popups: P(T, 42.02, 'ABOVE THE CLOUDS!', '#ffffff', .13, true), punch: 42.02, speed: .4 };
  } };
});
// 32 CTA 2 – above the clouds Otis salutes the viewer: follow now
S(42.85, 45.42, () => {
  const { sh, scene } = skyEnv({ seed: 32, town: false, clouds: 0, sky: 0x6fb8ff }); const camera = sh.camera; const o = otis('grin'); scene.add(o.g); const ring = makeRing(.8); o.head.add(ring); ring.position.set(0, .45, .75); ring.rotation.x = .2; const sp = sparkles(scene, 12);
  return { ...sh, update(T) {
    const y = 14 + Math.sin(T * 2.5) * 1.2; o.g.position.set(0, y, 0); pointCam(o, T); o.legL.rotation.x = -.6; o.legR.rotation.x = .4; sp(T, 0, y + 6.5, 0, 1);
    const k = ease(seg(T, 42.85, 45.42)); look(camera, lerp(-5, 5, k), y + 5, lerp(14, 12, k), 0, y + 4, 0, 0, T); sh.focus(0, y, 0);
    return { cta: { kind: 'follow', t0: 42.88, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' }, popups: P(T, 44.25, 'EVEN CRAZIER!', '#ffd23a', .13, true), punch: T > 44.2 ? 44.25 : 42.88 };
  } };
});
// 33 Otis smashes through the chapel roof – falling from the sky, roof explodes
S(45.42, 47.2, () => {
  const { sh, scene } = city({ seed: 33 }); const camera = sh.camera; const ch = chapel(scene, 0, 0); const o = otis('determined'); scene.add(o.g); const r = rng(33); const deb = []; for (let i = 0; i < 24; i++) { const d = box(scene, .8, .3, .8, i % 2 ? 0xe85d75 : 0xfdf6f0, 0, 0, 0, .05); deb.push({ d, v: new THREE.Vector3((r() - .5) * 18, 6 + r() * 10, (r() - .5) * 18) }); } const ds = dustSystem(scene, 20);
  return { ...sh, update(T) {
    const imp = 46.4; const y = T < imp ? lerp(48, 12, easeIn(seg(T, 45.42, imp))) : 12 - (T - imp) * 30; o.g.position.set(0, y, 0); divePose(o, T); o.g.rotation.x = Math.PI - .6; o.g.visible = y > 4;
    const t = T - imp; deb.forEach(({ d, v }) => { d.visible = t > 0; d.position.set(v.x * t, Math.max(.2, 12 + v.y * t - 14 * t * t), v.z * t); d.rotation.set(t * 6, t * 4, 0); }); ch.userData.roofs.forEach(rf => rf.visible = t < 0); ds(t, 0, 0); ds(t, 0, 0);
    look(camera, 14, T < imp ? 16 + y * .35 : 18, 36, 0, T < imp ? Math.max(10, y * .8) : 10, 0, shake(T, imp, .6, .8), T); sh.focus(0, 0, 0);
    return { popups: P(T, 45.45, 'INCOMING!', '#ffffff', .13, true, .9).concat(P(T, imp, 'CRASH!', '#ff2d55', .13, true)), punch: T > imp ? imp : 45.45, speed: T < imp ? .7 : 0 };
  } };
});
// 34 …and lands right in front of the groom – inside, dust, groom jumps back
S(47.2, 48.65, () => {
  const { sh, scene, guests } = chapelIn({ guests: 8 }); const camera = sh.camera; const gr = groom('shock'); gr.g.position.set(-2.5, 0, -8); gr.g.rotation.y = .5; scene.add(gr.g); const o = otis('grin'); o.g.position.set(2, 0, -5.5); o.g.rotation.y = -.7; scene.add(o.g); const ds = dustSystem(scene, 22);
  return { ...sh, update(T) {
    const land = 47.5; const u = seg(T, 47.2, land); o.g.position.y = lerp(14, 0, easeIn(u)); if (T < land) divePose(o, T); else landPose(o); ds(T - land, 2, -5.5); shockPose(gr, T); guests.forEach(({ c, ph }) => shockPose(c, T + ph));
    const k = ease(seg(T, 47.2, 48.65)); look(camera, lerp(5, 2, k), 6, lerp(10, 7, k), 0, 3.5, -7, shake(T, land, .4), T); sh.focus(0, 0, -7);
    return { popups: P(T, land, 'LANDED!', '#ffd23a', .13, true), punch: land };
  } };
});
// 35 "I have the ring!" – Otis raises the ring, gleam
S(48.65, 49.67, () => {
  const { sh, scene } = chapelIn({}); const camera = sh.camera; const o = otis('grin'); o.g.position.set(0, 0, -6); scene.add(o.g); const ring = makeRing(1.1); o.armR.add(ring); ring.position.set(0, -2.4, 0); const sp = sparkles(scene, 18);
  return { ...sh, update(T) {
    holdUp(o, T); const wp = new THREE.Vector3(); ring.getWorldPosition(wp); ring.rotation.y = T * 4; sp(T, wp.x, wp.y, wp.z, 1);
    const k = easeOut(seg(T, 48.65, 49.67)); look(camera, lerp(-3, -1, k), 6.5, lerp(8, 5, k), 0, 6.2, -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 48.67, 'I HAVE THE RING!', '#ffd23a', .13, true), punch: 48.67 };
  } };
});
// 36 Everybody cheers! – guests cheer, confetti
S(49.67, 50.97, () => {
  const { sh, scene, guests } = chapelIn({ guests: 10 }); const camera = sh.camera; const gr = groom('grin'); gr.g.position.set(-2.5, 0, -7); scene.add(gr.g); const o = otis('grin'); o.g.position.set(2.5, 0, -6.5); scene.add(o.g); const cf = confettiSystem(scene, 60, new THREE.Vector3(0, 12, -2), [0xff5fa2, 0xffffff, 0xffd23a, 0x4fc3ff]);
  return { ...sh, update(T) {
    cheerPose(gr, T); cheerPose(o, T + 1); guests.forEach(({ c, ph }) => cheerPose(c, T + ph)); cf(T - 49.7);
    const k = ease(seg(T, 49.67, 50.97)); look(camera, lerp(6, -6, k), 9, 18, 0, 4, -4, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 49.7, 'YAAAY!', '#ff5fa2', .13, true), punch: 49.7 };
  } };
});
// 37 But wait… where is the bride? – music drops, spotlight on the empty spot next to the groom
S(50.97, 52.95, () => {
  const { sh, scene } = chapelIn({}); sh.hemi.intensity = .35; sh.sun.intensity = .3; const camera = sh.camera; const gr = groom('neutral'); gr.g.position.set(-2.5, 0, -8); scene.add(gr.g); const sl = new THREE.SpotLight(0xfff0c0, 600, 40, .3, .5); sl.position.set(1.5, 15, -6); const tg = new THREE.Object3D(); tg.position.set(1.5, 0, -8); scene.add(tg); sl.target = tg; scene.add(sl); const q = sign('?', 1.6, 1.8, '#ffd23a', '#1b1f2a'); scene.add(q);
  return { ...sh, update(T) {
    idlePose(gr, T, .3); gr.head.rotation.y = -.6 * ease(seg(T, 51.5, 52)); q.visible = T > 51.7; q.position.set(1.5, 4 + Math.sin(T * 3) * .3, -8); q.rotation.y = Math.sin(T * 2) * .5;
    const k = ease(seg(T, 50.97, 52.95)); look(camera, lerp(5, 1, k), 5.5, lerp(10, 6, k), 0, 4, -8, 0, T); sh.focus(0, 0, -8);
    return { popups: P(T, 51.0, 'BUT WAIT...', '#ffffff', .13, true, .7).concat(P(T, 51.7, 'WHERE IS THE BRIDE?', '#ff5fa2', .13, true)), punch: T > 51.65 ? 51.7 : 50.99, vignette: .65 };
  } };
});
// 38 The groom slowly points up – camera tilts up to the hole in the roof
S(52.95, 54.85, () => {
  const { sh, scene } = chapelIn({}); sh.hemi.intensity = .6; const camera = sh.camera; const gr = groom('shock'); gr.g.position.set(0, 0, -6); scene.add(gr.g); const o = otis('shock'); o.g.position.set(3, 0, -5); o.g.rotation.y = -.5; scene.add(o.g); const hole = new THREE.Mesh(new THREE.CircleGeometry(3.5, 20), new THREE.MeshBasicMaterial({ color: 0x8fd0ff })); hole.rotation.x = HALF; hole.position.set(0, 17.95, -3); scene.add(hole);
  return { ...sh, update(T) {
    const u = ease(seg(T, 53.0, 54.2)); pointUp(gr, T, u); idlePose(o, T, .3); o.head.rotation.x = -.5 * u;
    const v = ease(seg(T, 53.9, 54.85)); look(camera, 1, lerp(4, 3, v), lerp(4, 2, v), 0, lerp(5, 16, v), lerp(-6, -3, v), 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 54.0, 'UP?!', '#ffd23a', .13, true), punch: 54.0, vignette: .3 };
  } };
});
// 39 The bride jumped too early – flashback: bride on the trampoline street at noon, launches with veil flying
S(54.85, 56.1, () => {
  const { sh, scene, mat } = city({ seed: 39, soft: true }); const camera = sh.camera; const b = bride('grin'); scene.add(b.g);
  return { ...sh, update(T) {
    const u = seg(T, 55.1, 56.1); const y = 50 * easeIn(u) + (u > 0 ? 0 : 0); b.g.position.y = y; jumpPose(b, T * 2); b.g.rotation.y = Math.sin(T * 3) * .3; mat(T < 55.2 ? [{ x: 0, z: 0, d: 2.5 * seg(T, 54.85, 55.1), r: 4 }] : [], T, u > 0 ? .8 : 0);
    look(camera, 5, 3 + y * .5, 16, 0, 4 + y * .9, 0, shake(T, 55.1, .3), T); sh.focus(0, y * .5, 0);
    return { popups: P(T, 54.87, 'TOO EARLY!', '#ff5fa2', .13, true), punch: 54.87, speed: seg(T, 55.1, 55.5) * .7 };
  } };
});
// 40 now she's bouncing over the mountains, waving her flowers
S(56.1, 58.85, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [120, 420], shadowSize: 40 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 1400); mountains(scene, 40); cloudBank(scene, 10, 55, 40, 300); const b = bride('grin'); b.g.scale.setScalar(1.5); scene.add(b.g);
  return { ...sh, update(T) {
    const u = T - 56.1; const x = -20 + u * 16; b.g.position.set(x, 40 + hop(T, 1.1, 14), -30); waveP(b, T); b.armL.rotation.z = -2.2; b.g.rotation.y = .3;
    look(camera, x - 16, 52, 12, x, 52, -30, 0, T); sh.focus(x, 30, -30);
    return { popups: P(T, 56.15, 'OVER THE MOUNTAINS!', '#ffffff', .13, true, 1.4).concat(P(T, 57.6, 'BYE BYE!', '#ff5fa2', .13, true)), punch: T > 57.55 ? 57.6 : 56.15 };
  } };
});
// 41 So Otis has one more delivery today… – Otis slaps a giant label on, determined
S(58.85, 60.88, () => {
  const { sh, scene } = city({ seed: 41 }); const camera = sh.camera; postOffice(scene, 0, -16); const o = otis('determined'); o.g.position.set(0, 0, 2); scene.add(o.g); const lb = sign('DELIVER TO:\nTHE MOUNTAINS', 3.4, 1.8, '#ffffff', '#24406e', { border: '#ff2d55' }); lb.position.set(1.6, 8.4, 0); lb.rotation.y = 0; scene.add(lb);
  return { ...sh, update(T) {
    idlePose(o, T, .2); o.armR.rotation.x = -1.4 + Math.max(0, Math.sin((T - 59.4) * 12)) * .4; const s = easeOut(seg(T, 59.4, 59.7)); lb.scale.setScalar(.01 + s); lb.visible = T > 59.4;
    const k = ease(seg(T, 58.85, 60.88)); look(camera, lerp(-4, 1, k), 6, lerp(15, 12, k), 1.5, 4.5, 1, shake(T, 59.4, .2), T); sh.focus(0, 0, 0);
    return { popups: P(T, 58.87, 'ONE MORE DELIVERY...', '#4fc3ff', .3, true), punch: T > 59.35 ? 59.4 : 58.87 };
  } };
});
// 42 …the bride! – Otis launches after her
S(60.88, 61.63, () => {
  const { sh, scene, mat } = city({ seed: 42, soft: true }); const camera = sh.camera; const o = otis('determined'); scene.add(o.g);
  return { ...sh, update(T) {
    const u = seg(T, 60.95, 61.63); o.g.position.y = 30 * easeIn(u); jumpPose(o, T * 2); mat([{ x: 0, z: 0, d: 3 * (1 - seg(T, 60.88, 61.05)), r: 4 }], T, .8 * u);
    look(camera, 5, 2.5, 12, 0, 5 + o.g.position.y, 0, shake(T, 60.95, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 61.0, 'THE BRIDE!', '#ff5fa2', .13, true), punch: 61.0, speed: .8 };
  } };
});
// 43 Would you bounce after her? – Otis chasing the tiny bride over peaks
S(61.63, 62.82, () => {
  const sh = makeShell({ sky: 0xffc89a, fog: [120, 420], shadowSize: 40 }); const { scene } = sh; const camera = sh.camera; ground(scene, 0x7cc66a, 1400); mountains(scene, 43); const o = otis('determined'); o.g.rotation.y = -HALF; o.g.scale.setScalar(1.3); scene.add(o.g); const b = bride('grin'); b.g.scale.setScalar(1.3); b.g.rotation.y = -HALF; scene.add(b.g);
  return { ...sh, update(T) {
    const u = T - 61.63; o.g.position.set(-u * 10, 40 + hop(T, 1, 8), -20); jumpPose(o, T * 2); b.g.position.set(-30 - u * 10, 48 + hop(T, 1, 10, .5), -40); waveP(b, T);
    look(camera, 16 - u * 10, 46, 20, -14 - u * 10, 46, -28, 0, T); sh.focus(-15, 30, -30);
    return { popups: P(T, 61.65, 'WOULD YOU BOUNCE?', '#ffffff', .13, true), punch: 61.65 };
  } };
});
// 44 end – sunset plaza, whole town bouncing, confetti
S(62.82, 66.0, () => {
  const { sh, scene, crowd, mat } = city({ seed: 44, soft: true, crowd: 12, cx0: -20, cx1: 20, sky: 0xffb38a }); const camera = sh.camera; const o = otis('grin'); o.g.position.set(-2, 0, 2); scene.add(o.g); const p = pearl('grin'); p.g.position.set(3, 0, 0); scene.add(p.g); const cf = confettiSystem(scene, 60, new THREE.Vector3(0, 14, 0));
  return { ...sh, update(T) {
    const h1 = hop(T, .8, 6), h2 = hop(T, .8, 6, .4); o.g.position.y = h1; p.g.position.y = h2; jumpPose(o, T); jumpPose(p, T + 1); crowd(T, 2); cf(T - 62.85);
    mat([{ x: -2, z: 2, d: Math.max(0, 1.6 - h1), r: 3 }, { x: 3, z: 0, d: Math.max(0, 1.6 - h2), r: 3 }], T, .3);
    const k = ease(seg(T, 62.82, 66.0)); look(camera, lerp(-6, 6, k), lerp(6, 8, k), lerp(22, 20, k), 0, 6, 0, 0, T); sh.focus(0, 0, 0);
    return { endcard: T - 63.8, popups: P(T, 62.84, 'FOLLOW FOR PART 2!', '#ffd23a', .3, false, .95), punch: 62.84 };
  } };
});
