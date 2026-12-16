// =====================================================================
// RC48 – In a town where you grow one foot taller every time you laugh (grumpy librarian Ms. Prue hasn't laughed in 40 years; clown Pogo chases her through the comedy fest with a rubber chicken, pies, a banana peel and a feather; a pie hits the mayor and she explodes with laughter, taller than the clock tower – a storm rips the circus tent loose with the kids inside, giant Prue catches it – twist: Pogo saw the storm coming and needed someone tall enough to catch the sky). Timed to rc48/words.json (voice atempo 1.15)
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
const GIANT = 8;

// ---------- characters ----------
function prue(f = 'angry') {
  const c = makeChar({ skin: SKINS.pale, shirt: 0x6a8f5a, sleeve: 0x6a8f5a, dress: 0x4a3f6b, pants: 0x4a3f6b, hair: 'bun', hairColor: 0xb8b8b8, face: f, shoes: 0x5a3825 });
  [-.3, .3].forEach(x => { const r = new THREE.Mesh(new THREE.TorusGeometry(.2, .045, 6, 16), M(0x7a4a20)); r.position.set(x, .86, .69); c.head.add(r); });
  box(c.head, .2, .05, .05, 0x7a4a20, 0, .88, .69, .01);
  for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), M(0xffffff, { roughness: .3 })); p.position.set(-.45 + i * .15, 1.78 - Math.abs(i - 3) * .03, .55); c.hips.add(p); }
  return c;
}
function rubberChicken(parent) {
  const g = new THREE.Group(); parent.add(g); const Y = 0xffe135;
  box(g, .55, .5, 1.5, Y, 0, 0, 0, .2); box(g, .45, .55, .45, Y, 0, .35, .85, .15); box(g, .2, .14, .35, 0xff8c1a, 0, .3, 1.2, .04); box(g, .1, .3, .35, 0xe8322c, 0, .72, .82, .04);
  [-.12, .12].forEach(x => box(g, .07, .7, .07, 0xff8c1a, x, -.55, -.2, .02));
  return g;
}
function pogo(f = 'grin', chick = true) {
  const c = makeChar({ skin: SKINS.pale, shirt: 0xff5fa2, sleeve: 0xffd23a, pants: 0x2f7bd8, hair: 'curly', hairColor: 0x3dd16b, face: f, shoes: 0xe94b3c });
  const n = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 8), M(0xff2020)); n.position.set(0, .55, .76); c.head.add(n);
  const ruff = new THREE.Mesh(new THREE.TorusGeometry(.75, .18, 8, 18), M(0xffffff)); ruff.rotation.x = HALF; ruff.position.y = 2.0; c.hips.add(ruff);
  [1.45, .95, .45].forEach((y, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(.15, 10, 8), M([0xffd23a, 0x3dd16b, 0x4fc3ff][i])); b.position.set(0, y, .55); c.hips.add(b); });
  [c.legL, c.legR].forEach(l => box(l, 1.1, .5, 1.9, 0xe94b3c, 0, -1.75, .45, .2));
  if (chick) { c.chicken = rubberChicken(c.armR); c.chicken.position.set(0, -2.1, .4); c.chicken.rotation.x = -HALF; }
  return c;
}
function baker(f = 'grin') { const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, sleeve: 0xffffff, pants: 0x2b2b2b, hair: 'bald', face: f, mustache: true }); box(c.head, 1.2, 1.3, 1.2, 0xffffff, 0, 2.0, 0, .3); box(c.head, 1.5, .3, 1.5, 0xffffff, 0, 1.4, 0, .1); return c; }
function mailman(f = 'grin') { const c = makeChar({ skin: SKINS.brown, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, mustache: true }); box(c.hips, .5, 1.4, 1.2, 0x8a5a35, -1.35, .4, 0, .15); return c; }
function mayor(f = 'shock') { const c = makeChar({ skin: SKINS.light, shirt: 0x2b2b2b, vest: 0x2b2b2b, tie: 0xe94b3c, pants: 0x2b2b2b, hair: 'tophat', face: f, mustache: true }); const s = box(c.hips, 2.1, .3, 1.1, 0xffd23a, 0, 1.4, 0, .05); s.rotation.z = .6; return c; }
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % COLS.length], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function kid(f = 'shock', i = 0) { const c = townie(f, i + 2); c.g.scale.setScalar(.55); return c; }

// ---------- poses ----------
function laughPose(c, T, k = 1) { resetPose(c); const s = Math.sin(T * 22); c.hips.position.y = 2 + Math.abs(s) * .12 * k; c.hips.rotation.x = -.12 * k; c.head.rotation.x = -.35 * k + s * .06; c.armL.rotation.x = -.7; c.armR.rotation.x = -.7; c.armL.rotation.z = .55; c.armR.rotation.z = -.55; c.hips.rotation.z = Math.sin(T * 9) * .06 * k; }
function grumpPose(c, T) { idlePose(c, T, .2); c.armL.rotation.x = -.9; c.armR.rotation.x = -.9; c.armL.rotation.z = .9; c.armR.rotation.z = -.9; }
function shhPose(c, T) { idlePose(c, T, .2); c.armR.rotation.x = -2.3; c.armR.rotation.z = .55; c.armL.rotation.z = -.1; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55; c.armR.rotation.z = -.1 + Math.sin(T * 8) * .05; }
function pointUpPose(c, T) { idlePose(c, T, .3); c.armR.rotation.z = 2.9; c.head.rotation.x = -.5; }
function flailPose(c, T) { resetPose(c); c.armL.rotation.z = -2.3 - Math.sin(T * 20) * .5; c.armR.rotation.z = 2.3 + Math.sin(T * 20) * .5; c.legL.rotation.x = Math.sin(T * 18) * .8; c.legR.rotation.x = -Math.sin(T * 18) * .8; }
function holdUpPose(c, T) { idlePose(c, T, .2); c.armR.rotation.z = Math.PI; c.armR.rotation.x = 0; }
function catchPose(c, T, k) { idlePose(c, T, .2); c.armR.rotation.z = lerp(.3, 2.6, k); c.armR.rotation.x = lerp(0, -.6, k); }
function jugglePose(c, T) { runPose(c, T * 14, .7); c.armL.rotation.x = -1.6 + Math.sin(T * 12) * .4; c.armR.rotation.x = -1.6 - Math.sin(T * 12) * .4; }
function slipPose(c, k) { resetPose(c); c.g.rotation.x = -k * 1.4; c.legL.rotation.x = -1.4 * k; c.legR.rotation.x = -.9 * k; c.armL.rotation.z = -2.5 * k; c.armR.rotation.z = 2.5 * k; }

// ---------- props ----------
function pie(parent) { const g = new THREE.Group(); parent.add(g); const p = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1, .4, 22), M(0xd99a50)); g.add(p); const c = new THREE.Mesh(new THREE.SphereGeometry(1.15, 18, 8, 0, Math.PI * 2, 0, HALF), M(0xffffff)); c.scale.y = .5; c.position.y = .2; g.add(c); const ch = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), M(0xe94b3c)); ch.position.y = .8; g.add(ch); return g; }
function banana(parent) { const g = new THREE.Group(); parent.add(g); for (let i = 0; i < 4; i++) { const b = box(g, .45, .12, 1.4, 0xffe135, 0, .08, 0, .05); b.rotation.y = i * HALF; b.position.set(Math.sin(i * HALF) * .6, .08, Math.cos(i * HALF) * .6); } box(g, .5, .3, .5, 0xf2c230, 0, .2, 0, .1); return g; }
function feather(parent) { const g = new THREE.Group(); parent.add(g); const f = box(g, .7, 2.6, .08, M(0xff5fa2, { roughness: 1 }), 0, 1.3, 0, .03); f.rotation.z = .2; box(g, .08, 3, .08, 0xffffff, 0, 1.2, 0, .02); return g; }
function splat(parent) { const g = new THREE.Group(); parent.add(g); const r = rng(4); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.35 + r() * .3, 10, 8), M(0xffffff)); m.position.set((r() - .5) * 1.8, (r() - .5) * 1.4, r() * .4); g.add(m); } return g; }
function clockFace() { return canvasTex(256, 256, g => { g.fillStyle = '#fff8dc'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#3a2a1a'; g.stroke(); g.fillStyle = '#3a2a1a'; g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(String(i), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); } }); }
function clockTower(scene, x = 0, z = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, 10, 30, 10, 0xc9a77a, 0, 15, 0, .2); box(g, 11, 1, 11, 0x8a6a4a, 0, 30.5, 0, .1);
  for (let i = 0; i < 6; i++) box(g, 10.2, .4, 10.2, 0xb08f64, 0, 4 + i * 4.5, 0, .05);
  const fc = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32), new THREE.MeshStandardMaterial({ map: clockFace(), emissive: 0xfff2b0, emissiveIntensity: .35 })); fc.position.set(0, 24, 5.06); g.add(fc);
  const hh = new THREE.Group(); hh.position.set(0, 24, 5.2); g.add(hh); box(hh, .35, 2.0, .12, 0x1a1a1a, 0, .9, 0, .04); hh.rotation.z = -1.0;
  const mh = new THREE.Group(); mh.position.set(0, 24, 5.3); g.add(mh); box(mh, .25, 3.0, .12, 0x1a1a1a, 0, 1.4, 0, .04);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(7.5, 7, 4), M(0x2f7bd8, { flatShading: true })); roof.rotation.y = Math.PI / 4; roof.position.y = 34.5; roof.castShadow = true; g.add(roof);
  return g;
}
function stall(parent, x, z, col, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  box(g, 5.4, 2.2, 2.6, 0xa0522d, 0, 1.1, 0, .1);
  const stripes = canvasTex(128, 32, c => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : '#' + col.toString(16).padStart(6, '0'); c.fillRect(i * 16, 0, 16, 32); } });
  const aw = new THREE.Mesh(new THREE.BoxGeometry(6, .25, 3.4), new THREE.MeshStandardMaterial({ map: stripes })); aw.position.set(0, 5.4, .3); aw.rotation.x = .15; aw.castShadow = true; g.add(aw);
  [-2.6, 2.6].forEach(a => box(g, .2, 5.4, .2, 0x666666, a, 2.7, 1.3, .04));
  const fr = [0xff3b3b, 0xffa500, 0xffe135, 0x7cfc00, 0x8a2be2]; for (let i = 0; i < 10; i++) box(g, .6, .6, .6, fr[(i * 3 + col) % 5], -2 + (i % 5), 2.5 + Math.floor(i / 5) * .4, -.4 + Math.floor(i / 5) * .8, .15);
  return g;
}
function tent(parent, x, z, s = 1, kids = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  const tx = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e94b3c'; c.fillRect(i * w / 12, 0, w / 12, h); } });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 7, 24), new THREE.MeshStandardMaterial({ map: tx })); base.position.y = 3.5; base.castShadow = true; g.add(base);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(11.5, 8, 24), new THREE.MeshStandardMaterial({ map: tx })); roof.position.y = 11; roof.castShadow = true; g.add(roof);
  box(g, .2, 4, .2, 0x333333, 0, 16.5, 0, .05); box(g, 2, 1.2, .1, 0xffd23a, 1, 17.8, 0, .05);
  box(g, 5, 5.5, .5, 0x3a1010, 0, 2.75, 9.9, .1); const sg = sign('CIRCUS', 8, 2, '#ffd23a', '#e94b3c', { border: '#e94b3c' }); sg.position.set(0, 7.8, 10.3); g.add(sg);
  const ks = []; if (kids) for (let i = 0; i < 4; i++) { const k = townie('shock', i + 1); k.g.scale.setScalar(.6); k.g.position.set(-1.8 + i * 1.2, .3, 10.2); g.add(k.g); ks.push(k); }
  return { g, ks };
}
function bunting(scene, x, w = 18, y = 8.5) { const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g); box(g, .1, .1, w, 0x333333, 0, y, 0, .02); for (let i = 0; i < 12; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.45, .9, 3), M(COLS[i % 8])); f.rotation.x = Math.PI; f.position.set(0, y - .55 - Math.sin(i / 11 * Math.PI) * .6, -w / 2 + .8 + i * (w - 1.6) / 11); g.add(f); } [-w / 2, w / 2].forEach(z => box(g, .35, y + .5, .35, 0x555555, 0, (y + .5) / 2, z, .05)); return g; }
function cloud(parent, x, y, z, s = 1, col = 0x5d6680) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); const m = M(col, { flatShading: true, roughness: 1 }); [[0, 0, 0, 4], [3.6, -.6, .5, 3], [-3.6, -.5, -.4, 3.2], [1.5, 1.8, -.5, 2.8], [-1.8, 1.5, .6, 2.5]].forEach(([a, b, c, r]) => { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); k.position.set(a, b, c); g.add(k); }); return g; }
function rain(scene, n = 500, w = 120, top = 80) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.1, 2.2, .1), new THREE.MeshBasicMaterial({ color: 0xdcecff, transparent: true, opacity: .55 }), n); im.frustumCulled = false; scene.add(im);
  const r = rng(11); const ps = [...Array(n)].map(() => [r() * w - w / 2, r(), r() * w - w / 2, 50 + r() * 25]); const d = new THREE.Object3D();
  return (T, cx = 0, cy = 0, cz = 0, slant = .25, dry = null) => { ps.forEach((p, i) => { const u = (T * p[3] / top + p[1]) % 1; let y = cy + top * (1 - u) - top * .2; const x = cx + p[0] + slant * u * 12, z = cz + p[2]; if (dry && Math.hypot(x - dry.x, z - dry.z) < dry.r && y < dry.y) y = -50; d.position.set(x, y, z); d.rotation.set(0, 0, slant); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; };
}

// ---------- town set ----------
function town(o = {}) {
  const storm = o.storm;
  const sh = makeShell({ sky: storm ? 0x4a5470 : 0x9fd6f7, fog: o.fog ?? (storm ? [90, 360] : [140, 480]), shadowSize: o.ss ?? 50, sun: storm ? 1.1 : 2.6, hemi: storm ? .95 : 1.25 }); const { scene } = sh;
  sh.camera.far = 900; sh.camera.updateProjectionMatrix();
  ground(scene, 0x6fbf5a, 2400); patch(scene, 0, 0, 2400, 14, 0x5a606b); patch(scene, 0, -9, 2400, 4, 0xd8d2c4, .03); patch(scene, 0, 9, 2400, 4, 0xd8d2c4, .03);
  for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04);
  const r = rng(o.seed ?? 2); const ctx = o.ctx ?? 30;
  for (let i = -8; i <= 8; i++) { const x = i * 19; if (Math.abs(x - ctx) < 12) continue; building(scene, x, -24, 15, 12 + r() * 18, 14, COLS[(i + 16) % 8]); }
  if (o.near) for (let i = -8; i <= 8; i++) building(scene, i * 19 + 8, 30, 15, 10 + r() * 14, 14, COLS[(i + 19) % 8]);
  const ct = clockTower(scene, ctx, -24);
  for (let i = -6; i <= 6; i++) { lamp(scene, i * 14 + 3, -7.5); if (i % 2) tree(scene, i * 14 - 4, -12, [0xf0a030, 0x5bbf4a][i & 1 ? 1 : 0]); }
  if (o.fest !== false) { for (let i = -4; i <= 4; i++) bunting(scene, i * 16 + 6); const ban = sign('COMEDY FEST!', 14, 3, '#ff2d55', '#ffffff', { border: '#ffd23a' }); ban.position.set(-10, 11, 0); ban.rotation.y = HALF; scene.add(ban); const ban2 = ban.clone(); ban2.rotation.y = -HALF; ban2.position.x = -10.2; scene.add(ban2); [-7.5, 7.5].forEach(z => box(scene, .4, 12, .4, 0x555555, -10, 6, z, .05)); }
  let rn = null, clouds = []; if (storm) { rn = rain(scene, 600, 140, 80); for (let i = 0; i < 18; i++) clouds.push(cloud(scene, (r() - .5) * 260, 62 + r() * 18, -60 + (r() - .5) * 160, 3 + r() * 2.5, i % 3 ? 0x5d6680 : 0x454c63)); }
  return { sh, scene, ct, rn, clouds };
}
function libraryRoom() {
  const sh = makeShell({ sky: 0x2a2030, fog: null, shadowSize: 30, sun: 1.8, hemi: 1.3 }); const { scene } = sh;
  room(scene, 44, 34, 16, 0xe8d8b8, M(0x9a6b40, { roughness: .9 }));
  const r = rng(9); const BC = [0xe94b3c, 0x2f7bd8, 0x3fae6a, 0xf0b23a, 0x8e44ad, 0x16a085, 0xff7f50];
  const shelf = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); box(g, 10, 12, 2, 0x6d4c41, 0, 6, 0, .05); for (let s = 0; s < 5; s++) { box(g, 10, .3, 2.2, 0x5a3e30, 0, 1 + s * 2.4, .1, .03); let bx = -4.6; while (bx < 4.4) { const w = .35 + r() * .35, h = 1.3 + r() * .7; box(g, w, h, 1.4, BC[Math.floor(r() * 7)], bx + w / 2, 1.15 + s * 2.4 + h / 2, .4, .03); bx += w + .05; } } return g; };
  [-15, -4, 7].forEach(x => shelf(x, -15.5, 0)); shelf(-20.5, -4, HALF); shelf(20.5, -4, -HALF);
  box(scene, 9, 3.2, 3.4, 0x8a5a35, 2, 1.6, 2, .1); for (let i = 0; i < 4; i++) box(scene, 1.6, .5, 2.2, BC[i], -.5 + i * .2, 3.45 + i * .5, 2, .05);
  const q = sign('QUIET!', 7, 2.2, '#2b2b2b', '#ffffff'); q.position.set(15, 11, -16.8); scene.add(q);
  const pl = new THREE.PointLight(0xfff0c8, 120, 60); pl.position.set(0, 14, 4); scene.add(pl);
  return { sh, scene };
}

// ======================= SHOTS =======================
export const TOTAL = 67.6;
const GPOS = V(-4, 0, -4);
function giantPrue(scene, f = 'grin', s = GIANT) { const p = prue(f); p.g.scale.setScalar(s); p.g.position.copy(GPOS); scene.add(p.g); return p; }

// 1 HOOK – flash-forward: giant laughing librarian towers over the clock tower, tiny town at her feet
S(0, 1.35, () => {
  const { sh, scene } = town({ ss: 70 }); const p = giantPrue(scene, 'grin'); const ppl = [0, 1, 2, 3].map(i => { const c = townie('shock', i); c.g.position.set(-20 + i * 9, 0, 14); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    laughPose(p, T); ppl.forEach((c, i) => flailPose(c, T + i));
    const u = easeOut(seg(T, 0, 1.35)); look(sh.camera, lerp(-30, -18, u), lerp(6, 12, u), lerp(70, 62, u), 8, lerp(30, 24, u), -10, shake(T, 0, .8, .6), T); sh.focus(0, 0, -5);
    return { popups: P(T, .05, 'GIANT LIBRARIAN?!', '#ffd23a', .13, true), punch: .02, flash: T < .1 ? .6 : 0 };
  } };
});
// 2 …just grew taller than the clock tower – low angle up past the tower to her laughing face
S(1.35, 3.1, () => {
  const { sh, scene } = town({ ss: 70 }); const p = giantPrue(scene, 'grin');
  return { ...sh, update(T) {
    laughPose(p, T); const u = ease(seg(T, 1.35, 3.1)); look(sh.camera, lerp(28, 18, u), 5, lerp(78, 72, u), lerp(16, 6, u), lerp(22, 30, u), -14, shake(T, 1.9, .4, .4), T); sh.focus(0, 0, -5);
    return { popups: P(T, 1.4, 'TALLER THAN...', '#ffffff', .13, true, .9).concat(P(T, 2.3, 'THE CLOCK TOWER!', '#ff2d55', .13, true)), punch: T > 2.28 ? 2.3 : 1.4 };
  } };
});
// 3 …and wait till you see why the clown did it! – clown Pogo leans into the camera with a rubber chicken
S(3.1, 5.2, () => {
  const { sh, scene } = town({ seed: 3 }); const c = pogo('grin'); c.g.position.set(0, 0, 4); scene.add(c.g);
  return { ...sh, update(T) {
    idlePose(c, T, .4); c.armR.rotation.x = -1.3 + Math.sin(T * 10) * .2; c.g.rotation.y = Math.sin(T * 3) * .2; c.chicken.scale.setScalar(1 + Math.max(0, Math.sin(T * 10)) * .25);
    const u = ease(seg(T, 3.1, 5.2)); look(sh.camera, lerp(3, -1, u), 5.4, lerp(19, 15, u), 0, 4.2, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 3.14, 'WAIT...', '#ffffff', .13, true, .95).concat(P(T, 4.15, 'WHY THE CLOWN?!', '#ffd23a', .13, true)), punch: T > 4.1 ? 4.15 : 3.14, vignette: .35 };
  } };
});
// 4 In a town where… – aerial over the festival town
S(5.2, 6.6, () => {
  const { sh, scene } = town({ seed: 4, near: true, ss: 90 }); tent(scene, -60, -55, 1); tent(scene, 70, -60, .8); const ppl = [...Array(10)].map((_, i) => { const c = townie('happy', i); c.g.position.set(-40 + i * 9, 0, (i % 2 ? 4 : -4)); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { runPose(c, T * 8 + i, .5); c.g.rotation.y = i % 2 ? HALF : -HALF; c.g.position.x += (i % 2 ? .05 : -.05); });
    const u = ease(seg(T, 5.2, 6.6)); look(sh.camera, lerp(-80, -50, u), lerp(90, 60, u), lerp(110, 85, u), 0, 6, -10, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 5.25, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 5.25 };
  } };
});
// 5 …you grow one foot taller every time you laugh! – a man laughs and shoots up
S(6.6, 8.4, () => {
  const { sh, scene } = town({ seed: 5 }); const a = townie('grin', 3); a.g.position.set(0, 0, 4); scene.add(a.g); const b = townie('shock', 6); b.g.position.set(-4.5, 0, 3); b.g.rotation.y = .8; scene.add(b.g);
  return { ...sh, update(T) {
    laughPose(a, T); idlePose(b, T); b.armR.rotation.x = -1.5; const g = 1 + easeOut(seg(T, 6.65, 7.0)) * .17 + easeOut(seg(T, 7.72, 8.0)) * .17; a.g.scale.set(1, g, 1);
    const u = ease(seg(T, 6.6, 8.4)); look(sh.camera, lerp(5, 2, u), 4.5, 20, -1, lerp(4.2, 5.2, u), 3, shake(T, 7.72, .2, .3), T); sh.focus(0, 0, 4);
    return { popups: P(T, 6.65, 'LAUGH =', '#ffffff', .13, true, 1.05).concat(P(T, 7.72, '+1 FOOT TALLER!', '#3dd16b', .13, true)), punch: T > 7.7 ? 7.72 : 6.65 };
  } };
});
// 6 The baker laughed at one joke and now bakes on the roof – tall baker, head above the bakery roof, cake on the roof
S(8.4, 11.1, () => {
  const { sh, scene } = town({ seed: 6, fest: false }); building(scene, 0, -8, 12, 9, 8, 0xff8fab); const sg = sign('BAKERY', 7, 1.8, '#ffffff', '#e94b3c'); sg.position.set(0, 6.2, -3.85); scene.add(sg);
  const b = baker('grin'); b.g.scale.setScalar(2.4); b.g.position.set(0, 0, -.5); scene.add(b.g); const cakes = [0, 1, 2].map(i => { const c = new THREE.Group(); scene.add(c); box(c, 2.2, 1.2, 2.2, 0xffe0f0, 0, .6, 0, .3); box(c, 1.6, 1, 1.6, 0xff8fab, 0, 1.7, 0, .3); c.position.set(-4 + i * 4, 9.8, -9); return c; });
  return { ...sh, update(T) {
    laughPose(b, T, .6); b.armR.rotation.x = -1.4; const u = ease(seg(T, 8.4, 11.1)); look(sh.camera, lerp(-14, 8, u), lerp(8, 15, u), 30, 0, 10, -5, 0, T); sh.focus(0, 0, -5);
    return { popups: P(T, 8.45, 'THE BAKER...', '#ffffff', .13, true, 1.2).concat(P(T, 10.1, 'BAKES ON THE ROOF!', '#ffd23a', .13, true)), punch: T > 10 ? 10.1 : 8.45 };
  } };
});
// 7 The mailman giggles and delivers to the third floor – tall mailman hands a letter into a 3rd-floor window
S(11.1, 13.7, () => {
  const { sh, scene } = town({ seed: 7, fest: false }); building(scene, 0, -12, 14, 18, 8, 0x4f7fd9); const w = townie('shock', 5); w.g.position.set(1.5, 11, -7.4); scene.add(w.g); box(scene, 4, 3, .4, 0x9fd2ff, 1.5, 13.5, -7.9, .05);
  const m = mailman('grin'); m.g.scale.setScalar(2.6); m.g.position.set(-3, 0, -1); scene.add(m.g); const env = box(m.armR, .9, .1, .6, 0xffffff, 0, -1.95, .2, .02);
  return { ...sh, update(T) {
    laughPose(m, T, .5); m.armR.rotation.x = -lerp(.3, 2.2, ease(seg(T, 11.2, 12.2))); idlePose(w, T); w.armL.rotation.x = -1.4;
    const u = ease(seg(T, 11.1, 13.7)); look(sh.camera, lerp(16, 8, u), lerp(6, 12, u), 26, -1, 10, -5, 0, T); sh.focus(0, 0, -5);
    return { popups: P(T, 11.15, 'THE MAILMAN...', '#ffffff', .13, true, 1.5).concat(P(T, 12.75, '3RD FLOOR!', '#4fc3ff', .13, true)), punch: T > 12.7 ? 12.75 : 11.15 };
  } };
});
// 8 That's why Ms. Prue, the grumpiest librarian… – library, Prue at her desk with a finger on her lips
S(13.7, 15.6, () => {
  const { sh, scene } = libraryRoom(); const p = prue('angry'); p.g.position.set(2, 0, 5); scene.add(p.g);
  return { ...sh, update(T) {
    shhPose(p, T); const u = ease(seg(T, 13.7, 15.6)); look(sh.camera, lerp(-8, -3, u), lerp(8, 6.5, u), lerp(28, 21, u), 1, 4.6, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 13.74, 'SHHH!', '#ffffff', .13, true, .55).concat(P(T, 14.3, 'MS. PRUE', '#ff8fab', .13, true)), punch: T > 14.2 ? 14.3 : 13.74 };
  } };
});
// 9 …has not laughed in forty years – close on her grumpy face, arms crossed
S(15.6, 17.85, () => {
  const { sh, scene } = libraryRoom(); const p = prue('angry'); p.g.position.set(2, 0, 5); scene.add(p.g);
  return { ...sh, update(T) {
    grumpPose(p, T); p.head.rotation.y = Math.sin(T * 2) * .1; const u = ease(seg(T, 15.6, 17.85)); look(sh.camera, lerp(4, 1.5, u), 6.0, lerp(18, 14, u), 2, 5.0, 5, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 16.0, '0 LAUGHS', '#ff2d55', .13, true, 1.15).concat(P(T, 17.18, 'IN 40 YEARS!', '#ffd23a', .13, true)), punch: T > 17.1 ? 17.18 : 16.0, vignette: .3 };
  } };
});
// 10 But today is the comedy festival – street with banner and bunting, clowns and townies dancing
S(17.85, 19.55, () => {
  const { sh, scene } = town({ seed: 10 }); tent(scene, -40, -40, .9); const ppl = [...Array(7)].map((_, i) => { const c = i % 3 === 0 ? pogo('grin', false) : townie('grin', i); c.g.position.set(-24 + i * 5, 0, (i % 2) * 3); scene.add(c.g); return c; }); const cf = confettiSystem(scene, 50, V(-10, 12, 0));
  return { ...sh, update(T) {
    ppl.forEach((c, i) => { cheerPose(c, T + i * .3); c.g.rotation.y = Math.sin(T + i) * .4; }); cf((T - 17.9) % 2);
    const u = ease(seg(T, 17.85, 19.55)); look(sh.camera, lerp(14, 4, u), lerp(10, 7, u), 26, -10, 7, 0, 0, T); sh.focus(-10, 0, 0);
    return { popups: P(T, 18.5, 'COMEDY DAY!', '#ff2d55', .13, true), punch: 18.5 };
  } };
});
// 11 …and a clown named Pogo – Pogo pops up behind grumpy Prue
S(19.55, 21.3, () => {
  const { sh, scene } = town({ seed: 11 }); const p = prue('angry'); p.g.position.set(0, 0, 2); scene.add(p.g); const c = pogo('grin'); scene.add(c.g);
  return { ...sh, update(T) {
    grumpPose(p, T); const k = easeOut(seg(T, 19.75, 20.05)); c.g.position.set(2.8, lerp(-7, 0, k), -1.5); idlePose(c, T, .4); c.armL.rotation.z = -2.4; c.armR.rotation.x = -1.6; if (T > 20.6) p.setFace('shock');
    const u = ease(seg(T, 19.55, 21.3)); look(sh.camera, lerp(-3, 0, u), 5.5, lerp(17, 14, u), 1.2, 4.5, 0, shake(T, 20.05, .2, .3), T); sh.focus(0, 0, 0);
    return { popups: P(T, 20.1, 'POGO THE CLOWN!', '#ffd23a', .13, true), punch: 20.05 };
  } };
});
// 12 …is chasing her with a rubber chick– chicken! – side chase down the street, chicken squeaking
S(21.3, 23.05, () => {
  const { sh, scene } = town({ seed: 12 }); const p = prue('shock'); scene.add(p.g); const c = pogo('grin'); scene.add(c.g); const ds = dustSystem(scene, 14);
  return { ...sh, update(T) {
    const x = (T - 21.3) * 12; p.g.position.set(x, 0, 2); p.g.rotation.y = HALF; runPose(p, T * 15); c.g.position.set(x - 6, 0, 2.5); c.g.rotation.y = HALF; runPose(c, T * 15); c.armR.rotation.x = -1.8 + Math.sin(T * 14) * .4; c.chicken.scale.setScalar(1 + Math.max(0, Math.sin(T * 14)) * .3); ds((T - 21.3) % 1.2, x - 2, 2);
    look(sh.camera, x - 1, 4.5, 20, x - 2, 3.8, 2, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 21.45, 'RUBBER CHICKEN!', '#ffe135', .13, true), punch: 22.26, speed: .4 };
  } };
});
// 13 CTA 1 – Comment "GIANT"… – Pogo stops, points the rubber chicken at the viewer; Prue flees behind
S(23.05, 24.5, () => {
  const { sh, scene } = town({ seed: 13 }); const c = pogo('grin'); c.g.position.set(0, 0, 4); scene.add(c.g); const p = prue('shock'); scene.add(p.g);
  return { ...sh, update(T) {
    pointPose(c, T); c.chicken.scale.setScalar(1 + Math.max(0, Math.sin(T * 12)) * .25); p.g.position.set(-6 - (T - 23.05) * 8, 0, -3); p.g.rotation.y = -HALF; runPose(p, T * 15);
    const u = ease(seg(T, 23.05, 24.5)); look(sh.camera, lerp(2, 0, u), 5.2, lerp(19, 16, u), 0, 3.6, 4, 0, T); sh.focus(0, 0, 2);
    return { cta: { kind: 'comment', t0: 23.1, text: 'COMMENT "GIANT"', sub: 'could you stop laughing?' }, punch: 23.1 };
  } };
});
// 14 …if you could never stop laughing! – low angle, Pogo honks the chicken in the camera
S(24.5, 25.85, () => {
  const { sh, scene } = town({ seed: 14 }); const c = pogo('grin'); c.g.position.set(0, 0, 4); scene.add(c.g);
  return { ...sh, update(T) {
    idlePose(c, T, .5); c.armR.rotation.x = -1.4; c.armL.rotation.z = -2.5 + Math.sin(T * 9) * .3; c.chicken.scale.setScalar(1 + Math.max(0, Math.sin(T * 12)) * .3);
    const u = ease(seg(T, 24.5, 25.85)); look(sh.camera, lerp(-4, -2, u), 2.6, 15, 0, 4.4, 4, shake(T, 24.6, .12, .3), T); sh.focus(0, 0, 4);
    return { cta: { kind: 'comment', t0: 23.1, text: 'COMMENT "GIANT"', sub: 'could you stop laughing?' } };
  } };
});
// 15 Ms. Prue runs through the market – chase between fruit stalls, fruit flying
S(25.85, 27.4, () => {
  const { sh, scene } = town({ seed: 15, fest: false }); for (let i = -2; i < 14; i++) stall(scene, i * 7, -6, COLS[(i + 8) % 8]); const p = prue('shock'); scene.add(p.g); const c = pogo('grin'); scene.add(c.g);
  const fr = [...Array(6)].map((_, i) => box(scene, .7, .7, .7, [0xff3b3b, 0xffa500, 0xffe135][i % 3], 0, 0, 0, .2));
  return { ...sh, update(T) {
    const x = (T - 25.85) * 13; p.g.position.set(x, 0, 0); p.g.rotation.y = HALF; runPose(p, T * 16); c.g.position.set(x - 7, 0, .5); c.g.rotation.y = HALF; runPose(c, T * 16);
    fr.forEach((f, i) => { const u = (T - 26.1 - i * .12); f.visible = u > 0; f.position.set(x - 1 + u * 3, 2.5 + u * 8 - u * u * 12, -3 + u * 4); f.rotation.set(u * 9, u * 7, 0); });
    look(sh.camera, x + 9, 5, 14, x - 2, 3.5, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 26.45, 'THROUGH THE MARKET!', '#ffffff', .13, true), punch: 26.45, speed: .4 };
  } };
});
// 16 Pogo juggles cream pies – front view, three pies circling over his head while he runs
S(27.4, 29.0, () => {
  const { sh, scene } = town({ seed: 16 }); const c = pogo('grin', false); scene.add(c.g); const ps = [0, 1, 2].map(() => pie(scene));
  return { ...sh, update(T) {
    const z = -(T - 27.4) * 9; c.g.position.set(0, 0, z); jugglePose(c, T); ps.forEach((p, i) => { const a = T * 7 + i * 2.1; p.position.set(Math.cos(a) * 1.8, 8.4 + Math.sin(a) * 1.6, z + .6); p.rotation.set(Math.sin(a) * .5, 0, a * .3); });
    look(sh.camera, 2, 6, z - 13, 0, 6.5, z, 0, T); sh.focus(0, 0, z);
    return { popups: P(T, 27.45, 'CREAM PIES!', '#ffffff', .13, true), punch: 27.45 };
  } };
});
// 17 She slips on a banana peel… – Prue steps on the peel and flies up in slow motion
S(29.0, 30.5, () => {
  const { sh, scene } = town({ seed: 17 }); const p = prue('shock'); p.g.rotation.order = 'YXZ'; scene.add(p.g); const b = banana(scene); b.position.set(4, 0, 2);
  return { ...sh, update(T) {
    if (T < 29.45) { const x = (T - 29.0) * 9; p.g.position.set(x, 0, 2); p.g.rotation.y = HALF; runPose(p, T * 16); }
    else { const u = T - 29.45; p.g.position.set(4 + u * 2.5, u * 6 - u * u * 3.2, 2); p.g.rotation.y = HALF; slipPose(p, Math.min(1, u * 3)); b.position.x = 4 + u * 6; b.rotation.y = u * 9; }
    const k = ease(seg(T, 29.0, 30.5)); look(sh.camera, lerp(0, 5, k), lerp(4, 3.2, k), 20, 4.5, 3.6, 2, shake(T, 29.45, .2, .3), T); sh.focus(4, 0, 2);
    return { popups: P(T, 29.5, 'BANANA PEEL!', '#ffe135', .13, true), punch: 29.45 };
  } };
});
// 18 …and snorts! One foot taller! – she lands on her back, SNORT, laughs and pops a foot taller
S(30.5, 32.45, () => {
  const { sh, scene } = town({ seed: 18 }); const p = prue('shock'); p.g.position.set(0, 0, 3); scene.add(p.g); const c = pogo('grin'); c.g.position.set(-5, 0, 0); c.g.rotation.y = .7; scene.add(c.g);
  return { ...sh, update(T) {
    if (T > 30.55) p.setFace('grin'); laughPose(p, T, seg(T, 30.55, 30.9)); const gs = 1 + easeOut(seg(T, 31.35, 31.65)) * .17; p.g.scale.set(1, gs, 1); cheerPose(c, T);
    const u = ease(seg(T, 30.5, 32.45)); look(sh.camera, lerp(3, 1, u), lerp(5, 5.6, u), lerp(14, 16, u), -.5, lerp(4.8, 5.4, u), 2, shake(T, 30.57, .3, .3), T); sh.focus(0, 0, 2);
    return { popups: P(T, 30.57, 'SNORT!', '#ff8fab', .13, true, .8).concat(P(T, 31.4, '+1 FOOT!', '#3dd16b', .13, true)), punch: T > 31.3 ? 31.37 : 30.57 };
  } };
});
// 19 He tickles her nose with a feather. Two feet! – close two-shot, pink feather on her nose, she shoots up again
S(32.45, 34.8, () => {
  const { sh, scene } = town({ seed: 19 }); const p = prue('angry'); p.g.position.set(1.5, 0, 2); p.g.rotation.y = -.5; scene.add(p.g); const c = pogo('grin', false); c.g.position.set(-2.5, 0, 2.5); c.g.rotation.y = .9; scene.add(c.g); const f = feather(c.armR); f.position.set(0, -2, .4); f.rotation.x = -HALF;
  return { ...sh, update(T) {
    idlePose(c, T, .3); c.armR.rotation.x = -1.5; c.armR.rotation.z = Math.sin(T * 14) * .15; f.rotation.z = Math.sin(T * 20) * .4;
    if (T > 33.4) { p.setFace('grin'); laughPose(p, T); } else grumpPose(p, T); const gs = 1.17 + easeOut(seg(T, 34.09, 34.4)) * .2; p.g.scale.set(1, gs, 1);
    const u = ease(seg(T, 32.45, 34.8)); look(sh.camera, lerp(2, 0, u), lerp(6.5, 7.8, u), lerp(14, 16, u), 0, lerp(6, 7, u), 2, shake(T, 34.09, .25, .3), T); sh.focus(0, 0, 2);
    return { popups: P(T, 32.5, 'TICKLE TICKLE!', '#ff8fab', .13, true, 1.55).concat(P(T, 34.09, '+2 FEET!', '#3dd16b', .13, true)), punch: T > 34 ? 34.09 : 32.5 };
  } };
});
// 20 Then a pie hits the mayor in the face – pie arcs across the street and SPLATS on the mayor
S(34.8, 36.6, () => {
  const { sh, scene } = town({ seed: 20 }); const m = mayor('shock'); m.g.position.set(4, 0, 2); m.g.rotation.y = -.5; scene.add(m.g); const pi = pie(scene); const sp = splat(m.head); sp.position.set(0, .7, .8); sp.visible = false;
  return { ...sh, update(T) {
    idlePose(m, T); const k = seg(T, 34.85, 35.75); pi.visible = k < 1; pi.position.set(lerp(-10, 4, k), 4 + Math.sin(k * Math.PI) * 4 + k * 2.5, lerp(3, 2.6, k)); pi.rotation.set(-HALF * k, 0, k * 6);
    sp.visible = T > 35.75; if (T > 35.75) { m.hips.rotation.x = -.25; m.armL.rotation.z = -1.8; m.armR.rotation.z = 1.8; }
    const u = ease(seg(T, 34.8, 36.6)); look(sh.camera, lerp(-2, 2, u), 6, lerp(16, 11, u), lerp(0, 4, u), 6, 2, shake(T, 35.76, .35, .4), T); sh.focus(2, 0, 2);
    return { popups: P(T, 35.76, 'SPLAT!', '#ffffff', .13, true, .62).concat(P(T, 36.38, 'THE MAYOR!', '#ffd23a', .13, true)), punch: T > 36.3 ? 36.38 : 35.76 };
  } };
});
// 21 …and Ms. Prue explodes with laughter! – she bursts out laughing, confetti, the crowd jumps back
S(36.6, 38.8, () => {
  const { sh, scene } = town({ seed: 21 }); const p = prue('grin'); p.g.position.set(0, 0, 2); scene.add(p.g); const cf = confettiSystem(scene, 60, V(0, 7, 2)); const ppl = [0, 1, 2, 3].map(i => { const c = townie('shock', i + 2); c.g.position.set(-9 + i * 6, 0, -5); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    laughPose(p, T); const gs = 1.37 + easeOut(seg(T, 37.2, 38.7)) * .5; p.g.scale.setScalar(gs); ppl.forEach((c, i) => flailPose(c, T + i)); cf(T - 37.22);
    const u = ease(seg(T, 36.6, 38.8)); look(sh.camera, lerp(0, -3, u), lerp(6, 9, u), lerp(14, 22, u), 0, lerp(6, 8, u), 2, shake(T, 37.22, .5, .6), T); sh.focus(0, 0, 2);
    return { popups: P(T, 37.22, 'HA HA HA HA!', '#ff2d55', .13, true), punch: 37.22, speed: T > 37.2 ? .5 : 0 };
  } };
});
// 22 Ten feet, fifty feet… – camera rockets back as she grows past the buildings
S(38.8, 40.4, () => {
  const { sh, scene } = town({ seed: 22, ss: 70 }); const p = prue('grin'); p.g.position.copy(GPOS); scene.add(p.g);
  return { ...sh, update(T) {
    laughPose(p, T); const s = lerp(2, 6.5, easeIn(seg(T, 38.8, 40.4)) * .6 + seg(T, 38.8, 40.4) * .4); p.g.scale.setScalar(s);
    const u = seg(T, 38.8, 40.4); look(sh.camera, lerp(-8, -20, u), lerp(10, 22, u), lerp(30, 75, u), -4, s * 3.2, -4, shake(T, 39.58, .4, .3), T); sh.focus(0, 0, -4);
    return { popups: P(T, 38.85, '10 FEET!', '#3dd16b', .13, true, .73).concat(P(T, 39.58, '50 FEET!', '#ffd23a', .13, true)), punch: T > 39.5 ? 39.58 : 38.85, speed: .6 };
  } };
});
// 23 …taller than the clock tower! – wide: giant Prue beside the tower, laughing, birds scatter
S(40.4, 42.0, () => {
  const { sh, scene } = town({ seed: 23, ss: 70 }); const p = giantPrue(scene, 'grin'); p.g.scale.setScalar(6.5);
  return { ...sh, update(T) {
    laughPose(p, T); p.g.scale.setScalar(lerp(6.5, GIANT, easeOut(seg(T, 40.4, 41.0))));
    const u = ease(seg(T, 40.4, 42.0)); look(sh.camera, lerp(-6, -14, u), lerp(14, 20, u), 82, 10, 24, -12, shake(T, 41.5, .5, .4), T); sh.focus(0, 0, -6);
    return { popups: P(T, 40.45, 'TALLER THAN', '#ffffff', .13, true, 1.0).concat(P(T, 41.45, 'THE TOWER!', '#ff2d55', .13, true)), punch: T > 41.4 ? 41.5 : 40.45 };
  } };
});
// 24 CTA 2 – Follow now… – giant Prue laughs, tiny Pogo cheers at her feet
S(42.0, 43.2, () => {
  const { sh, scene } = town({ seed: 24, ss: 70 }); const p = giantPrue(scene, 'grin'); const c = pogo('grin'); c.g.position.set(14, 0, 14); scene.add(c.g);
  return { ...sh, update(T) {
    laughPose(p, T); cheerPose(c, T); const u = ease(seg(T, 42.0, 43.2)); look(sh.camera, 26, lerp(4, 10, u), 40, 0, lerp(20, 36, u), -6, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'follow', t0: 42.05, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, punch: 42.05 };
  } };
});
// 25 …part two is even crazier! – orbit around the giant's laughing face
S(43.2, 44.5, () => {
  const { sh, scene } = town({ seed: 25, ss: 70 }); const p = giantPrue(scene, 'grin');
  return { ...sh, update(T) {
    laughPose(p, T, .7); const a = lerp(-.4, .4, seg(T, 43.2, 44.5)); const hy = GIANT * 5; look(sh.camera, GPOS.x + Math.sin(a) * 40, hy, GPOS.z + Math.cos(a) * 40, GPOS.x, hy - 2, GPOS.z, 0, T); sh.focus(0, 0, 0);
    return { cta: { kind: 'follow', t0: 42.05, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' } };
  } };
});
// 26 A giant storm hits the festival – sky turns black, lightning, rain, festival-goers run
S(44.5, 46.25, () => {
  const { sh, scene, rn } = town({ seed: 26, storm: true }); tent(scene, 0, -38, 1); const ppl = [...Array(6)].map((_, i) => { const c = townie('shock', i); c.g.position.set(-15 + i * 6, 0, 3); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    rn(T, 0, 0, 0); ppl.forEach((c, i) => { runPose(c, T * 15 + i); c.g.rotation.y = i % 2 ? HALF : -HALF; c.g.position.x += i % 2 ? .12 : -.12; });
    const u = ease(seg(T, 44.5, 46.25)); look(sh.camera, lerp(-6, 4, u), lerp(8, 12, u), 34, 0, 10, -20, shake(T, 45.0, .4, .5), T); sh.focus(0, 0, -10);
    const fl = (T > 45.0 && T < 45.12) || (T > 45.5 && T < 45.58) ? .8 : 0;
    return { popups: P(T, 45.0, 'GIANT STORM!', '#4fc3ff', .13, true), punch: 45.0, flash: fl, flashColor: '210,225,255', vignette: .45 };
  } };
});
// 27 The big circus tent rips loose – tent lifts off the ground, ropes snapping
S(46.25, 47.95, () => {
  const { sh, scene, rn } = town({ seed: 27, storm: true }); const t = tent(scene, 0, -10, .9, true);
  return { ...sh, update(T) {
    rn(T, 0, 0, 0); const k = easeIn(seg(T, 47.1, 47.95)); t.g.position.set(k * 4, k * 12 + (T > 46.9 ? Math.sin(T * 30) * .3 : 0), -10); t.g.rotation.z = -k * .3 + Math.sin(T * 7) * .03; t.ks.forEach((c, i) => flailPose(c, T + i));
    const u = ease(seg(T, 46.25, 47.95)); look(sh.camera, lerp(-8, -4, u), 6, 30, 0, lerp(8, 12, u), -10, shake(T, 47.17, .35, .5), T); sh.focus(0, 0, -10);
    return { popups: P(T, 46.3, 'THE CIRCUS TENT...', '#ffffff', .13, true, .85).concat(P(T, 47.17, 'RIPS LOOSE!', '#ff2d55', .13, true)), punch: T > 47.1 ? 47.17 : 46.3, flash: T > 46.9 && T < 47.0 ? .6 : 0, flashColor: '210,225,255', vignette: .45 };
  } };
});
// 28 …and flies away with all the kids inside! – tent tumbling through the storm clouds, kids screaming at the door
S(47.95, 49.85, () => {
  const { sh, scene, rn } = town({ seed: 28, storm: true }); const t = tent(scene, 0, 0, .9, true);
  return { ...sh, update(T) {
    const u = T - 47.95; const pos = V(u * 10, 22 + u * 7, -10); t.g.position.copy(pos); t.g.rotation.set(Math.sin(T * 3) * .2, Math.sin(T * 1.5) * .35, Math.sin(T * 4) * .25); t.ks.forEach((c, i) => flailPose(c, T + i)); rn(T, pos.x, pos.y - 30, pos.z);
    look(sh.camera, pos.x - 6, pos.y + 4, pos.z + 44, pos.x, pos.y + 4, pos.z, .2, T); sh.focus(pos.x, pos.y, pos.z);
    return { popups: P(T, 48.0, 'FLYING AWAY!', '#ffffff', .13, true, .92).concat(P(T, 48.94, 'WITH THE KIDS!', '#ffd23a', .13, true)), punch: T > 48.9 ? 48.94 : 48.0, speed: .5, vignette: .45 };
  } };
});
// 29 Giant Prue catches it with one hand! – the giant hand swings up and grabs the tent mid-air
S(49.85, 52.05, () => {
  const { sh, scene, rn } = town({ seed: 29, storm: true, ss: 80 }); const p = giantPrue(scene, 'determined'); const t = tent(scene, 0, 0, .9, true);
  return { ...sh, update(T) {
    rn(T, 0, 0, 0); const k = ease(seg(T, 49.9, 50.9)); catchPose(p, T, k); p.g.updateMatrixWorld(true); const hand = p.armR.localToWorld(V(0, -1.9, 0));
    const free = V(lerp(-60, -30, seg(T, 49.85, 50.9)), 58, -6); if (T < 50.9) { t.g.position.copy(free); t.g.rotation.z = Math.sin(T * 4) * .3; } else { t.g.position.set(hand.x, hand.y - 2, hand.z); t.g.rotation.z = lerp(.3, 0, seg(T, 50.9, 51.4)); }
    t.ks.forEach((c, i) => T > 51.4 ? cheerPose(c, T + i) : flailPose(c, T + i));
    const u = ease(seg(T, 49.85, 52.05)); look(sh.camera, lerp(-42, -30, u), 25, 85, -8, 38, -4, shake(T, 50.9, .8, .5), T); sh.focus(-10, 0, -6);
    return { popups: P(T, 50.92, 'CAUGHT IT!', '#3dd16b', .13, true), punch: 50.9, flash: T > 49.9 && T < 49.98 ? .5 : 0, flashColor: '210,225,255' };
  } };
});
// 30 But… why did Pogo chase her? – dramatic push in on Pogo in the rain, lightning behind
S(52.05, 54.15, () => {
  const { sh, scene, rn } = town({ seed: 30, storm: true }); const c = pogo('calm'); c.g.position.set(0, 0, 4); scene.add(c.g);
  return { ...sh, update(T) {
    rn(T, 0, 0, 4); idlePose(c, T, .2); const u = ease(seg(T, 52.05, 54.15)); look(sh.camera, 0, 5.4, lerp(18, 13, u), 0, 4.3, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 52.5, 'BUT... WHY?', '#ffffff', .13, true), punch: 52.52, vignette: .6, flash: T > 53.3 && T < 53.38 ? .5 : 0, flashColor: '210,225,255' };
  } };
});
// 31 He saw the storm coming this morning – flashback: sunny morning, Pogo on a rooftop with a telescope, black clouds on the horizon
S(54.15, 56.25, () => {
  const { sh, scene } = town({ seed: 31, fest: false }); building(scene, 0, -2, 12, 36, 10, 0xe2725b); const c = pogo('shock', false); c.g.position.set(0, 36.8, 0); c.g.rotation.y = Math.PI * .85; scene.add(c.g);
  const tel = new THREE.Mesh(new THREE.CylinderGeometry(.3, .45, 3, 12), M(0xc0a040, { metalness: .5, roughness: .3 })); tel.rotation.x = HALF; tel.position.set(0, -1.9, .9); c.armR.add(tel);
  for (let i = 0; i < 10; i++) cloud(scene, -120 + i * 26, 30 + (i % 3) * 6, -260, 4, 0x3a4058);
  return { ...sh, update(T) {
    idlePose(c, T, .2); c.armR.rotation.x = -1.5; c.armL.rotation.x = -1.4; c.armL.rotation.z = .5;
    const u = ease(seg(T, 54.15, 56.25)); look(sh.camera, lerp(5, 3, u), 43.5, lerp(15, 12, u), -2, 40, -60, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 54.2, 'THIS MORNING...', '#ffffff', .13, true, 1.2).concat(P(T, 55.4, 'STORM COMING!', '#4fc3ff', .13, true)), punch: T > 55.3 ? 55.4 : 54.2, flash: .14, flashColor: '255,210,140' };
  } };
});
// 32 He needed someone tall enough to catch the sky! – Pogo grins and points up at the giant
S(56.25, 58.7, () => {
  const { sh, scene, rn } = town({ seed: 32, storm: true, ss: 80 }); const p = giantPrue(scene, 'grin'); const c = pogo('grin'); c.g.position.set(16, 0, 18); c.g.rotation.y = -.4; scene.add(c.g);
  return { ...sh, update(T) {
    rn(T, 16, 0, 18); pointUpPose(c, T); holdUpPose(p, T);
    const u = ease(seg(T, 56.25, 58.7)); const cy = lerp(4.5, 12, u); look(sh.camera, lerp(22, 26, u), cy, lerp(30, 44, u), lerp(16, 2, u), lerp(5, 34, u), lerp(18, -6, u), 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 56.3, 'HE NEEDED...', '#ffffff', .13, true, 1.2).concat(P(T, 57.53, 'CATCH THE SKY!', '#ffd23a', .13, true)), punch: T > 57.5 ? 57.53 : 56.3 };
  } };
});
// 33 Now Ms. Prue holds the tent over the town like a giant umbrella – rain bounces off the tent, the street below stays dry
S(58.7, 61.8, () => {
  const { sh, scene, rn } = town({ seed: 33, storm: true, ss: 90 }); const p = giantPrue(scene, 'grin'); const t = tent(p.armR, 0, 0, .4, false); t.g.position.set(0, -2.0, 0); t.g.rotation.z = Math.PI; box(p.armR, .3, 3, .3, 0x555555, 0, -2.2, 0, .05);
  const ppl = [...Array(8)].map((_, i) => { const c = townie('grin', i); c.g.position.set(-24 + i * 6, 0, 6 + (i % 2) * 3); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    holdUpPose(p, T); p.head.rotation.x = -.2; ppl.forEach((c, i) => cheerPose(c, T + i * .3)); p.g.updateMatrixWorld(true); const tp = p.armR.localToWorld(V(0, -2.4, 0)); rn(T, GPOS.x, 0, GPOS.z, .25, { x: tp.x, z: tp.z, r: 50, y: tp.y });
    const u = ease(seg(T, 58.7, 61.8)); look(sh.camera, lerp(-60, -30, u), lerp(16, 26, u), lerp(140, 150, u), GPOS.x, lerp(44, 54, u), GPOS.z, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 59.45, 'GIANT UMBRELLA!', '#ffd23a', .13, true), punch: T > 60.75 ? 60.8 : 59.45 };
  } };
});
// 34 Would you laugh or stay small? – close on the giant's happy face under the tent, clouds parting
S(61.8, 63.6, () => {
  const { sh, scene, rn } = town({ seed: 34, storm: true, ss: 80 }); const p = giantPrue(scene, 'grin'); const t = tent(p.armR, 0, 0, .4, false); t.g.position.set(0, -2.0, 0); t.g.rotation.z = Math.PI;
  return { ...sh, update(T) {
    holdUpPose(p, T); laughPose(p, T, .3); p.armR.rotation.z = Math.PI; p.armR.rotation.x = 0; rn(T, GPOS.x + 30, 0, GPOS.z + 30);
    const u = ease(seg(T, 61.8, 63.6)); const hy = GIANT * 5.4; look(sh.camera, GPOS.x + lerp(12, 6, u), hy - 4, GPOS.z + lerp(48, 38, u), GPOS.x, hy - 2, GPOS.z, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 61.85, 'LAUGH...', '#3dd16b', .13, true, .95).concat(P(T, 62.82, 'OR STAY SMALL?', '#ffd23a', .13, true)), punch: T > 62.8 ? 62.82 : 61.85 };
  } };
});
// 35 Follow for part two! – sun breaks through, wide of the giant with her tent umbrella, town cheering, end card
S(63.6, 67.6, () => {
  const { sh, scene } = town({ seed: 35, ss: 90 }); const p = giantPrue(scene, 'grin'); const t = tent(p.armR, 0, 0, .4, false); t.g.position.set(0, -2.0, 0); t.g.rotation.z = Math.PI; const c = pogo('grin'); c.g.position.set(14, 0, 16); scene.add(c.g); const cf = confettiSystem(scene, 60, V(10, 14, 14));
  return { ...sh, update(T) {
    holdUpPose(p, T); p.armL.rotation.z = -.5 - Math.sin(T * 5) * .3; cheerPose(c, T); cf((T - 63.65) % 2.6);
    const u = seg(T, 63.6, 67.6); look(sh.camera, lerp(-40, -20, u), lerp(24, 30, u), 150, 0, 50, -6, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 63.66, 'FOLLOW FOR PART 2!', '#ffd23a', .13, true, 1.1), endcard: T - 64.7, punch: 63.66 };
  } };
});
