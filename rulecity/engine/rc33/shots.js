// =====================================================================
// RC33 – In a town where your reflection can step out of the mirror for one hour (Ivy's reflection robs the candy store, chase through market, car wash and a mirror maze – twist: the Ivy we followed was the reflection all along). Timed to rc33/words.json (voice atempo 1.25)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, dustSystem, checkerTex, room, COP } from '../kit.js';

export const TOTAL = 66.5;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;

// ---------- characters ----------
// clip = +1: star clip on her right (the real Ivy), -1: on the left (the reflection – the Ivy we follow)
function ivy(f = 'happy', clip = -1, bag = false) {
  const c = makeChar({ skin: SKINS.tan, shirt: 0x2ec4b6, sleeve: 0x2ec4b6, pants: 0x3b5bdb, hair: 'long', hairColor: 0xd9572b, shoes: 0xffd23a, face: f });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(.32, 0), M(0xffd23a, { emissive: 0x996600, emissiveIntensity: .4 })); star.position.set(clip * .62, 1.35, .35); star.scale.set(1, 1, .5); c.head.add(star);
  box(c.torso, 1.2, .5, .1, 0xffffff, 0, .55, .52, .05); // shirt stripe
  if (bag) { c.bag = candyBag(c.armR); c.bag.position.set(.2, -2.3, .4); }
  return c;
}
function candyBag(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g);
  const b = new THREE.Mesh(new THREE.SphereGeometry(.85 * s, 14, 10), M(0xff5fa2)); b.scale.y = 1.1; b.castShadow = true; g.add(b);
  box(g, .5 * s, .4 * s, .5 * s, 0xff5fa2, 0, .95 * s, 0, .1);
  [[-.3, .2], [.25, -.1], [0, .3], [.35, .25]].forEach(([x, z], i) => { const st = box(g, .07, 1.2 * s, .07, 0xffffff, x * s, 1.3 * s, z * s, .02); const l = new THREE.Mesh(new THREE.CylinderGeometry(.32 * s, .32 * s, .12, 16), M([0xff3b3b, 0x3dd16b, 0xffd23a, 0x4fc3ff][i])); l.rotation.x = HALF; l.position.set(x * s, 1.95 * s, z * s); g.add(l); });
  return g;
}
function lolly(parent, col = 0xff3b3b, s = 1) { const g = new THREE.Group(); parent.add(g); box(g, .12 * s, 2.4 * s, .12 * s, 0xffffff, 0, 1.2 * s, 0, .03); const d = new THREE.Mesh(new THREE.CylinderGeometry(.8 * s, .8 * s, .25 * s, 20), M(col)); d.rotation.x = HALF; d.position.y = 2.7 * s; d.castShadow = true; g.add(d); const sw = new THREE.Mesh(new THREE.TorusGeometry(.45 * s, .1 * s, 6, 18), M(0xffffff)); sw.position.set(0, 2.7 * s, .14 * s); g.add(sw); return g; }
function owner(f = 'angry') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, vest: 0xff5fa2, pants: 0x2b2b2b, hair: 'bald', mustache: true, glasses: true, face: f }); box(c.head, 1.4, .25, 1.4, 0xff5fa2, 0, 1.3, 0, .06); return c; }
function barber(f = 'happy') { return makeChar({ skin: SKINS.brown, shirt: 0xffffff, vest: 0x2f7bd8, pants: 0x23314d, hair: 'side', hairColor: 0x111111, mustache: true, face: f }); }
function baker(f = 'shock') { const c = makeChar({ skin: SKINS.light, shirt: 0xffffff, pants: 0xdddddd, hair: 'bald', face: f }); box(c.head, 1.3, 1.1, 1.3, 0xffffff, 0, 1.75, 0, .3); box(c.head, 1.45, .3, 1.45, 0xffffff, 0, 1.3, 0, .1); return c; }
function grandpa(f = 'calm') { return makeChar({ skin: SKINS.pale, shirt: 0x8e6b4a, pants: 0x6d4c41, hair: 'bald', glasses: true, mustache: true, face: f }); }
function pointPose(c, T, side = 1) { idlePose(c, T, .3); const a = side > 0 ? c.armR : c.armL; a.rotation.x = -1.5; a.rotation.z = side * (.1 + Math.sin(T * 8) * .05); }
function shockPose(c, T) { idlePose(c, T, .2); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; }
function noPose(c, T) { idlePose(c, T, .2); c.armL.rotation.x = -1.4; c.armR.rotation.x = -1.4; c.armL.rotation.z = -.5 + Math.sin(T * 14) * .4; c.armR.rotation.z = .5 - Math.sin(T * 14) * .4; c.head.rotation.y = Math.sin(T * 14) * .35; }
function danceP(c, T, ph = 0) { resetPose(c); const s = Math.sin(T * 9 + ph); c.armL.rotation.z = -1.6 - s * .8; c.armR.rotation.z = 1.6 - s * .8; c.hips.rotation.y = s * .5; c.hips.position.y = 2 + Math.abs(Math.cos(T * 9 + ph)) * .4; c.legL.rotation.x = s * .5; c.legR.rotation.x = -s * .5; }
function knockPose(c, T) { idlePose(c, T, .1); const s = Math.sin(T * 16); c.armL.rotation.x = -1.6 - Math.max(0, s) * .5; c.armR.rotation.x = -1.6 - Math.max(0, -s) * .5; }
function waveP(c, T) { idlePose(c, T, .2); c.armR.rotation.z = 2.5 + Math.sin(T * 10) * .35; }
function grabPose(c) { resetPose(c); c.armL.rotation.x = -1.5; c.armR.rotation.x = -1.5; c.hips.rotation.x = .25; c.legL.rotation.x = -.5; c.legR.rotation.x = .4; }

// ---------- props ----------
// a glowing street mirror; glass is semi-transparent so a mirrored copy behind it reads as a reflection
function mirror(parent, w = 4, h = 6.5, o = {}) {
  const g = new THREE.Group(); parent.add(g);
  const gold = M(o.frame ?? 0xd9a62b, { metalness: .6, roughness: .3 });
  [[0, h + .3, w + .9, .6], [0, -.0, w + .9, .6]].forEach(([x, y, ww, hh]) => { const m = rbox(ww, hh, .6, gold, .15); m.position.set(x, y + .3, 0); g.add(m); });
  [-1, 1].forEach(s => { const m = rbox(.6, h + .6, .6, gold, .15); m.position.set(s * (w / 2 + .15), h / 2 + .6, 0); g.add(m); });
  const orn = new THREE.Mesh(new THREE.SphereGeometry(.45, 12, 8), gold); orn.position.set(0, h + 1.1, 0); g.add(orn);
  const mat = new THREE.MeshStandardMaterial({ color: 0xcfeaff, metalness: .3, roughness: .05, emissive: 0x6fd6ff, emissiveIntensity: 0, transparent: true, opacity: o.opacity ?? .45, depthWrite: false });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); glass.position.set(0, h / 2 + .6, .02); g.add(glass);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(0x2a3a5a)); back.position.set(0, h / 2 + .6, -.3); back.visible = !!o.back; g.add(back);
  if (o.legs !== false) [-1, 1].forEach(s => box(g, .3, .7, 1.6, 0xd9a62b, s * (w / 2), .35, 0, .08));
  g.userData.glow = (k) => { mat.emissiveIntensity = k; };
  g.userData.glass = glass; g.userData.mat = mat;
  return g;
}
function glowRing(scene, col = 0x8fe3ff) { const r = new THREE.Mesh(new THREE.TorusGeometry(2.6, .18, 8, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .8 })); scene.add(r); return r; }
function sparkles(scene, n = 40, col = [0xffffff, 0x8fe3ff, 0xcdb4ff, 0xffe066]) {
  const r = rng(n * 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.2 + r() * .22, 0), new THREE.MeshBasicMaterial({ color: col[i % col.length] })); scene.add(m); ps.push({ m, a: r() * 6.28, rr: 1 + r() * 3, h: r() * 6, sp: 1 + r() * 2 }); }
  return (T, x, y, z, k = 1) => ps.forEach(p => { p.m.visible = k > 0; const a = p.a + T * p.sp * 2; p.m.position.set(x + Math.cos(a) * p.rr * k, y + ((p.h + T * p.sp * 2) % 6) * k, z + Math.sin(a) * p.rr * k); p.m.rotation.set(T * 3, T * 4, 0); p.m.scale.setScalar(Math.max(.01, k)); });
}
function candyRain(scene, n = 40, seed = 3) { const r = rng(seed); const cols = [0xff3b3b, 0x3dd16b, 0xffd23a, 0x4fc3ff, 0xff5fa2, 0xffffff]; const ps = []; for (let i = 0; i < n; i++) { const m = i % 3 ? new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), M(cols[i % 6])) : new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .12, 12), M(cols[i % 6])); m.castShadow = true; scene.add(m); ps.push({ m, v: new THREE.Vector3((r() - .5) * 14, 6 + r() * 9, (r() - .5) * 10), s: r() * 8 }); } return (t, ox = 0, oy = 3, oz = 0) => ps.forEach(p => { p.m.visible = t >= 0; const u = Math.max(0, t); p.m.position.set(ox + p.v.x * u, Math.max(.2, oy + p.v.y * u - 12 * u * u), oz + p.v.z * u); p.m.rotation.set(p.s * u, p.s * u * .7, 0); }); }
function clockFace(h, m) { return canvasTex(256, 256, g => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#1b1f2a'; g.stroke(); g.fillStyle = '#1b1f2a'; g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - HALF; g.fillText(String(i), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); } const hand = (a, l, w) => { g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * l, 128 + Math.sin(a) * l); g.stroke(); }; hand((h % 12 + m / 60) / 12 * Math.PI * 2 - HALF, 55, 12); g.strokeStyle = '#e63946'; hand(m / 60 * Math.PI * 2 - HALF, 80, 8); }); }
function clockTower(scene, x, z, h = 1, m = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(g, 8, 26, 8, 0xc9a27a, 0, 13, 0, .1); box(g, 9, 1, 9, 0xf2f2f2, 0, 26.5, 0, .1); const roof = new THREE.Mesh(new THREE.ConeGeometry(6.5, 7, 4), M(0x8e3b46)); roof.rotation.y = Math.PI / 4; roof.position.y = 30.5; roof.castShadow = true; g.add(roof); const face = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshStandardMaterial({ map: clockFace(h, m), emissive: 0xffffff, emissiveIntensity: .15, emissiveMap: clockFace(h, m) })); face.position.set(0, 20, 4.05); g.add(face); const bell = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.6, 2, 14), M(0xffc928, { metalness: .7, roughness: .3 })); bell.position.set(0, 24, 4.5); g.add(bell); g.userData.bell = bell; g.userData.setTime = (hh, mm) => { face.material.map = clockFace(hh, mm); face.material.emissiveMap = face.material.map; face.material.needsUpdate = true; }; return g; }
function stall(scene, x, z, col, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(g, 5, 2.6, 2.6, 0x8a5a35, 0, 1.3, 0, .1); const aw = canvasTex(128, 64, c => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#' + col.toString(16).padStart(6, '0'); c.fillRect(i * 16, 0, 16, 64); } }); const a = new THREE.Mesh(new THREE.BoxGeometry(5.6, .3, 3.4), new THREE.MeshStandardMaterial({ map: aw })); a.position.set(0, 5, .4); a.rotation.x = .2; a.castShadow = true; g.add(a); [-2.6, 2.6].forEach(px => box(g, .2, 2.6, .2, 0xdddddd, px, 3.8, 1.5, .05)); const fc = [0xff3b3b, 0xffa31a, 0xffd23a, 0x3dd16b]; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), M(fc[i % 4])); s.position.set(-2 + (i % 5), 2.85, -.4 + Math.floor(i / 5) * .7); s.castShadow = true; g.add(s); } return g; }
function candyShop(scene, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const wall = canvasTex(256, 256, c => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#ff8fc8'; c.fillRect(i * 16, 0, 16, 256); } });
  const b = new THREE.Mesh(new THREE.BoxGeometry(16, 11, 10), new THREE.MeshStandardMaterial({ map: wall })); b.position.y = 5.5; b.castShadow = b.receiveShadow = true; g.add(b);
  box(g, 17, 1, 11, 0xffffff, 0, 11.4, 0, .2);
  const s = sign('CANDY', 10, 2.6, '#ff2d7a', '#ffffff'); s.position.set(0, 9, 5.1); g.add(s);
  const door = box(g, 3.2, 5.4, .3, 0x6fd6ff, 0, 2.7, 5.05, .05); g.userData.door = door;
  [-5, 5].forEach(px => { box(g, 4, 3.6, .2, 0xbfe7ff, px, 4.2, 5.06, .05); lolly(g, px < 0 ? 0xff3b3b : 0x3dd16b, .9).position.set(px, 2.4, 5.3); });
  const bigL = lolly(g, 0xffd23a, 1.6); bigL.position.set(8.6, 0, 4); return g;
}
function carWash(scene, x) { const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g); [-6.5, 6.5].forEach(z => box(g, 14, 10, .6, 0x4f7fd9, 0, 5, z, .1)); box(g, 14, .6, 13.6, 0x4f7fd9, 0, 10.2, 0, .1); const s = sign('CAR WASH', 10, 2.4, '#ffd23a', '#1b3a8a'); s.position.set(-7.2, 12, 0); s.rotation.y = -HALF; g.add(s); const brushes = []; [-3.5, 3.5].forEach(px => [-4, 4].forEach(z => { const br = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 8, 12), M(0x2f9cf0, { flatShading: true, roughness: 1 })); br.position.set(px, 5, z); br.castShadow = true; g.add(br); brushes.push(br); })); const foam = []; const r = rng(4); for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(.5 + r() * .6, 1), M(0xffffff, { roughness: .6 })); f.position.set((r() - .5) * 13, r() * 9, (r() - .5) * 11); g.add(f); foam.push({ f, o: r() * 6 }); } g.userData.tick = T => { brushes.forEach((b, i) => b.rotation.y = T * 12 * (i % 2 ? 1 : -1)); foam.forEach(({ f, o }) => { f.position.y = ((o + T * 1.5) % 9) + .5; }); }; return g; }

// ---------- environments ----------
function street(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [150, 480], shadowSize: o.shadow ?? 40, sun: o.sun ?? 2.6, hemi: o.hemi ?? 1.25 }); const { scene } = sh;
  ground(scene, o.grass ?? 0x7cc66a, 1400); patch(scene, 0, 0, 1400, 15, 0x5a5f6a); patch(scene, 0, -10, 1400, 5, 0xc9c3b6, .03); patch(scene, 0, 10, 1400, 5, 0xc9c3b6, .03);
  for (let x = -200; x < 200; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04);
  const seed = o.seed ?? 0;
  for (let i = 0; i < 34; i++) building(scene, -210 + i * 12.5, -19, 11.5, 11 + ((i * 7 + seed) % 12), 10, COLS[(i + seed) % COLS.length]);
  if (o.front) for (let i = 0; i < 34; i++) building(scene, -210 + i * 12.5, 21, 11.5, 11 + ((i * 5 + seed) % 10), 10, COLS[(i + 3 + seed) % COLS.length]);
  for (let x = -120; x < 120; x += 24) { tree(scene, x + 6, -12.5, 0x5bbf4a, .8); lamp(scene, x + 18, -11); }
  const mirrors = [];
  if (o.mirrors) for (let x = -100; x < 100; x += 16) { const m = mirror(scene, 3.4, 5.6); m.position.set(x + 2, 0, -11.5); mirrors.push(m); }
  let crowd = () => {};
  if (o.crowd) { const r = rng(seed + 9); const cs = []; for (let i = 0; i < o.crowd; i++) { const c = randomChar(pick(['happy', 'grin', 'shock'])); c.g.position.set((o.cx0 ?? -40) + i * ((o.cx1 ?? 40) - (o.cx0 ?? -40)) / o.crowd + r() * 2, 0, -9.5 - r() * 2); c.g.rotation.y = r() * .4 - .2; scene.add(c.g); cs.push({ c, ph: r() * 6 }); } crowd = (T, k = 1) => cs.forEach(({ c, ph }) => k > .5 ? cheerPose(c, T + ph) : idlePose(c, T + ph, .5)); }
  return { sh, scene, crowd, mirrors };
}
function inside(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xfff3e6, fog: null, sun: 1.6, hemi: 1.1, shadowSize: 18 }); const { scene } = sh;
  room(scene, 40, 30, 16, o.wall ?? 0xffe0ec, M(o.floor ?? 0xd8b48a));
  const lt = new THREE.PointLight(0xfff0d0, 260, 60); lt.position.set(0, 13, 6); scene.add(lt);
  return { sh, scene };
}
function maze(o = {}) {
  const sh = makeShell({ sky: 0x2a2350, fog: [30, 120], sun: 1.4, hemi: 1.3, shadowSize: 40 }); const { scene } = sh;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ map: checkerTex('#e8e2ff', '#6b5bd6', 8), roughness: .4 })); f.material.map.repeat.set(30, 30); f.rotation.x = -HALF; f.receiveShadow = true; scene.add(f);
  const r = rng(o.seed ?? 3); const panels = [];
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 0; j++) { if (r() < .35) continue; const m = mirror(scene, 4.6, 8, { frame: 0xb7a6ff, opacity: .35, legs: false }); m.position.set(i * 7 + 3.5, 0, j * 7); m.rotation.y = r() < .5 ? 0 : HALF; m.userData.glow(.35); panels.push(m); }
  const lts = [0xff5fa2, 0x6fd6ff, 0xffd23a].map((c, i) => { const l = new THREE.PointLight(c, 300, 60); l.position.set(-14 + i * 14, 12, 4); scene.add(l); return l; });
  const ivys = []; const n = o.ivys ?? 20; for (let k = 0; k < n; k++) { const c = ivy(pick(['shock', 'happy', 'angry', 'grin']), r() < .5 ? -1 : 1, r() < .3); const a = k / n * Math.PI * 2; const rr = 8 + r() * 22; c.g.position.set(Math.cos(a) * rr, 0, -Math.abs(Math.sin(a)) * rr * .8 - 3); c.g.rotation.y = r() * 6.28; scene.add(c.g); ivys.push({ c, ph: r() * 6 }); }
  return { sh, scene, ivys, panels, lts };
}

// ======================= SHOTS =======================
// 1 HOOK – Ivy sprinting after her identical twin who carries a candy bag; candy flying, mirrors flashing
S(0, 1.49, () => {
  const { sh, scene, crowd } = street({ seed: 1, mirrors: true, crowd: 8, cx0: -20, cx1: 30 }); const camera = sh.camera; const a = ivy('determined', -1); a.g.rotation.y = HALF; scene.add(a.g); const b = ivy('grin', 1, true); b.g.rotation.y = HALF; scene.add(b.g); const cr = candyRain(scene, 30, 7); const sp = sparkles(scene, 20);
  return { ...sh, update(T) {
    const x = -6 + T * 13; a.g.position.set(x, 0, 1.5); b.g.position.set(x + 6, 0, -1.2); runPose(a, T * 16, 1); runPose(b, T * 16 + 1, 1); b.armR.rotation.x = -.4; crowd(T, 0); cr((T * 1.3) % 1, x + 5, 3, -1); sp(T, x + 6, 2, -1.2, 1);
    const k = easeOut(seg(T, 0, 1.49)); look(camera, x + lerp(16, 13, k), lerp(3.5, 4.5, k), lerp(8, 11, k), x + 3, 4, 0, .15, T); sh.focus(x, 0, 0);
    return { popups: P(T, .05, 'SHE IS CHASING...', '#ffffff', .13, true), punch: 0, speed: .7, vignette: .2 };
  } };
});
// 2 herself! – two identical faces side by side
S(1.49, 2.43, () => {
  const { sh, scene } = street({ seed: 2, mirrors: true }); const camera = sh.camera; const a = ivy('shock', -1); a.g.position.set(-1.7, 0, 0); a.g.rotation.y = .35; scene.add(a.g); const b = ivy('grin', 1, true); b.g.position.set(1.7, 0, 0); b.g.rotation.y = -.35; scene.add(b.g);
  return { ...sh, update(T) {
    idlePose(a, T, .3); idlePose(b, T, .3); a.armL.rotation.z = -2.4;
    const k = easeOut(seg(T, 1.49, 2.43)); look(camera, 0, 5, lerp(13, 10.5, k), 0, 4.6, 0, shake(T, 1.5, .12), T); sh.focus(0, 0, 0);
    return { popups: P(T, 1.52, 'HERSELF?!', '#6fd6ff', .13, true), punch: 1.51 };
  } };
});
// 3 only one of them is real – dark, two spotlights, question marks
S(2.43, 4.02, () => {
  const { sh, scene } = street({ seed: 3, sky: 0x1f2348, sun: .4, hemi: .4 }); const camera = sh.camera; const a = ivy('neutral', -1); a.g.position.set(-2.2, 0, 0); scene.add(a.g); const b = ivy('neutral', 1, true); b.g.position.set(2.2, 0, 0); scene.add(b.g);
  [a, b].forEach(c => { const sl = new THREE.SpotLight(0xfff0c0, 400, 40, .25, .5); sl.position.set(c.g.position.x, 18, 5); sl.target = c.g; scene.add(sl); });
  const q = sign('?', 1.4, 1.6, '#ffd23a', '#1b1f2a'); scene.add(q);
  return { ...sh, update(T) {
    idlePose(a, T, .4); idlePose(b, T + 1, .4); q.position.set(0, 7 + Math.sin(T * 4) * .3, 0); q.rotation.y = Math.sin(T * 3) * .5;
    const k = ease(seg(T, 2.43, 4.02)); look(camera, lerp(-4, 4, k), 5.5, 14, 0, 4.4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 2.88, 'ONLY ONE IS REAL', '#ffd23a', .13, true), punch: 2.45, vignette: .6 };
  } };
});
// 4 In a town where your reflection… – aerial over town, glowing mirrors everywhere
S(4.02, 6.0, () => {
  const { sh, scene, mirrors } = street({ seed: 4, front: true, mirrors: true, shadow: 70 }); const camera = sh.camera;
  const r = rng(4); for (let i = 0; i < 50; i++) { const x = (r() - .5) * 300, z = (r() - .5) * 300; if (Math.abs(z) < 30) continue; building(scene, x, z, 9 + r() * 5, 8 + r() * 22, 9 + r() * 5, COLS[i % COLS.length]); }
  const big = mirror(scene, 10, 16); big.position.set(0, 0, -8);
  return { ...sh, update(T) {
    const g = .5 + Math.sin(T * 6) * .4; mirrors.forEach(m => m.userData.glow(g)); big.userData.glow(1.2);
    const k = ease(seg(T, 4.02, 6.0)); look(camera, lerp(-40, 8, k), lerp(55, 22, k), lerp(55, 40, k), 0, 6, -6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 4.05, 'IN A TOWN...', '#ffffff', .13, true), punch: 4.04 };
  } };
});
// 5 step out of the mirror for one hour, every single day – a reflection walks out through the glowing glass
S(6.0, 8.13, () => {
  const { sh, scene } = street({ seed: 5 }); const camera = sh.camera; const m = mirror(scene, 4.4, 7, { opacity: .55 }); const c = randomChar('grin'); scene.add(c.g); const ring = glowRing(scene); const sp = sparkles(scene, 30);
  const s = sign('1 HOUR', 5, 1.8, '#1b1f2a', '#6fd6ff'); s.position.set(5.5, 6, -1); s.rotation.y = -.3; scene.add(s);
  return { ...sh, update(T) {
    const u = seg(T, 6.2, 7.4); c.g.position.set(0, 0, lerp(-2.5, 3, ease(u))); runPose(c, T * 8, .5 * (u > 0 && u < 1 ? 1 : 0)); if (u >= 1) cheerPose(c, T); m.userData.glow(1 + Math.sin(T * 10) * .3); ring.position.set(0, 4, .1); ring.scale.setScalar(1 + (T * 1.5 % 1) * .6); ring.material.opacity = .8 - (T * 1.5 % 1) * .8; sp(T, 0, 1, .5, 1); s.visible = T > 7.25;
    const k = ease(seg(T, 6.0, 8.13)); look(camera, lerp(6, 2, k), lerp(4, 5, k), lerp(16, 15, k), 0, 4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 6.05, 'STEP OUT!', '#6fd6ff', .13, true, 1.2).concat(P(T, 7.25, '1 HOUR A DAY!', '#ffd23a', .13, true)), punch: T > 7.2 ? 7.27 : 6.02 };
  } };
});
// 6 At noon – clock tower hits 12, bell swings
S(8.13, 9.4, () => {
  const { sh, scene } = street({ seed: 6 }); const camera = sh.camera; const ct = clockTower(scene, 0, -8, 12, 0);
  return { ...sh, update(T) {
    ct.userData.bell.rotation.z = Math.sin(T * 10) * .4;
    const k = easeOut(seg(T, 8.13, 9.4)); look(camera, lerp(6, 3, k), lerp(8, 18, k), lerp(28, 22, k), 0, 20, -8, shake(T, 8.26, .3), T); sh.focus(0, 0, -8);
    return { popups: P(T, 8.26, '12:00 NOON!', '#ffffff', .13, true), punch: 8.24 };
  } };
});
// 7 every mirror in town starts to glow – street of mirrors flashing on one after another
S(9.4, 10.56, () => {
  const { sh, scene, mirrors, crowd } = street({ seed: 7, mirrors: true, crowd: 10, cx0: -30, cx1: 30 }); const camera = sh.camera;
  return { ...sh, update(T) {
    const u = T - 9.4; mirrors.forEach((m, i) => m.userData.glow(u * 6 > i - 3 ? 1.4 + Math.sin(T * 12 + i) * .3 : 0)); crowd(T, 0);
    look(camera, lerp(-18, -6, u / 1.16), 4, 6, lerp(10, 22, u / 1.16), 3.5, -11.5, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 9.92, 'GLOW!', '#6fd6ff', .13, true), punch: 9.9, vignette: .15 };
  } };
});
// 8 The barber's reflection cuts his hair – reflection steps out with scissors, hair flies
S(10.56, 12.16, () => {
  const { sh, scene } = inside({ wall: 0xd6ecff, floor: 0xe8e2d4 }); const camera = sh.camera;
  const chair = new THREE.Group(); scene.add(chair); box(chair, 3, 1, 3, 0xe63946, 0, 2.2, 0, .2); box(chair, 3, 3, .6, 0xe63946, 0, 3.8, -1.3, .2); box(chair, .8, 2, .8, 0x999999, 0, 1, 0, .1);
  const b = barber('shock'); b.g.position.set(0, 1.2, 0); scene.add(b.g); const m = mirror(scene, 6, 7, { legs: false }); m.position.set(0, 1.5, -6);
  const r = barber('grin'); r.g.position.set(2.6, 0, 1.5); r.g.rotation.y = -.8; scene.add(r.g); const sc = new THREE.Group(); r.armR.add(sc); sc.position.set(0, -2.2, .3); [-.2, .2].forEach(z => { const bl = box(sc, .12, 1.2, .3, 0xc0c6cf, 0, 0, z, .03); bl.rotation.x = z * 2; });
  const hairs = []; for (let i = 0; i < 14; i++) { const h = box(scene, .25, .25, .25, 0x111111, 0, 0, 0, .05); hairs.push({ h, a: i * .9 }); }
  return { ...sh, update(T) {
    resetPose(b); b.hips.position.y = 1.0; b.legL.rotation.x = -1.4; b.legR.rotation.x = -1.4; b.armL.rotation.z = -.4; b.armR.rotation.z = .4; m.userData.glow(.8);
    idlePose(r, T, .2); r.armR.rotation.x = -1.7 + Math.sin(T * 20) * .15; sc.rotation.z = Math.sin(T * 30) * .3;
    hairs.forEach(({ h, a }) => { const u = (T * 1.2 + a / 6) % 1; h.position.set(Math.cos(a) * u * 3, 6.6 - u * 5, Math.sin(a) * u * 2 + .3); });
    const k = ease(seg(T, 10.56, 12.16)); look(camera, lerp(-6, -3, k), 6, lerp(14, 12, k), .6, 5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 11.39, 'SNIP SNIP!', '#ffffff', .13, true), punch: 10.58 };
  } };
});
// 9 The baker's reflection eats all the cookies
S(12.16, 14.08, () => {
  const { sh, scene } = inside({ wall: 0xffe8c4, floor: 0xb98a5a }); const camera = sh.camera; box(scene, 12, 3, 3, 0x8a5a35, 0, 1.5, -1, .1); const m = mirror(scene, 6, 7, { legs: false }); m.position.set(0, 1, -8);
  const ck = []; for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .25, 14), M(0xd9a05b)); c.position.set(-4 + (i % 6) * 1.6, 3.15, -1.6 + Math.floor(i / 6) * 1.2); c.castShadow = true; scene.add(c); ck.push(c); }
  const bk = baker('shock'); bk.g.position.set(-3.5, 0, 2.5); bk.g.rotation.y = .5; scene.add(bk.g); const rf = baker('grin'); rf.g.position.set(2.5, 0, 2.2); rf.g.rotation.y = -.4; scene.add(rf.g);
  return { ...sh, update(T) {
    const eaten = Math.floor(seg(T, 12.5, 13.9) * 12); ck.forEach((c, i) => c.visible = i >= eaten); shockPose(bk, T); idlePose(rf, T, .3); rf.armR.rotation.x = -2.2 + Math.abs(Math.sin(T * 12)) * .9; rf.head.rotation.x = Math.sin(T * 24) * .08; m.userData.glow(.8);
    const k = ease(seg(T, 12.16, 14.08)); look(camera, lerp(4, -1, k), 6.5, lerp(16, 14, k), 0, 4.2, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 12.26, 'NOM NOM NOM!', '#d9a05b', .13, true, 1.3).concat(P(T, 13.6, 'ALL GONE!', '#ff2d55', .13, true)), punch: T > 13.55 ? 13.62 : 12.18 };
  } };
});
// 10 Grandpa's reflection finally does his push-ups – grandpa sips tea, reflection does push-ups at turbo speed
S(14.08, 16.15, () => {
  const { sh, scene } = inside({ wall: 0xd8f0d0, floor: 0xa8744a }); const camera = sh.camera; const m = mirror(scene, 6, 7, { legs: false }); m.position.set(0, 1, -8);
  const gp = grandpa('calm'); gp.g.position.set(-3.5, 0, 0); gp.g.rotation.y = .5; scene.add(gp.g); const ch = box(scene, 3, 2, 3, 0x9b6bd6, -3.5, 1, -.3, .2); const cup = box(scene, .5, .6, .5, 0xffffff, 0, 0, 0, .1); gp.armR.add(cup); cup.position.set(0, -1.9, .4);
  const rf = grandpa('determined'); rf.g.position.set(1.2, 0, 3.2); rf.g.rotation.y = -HALF; scene.add(rf.g); const sw = []; for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.15, 6, 5), M(0x7fd0ff)); scene.add(d); sw.push(d); }
  return { ...sh, update(T) {
    resetPose(gp); gp.hips.position.y = 1.3; gp.legL.rotation.x = -1.4; gp.legR.rotation.x = -1.4; gp.armR.rotation.x = -1.2 - Math.max(0, Math.sin(T * 2)) * .6; gp.head.rotation.x = Math.sin(T * 2) * .1;
    resetPose(rf); const p = Math.abs(Math.sin(T * 14)); rf.hips.rotation.x = HALF - .05; rf.hips.position.y = .9 + p * .9; rf.armL.rotation.x = -HALF + p * .6; rf.armR.rotation.x = -HALF + p * .6; m.userData.glow(.8);
    sw.forEach((d, i) => { const u = (T * 2 + i / 4) % 1; d.position.set(2.5 + Math.cos(i * 2) * 1.5 * u + 1.5, 3 + u * 1.5 - u * u * 3, 2 + Math.sin(i * 2) * u); });
    const k = ease(seg(T, 14.08, 16.15)); look(camera, lerp(4, 2, k), lerp(5.5, 6.5, k), lerp(20, 18, k), 0, 3, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 14.08, 'GRANDPA?!', '#ffffff', .13, true, 1.1).concat(P(T, 15.3, '1000 PUSH-UPS!', '#3dd16b', .13, true)), punch: T > 15.25 ? 15.33 : 14.1 };
  } };
});
// 11 And the police officer's reflection… – cop walks past, his reflection pulls out a ticket book
S(16.15, 17.6, () => {
  const { sh, scene } = street({ seed: 11, mirrors: true }); const camera = sh.camera; const car = vehicle(scene, 0x2850b8); car.position.set(-5, 0, 3); const cop = COP(); cop.g.position.set(2, 0, 4); cop.g.rotation.y = -.3; cop.setFace('shock'); scene.add(cop.g); const rf = COP(); rf.setFace('grin'); rf.g.position.set(5, 0, 2); rf.g.rotation.y = -1; scene.add(rf.g); const pad = box(scene, .8, 1, .15, 0xffffff, 0, 0, 0, .03); rf.armL.add(pad); pad.position.set(0, -2.1, .5);
  return { ...sh, update(T) {
    idlePose(cop, T, .3); cop.armL.rotation.z = -2.4; idlePose(rf, T, .2); rf.armL.rotation.x = -1.3; rf.armR.rotation.x = -1.4 + Math.sin(T * 25) * .2;
    const k = ease(seg(T, 16.15, 17.6)); look(camera, lerp(10, 7, k), 5, lerp(17, 14, k), 2, 4, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 16.32, 'THE POLICE?!', '#2f7bd8', .13, true), punch: 16.17 };
  } };
});
// 12 …gives him a parking ticket! – ticket slaps onto the cop's own car
S(17.6, 18.75, () => {
  const { sh, scene } = street({ seed: 12 }); const camera = sh.camera; const car = vehicle(scene, 0x2850b8); car.rotation.y = .2; const t = sign('TICKET\n$500', 1.8, 1.4, '#ffffff', '#e63946', { border: '#e63946' }); scene.add(t); const cop = COP(); cop.setFace('angry'); cop.g.position.set(-2, 0, 4.5); scene.add(cop.g);
  return { ...sh, update(T) {
    const u = easeOut(seg(T, 17.6, 18.1)); t.position.set(lerp(6, .6, u), lerp(9, 4.6, u), lerp(4, 1.95, u)); t.rotation.set(-.1, .2, (1 - u) * 3); shockPose(cop, T);
    look(camera, 2, 5, 11, 0, 3.8, 1, shake(T, 18.1, .25), T); sh.focus(0, 0, 0);
    return { popups: P(T, 18.11, 'TICKET!', '#e63946', .13, true), punch: 18.12 };
  } };
});
// 13 Ivy loves her reflection – Ivy hugging her own mirror
S(18.75, 20.18, () => {
  const { sh, scene } = street({ seed: 13, mirrors: true }); const camera = sh.camera; const m = mirror(scene, 4.4, 7, { opacity: .4 }); m.position.z = -.5; const a = ivy('love', -1); a.g.position.set(-1.6, 0, .7); a.g.rotation.y = .8; scene.add(a.g); const b = ivy('love', 1); b.g.position.set(1.6, 0, .7); b.g.rotation.y = -.8; scene.add(b.g); const hearts = sparkles(scene, 14, [0xff3b6b, 0xff8fab]);
  return { ...sh, update(T) {
    idlePose(a, T, .3); idlePose(b, T, .3); a.armR.rotation.x = -1.2; b.armL.rotation.x = -1.2; m.userData.glow(.6); hearts(T, 0, 6, .5, .8);
    const k = ease(seg(T, 18.75, 20.18)); look(camera, lerp(-2, 2, k), 5.5, lerp(13, 11, k), 0, 4.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 18.8, 'MEET IVY', '#2ec4b6', .13, true), punch: 18.77 };
  } };
});
// 14 They dance, they play – disco dance on the plaza
S(20.18, 21.38, () => {
  const { sh, scene, crowd } = street({ seed: 14, mirrors: true, crowd: 10, cx0: -20, cx1: 20 }); const camera = sh.camera; const a = ivy('grin', -1); a.g.position.set(-2, 0, 0); scene.add(a.g); const b = ivy('grin', 1); b.g.position.set(2, 0, 0); scene.add(b.g); const cf = confettiSystem(scene, 40, new THREE.Vector3(0, 9, 0));
  return { ...sh, update(T) {
    danceP(a, T); danceP(b, T, Math.PI); crowd(T, 1); cf(T - 20.2);
    const k = seg(T, 20.18, 21.38); look(camera, Math.sin(k * 2) * 8, 4.5, 13 - k * 2, 0, 4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 20.29, 'DANCE!', '#ff5fa2', .13, true, .7).concat(P(T, 21.0, 'PLAY!', '#ffd23a', .13, true)), punch: T > 20.95 ? 21.02 : 20.2 };
  } };
});
// 15 they share ice cream – one giant cone, two spoons
S(21.38, 22.46, () => {
  const { sh, scene } = street({ seed: 15 }); const camera = sh.camera; bench(scene, 0, 0); const a = ivy('happy', -1); a.g.position.set(-1.2, 0, .3); scene.add(a.g); const b = ivy('happy', 1); b.g.position.set(1.2, 0, .3); scene.add(b.g);
  const ic = new THREE.Group(); scene.add(ic); const cone = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.8, 12), M(0xd9a05b)); cone.rotation.x = Math.PI; cone.position.y = 0; ic.add(cone); [0xff8fab, 0x8fe3a0, 0xfff1c4].forEach((c, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.65, 12, 10), M(c)); s.position.y = 1.0 + i * .75; ic.add(s); });
  return { ...sh, update(T) {
    [a, b].forEach((c, i) => { resetPose(c); c.hips.position.y = 1.5; c.legL.rotation.x = -1.4; c.legR.rotation.x = -1.4; c.head.rotation.y = (i ? -1 : 1) * .3; }); a.armR.rotation.x = -1.3; b.armL.rotation.x = -1.3; ic.position.set(0, 4.2, 1.2); ic.rotation.y = T * 2;
    const k = ease(seg(T, 21.38, 22.46)); look(camera, lerp(-2, 0, k), 5.5, lerp(11, 9, k), 0, 4.4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 21.5, 'ICE CREAM!', '#ff8fab', .13, true), punch: 21.4 };
  } };
});
// 16 But today her reflection winks… – dramatic close on the twin with the star on the other side, darker sky
S(22.46, 24.34, () => {
  const { sh, scene } = street({ seed: 16, sky: 0x7b6fb8, sun: 1.4, hemi: .9 }); const camera = sh.camera; const b = ivy('grin', 1); scene.add(b.g); const sp = sparkles(scene, 10);
  return { ...sh, update(T) {
    idlePose(b, T, .2); const w = T > 23.7 && T < 24.05; b.setFace(w ? 'calm' : 'grin'); sp(T, 0, 3.5, 0, 0);
    const k = easeOut(seg(T, 22.46, 24.34)); look(camera, lerp(-3, -.4, k), lerp(5, 4.9, k), lerp(10, 5.5, k), 0, 4.7, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 22.5, 'BUT TODAY...', '#ffffff', .13, true, 1.2).concat(P(T, 23.74, '*WINK*', '#ffd23a', .13, true)), vignette: .5, punch: T > 23.7 ? 23.74 : 22.48 };
  } };
});
// 17 …and runs straight into the candy store!
S(24.34, 26.18, () => {
  const { sh, scene } = street({ seed: 17 }); const camera = sh.camera; const shop = candyShop(scene, 0, -12); const b = ivy('grin', 1); scene.add(b.g);
  return { ...sh, update(T) {
    const u = seg(T, 24.34, 25.7); b.g.position.set(lerp(-12, 0, u), 0, lerp(5, -6.5, ease(u))); b.g.rotation.y = Math.atan2(12, -11.5); runPose(b, T * 16, 1); b.g.visible = T < 25.75; shop.userData.door.rotation.y = T > 25.6 ? -1.2 : 0;
    const k = ease(seg(T, 24.34, 26.18)); look(camera, lerp(-14, -4, k), lerp(4, 7, k), lerp(14, 16, k), lerp(-6, 0, k), 5, -6, .05, T); sh.focus(0, 0, -6);
    return { popups: P(T, 25.15, 'CANDY STORE!', '#ff2d7a', .13, true), punch: 24.36, speed: .4 };
  } };
});
// 18 CTA 1 – our Ivy turns to the viewer and points: comment MIRROR (shop in background)
S(26.18, 28.52, () => {
  const { sh, scene } = street({ seed: 18, mirrors: true }); const camera = sh.camera; candyShop(scene, 4, -14); const a = ivy('grin', -1); scene.add(a.g); const m = mirror(scene, 4, 6.5); m.position.set(-4, 0, -3); m.rotation.y = .4;
  return { ...sh, update(T) {
    pointPose(a, T); m.userData.glow(.8 + Math.sin(T * 8) * .3);
    const k = easeOut(seg(T, 26.18, 27.2)); look(camera, lerp(2, .5, k), 5, lerp(15, 11, k), 0, 4.4, 0, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'comment', t0: 26.2, text: 'COMMENT "MIRROR"', sub: 'would you trust yours?' }, popups: P(T, 26.2, 'YOUR TURN!', '#ffd23a', .13, true), punch: 26.2 };
  } };
});
// 19 grabs every lolli– lollipop – inside the candy store, sweeping jars into the bag
S(28.52, 30.82, () => {
  const { sh, scene } = inside({ wall: 0xffd6ea, floor: 0xfff1f6 }); const camera = sh.camera; box(scene, 14, 3, 3, 0xff8fc8, 0, 1.5, -2, .2); const ls = []; for (let i = 0; i < 10; i++) { const l = lolly(scene, [0xff3b3b, 0x3dd16b, 0xffd23a, 0x4fc3ff, 0xff5fa2][i % 5], .8); l.position.set(-5.5 + i * 1.2, 3, -2.2); ls.push(l); }
  for (let i = 0; i < 6; i++) { const j = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 2, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); j.position.set(-6 + i * 2.4, 9, -14.5); scene.add(j); box(scene, 18, .3, 2, 0xffffff, 0, 7.9, -14.5, .1); }
  const b = ivy('grin', 1, true); b.g.position.set(0, 0, .8); b.g.rotation.y = Math.PI; scene.add(b.g);
  return { ...sh, update(T) {
    const u = seg(T, 28.6, 30.6); const n = Math.floor(u * 10); ls.forEach((l, i) => { const gone = i < n; l.visible = !gone || (i === n - 1 && u * 10 - n < .5); if (gone) { const w = u * 10 - i; l.position.set(-5.5 + i * 1.2 + w * 3, 3 + w * 2, -2.2 + w * 3); } });
    b.g.position.x = lerp(-5, 5, u); runPose(b, T * 10, .3); b.armL.rotation.x = -1.6 + Math.sin(T * 20) * .4;
    const k = ease(seg(T, 28.52, 30.82)); look(camera, lerp(-5, 5, k), 11, 11, lerp(-4, 4, k), 2.5, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 28.99, 'GRAB GRAB GRAB!', '#ff5fa2', .13, true, 1.25).concat(P(T, 30.27, 'LOLLIPOPS!', '#ffd23a', .13, true)), punch: T > 30.2 ? 30.27 : 28.54 };
  } };
});
// 20 …and blasts out the door! – door flies off, candy explosion
S(30.82, 32.13, () => {
  const { sh, scene } = street({ seed: 20 }); const camera = sh.camera; const shop = candyShop(scene, 0, -12); const b = ivy('grin', 1, true); b.g.rotation.y = .2; scene.add(b.g); const cr = candyRain(scene, 50, 20); const ds = dustSystem(scene, 20, 0xffd6ea);
  return { ...sh, update(T) {
    const u = seg(T, 30.98, 32.13); b.g.position.set(lerp(0, 4, u), u > 0 ? Math.sin(u * Math.PI) * 2 : 0, lerp(-6.5, 6, u)); runPose(b, T * 16, 1); b.g.visible = T > 30.98;
    const d = shop.userData.door; if (T > 30.98) { const w = T - 30.98; d.position.set(w * 6, 2.7 + w * 6 - w * w * 8, 5.05 + w * 10); d.rotation.set(w * 5, w * 3, 0); }
    cr(T - 31.0, 0, 3, -6); ds(T - 31.0, 0, -6);
    look(camera, 8, 5, 16, 1, 4, -4, shake(T, 31.0, .5), T); sh.focus(0, 0, -6);
    return { popups: P(T, 30.98, 'BOOM!', '#ff2d55', .13, true), punch: 31.0, speed: .6 };
  } };
});
// 21 The shop owner screams – owner bursting out, angry, steam
S(32.13, 33.6, () => {
  const { sh, scene } = street({ seed: 21 }); const camera = sh.camera; candyShop(scene, 0, -10); const o = owner('angry'); o.g.position.set(0, 0, -3); scene.add(o.g); const steam = sparkles(scene, 16, [0xffffff, 0xdddddd]);
  return { ...sh, update(T) {
    shockPose(o, T); o.armL.rotation.z = -2.9 + Math.sin(T * 20) * .2; o.armR.rotation.z = 2.9 - Math.sin(T * 20) * .2; o.hips.position.y = 2 + Math.abs(Math.sin(T * 12)) * .3; steam(T, 0, 6.5, -3, .5);
    const k = easeOut(seg(T, 32.13, 33.6)); look(camera, lerp(2, .3, k), 5, lerp(14, 9.5, k), 0, 4.8, -3, shake(T, 32.6, .2), T); sh.focus(0, 0, 0);
    return { popups: P(T, 32.29, 'THE SHOP OWNER...', '#ffffff', .13, true), punch: 32.15 };
  } };
});
// 22 "Ivy! Stop, thief!" – owner points at OUR Ivy (no bag) who was just walking by
S(33.6, 34.62, () => {
  const { sh, scene, crowd } = street({ seed: 22, crowd: 8, cx0: -16, cx1: 16 }); const camera = sh.camera; const o = owner('angry'); o.g.position.set(-3, 0, 0); o.g.rotation.y = HALF * .8; scene.add(o.g); const a = ivy('shock', -1); a.g.position.set(3, 0, 1); a.g.rotation.y = -.6; scene.add(a.g);
  return { ...sh, update(T) {
    pointPose(o, T); o.armR.rotation.x = -1.6; shockPose(a, T); crowd(T, 0);
    look(camera, 0, 5, 14, 0, 4, 0, shake(T, 33.95, .25), T); sh.focus(0, 0, 0);
    return { popups: P(T, 33.7, 'STOP, THIEF!', '#ff2d55', .13, true), punch: 33.7 };
  } };
});
// 23 But Ivy didn't do it! – Ivy shaking her head, hands up
S(34.62, 35.81, () => {
  const { sh, scene } = street({ seed: 23 }); const camera = sh.camera; const a = ivy('shock', -1); scene.add(a.g);
  return { ...sh, update(T) {
    noPose(a, T);
    const k = easeOut(seg(T, 34.62, 35.81)); look(camera, lerp(-2, 0, k), 5, lerp(11, 8.5, k), 0, 4.6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 34.75, 'NOT ME!', '#2ec4b6', .13, true), punch: 34.64 };
  } };
});
// 24 She chases her reflection across the market – stalls, fruit flying
S(35.81, 37.66, () => {
  const { sh, scene, crowd } = street({ seed: 24, crowd: 6, cx0: 0, cx1: 60 }); const camera = sh.camera; for (let i = 0; i < 8; i++) stall(scene, i * 9, -6.5, [0xe63946, 0x2f7bd8, 0x3dd16b, 0xffa31a][i % 4]);
  const a = ivy('determined', -1); a.g.rotation.y = HALF; scene.add(a.g); const b = ivy('grin', 1, true); b.g.rotation.y = HALF; scene.add(b.g); const cr = candyRain(scene, 24, 24);
  return { ...sh, update(T) {
    const u = T - 35.81; const bx = 4 + u * 14, ax = bx - 7; b.g.position.set(bx, b.g.position.y = Math.max(0, Math.sin(u * 3.4) * 2.2), 0); a.g.position.set(ax, 0, 2); runPose(a, T * 16, 1); runPose(b, T * 16 + 1, 1); crowd(T, 0); cr((u * 1.4) % 1, bx, 2, -2);
    look(camera, ax - 6, 5.5, 13, bx - 1, 3.5, 0, .12, T); sh.focus(bx, 0, 0);
    return { popups: P(T, 36.0, 'CHASE!', '#ffd23a', .13, true, .9).concat(P(T, 37.06, 'THE MARKET!', '#ffffff', .13, true)), punch: T > 37 ? 37.06 : 35.83, speed: .7 };
  } };
});
// 25 through the car wash! – brushes spinning, foam everywhere
S(37.66, 38.85, () => {
  const { sh, scene } = street({ seed: 25 }); const camera = sh.camera; const cw = carWash(scene, 0); const a = ivy('shock', -1); a.g.rotation.y = HALF; scene.add(a.g); const b = ivy('grin', 1, true); b.g.rotation.y = HALF; scene.add(b.g);
  return { ...sh, update(T) {
    const u = T - 37.66; cw.userData.tick(T); b.g.position.set(-5 + u * 9, 0, .8); a.g.position.set(-10 + u * 9, 0, -.8); runPose(a, T * 16, 1); runPose(b, T * 16 + 1, 1);
    look(camera, 16, 5.5, 1.5, -2, 4, 0, .1, T); sh.focus(0, 0, 0);
    return { popups: P(T, 37.8, 'CAR WASH!', '#2f9cf0', .13, true), punch: 37.68, speed: .5 };
  } };
});
// 26 into the giant mirror maze! – huge building, both dive in
S(38.85, 40.06, () => {
  const { sh, scene } = street({ seed: 26, sky: 0x8d7fd6 }); const camera = sh.camera; const g = new THREE.Group(); g.position.set(0, 0, -16); scene.add(g); box(g, 36, 18, 12, 0x6b5bd6, 0, 9, 0, .3); const mm = mirror(g, 8, 10, { legs: false }); mm.position.set(0, 0, 6.2); mm.userData.glow(1.4); const s = sign('MIRROR MAZE', 22, 3.6, '#ffd23a', '#3a1f8a'); s.position.set(0, 15, 6.4); g.add(s);
  const a = ivy('determined', -1); scene.add(a.g); const b = ivy('grin', 1, true); scene.add(b.g);
  return { ...sh, update(T) {
    const u = T - 38.85; b.g.position.set(1, 0, lerp(2, -10, u / 1.0)); a.g.position.set(-1, 0, lerp(8, -4, u / 1.2)); [a, b].forEach(c => { c.g.rotation.y = Math.PI; runPose(c, T * 16, 1); c.g.visible = c.g.position.z > -9.8; });
    const k = easeOut(seg(T, 38.85, 40.06)); look(camera, lerp(-10, -4, k), lerp(4, 8, k), lerp(20, 24, k), 0, 9, -12, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 38.85, 'MIRROR MAZE!', '#ffd23a', .13, true), punch: 38.87, vignette: .2 };
  } };
});
// 27 CTA 2 – inside the maze, Ivy turns to the viewer: follow now
S(40.06, 42.30, () => {
  const { sh, scene, ivys } = maze({ seed: 27, ivys: 12 }); const camera = sh.camera; const a = ivy('grin', -1); a.g.position.set(0, 0, 6); scene.add(a.g);
  return { ...sh, update(T) {
    pointPose(a, T); ivys.forEach(({ c, ph }) => idlePose(c, T + ph, .5));
    const k = easeOut(seg(T, 40.06, 41)); look(camera, Math.sin(T * .8) * 2, 5, lerp(22, 17, k), 0, 4.5, 6, 0, T); sh.focus(0, 0, 6);
    return { cta: { kind: 'follow', t0: 40.08, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' }, popups: P(T, 41.22, 'EVEN CRAZIER!', '#ffd23a', .13, true), punch: T > 41.2 ? 41.22 : 40.08 };
  } };
});
// 28 Inside, there are a hundred Ivys – big pull-back over a sea of Ivys
S(42.30, 44.48, () => {
  const { sh, scene, ivys } = maze({ seed: 28, ivys: 34 }); const camera = sh.camera;
  return { ...sh, update(T) {
    ivys.forEach(({ c, ph }) => idlePose(c, T + ph, 1)); const k = easeOut(seg(T, 42.3, 44.48)); look(camera, 0, lerp(5, 34, k), lerp(12, 30, k), 0, 2, -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 43.31, '100 IVYS!', '#ff5fa2', .13, true), punch: 43.31 };
  } };
});
// 29 Left, right, up, down – whip-pans, Ivys even on the ceiling
S(44.48, 46.08, () => {
  const { sh, scene, ivys } = maze({ seed: 29, ivys: 24 }); const camera = sh.camera; const top = []; for (let i = 0; i < 5; i++) { const c = ivy('shock', i % 2 ? 1 : -1); c.g.rotation.z = Math.PI; c.g.position.set(-8 + i * 4, 18, -4); scene.add(c.g); top.push(c); } const ceil = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: checkerTex('#e8e2ff', '#6b5bd6', 8) })); ceil.material.map.repeat.set(12, 12); ceil.rotation.x = HALF; ceil.position.y = 18.1; scene.add(ceil);
  const dirs = [[44.48, -1, 0], [44.74, 1, 0], [45.12, 0, 1], [45.82, 0, -1]];
  return { ...sh, update(T) {
    ivys.forEach(({ c, ph }) => idlePose(c, T + ph, 1)); top.forEach((c, i) => idlePose(c, T + i, .5));
    let d = dirs[0]; for (const x of dirs) if (T >= x[0]) d = x; const tx = d[1] * 20, ty = 5 + d[2] * 14; look(camera, 0, 6, 12, tx, ty, -4, 0, T); sh.focus(0, 0, -4);
    const lab = { '-1,0': 'LEFT!', '1,0': 'RIGHT!', '0,1': 'UP!', '0,-1': 'DOWN!' }[d[1] + ',' + d[2]];
    return { popups: P(T, d[0], lab, '#ffffff', .13, true), punch: d[0] + .02, speed: .3 };
  } };
});
// 30 Which one is real? – ring of Ivys around camera, all freeze
S(46.08, 47.17, () => {
  const { sh, scene } = maze({ seed: 30, ivys: 0 }); const camera = sh.camera; const cs = []; for (let i = 0; i < 9; i++) { const c = ivy('neutral', i % 2 ? 1 : -1, i === 4); const a = i / 9 * Math.PI * 2; c.g.position.set(Math.cos(a) * 7, 0, Math.sin(a) * 7); c.g.rotation.y = -a - HALF; scene.add(c.g); cs.push(c); }
  return { ...sh, update(T) {
    cs.forEach((c, i) => idlePose(c, T + i, .2)); const a = (T - 46.08) * 1.2; look(camera, 0, 6.5, 0.01, Math.cos(a) * 7, 4.5, Math.sin(a) * 7, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 46.08, 'WHICH ONE IS REAL?', '#ffd23a', .13, true), punch: 46.1, vignette: .4 };
  } };
});
// 31 Every Ivy points at every other Ivy!
S(47.17, 49.22, () => {
  const { sh, scene } = maze({ seed: 31, ivys: 0 }); const camera = sh.camera; const cs = []; for (let i = 0; i < 7; i++) { const c = ivy('angry', i % 2 ? 1 : -1, i === 3); c.g.position.set(-9 + i * 3, 0, (i % 2) * 2); scene.add(c.g); cs.push({ c, ry: (i % 2 ? -1 : 1) * (.6 + (i % 3) * .3) }); }
  return { ...sh, update(T) {
    cs.forEach(({ c, ry }, i) => { pointPose(c, T + i); c.g.rotation.y = ry + Math.sin(T * 4 + i) * .3; });
    const k = ease(seg(T, 47.17, 49.22)); look(camera, lerp(-8, 8, k), 5.5, 16, lerp(-3, 3, k), 4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 47.49, "IT'S HER!", '#ff2d55', .13, true, .9).concat(P(T, 48.4, 'NO, HER!', '#ffd23a', .13, true)), punch: T > 48.35 ? 48.4 : 47.19 };
  } };
});
// 32 Ivy grabs the one with the candy bag
S(49.22, 50.77, () => {
  const { sh, scene } = maze({ seed: 32, ivys: 6 }); const camera = sh.camera; const a = ivy('determined', -1); a.g.position.set(-2.2, 0, 2); a.g.rotation.y = HALF * .55; scene.add(a.g); const b = ivy('shock', 1, true); b.g.position.set(1.5, 0, 2); b.g.rotation.y = -HALF * .55; scene.add(b.g);
  return { ...sh, update(T) {
    const u = easeOut(seg(T, 49.22, 49.7)); a.g.position.x = lerp(-5, -1.2, u); grabPose(a); shockPose(b, T); b.armR.rotation.z = .3;
    const k = easeOut(seg(T, 49.22, 50.77)); look(camera, lerp(0, .3, k), 5, lerp(14, 10, k), 0, 4.2, 2, shake(T, 49.7, .25), T); sh.focus(0, 0, 2);
    return { popups: P(T, 49.7, 'GOTCHA!', '#3dd16b', .13, true), punch: 49.7 };
  } };
});
// 33 the clock strikes one… – tower at 1:00, bell DONG, everything flashes
S(50.77, 52.02, () => {
  const { sh, scene } = street({ seed: 33, sky: 0x7b6fb8, sun: 1.4 }); const camera = sh.camera; const ct = clockTower(scene, 0, -8, 1, 0);
  return { ...sh, update(T) {
    ct.userData.bell.rotation.z = Math.sin((T - 51.07) * 8) * .5 * (T > 51.07 ? 1 : 0);
    const k = easeOut(seg(T, 50.77, 52.02)); look(camera, 2, lerp(16, 20, k), lerp(26, 16, k), 0, 21, -8, shake(T, 51.39, .35), T); sh.focus(0, 0, -8);
    return { popups: P(T, 51.39, 'DONG! 1:00', '#ffffff', .13, true), punch: 51.39, flash: T > 51.39 && T < 51.55 ? .35 : 0, vignette: .35 };
  } };
});
// 34 and the mirror pulls someone back inside – swirling glowing mirror sucks an Ivy in
S(52.02, 54.14, () => {
  const { sh, scene, ivys } = maze({ seed: 34, ivys: 4 }); const camera = sh.camera; const m = mirror(scene, 6, 9, { legs: false, opacity: .7 }); m.position.set(0, 0, -2); const ring = glowRing(scene, 0xcdb4ff); const sp = sparkles(scene, 40); const a = ivy('shock', -1); scene.add(a.g); const b = ivy('shock', 1, true); b.g.position.set(3.5, 0, 4); b.g.rotation.y = -.5; scene.add(b.g);
  return { ...sh, update(T) {
    const u = easeIn(seg(T, 52.4, 53.4)); a.g.position.set(lerp(-1, 0, u), lerp(0, 4, u), lerp(4, -2.2, u)); a.g.rotation.set(0, u * 8, u * .8); a.g.scale.setScalar(lerp(1, .3, u)); a.g.visible = u < .98; shockPose(a, T); a.armL.rotation.z = -1.4; a.armR.rotation.x = -1.6;
    shockPose(b, T); m.userData.glow(1.5 + Math.sin(T * 14) * .5); ring.position.set(0, 5, -1.9); ring.rotation.z = T * 6; ring.scale.setScalar(1 + Math.sin(T * 8) * .1); sp(T, 0, 1, -1.5, 1.2); ivys.forEach(({ c, ph }) => shockPose(c, T + ph));
    const k = ease(seg(T, 52.02, 54.14)); look(camera, lerp(5, 2, k), 5, lerp(16, 13, k), 0, 4.8, -1, .06, T); sh.focus(0, 0, 0);
    return { popups: P(T, 52.48, 'PULLED INSIDE!', '#cdb4ff', .13, true), punch: 52.04, vignette: .45, speed: .4 };
  } };
});
// 35 But it's not the thief. It's Ivy. – OUR Ivy trapped behind the glass, banging; the thief with the bag outside
S(54.14, 55.62, () => {
  const { sh, scene } = street({ seed: 35, sky: 0x5a4fa0, sun: 1.2, hemi: .8 }); const camera = sh.camera; const m = mirror(scene, 6, 9, { opacity: .3 }); m.userData.glow(.5); const a = ivy('shock', -1); a.g.position.set(0, 0, -1.6); scene.add(a.g); const b = ivy('grin', 1, true); b.g.position.set(4.5, 0, 3); b.g.rotation.y = -.7; scene.add(b.g);
  return { ...sh, update(T) {
    knockPose(a, T); idlePose(b, T, .3);
    const k = easeOut(seg(T, 54.14, 55.62)); look(camera, lerp(5, 1.5, k), 5, lerp(15, 10, k), 0, 4.6, -1, shake(T, 55.4, .1), T); sh.focus(0, 0, 0);
    return { popups: P(T, 54.18, 'NOT THE THIEF...', '#ffffff', .13, true, 1.2).concat(P(T, 55.4, "IT'S IVY?!", '#2ec4b6', .13, true)), punch: T > 55.35 ? 55.4 : 54.16, vignette: .45 };
  } };
});
// 36 Because Ivy… – close on our Ivy's face: the star clip is on the WRONG side, flashback hint
S(55.62, 57.15, () => {
  const { sh, scene } = street({ seed: 36, sky: 0x3a3170, sun: .9, hemi: .7 }); const camera = sh.camera; const a = ivy('shock', -1); scene.add(a.g); const sp = sparkles(scene, 20); const arrow = sign('>', 1.2, 1.2, '#ffd23a', '#1b1f2a'); scene.add(arrow);
  return { ...sh, update(T) {
    idlePose(a, T, .1); sp(T, 0, 2, 0, .8); arrow.scale.setScalar(.45); arrow.position.set(-1.2 + Math.sin(T * 10) * .08, 5.35, .9);
    const k = easeOut(seg(T, 55.62, 57.15)); look(camera, lerp(1.5, .6, k), 5.4, lerp(8, 5.4, k), -.3, 5.4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 55.7, 'WAIT... THE STAR?!', '#ffd23a', .13, true), punch: 55.64, vignette: .6 };
  } };
});
// 37 …was the reflection all along! – camera spins, mirror-world twist reveal
S(57.15, 58.77, () => {
  const { sh, scene } = street({ seed: 37, sky: 0x6fd6ff, sun: 2.0 }); const camera = sh.camera; const m = mirror(scene, 7, 10, { opacity: .25 }); m.position.z = 0; m.userData.glow(1.6); const a = ivy('shock', -1); a.g.position.z = -2; a.g.rotation.y = 0; scene.add(a.g); const b = ivy('grin', 1, true); b.g.position.set(0, 0, 3); b.g.rotation.y = Math.PI; scene.add(b.g); const sp = sparkles(scene, 40);
  return { ...sh, update(T) {
    knockPose(a, T); waveP(b, T); sp(T, 0, 1, 0, 1.4); const a2 = (T - 57.15) * 2.2; look(camera, Math.sin(a2) * 14, 6, Math.cos(a2) * 14, 0, 4.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 57.28, 'SHE WAS THE REFLECTION!', '#ff2d55', .13, true), punch: 57.3, flash: T < 57.35 ? .5 : 0, flashColor: '111,214,255' };
  } };
});
// 38 And the real Ivy? She's outside, eating lollipops
S(58.77, 60.48, () => {
  const { sh, scene } = street({ seed: 38 }); const camera = sh.camera; bench(scene, 0, 0); const b = ivy('grin', 1, true); b.g.position.set(0, 0, .3); scene.add(b.g); const l = lolly(b.armR, 0xff3b3b, .7); l.position.set(0, -2.4, .4); l.rotation.x = -1.2;
  return { ...sh, update(T) {
    resetPose(b); b.hips.position.y = 1.5; b.legL.rotation.x = -1.4; b.legR.rotation.x = -1.4; b.armR.rotation.x = -1.6 - Math.abs(Math.sin(T * 4)) * .5; b.head.rotation.y = Math.sin(T * 2) * .15; b.legL.rotation.z = Math.sin(T * 6) * .2;
    const k = ease(seg(T, 58.77, 60.48)); look(camera, lerp(-4, -1, k), 5.5, lerp(13, 10, k), 0, 4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 58.77, 'THE REAL IVY?', '#ffffff', .13, true, 1.3).concat(P(T, 60.16, 'YUM!', '#ff3b3b', .13, true)), punch: T > 60.1 ? 60.16 : 58.79 };
  } };
});
// 39 …and waving at the mirror – our Ivy trapped inside, banging, real Ivy waves bye-bye
S(60.48, 62.53, () => {
  const { sh, scene } = street({ seed: 39, mirrors: true }); const camera = sh.camera; const m = mirror(scene, 5, 8, { opacity: .32 }); m.position.set(0, 0, -2); m.userData.glow(.5); const a = ivy('angry', -1); a.g.position.set(0, 0, -3.6); scene.add(a.g); const b = ivy('grin', 1, true); b.g.position.set(3.2, 0, 3.2); b.g.rotation.y = Math.PI - .5; scene.add(b.g); const l = lolly(b.armL, 0x3dd16b, .6); l.position.set(0, -2.3, .3); l.rotation.x = -1.2;
  return { ...sh, update(T) {
    knockPose(a, T); waveP(b, T);
    const k = ease(seg(T, 60.48, 62.53)); look(camera, lerp(1, -1.5, k), 5.5, lerp(16, 14.5, k), 1.4, 4.4, -1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 61.47, 'BYE BYE!', '#ffd23a', .13, true), punch: 60.5 };
  } };
});
// 40 Which Ivy would you trust? – both faces split by the mirror frame
S(62.53, 64.0, () => {
  const { sh, scene } = street({ seed: 40, mirrors: true }); const camera = sh.camera; const m = mirror(scene, 5, 8, { opacity: .3 }); m.userData.glow(.4); const a = ivy('shock', -1); a.g.position.set(-1.4, 0, -1.4); scene.add(a.g); const b = ivy('grin', 1, true); b.g.position.set(1.4, 0, 1.4); scene.add(b.g);
  return { ...sh, update(T) {
    knockPose(a, T); idlePose(b, T, .3); b.armR.rotation.z = .6;
    const k = ease(seg(T, 62.53, 64.0)); look(camera, lerp(-1, 1, k), 5, lerp(14, 12, k), 0, 4.4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 62.55, 'WHICH IVY?', '#ffd23a', .13, true), punch: 62.55 };
  } };
});
// 41 end – plaza at sunset, real Ivy dancing with candy, trapped Ivy in the big mirror
S(64.0, 66.5, () => {
  const { sh, scene, crowd, mirrors } = street({ seed: 41, mirrors: true, crowd: 10, cx0: -20, cx1: 20, sky: 0xffb38a }); const camera = sh.camera; const m = mirror(scene, 6, 9, { opacity: .32 }); m.position.set(-3, 0, -3); m.userData.glow(.6); const a = ivy('angry', -1); a.g.position.set(-3, 0, -4.6); scene.add(a.g); const b = ivy('grin', 1, true); b.g.position.set(3, 0, 2); scene.add(b.g); const cf = confettiSystem(scene, 60, new THREE.Vector3(0, 12, 0)); const cr = candyRain(scene, 20, 41);
  return { ...sh, update(T) {
    knockPose(a, T); danceP(b, T); crowd(T, 1); cf(T - 64.05); cr((T - 64) % 1.2, 3, 4, 2); mirrors.forEach(mm => mm.userData.glow(.6));
    const k = ease(seg(T, 64.0, 66.5)); look(camera, lerp(-6, 6, k), lerp(5, 7, k), lerp(19, 18, k), 0, 4.5, -1, 0, T); sh.focus(0, 0, 0);
    return { endcard: T - 64.9, popups: P(T, 64.02, 'FOLLOW FOR PART 2!', '#ffd23a', .3, false, .9), punch: 64.02 };
  } };
});
