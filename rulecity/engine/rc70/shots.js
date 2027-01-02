// RC70 – In a town where every joke you tell makes it rain whatever the joke is about (farmer's cow joke → cows on the barn, kid's pizza joke → lunch from the sky, nobody tells jokes; shy clown Bruno at the school show: banana joke → bananas rain on the school, everyone slips; fish joke → gym full of fish; elephant joke → elephants fall on the mayor's parade; Bruno jumps on a float and tells the perfect sun joke – the rain stops, the sun comes out – twist: his joke cards are signed by the mayor, who owns the umbrella shop and wrote every joke to sell umbrellas). Timed to rc70/words.json (atempo 1.12)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, makeShell, look, confettiSystem, dustSystem, room } from '../kit.js';

export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const TOTAL = 68.0;
const ENDT = 65.0;
export const SHOTS = [];
export const EVENTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const E = (k, t, g = .6, d) => EVENTS.push(d === undefined ? [k, t, g] : [k, t, g, d]);
const COLS = [0xe8503f, 0x3fae6a, 0x2fa3a8, 0xf0b23a, 0x4f7fd9, 0xe2725b, 0x9b6bd6, 0xff8fab];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2, PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DOWN = V(0, -1, 0);
function aim(arm, x, y, z) { arm.quaternion.setFromUnitVectors(DOWN, V(x, y, z).normalize()); }
const arc = (a, b, h, u) => V(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(PI * clamp(u)) * h, lerp(a.z, b.z, u));
const BLUE = new THREE.Color(0x9fd6f7), GREY = new THREE.Color(0x6f7a8c), tmpC = new THREE.Color();

// ---------- characters ----------
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
// Bruno: shy clown – pink curly hair, red nose, yellow polka shirt, white ruff, giant red shoes, joke cards in the left hand
function bruno(f = 'happy') {
  const c = makeChar({ skin: SKINS.pale, shirt: 0xffd23a, pants: 0x3b5bdb, hair: 'curly', hairColor: 0xff4fa0, face: f, shoes: 0xe8322c });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.24, 14, 10), M(0xff2020, { roughness: .3 })); nose.position.set(0, .55, .72); c.head.add(nose);
  const ruff = new THREE.Mesh(new THREE.TorusGeometry(.78, .2, 8, 18), M(0xffffff)); ruff.rotation.x = HALF; ruff.position.y = 2.02; c.hips.add(ruff);
  [[-.5, 1.5], [.45, 1.2], [-.3, .6], [.5, .45], [0, 1.0]].forEach(([x, y], i) => box(c.hips, .28, .28, .06, [0xe8322c, 0x2f7bd8, 0x3fae6a][i % 3], x, y, .53, .05));
  [c.legL, c.legR].forEach(l => box(l, 1.15, .5, 1.9, 0xe8322c, 0, -1.75, .45, .2));
  [-.3, .3].forEach(x => { const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), M(0xffffff)); b.position.set(x, .9, .56); });
  const cards = new THREE.Group(); cards.position.set(0, -1.95, .35); c.armL.add(cards); box(cards, .9, .06, .65, 0xffffff, 0, 0, 0, .02); box(cards, .9, .06, .65, 0xfff6c8, .05, .07, .03, .02);
  c.cards = cards; c.nose = nose; return c;
}
function farmer(f = 'grin') { const c = makeChar({ skin: SKINS.tan, shirt: 0xe8503f, pants: 0x3b5bdb, hair: 'bald', face: f, vest: 0x3b5bdb, mustache: true }); const br = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .12, 20), M(0xe8c56a)); br.position.y = 1.35; c.head.add(br); box(c.head, 1.3, .6, 1.3, 0xe8c56a, 0, 1.7, 0, .2); box(c.head, 1.34, .16, 1.34, 0xb5452f, 0, 1.45, 0, .04); return c; }
function kid(f = 'grin', i = 1) { const c = townie(f, i, { hair: 'cap', capColor: 0xe8322c }); c.g.scale.setScalar(.75); return c; }
// mayor: purple suit, gold sash, top hat, mustache
function mayor(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0x7a3fb0, pants: 0x3a1f5a, hair: 'tophat', face: f, mustache: true, tie: 0xffd23a }); const sa = box(c.hips, .35, 2.5, .08, 0xffd23a, 0, 1.0, .55, .03); sa.rotation.z = .65; return c; }
function micIn(c) { const g = new THREE.Group(); g.position.set(0, -1.95, .3); c.armR.add(g); const s = new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, 1.0, 8), M(0x222222)); s.rotation.x = HALF; g.add(s); const h = new THREE.Mesh(new THREE.SphereGeometry(.26, 12, 8), M(0x9aa0a8, { metalness: .6, roughness: .3 })); h.position.z = .6; g.add(h); return g; }
function micPose(c, T) { resetPose(c); aim(c.armR, -.25, .9, .7); c.armL.rotation.z = -.35; c.hips.position.y = 2 + Math.sin(T * 3) * .03; }
function pointPose(c, T) { resetPose(c); aim(c.armR, -.25, .35, 1); c.armL.rotation.z = -.2; c.hips.position.y = 2 + Math.sin(T * 3) * .03; }
function laughPose(c, T) { resetPose(c); c.hips.rotation.x = -.15 + Math.sin(T * 14) * .06; c.head.rotation.x = -.25; c.armL.rotation.z = -.5; c.armR.rotation.z = .5; c.armL.rotation.x = -.6; c.armR.rotation.x = -.6; c.hips.position.y = 2 + Math.abs(Math.sin(T * 14)) * .15; }
function panicPose(c, T) { resetPose(c); c.armL.rotation.z = -2.7 + Math.sin(T * 18) * .3; c.armR.rotation.z = 2.7 - Math.sin(T * 18) * .3; c.hips.position.y = 2 + Math.abs(Math.sin(T * 12)) * .4; c.head.rotation.y = Math.sin(T * 9) * .4; }
function shyPose(c, T) { resetPose(c); aim(c.armL, .35, .1, 1); aim(c.armR, -.35, .1, 1); c.head.rotation.x = .25; c.hips.rotation.x = .08; c.hips.position.y = 2 + Math.sin(T * 30) * .02; }
function coverPose(c, T) { resetPose(c); aim(c.armL, .5, .95, .65); aim(c.armR, -.5, .95, .65); c.hips.position.y = 2; }
function slipPose(c, k, T) { resetPose(c); c.g.rotation.order = 'YXZ'; c.legL.rotation.x = -1.6 * k; c.legR.rotation.x = -1.2 * k; c.armL.rotation.z = -2.4 * k; c.armR.rotation.z = 2.4 * k; c.hips.position.y = 2; }
function sitPose(c, y = 1.95) { resetPose(c); c.legL.rotation.x = c.legR.rotation.x = -HALF; c.hips.position.y = y; }
function bubble(text, w = 5, h = 2.4, bg = '#ffffff', fg = '#1d1f26') { const t = canvasTex(512, Math.round(512 * h / w), g => { const W = 512, H = Math.round(512 * h / w); g.fillStyle = bg; g.strokeStyle = '#1d1f26'; g.lineWidth = 12; g.beginPath(); g.roundRect(8, 8, W - 16, H * .78, 60); g.fill(); g.stroke(); g.beginPath(); g.moveTo(W * .3, H * .78); g.lineTo(W * .22, H - 8); g.lineTo(W * .45, H * .78); g.fill(); g.font = `700 ${H * .36}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(text, W / 2, H * .4); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); return m; }

// ---------- props ----------
function elephant(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s); const gr = 0x9aa3b0, dk = 0x7f8896;
  box(g, 4.2, 2.8, 2.8, gr, 0, 3.2, 0, .5); const legs = [[-1.4, -.9], [-1.4, .9], [1.4, -.9], [1.4, .9]].map(([x, z]) => box(g, .95, 2.2, .95, dk, x, 1.1, z, .2));
  const hd = new THREE.Group(); hd.position.set(2.5, 3.9, 0); g.add(hd); box(hd, 1.8, 1.9, 1.9, gr, 0, 0, 0, .4);
  [-1, 1].forEach(sz => { const e = box(hd, .25, 1.8, 1.5, 0xc7a6b8, -.4, .1, sz * 1.5, .2); e.rotation.x = sz * .25; });
  const tr = new THREE.Group(); tr.position.set(.9, -.3, 0); hd.add(tr); box(tr, .6, 1.2, .6, gr, .2, -.5, 0, .15); const t2 = box(tr, .5, 1.0, .5, gr, .45, -1.3, 0, .15); t2.rotation.z = .4;
  [-1, 1].forEach(sz => { box(hd, .08, .3, .22, 0x111111, .92, .35, sz * .5, .03); const tk = box(hd, .7, .16, .16, 0xfff8e8, 1.1, -.6, sz * .55, .05); });
  const tl = box(g, .2, 1.2, .2, dk, -2.2, 3.1, 0, .05); tl.rotation.z = -.5;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData = { hd, tr, legs }; return g;
}
function cow(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s);
  box(g, 3.2, 1.8, 1.8, 0xffffff, 0, 2.3, 0, .35); [[-.6, .4, .92], [.8, .1, -.92], [.3, .6, .92]].forEach(([x, y, z]) => box(g, .9, .8, .05, 0x1d1f26, x, 2.3 + y, z, .05)); box(g, .05, .8, .9, 0x1d1f26, -1.62, 2.5, .2, .04);
  [[-1.1, -.6], [-1.1, .6], [1.1, -.6], [1.1, .6]].forEach(([x, z]) => box(g, .5, 1.5, .5, 0xffffff, x, .75, z, .12));
  box(g, 1.2, 1.2, 1.2, 0xffffff, 2.0, 2.9, 0, .3); box(g, .4, .7, 1.05, 0xffa0b8, 2.65, 2.6, 0, .15); [-1, 1].forEach(sz => { box(g, .1, .2, .18, 0x111111, 2.6, 3.2, sz * .33, .03); box(g, .16, .45, .16, 0xfff0c8, 2.0, 3.7, sz * .45, .05); box(g, .2, .35, .5, 0xffffff, 1.9, 3.3, sz * .75, .05); });
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}
// instanced rain: parts = [[geometry, color|null]] ; items fall from height h into area, land at rest height; tick(T, t0, dur)
function iRain(scene, parts, n, o = {}) {
  const r = rng(o.seed ?? 3); const g0 = o.g ?? 45; const X = o.x ?? [-20, 20], Z = o.z ?? [-10, 10]; const H = o.h ?? 24; const cols = o.cols;
  const ims = parts.map(([geo, col]) => { const mat = new THREE.MeshStandardMaterial({ color: col ?? 0xffffff, roughness: .5 }); const im = new THREE.InstancedMesh(geo, mat, n); im.castShadow = true; im.frustumCulled = false; scene.add(im); return im; });
  if (cols) for (let i = 0; i < n; i++) ims[0].setColorAt(i, new THREE.Color(cols[i % cols.length]));
  const it = []; for (let i = 0; i < n; i++) it.push({ x: lerp(X[0], X[1], r()), z: lerp(Z[0], Z[1], r()), st: r(), rest: o.rest ? o.rest(i, r) : (o.ry ?? .3), sp: V(r() * 9 - 4.5, r() * 9 - 4.5, r() * 9 - 4.5), yaw: r() * 6.3, h: H * (.8 + r() * .4) });
  const d = new THREE.Object3D();
  return { ims, tick(T, t0, dur = 2, lvl = 1) { it.forEach((p, i) => { const ts = t0 + p.st * dur; const t = T - ts; let y, rx = 0, ry = p.yaw, rz = 0; if (t < 0) { d.position.set(0, -500, 0); d.scale.setScalar(.001); } else { const tf = Math.sqrt(2 * (p.h - p.rest) / g0); if (t < tf) { y = p.h - .5 * g0 * t * t; rx = p.sp.x * t; ry = p.yaw + p.sp.y * t; rz = p.sp.z * t; } else { const b = t - tf; y = p.rest * lvl + Math.abs(Math.sin(b * 9)) * Math.exp(-b * 6) * 1.2; rx = HALF * (o.flat ? 1 : 0); rz = 0; } d.position.set(p.x + (o.drift ?? 0) * t, y, p.z); d.rotation.set(rx, ry, rz); d.scale.setScalar(o.s ?? 1); } d.updateMatrix(); ims.forEach(im => im.setMatrixAt(i, d.matrix)); }); ims.forEach(im => im.instanceMatrix.needsUpdate = true); } };
}
const bananaGeo = () => { const g = new THREE.TorusGeometry(.7, .2, 6, 12, 2.2); return g; };
const fishParts = () => { const b = new THREE.SphereGeometry(.6, 10, 6); b.scale(1.5, .8, .45); const t = new THREE.ConeGeometry(.5, .8, 4); t.rotateZ(HALF); t.translate(-1.2, 0, 0); t.scale(1, 1, .5); return [[b, null], [t, 0xff8a3a]]; };
const pizzaGeo = () => { const g = new THREE.CylinderGeometry(1.2, 1.2, .15, 3); return g; };
function bananaRain(scene, n, o) { return iRain(scene, [[bananaGeo(), 0xffd23a]], n, { ry: .25, ...o }); }
function fishRain(scene, n, o) { return iRain(scene, fishParts(), n, { cols: [0x4fc3ff, 0xff8a3a, 0xffd23a, 0x7dff6a, 0xff6fa0], flat: false, ...o }); }
function pizzaRain(scene, n, o) { const p = iRain(scene, [[pizzaGeo(), 0xf2c25a]], n, { ry: .12, ...o }); return p; }
function umbrella(parent, col = 0xe8322c, s = 1) { const g = new THREE.Group(); parent.add(g); g.scale.setScalar(s); const c = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.0, 8, 1, true), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: .6 })); c.position.y = 3.2; c.castShadow = true; g.add(c); const st = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 3.4, 6), M(0x333333)); st.position.y = 1.7; g.add(st); return g; }
function sunObj(scene, R = 10) { const g = new THREE.Group(); scene.add(g); const s = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 20), new THREE.MeshBasicMaterial({ color: 0xffe14a, fog: false })); g.add(s);
  const fm = new THREE.MeshBasicMaterial({ color: 0x5a3a10, fog: false }); [-1, 1].forEach(sx => { const e = new THREE.Mesh(new THREE.SphereGeometry(R * .1, 10, 8), fm); e.position.set(sx * R * .32, R * .18, R * .93); g.add(e); });
  const sm = new THREE.Mesh(new THREE.TorusGeometry(R * .38, R * .06, 8, 20, PI), fm); sm.rotation.z = PI; sm.position.set(0, -R * .12, R * .92); g.add(sm);
  [-1, 1].forEach(sx => { const ch = new THREE.Mesh(new THREE.CircleGeometry(R * .12, 14), new THREE.MeshBasicMaterial({ color: 0xff9a6a, fog: false })); ch.position.set(sx * R * .55, -R * .05, R * .84); ch.rotation.y = sx * .55; g.add(ch); });
  const rays = new THREE.Group(); g.add(rays); for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.ConeGeometry(R * .16, R * .5, 4), new THREE.MeshBasicMaterial({ color: 0xffc22a, fog: false })); const a = i / 12 * PI * 2; r.position.set(Math.cos(a) * R * 1.25, Math.sin(a) * R * 1.25, 0); r.rotation.z = a - HALF; rays.add(r); }
  g.userData.rays = rays; return g; }
function cloudBig(scene, x, y, z, s = 1, col = 0x8d96a6) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g); const m = M(col, { flatShading: true, roughness: 1 }); [[0, 0, 0, 5], [5, -1, 1, 4], [-5, -1, 0, 4], [2.5, 2.5, -1, 4], [-2.5, 2, 1, 3.6], [8.5, -2, 0, 3], [-8.5, -2, 0, 3]].forEach(([a, b, c, r]) => { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); k.position.set(a, b, c); g.add(k); }); return g; }
function cardMesh(lines, w = 4.4, h = 3) { const t = canvasTex(512, Math.round(512 * h / w), g => { const W = 512, H = Math.round(512 * h / w); g.fillStyle = '#fffbea'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8fc8ff'; g.lineWidth = 3; for (let y = 60; y < H; y += 48) { g.beginPath(); g.moveTo(20, y); g.lineTo(W - 20, y); g.stroke(); } g.fillStyle = '#1d2a5a'; g.textAlign = 'left'; g.font = `700 40px ${FONT}`; lines.forEach((l, i) => { if (l.startsWith('~')) { g.fillStyle = '#c0392b'; g.font = `italic 700 50px ${FONT}`; g.fillText(l.slice(1), 150, H - 50); } else g.fillText(l, 30, 52 + i * 48); }); }); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .04), [M(0xffffff), M(0xffffff), M(0xffffff), M(0xffffff), new THREE.MeshStandardMaterial({ map: t, roughness: .8 }), M(0xffffff)]); return m; }

// ---------- sets ----------
function sky(o = {}) { const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: o.fog === null ? null : (o.fog ?? [120, 420]), sun: o.sun ?? 2.5, hemi: o.hemi ?? 1.25, shadowSize: o.ss ?? 46 }); sh.camera.far = 900; sh.camera.updateProjectionMatrix();
  sh.setGrey = (k) => { tmpC.copy(BLUE).lerp(GREY, k); sh.scene.background.copy(tmpC); if (sh.scene.fog) sh.scene.fog.color.copy(tmpC); sh.sun.intensity = lerp(o.sun ?? 2.5, 1.0, k); }; return sh; }
// town: road along x (z 0), sidewalks z ±8.5, building row z -24 (x = i·16), trees, lamps; parade: floats on the road, crowd on the sidewalks, bunting
function town(o = {}) {
  const sh = sky(o); const { scene } = sh; ground(scene, 0x6fbf5a, 1400);
  patch(scene, 0, 0, 1400, 14, 0x4a4f5a, .03); for (let i = -80; i < 80; i++) patch(scene, i * 7, 0, 3, .35, 0xffffff, .04); patch(scene, 0, -8.5, 1400, 3.5, 0xc9ccd2, .035); patch(scene, 0, 8.5, 1400, 3.5, 0xc9ccd2, .035);
  const r = rng(o.seed ?? 11); const wc = [0xf2a65a, 0x7fb3e0, 0xf4d06f, 0xe88a9a, 0x9fd6a0, 0xc8a6e8, 0xf0f0f0];
  for (let i = -9; i <= 9; i++) { if (o.gap && Math.abs(i) <= o.gap) continue; building(scene, i * 16, -24, 13, 11 + Math.floor(r() * 4) * 3, 10, wc[(i + 20) % 7]); }
  if (o.back !== false) for (let i = -6; i <= 6; i++) building(scene, i * 22 + 8, -60, 16, 24 + Math.floor(r() * 5) * 4, 14, wc[(i + 23) % 7]);
  for (let i = -8; i <= 8; i++) { tree(scene, i * 16 + 8, -14, [0x3fae4a, 0x58c24a, 0x2f9a45][(i + 9) % 3], 1); if (i % 2 === 0) lamp(scene, i * 16, -10.6); }
  if (o.front) for (let i = -8; i <= 8; i++) building(scene, i * 16 + 8, 26, 13, 12, 10, wc[(i + 25) % 7]);
  const fl = []; let crowd = [];
  if (o.parade) {
    const bun = new THREE.Group(); scene.add(bun); for (let i = -40; i < 40; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.5, 1, 3), M(COLS[(i + 40) % 8])); f.rotation.x = PI; f.position.set(i * 1.5, 10 - Math.cos(i * .2) * .4, -10.4); bun.add(f); }
    const fcol = [0xff7fb0, 0x4fc3ff, 0xffd23a]; [-22, 0, 22].forEach((x, i) => { const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g); box(g, 12, 2.2, 6, fcol[i], 0, 1.6, 0, .3); box(g, 12.4, .4, 6.4, 0xffffff, 0, 2.9, 0, .1); [-4.5, 4.5].forEach(xx => [-2.6, 2.6].forEach(zz => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .4, 12), M(0x222222)); w.rotation.x = HALF; w.position.set(xx, .7, zz); g.add(w); }));
      for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.7, 12, 8), M(COLS[(k + i * 2) % 8])); b.position.set(-5 + k * 2, 3.8 + (k % 2) * .6, -2.4); g.add(b); } fl.push(g); });
    const ban = sign("MAYOR'S PARADE", 14, 2.6, '#7a3fb0', '#ffd23a', { border: '#ffd23a' }); ban.position.set(0, 12.5, -10.4); scene.add(ban);
    for (let i = 0; i < 18; i++) { const c = townie(['happy', 'grin', 'happy', 'love'][i % 4], i); scene.add(c.g); c.g.position.set(-46 + i * 5.4, 0, -9.5 - (i % 2) * 1.5); crowd.push(c); }
  }
  return { sh, scene, fl, crowd, crowdDo(T, mode) { crowd.forEach((c, i) => { if (mode === 'cheer') cheerPose(c, T + i * .3); else if (mode === 'shock') { resetPose(c); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.hips.position.y = 2 + Math.abs(Math.sin(T * 10 + i)) * .3; c.setFace('shock'); } else if (mode === 'run') { runPose(c, T * 14 + i, 1); } else idlePose(c, T + i, .5); }); } };
}
function farm() { const sh = sky({ fog: [120, 400] }); const { scene } = sh; ground(scene, 0x7cc95a, 1000); patch(scene, 0, 6, 60, 10, 0xc9a66a, .03);
  const barn = new THREE.Group(); barn.position.set(0, 0, -12); scene.add(barn); box(barn, 16, 10, 12, 0xc0392b, 0, 5, 0, .1); const rl = box(barn, 9.6, .6, 13, 0x6d3a2a, -4.2, 11.8, 0, .05); rl.rotation.z = .55; const rr = box(barn, 9.6, .6, 13, 0x6d3a2a, 4.2, 11.8, 0, .05); rr.rotation.z = -.55;
  box(barn, 6, 6.5, .3, 0x8a2a1e, 0, 3.25, 6.05, .05); [[0, 3.25, .6], [0, 3.25, -.6]].forEach(([x, y, r]) => { const b = box(barn, 8.4, .4, .32, 0xffffff, 0, 3.25, 6.2, .03); b.rotation.z = r; }); box(barn, 2.4, 2.4, .3, 0xffffff, 0, 8.6, 6.05, .05);
  for (let x = -26; x <= 26; x += 4) { box(scene, .4, 2.4, .4, 0xf4efe6, x, 1.2, 1, .05); } box(scene, 54, .3, .2, 0xf4efe6, 0, 1.9, 1, .03); box(scene, 54, .3, .2, 0xf4efe6, 0, 1.0, 1, .03);
  for (let i = 0; i < 8; i++) tree(scene, -40 + i * 11, -34 - (i % 2) * 6, 0x3fae4a, 1.2);
  const hay = [[-12, -3], [12, -4]].map(([x, z]) => { const h = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 2.4, 14), M(0xe8c56a)); h.rotation.z = HALF; h.position.set(x, 1.6, z); scene.add(h); return h; });
  return { sh, scene, barn }; }
function schoolOut(o = {}) { const sh = sky(o); const { scene } = sh; ground(scene, 0x7cc95a, 1000); patch(scene, 0, 4, 80, 30, 0xd8c8a8, .03);
  const sc = new THREE.Group(); sc.position.set(0, 0, -18); scene.add(sc); box(sc, 44, 14, 12, 0xf2b05a, 0, 7, 0, .1); box(sc, 45, .8, 13, 0xffffff, 0, 14.4, 0, .05); box(sc, 12, 6, 10, 0xf2b05a, 0, 17.8, 0, .1); const rf = new THREE.Mesh(new THREE.ConeGeometry(8.6, 4, 4), M(0xc0392b)); rf.rotation.y = PI / 4; rf.position.y = 22.8; sc.add(rf);
  for (let i = -4; i <= 4; i++) { if (i === 0) continue; [4.5, 10].forEach(y => box(sc, 3, 2.6, .2, M(0x9fe0ff, { roughness: .2 }), i * 4.6, y, 6.05, .05)); }
  box(sc, 5, 6, .3, 0x5a3a24, 0, 3, 6.1, .05); const sg = sign('SCHOOL', 10, 2.2, '#ffffff', '#2c3e80', { border: '#2c3e80' }); sg.position.set(0, 12.2, 6.2); sc.add(sg);
  const ban = sign('SCHOOL SHOW TODAY!', 14, 2.6, '#ff4fa0', '#ffffff', { border: '#ffd23a' }); ban.position.set(0, 7.6, 6.3); sc.add(ban);
  const kids = []; if (o.kids) for (let i = 0; i < 10; i++) { const k = townie(['grin', 'happy', 'love'][i % 3], i + 2); k.g.scale.setScalar(.75); scene.add(k.g); k.g.position.set(-16 + i * 3.6, 0, 2 + (i % 3) * 2.5); kids.push(k); }
  for (let i = 0; i < 6; i++) tree(scene, -40 + i * 16, -40, 0x3fae4a, 1.2);
  return { sh, scene, sc, kids }; }
// gym with stage: stage top y 2.5 at z -12…-4, curtains, spotlight, seated kid crowd rows z 4…12 facing -z
function gym(o = {}) { const sh = makeShell({ sky: 0x1a1a2a, fog: null, sun: .9, hemi: 1.0, shadowSize: 40 }); const { scene } = sh;
  const fl = canvasTex(256, 256, g => { g.fillStyle = '#d8a060'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#b8803f'; g.lineWidth = 3; for (let i = 0; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(8, 8);
  room(scene, 60, 60, 24, 0x7fb3e0, new THREE.MeshStandardMaterial({ map: fl, roughness: .6 }));
  [[0, 20, 10], [0, 20, -12], [-18, 18, 0], [18, 18, 0]].forEach(([x, y, z]) => { const l = new THREE.PointLight(0xfff0d8, 240, 60); l.position.set(x, y, z); scene.add(l); });
  box(scene, 36, 2.5, 10, 0x8a5a35, 0, 1.25, -20, .05); const cur = M(0xc0142a, { roughness: .8 }); [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 20, 10), cur); c.position.set(s * (17 - i * 1.5), 12.5, -24.5); scene.add(c); } }); box(scene, 38, 2.5, 1, 0xc0142a, 0, 21.5, -24.5, .1);
  const sg = sign('SCHOOL SHOW', 12, 2.4, '#ffd23a', '#c0142a', { border: '#c0142a' }); sg.position.set(0, 17.5, -29.7); scene.add(sg);
  const spot = new THREE.SpotLight(0xfff6d0, 1400, 60, .28, .4); spot.position.set(0, 22, 0); scene.add(spot); spot.target.position.set(0, 2.5, -19); scene.add(spot.target);
  const hoop = box(scene, 6, 4, .2, 0xffffff, -28, 14, 0, .05); hoop.rotation.y = HALF;
  const kids = []; if (o.kids !== false) for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) { const k = townie(['grin', 'happy', 'calm', 'love'][(i + row) % 4], i * 3 + row); k.g.scale.setScalar(.75); scene.add(k.g); k.g.position.set(-12 + i * 4, 0, -6 + row * 4.5); k.g.rotation.y = PI; sitPose(k, 1.6); box(scene, 2.2, 1.2, 1.8, 0x3a6ab8, -12 + i * 4, .6, -6 + row * 4.5 + .4, .1); kids.push(k); }
  return { sh, scene, kids, spot, kidsDo(T, mode) { kids.forEach((k, i) => { if (mode === 'laugh') { sitPose(k, 1.6); k.hips.rotation.x = Math.sin(T * 14 + i) * .12; k.armL.rotation.z = -.6; k.armR.rotation.z = .6; k.setFace('grin'); } else if (mode === 'shock') { sitPose(k, 1.6); k.armL.rotation.z = -2.6; k.armR.rotation.z = 2.6; k.setFace('shock'); } else { sitPose(k, 1.6); k.head.rotation.y = Math.sin(T + i) * .15; } }); } }; }
function shopSet(o = {}) { const sh = sky({ fog: [120, 400] }); const { scene } = sh; ground(scene, 0x6fbf5a, 900); patch(scene, 0, 8, 900, 14, 0x4a4f5a, .03); patch(scene, 0, 0, 900, 3, 0xc9ccd2, .035);
  const s = new THREE.Group(); s.position.set(0, 0, -6); scene.add(s); box(s, 22, 14, 8, 0x7a3fb0, 0, 7, -4, .1); box(s, 23, .8, 9, 0xffd23a, 0, 14.4, -4, .05);
  const sg = sign("MAYOR'S UMBRELLAS", 18, 3, '#ffd23a', '#7a3fb0', { border: '#7a3fb0' }); sg.position.set(0, 11.4, .15); s.add(sg);
  box(s, 16, 6.5, .2, M(0x9fe0ff, { roughness: .2, transparent: true, opacity: .55 }), 0, 4.4, .05, .03); for (let i = 0; i < 5; i++) { const u = umbrella(s, COLS[i], .8); u.position.set(-6 + i * 3, 1.2, -1.2); }
  const awn = new THREE.Group(); s.add(awn); for (let i = 0; i < 11; i++) box(awn, 2, .3, 3, i % 2 ? 0xffffff : 0x7a3fb0, -10 + i * 2, 8.4, 1.2, .02).rotation.x = .35;
  const so = sign('SOLD OUT!', 6, 2, '#e8322c', '#ffffff', { border: '#ffffff' }); so.position.set(6.5, 4.6, .4); so.rotation.z = -.15; so.visible = !!o.sold; s.add(so);
  building(scene, -26, -12, 12, 16, 10, 0xf2a65a); building(scene, 26, -12, 12, 18, 10, 0x7fb3e0);
  return { sh, scene, so }; }

// =====================================================================
// 1 It's raining elephants… – flash-forward: elephants drop out of a grey sky onto the parade, crowd panics
S(0, 1.7, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; sh.setGrey(.6); const el = [[-6, 3], [4, -2], [12, 4], [-14, -3]].map(() => elephant(scene, 1)); const cl = cloudBig(scene, 0, 44, -10, 2.2, 0x737c8c);
  return { ...sh, update(T) {
    Tn.crowdDo(T, 'shock'); el.forEach((e, i) => { const t = T - [-.1, .15, .4, .7][i]; const y = Math.max(0, 16 - 14 * Math.max(0, t) * Math.max(0, t)); e.position.set([-4, 5, 1, -9][i], y, [14, 8, 2, 4][i]); e.rotation.set(Math.max(0, t) * [.6, -.4, .5, -.7][i] * (y > 0 ? 1 : 0), [0, 2, -1, 3][i], 0); });
    const u = ease(seg(T, 0, 1.7)); look(sh.camera, lerp(3, 0, u), lerp(9, 8, u), lerp(38, 34, u), 0, lerp(12, 9, u), 4, shake(T, 0, .4, .8) + shake(T, 1.1, .3, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, .05, 'RAINING ELEPHANTS!', '#ffffff', .13, true), punch: .02, flash: T < .1 ? .7 : 0, speed: .4 };
  } };
});
E('hit', 0, .7); E('whoosh', .2, .5); E('thud', 1.15, .7); E('popup', .1, .4);
// 2 …and it all started with… – an elephant bounces onto a float, the mayor on top ducks
S(1.7, 2.65, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; sh.setGrey(.6); const e = elephant(scene, .8); const my = mayor('shock'); scene.add(my.g);
  return { ...sh, update(T) {
    Tn.crowdDo(T, 'shock'); const t = T - 1.7; const y = Math.max(3.1, 18 - 40 * t * t) + (t > .85 ? Math.abs(Math.sin((t - .85) * 10)) * Math.exp(-(t - .85) * 5) * 2 : 0); e.position.set(-2, y, 0); e.rotation.y = .4;
    my.g.position.set(3.5, 3.1, 1); resetPose(my); my.armL.rotation.z = -2.7; my.armR.rotation.z = 2.7; my.hips.position.y = 2 - seg(T, 2.0, 2.2) * .5;
    look(sh.camera, 4, 9, 18, 1, 5.5, 0, shake(T, 2.1, .35, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 2.1, 'BOING!', '#ffd23a', .13, true), punch: 2.1 };
  } };
});
E('boing', 2.05, .6); E('whoosh', 1.75, .4);
// 3 …one tiny joke! – Bruno, tiny and shy, whispers a joke in a speech bubble
S(2.65, 4.15, () => {
  const Tn = town(); const { sh, scene } = Tn; const b = bruno('grin'); scene.add(b.g); const bb = bubble('HA HA!', 4.4, 2.2); scene.add(bb);
  return { ...sh, update(T) {
    b.g.position.set(0, 0, 3); micPose(b, T); b.armR.quaternion.identity(); aim(b.armR, -.4, .9, .6); b.head.rotation.z = Math.sin(T * 6) * .1;
    const u = ease(seg(T, 2.65, 4.15)); look(sh.camera, lerp(-3, 2, u), 5.0, lerp(17, 15, u), 0, 4.6, 3, 0, T); sh.focus(0, 0, 3);
    bb.position.set(1.6, 8.3, 3.2); bb.scale.setScalar(easeOut(seg(T, 3.1, 3.3))); bb.lookAt(sh.camera.position);
    return { popups: P(T, 2.75, 'ONE TINY JOKE', '#ffffff', .13, true), punch: 3.36 };
  } };
});
E('popup', 2.75, .4); E('pop', 3.15, .5); E('hit', 3.36, .35);
// 4 In a town where… – aerial of the sunny town, camera swoops down
S(4.15, 5.65, () => {
  const Tn = town(); const { sh } = Tn;
  return { ...sh, update(T) { const u = ease(seg(T, 4.15, 5.65)); look(sh.camera, lerp(-50, -20, u), lerp(70, 26, u), lerp(90, 50, u), 0, 6, -20, 0, T); sh.focus(0, 0, -15);
    return { popups: P(T, 4.2, 'IN A TOWN WHERE...', '#ffffff', .13, true), punch: 4.2 }; } };
});
E('whoosh', 4.15, .5); E('popup', 4.2, .5);
// 5 …every joke you tell makes it rain whatever the joke is about – a dark cloud rolls in, random joke things rain down
S(5.65, 7.85, () => {
  const Tn = town(); const { sh, scene } = Tn; const cl = cloudBig(scene, 0, 30, -14, 1.6, 0x7a8294); const br = bananaRain(scene, 40, { x: [-16, 16], z: [-6, 6], seed: 2 }); const pr = pizzaRain(scene, 20, { x: [-16, 16], z: [-6, 6], seed: 5 }); const fr = fishRain(scene, 20, { x: [-16, 16], z: [-6, 6], seed: 7, ry: .4 });
  const c = townie('shock', 4); scene.add(c.g);
  return { ...sh, update(T) {
    const k = ease(seg(T, 5.65, 6.3)); sh.setGrey(k * .7); cl.position.x = lerp(-40, 0, k); br.tick(T, 6.1, 1.5); pr.tick(T, 6.3, 1.4); fr.tick(T, 6.5, 1.2);
    c.g.position.set(0, 0, 4); resetPose(c); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.head.rotation.x = -.25;
    const u = ease(seg(T, 5.65, 7.85)); look(sh.camera, lerp(6, -4, u), lerp(4, 6, u), 20, 0, lerp(9, 6, u), 0, shake(T, 6.1, .15, 1.5), T); sh.focus(0, 0, 0);
    return { popups: [...P(T, 5.75, 'EVERY JOKE...', '#ffffff', .13, true, 1.15), ...P(T, 6.9, '...RAINS!', '#4fc3ff', .13, true)], punch: 6.9 };
  } };
});
E('popup', 5.75, .4); E('whoosh', 5.7, .4); E('popup', 6.9, .5); [6.3, 6.6, 6.9, 7.2, 7.5].forEach(t => E('pop', t, .35));
// 6 A farmer tells a cow joke – farmer laughing in front of his red barn, speech bubble MOO?
S(7.85, 9.25, () => {
  const F = farm(); const { sh, scene } = F; const f = farmer('grin'); scene.add(f.g); const bb = bubble('MOO?', 4, 2); scene.add(bb);
  return { ...sh, update(T) {
    f.g.position.set(0, 0, 6); laughPose(f, T); const u = ease(seg(T, 7.85, 9.25)); look(sh.camera, lerp(5, 3, u), 5, lerp(15, 13, u), 0, 5, 2, 0, T); sh.focus(0, 0, 0);
    bb.position.set(2.5, 8.6, 6); bb.scale.setScalar(easeOut(seg(T, 8.5, 8.7))); bb.lookAt(sh.camera.position);
    return { popups: P(T, 8.0, 'COW JOKE', '#ffffff', .13, true), punch: 8.64 };
  } };
});
E('popup', 8.0, .4); E('pop', 8.5, .4);
// 7 …and cows fall on his barn – cows drop onto the barn roof and into the yard
S(9.25, 10.8, () => {
  const F = farm(); const { sh, scene } = F; sh.setGrey(.4); const cs = [0, 1, 2, 3, 4].map(() => cow(scene, 1.2)); const f = farmer('shock'); scene.add(f.g);
  const spots = [[-3, 14, -12], [4, 14.5, -11], [-10, 0, -2], [9, 0, 0], [0, 0, 3]];
  return { ...sh, update(T) {
    cs.forEach((c, i) => { const t = T - 9.3 - i * .22; const [x, y0, z] = spots[i]; const y = Math.max(y0, 40 - 30 * Math.max(0, t) ** 2); c.position.set(x, t < 0 ? 80 : y, z); c.rotation.set(y > y0 ? t * 2 : 0, i * 1.3, y > y0 ? t * 1.5 : 0); });
    f.g.position.set(-5, 0, 8); panicPose(f, T); const u = ease(seg(T, 9.25, 10.8)); look(sh.camera, lerp(8, 11, u), lerp(8, 10, u), lerp(28, 25, u), 0, 8, -6, shake(T, 9.9, .3, .5), T); sh.focus(0, 0, -4);
    return { popups: P(T, 9.9, 'MOOOO!', '#ffffff', .13, true), punch: 9.9 };
  } };
});
E('whoosh', 9.3, .4); E('thud', 9.85, .6); E('thud', 10.1, .5); E('thud', 10.3, .5); E('popup', 9.9, .4);
// 8 A kid tells a pizza joke – kid laughing on the sidewalk, bubble PIZZA!
S(10.8, 12.2, () => {
  const Tn = town(); const { sh, scene } = Tn; const k = kid('grin', 3); scene.add(k.g); const bb = bubble('PIZZA!', 4, 2); scene.add(bb);
  return { ...sh, update(T) {
    k.g.position.set(0, 0, 7); laughPose(k, T); const u = ease(seg(T, 10.8, 12.2)); look(sh.camera, lerp(-3, -1, u), 3.8, lerp(17, 15.5, u), 0, 3.6, 7, 0, T); sh.focus(0, 0, 7);
    bb.position.set(1.2, 6.4, 7); bb.scale.setScalar(easeOut(seg(T, 11.4, 11.6))); bb.lookAt(sh.camera.position);
    return { popups: P(T, 10.9, 'PIZZA JOKE', '#ffd23a', .13, true), punch: 11.57 };
  } };
});
E('popup', 10.9, .4); E('pop', 11.45, .4);
// 9 …and lunch drops from the sky – pizza slices rain, the kid catches one in his mouth
S(12.2, 13.7, () => {
  const Tn = town(); const { sh, scene } = Tn; sh.setGrey(.35); const pr = pizzaRain(scene, 70, { x: [-9, 9], z: [0, 12], seed: 9, h: 18 }); const k = kid('love', 3); scene.add(k.g); const sl = new THREE.Mesh(pizzaGeo(), M(0xf2c25a)); scene.add(sl);
  return { ...sh, update(T) {
    pr.tick(T, 11.9, 1.4); k.g.position.set(0, 0, 7); resetPose(k); k.armL.rotation.z = -2.4; k.armR.rotation.z = 2.4; k.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .4;
    const f = seg(T, 12.5, 13.1); sl.position.set(.2, lerp(16, 4.6, f), 7.6); sl.rotation.set(HALF * f, T * 4 * (1 - f), 0); sl.visible = T < 13.15;
    const u = ease(seg(T, 12.2, 13.7)); look(sh.camera, lerp(2, 0, u), lerp(3, 4, u), lerp(19, 21, u), 0, 5.5, 5, 0, T); sh.focus(0, 0, 7);
    return { popups: P(T, 12.35, 'LUNCH!', '#ffd23a', .13, true), punch: 12.35 };
  } };
});
E('popup', 12.35, .4); E('whoosh', 12.5, .3); E('pop', 13.1, .6); [12.6, 12.8, 13.0, 13.3].forEach(t => E('pop', t, .25));
// 10 So nobody in town… – NO JOKES sign on the street
S(13.7, 15.0, () => {
  const Tn = town(); const { sh, scene } = Tn; const sg = sign('NO JOKES!', 7, 3, '#e8322c', '#ffffff', { border: '#ffffff' }); sg.position.set(0, 7, -6); scene.add(sg); const p = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 6, 8), M(0x555555)); p.position.set(0, 3, -6.3); scene.add(p);
  return { ...sh, update(T) { const u = ease(seg(T, 13.7, 15)); look(sh.camera, lerp(-4, 3, u), 6.2, lerp(8, 6, u), 0, 6.4, -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 13.8, 'NOBODY...', '#ffffff', .13, true), punch: 14.0 }; } };
});
E('popup', 13.8, .4); E('ding', 14.0, .3);
// 11 …ever tells jokes – townspeople press their hands over their mouths
S(15.0, 16.25, () => {
  const Tn = town(); const { sh, scene } = Tn; const ps = [0, 1, 2].map(i => { const c = townie('shock', i + 5); scene.add(c.g); return c; });
  return { ...sh, update(T) { ps.forEach((c, i) => { c.g.position.set(-4.5 + i * 4.5, 0, 5 - Math.abs(i - 1)); coverPose(c, T); c.head.rotation.y = Math.sin(T * 3 + i) * .2; });
    const u = ease(seg(T, 15, 16.25)); look(sh.camera, lerp(-2, 2, u), 5, lerp(15, 13, u), 0, 4.4, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 15.1, 'NEVER!', '#ffd23a', .13, true), punch: 15.43 }; } };
});
E('popup', 15.1, .4); E('hit', 15.43, .35);
// 12 Bruno is the shyest clown in town – Bruno peeks out from behind a lamp post, then hides
S(16.25, 18.2, () => {
  const Tn = town(); const { sh, scene } = Tn; const b = bruno('shock'); scene.add(b.g); const p = new THREE.Mesh(new THREE.CylinderGeometry(.35, .4, 9, 10), M(0x2b3340)); p.position.set(.2, 4.5, 4.2); scene.add(p); const bb = bubble('...hi', 3.4, 1.8); scene.add(bb);
  return { ...sh, update(T) {
    const px = T < 17.3 ? lerp(-2.0, -1.4, ease(seg(T, 16.3, 16.9))) : lerp(-1.4, -1.9, ease(seg(T, 17.3, 17.6))); b.g.position.set(px, 0, 3); shyPose(b, T); b.setFace(T < 17.3 ? 'shock' : 'love');
    const u = ease(seg(T, 16.25, 18.2)); look(sh.camera, lerp(-6, -5, u), 5.0, lerp(14, 13, u), -1.2, 4.5, 3, 0, T); sh.focus(0, 0, 3);
    bb.position.set(-2.6, 7.6, 3.5); bb.scale.setScalar(easeOut(seg(T, 17.0, 17.2))); bb.lookAt(sh.camera.position);
    return { popups: [...P(T, 16.4, 'BRUNO', '#ff4fa0', .13, true, 1.0), ...P(T, 17.4, 'SHYEST CLOWN', '#ffd23a', .13, true)], punch: 16.4 };
  } };
});
E('popup', 16.4, .5); E('boing', 16.7, .3); E('popup', 17.4, .4); E('pop', 17.05, .3);
// 13 …and today he has to perform… – Bruno walks nervously to school, big shoes slapping
S(18.2, 19.8, () => {
  const Sc = schoolOut(); const { sh, scene } = Sc; const b = bruno('tired'); scene.add(b.g);
  return { ...sh, update(T) { const z = lerp(14, 8, seg(T, 18.2, 19.8)); b.g.position.set(0, 0, z); b.g.rotation.y = PI; runPose(b, T * 7, .45); b.head.rotation.x = .2;
    const u = ease(seg(T, 18.2, 19.8)); look(sh.camera, lerp(4, 2, u), lerp(3, 4, u), z + lerp(-9, -8, u), 0, 4.2, z, 0, T); sh.focus(0, 0, z);
    return { popups: P(T, 18.6, 'TODAY!', '#ffffff', .13, true), punch: 18.6 }; } };
});
E('popup', 18.6, .4); [18.5, 18.9, 19.3, 19.7].forEach(t => E('thud', t, .25));
// 14 …at the school show – school facade with the SCHOOL SHOW banner, camera rises, Bruno gulps in front
S(19.8, 20.8, () => {
  const Sc = schoolOut({ kids: true }); const { sh, scene } = Sc; const b = bruno('shock'); scene.add(b.g);
  return { ...sh, update(T) { b.g.position.set(0, 0, 6); b.g.rotation.y = PI; idlePose(b, T, .3); Sc.kids.forEach((k, i) => cheerPose(k, T + i * .4));
    const u = ease(seg(T, 19.8, 20.8)); look(sh.camera, 0, lerp(4, 9, u), lerp(28, 32, u), 0, lerp(6, 8.5, u), -10, 0, T); sh.focus(0, 0, -5);
    return { popups: P(T, 19.9, 'SCHOOL SHOW!', '#ff4fa0', .13, true), punch: 19.9 }; } };
});
E('popup', 19.9, .5); E('cheer', 19.9, .3, .9);
// 15 His hands are shaking – close-up: trembling joke cards in the clown's gloves
S(20.8, 22.35, () => {
  const G = gym({ kids: false }); const { sh, scene } = G; const b = bruno('shock'); scene.add(b.g);
  return { ...sh, update(T) { b.g.position.set(0, 2.5, -19); resetPose(b); aim(b.armL, .3, .05, 1); aim(b.armR, -.3, .05, 1); const sk = Math.sin(T * 45) * .09; b.armL.rotation.z += sk; b.armR.rotation.z -= sk; b.hips.position.y = 2 + Math.sin(T * 40) * .03;
    const u = ease(seg(T, 20.8, 22.35)); look(sh.camera, lerp(1.5, .8, u), 6.6, lerp(-10.5, -11.5, u), 0, 5.9, -18.2, .03, T); sh.focus(0, 2, -19);
    return { popups: P(T, 21.5, 'SHAKING!', '#ffffff', .13, true), punch: 21.57, vignette: .35 }; } };
});
E('popup', 21.5, .4); E('grind', 21.2, .12, 1.0);
// 16 He tells his first joke – wide: spotlight on Bruno on stage, kids watching
S(22.35, 23.7, () => {
  const G = gym(); const { sh, scene } = G; const b = bruno('determined'); scene.add(b.g); micIn(b);
  return { ...sh, update(T) { G.kidsDo(T, 'idle'); b.g.position.set(0, 2.5, -19); micPose(b, T);
    const u = ease(seg(T, 22.35, 23.7)); look(sh.camera, lerp(-6, 4, u), lerp(12, 10, u), lerp(18, 14, u), 0, 5, -17, 0, T); sh.focus(0, 0, -10);
    return { popups: P(T, 22.5, 'FIRST JOKE...', '#ffd23a', .13, true), punch: 22.5 }; } };
});
E('popup', 22.5, .4); E('whoosh', 22.4, .3);
// 17 Why did the banana go to the doctor? – close on Bruno with the mic, banana bubble
S(23.7, 25.5, () => {
  const G = gym({ kids: false }); const { sh, scene } = G; const b = bruno('happy'); scene.add(b.g); micIn(b); const bb = bubble('BANANA?', 4.4, 2.2); scene.add(bb);
  return { ...sh, update(T) { b.g.position.set(0, 2.5, -19); micPose(b, T); b.head.rotation.z = Math.sin(T * 4) * .12;
    const u = ease(seg(T, 23.7, 25.5)); look(sh.camera, lerp(3, -2, u), 7.2, lerp(-8, -9.5, u), 0, 6.7, -19, 0, T); sh.focus(0, 2, -19);
    bb.position.set(-1.8, 9.9, -18.5); bb.scale.setScalar(easeOut(seg(T, 24.25, 24.45))); bb.lookAt(sh.camera.position);
    return { popups: P(T, 23.8, 'WHY?', '#ffffff', .13, true), punch: 24.25 }; } };
});
E('popup', 23.8, .4); E('pop', 24.25, .4); E('whoosh', 25.0, .3);
// 18 It wasn't peeling well! – punchline, kids burst out laughing, Bruno laughs too
S(25.5, 27.4, () => {
  const G = gym(); const { sh, scene } = G; const b = bruno('grin'); scene.add(b.g); micIn(b);
  return { ...sh, update(T) { const lg = T > 26.4; G.kidsDo(T, lg ? 'laugh' : 'idle'); b.g.position.set(0, 2.5, -19); if (lg) laughPose(b, T); else micPose(b, T);
    const u = ease(seg(T, 25.5, 27.4)); look(sh.camera, lerp(0, 5, u), lerp(6, 8, u), lerp(8, 12, u), 0, 4.4, -12, shake(T, 26.45, .12, .5), T); sh.focus(0, 0, -10);
    return { popups: P(T, 25.6, 'PEELING WELL!', '#ffd23a', .13, true), punch: 26.43 }; } };
});
E('popup', 25.6, .5); E('ding', 26.43, .4); E('cheer', 26.5, .35, 1.0);
// 19 Bananas rain on the whole school! – wide: a golden storm of bananas over the school
S(27.4, 28.6, () => {
  const Sc = schoolOut({ kids: true }); const { sh, scene } = Sc; const br = bananaRain(scene, 260, { x: [-30, 30], z: [-12, 14], seed: 4, h: 32, s: 1.8 }); const cl = cloudBig(scene, 0, 44, -14, 2.4, 0x8a8f9c);
  return { ...sh, update(T) { sh.setGrey(.55); br.tick(T, 26.9, 1.6); Sc.kids.forEach((k, i) => { resetPose(k); k.armL.rotation.z = -2.6; k.armR.rotation.z = 2.6; k.hips.position.y = 2 + Math.abs(Math.sin(T * 9 + i)) * .5; k.setFace('grin'); });
    const u = ease(seg(T, 27.4, 28.6)); look(sh.camera, lerp(-10, 4, u), lerp(8, 12, u), 40, 0, 10, -6, shake(T, 27.5, .15, 1), T); sh.focus(0, 0, 0);
    return { popups: P(T, 27.5, 'BANANAS!', '#ffd23a', .13, true), punch: 27.5 }; } };
});
E('popup', 27.5, .5); E('whoosh', 27.45, .5); [27.7, 27.9, 28.1, 28.3, 28.5].forEach(t => E('pop', t, .3));
// 20 …on the whole school – a banana bonks Bruno on the head in the schoolyard
S(28.6, 29.65, () => {
  const Sc = schoolOut(); const { sh, scene } = Sc; sh.setGrey(.55); const br = bananaRain(scene, 90, { x: [-12, 12], z: [-4, 12], seed: 6 }); const b = bruno('shock'); scene.add(b.g); const bn = new THREE.Mesh(bananaGeo(), M(0xffd23a)); scene.add(bn);
  return { ...sh, update(T) { br.tick(T, 28.0, 1.5); b.g.position.set(0, 0, 6); resetPose(b); b.armL.rotation.z = -.6; b.armR.rotation.z = .6;
    const f = seg(T, 28.7, 29.0); bn.position.set(0, lerp(14, 5.9, f) + (T > 29 ? Math.abs(Math.sin((T - 29) * 9)) * Math.exp(-(T - 29) * 4) * .8 : 0), 6); bn.rotation.set(0, 0, T < 29 ? T * 8 : .4); b.hips.position.y = 2 - (T > 29 && T < 29.2 ? .25 : 0);
    look(sh.camera, 2, 5.6, 15, 0, 5, 6, shake(T, 29.0, .2, .4), T); sh.focus(0, 0, 6);
    return { popups: P(T, 29.02, 'BONK!', '#ffffff', .13, true), punch: 29.0 }; } };
});
E('boing', 29.0, .6);
// 21 CTA 1: Comment "BANANA" – Bruno with a banana on his head points at the viewer, bananas keep falling
const CTA1 = { kind: 'comment', t0: 29.74, text: 'COMMENT "BANANA"', sub: 'would you tell a joke?' };
S(29.65, 31.6, () => {
  const Sc = schoolOut(); const { sh, scene } = Sc; sh.setGrey(.55); const br = bananaRain(scene, 80, { x: [-14, 14], z: [-10, 2], seed: 8 }); const b = bruno('grin'); scene.add(b.g); const bn = new THREE.Mesh(bananaGeo(), M(0xffd23a)); b.head.add(bn); bn.position.set(0, 1.9, 0); bn.rotation.z = .4;
  return { ...sh, update(T) { br.tick(T, 29.0, 2.6); b.g.position.set(0, 0, 6); pointPose(b, T);
    const u = ease(seg(T, 29.65, 31.6)); look(sh.camera, lerp(-2, 2, u), 5.4, lerp(17, 15.5, u), 0, 4.6, 6, 0, T); sh.focus(0, 0, 6);
    return { cta: CTA1, punch: 29.74 }; } };
});
E('popup', 29.74, .5); E('ding', 29.9, .3);
// 22 Everyone sli– … – kids skid on banana peels in the yard
S(31.6, 32.7, () => {
  const Sc = schoolOut(); const { sh, scene } = Sc; sh.setGrey(.5); const ks = [0, 1, 2].map(i => { const k = townie('shock', i + 7); k.g.scale.setScalar(.75); scene.add(k.g); return k; }); const br = bananaRain(scene, 70, { x: [-10, 10], z: [0, 10], seed: 3 }); br.tick(40, 0, 1);
  return { ...sh, update(T) { ks.forEach((k, i) => { const t = T - 31.6 - i * .18; const k2 = ease(seg(t, .3, .7)); k.g.position.set(-5 + i * 5 + t * 3, k2 * 1.5, 5 + i); k.g.rotation.set(-k2 * 1.2, HALF, 0); k.g.rotation.order = 'YXZ'; slipPose(k, k2, T); });
    look(sh.camera, 2, 4, 17, 1, 3, 5, 0, T); sh.focus(0, 0, 5);
    return { popups: P(T, 31.75, 'SLI–', '#ffffff', .13, true), punch: 32.2 }; } };
});
E('popup', 31.75, .4); E('whoosh', 32.1, .4);
// 23 …slips! – the whole class slides across the yard in a pile, low wide angle
S(32.7, 33.65, () => {
  const Sc = schoolOut({ kids: true }); const { sh, scene } = Sc; sh.setGrey(.5); const br = bananaRain(scene, 120, { x: [-20, 20], z: [-2, 12], seed: 5 }); br.tick(40, 0, 1);
  return { ...sh, update(T) { Sc.kids.forEach((k, i) => { const t = T - 32.7; k.g.rotation.order = 'YXZ'; k.g.position.set(-16 + i * 3.6 + t * 8, .8, 2 + (i % 3) * 2.5); k.g.rotation.set(-1.3, HALF, 0); slipPose(k, 1, T); k.setFace('shock'); });
    const u = ease(seg(T, 32.7, 33.65)); look(sh.camera, lerp(-8, 0, u), 2.5, 18, lerp(-4, 4, u), 1.5, 4, shake(T, 32.8, .2, .5), T); sh.focus(0, 0, 4);
    return { popups: P(T, 32.8, 'SLIPS!', '#ffd23a', .13, true), punch: 32.8, speed: .5 }; } };
});
E('popup', 32.8, .5); E('boing', 32.85, .4); E('thud', 33.1, .4); E('boing', 33.3, .3);
// 24 Bruno panics… – Bruno flails, banana on his head
S(33.65, 34.85, () => {
  const Sc = schoolOut(); const { sh, scene } = Sc; sh.setGrey(.5); const b = bruno('shock'); scene.add(b.g); const br = bananaRain(scene, 60, { x: [-10, 10], z: [-4, 4], seed: 2 }); br.tick(40, 0, 1);
  return { ...sh, update(T) { b.g.position.set(0, 0, 6); panicPose(b, T); const u = ease(seg(T, 33.65, 34.85)); look(sh.camera, lerp(-1.5, 1.5, u), 5.2, lerp(17, 15, u), 0, 4.5, 6, .05, T); sh.focus(0, 0, 6);
    return { popups: P(T, 34.15, 'PANIC!', '#e8322c', .13, true), punch: 34.15 }; } };
});
E('popup', 34.15, .5); E('siren', 34.0, .15, .8);
// 25 …and tells a fish joke to fix it – Bruno shouts into the mic, fish bubble
S(34.85, 36.1, () => {
  const G = gym(); const { sh, scene } = G; const b = bruno('determined'); scene.add(b.g); micIn(b); const bb = bubble('FISH!', 4, 2); scene.add(bb);
  return { ...sh, update(T) { G.kidsDo(T, 'idle'); b.g.position.set(0, 2.5, -19); micPose(b, T); const u = ease(seg(T, 34.85, 36.1)); look(sh.camera, lerp(-2, 2, u), 7, lerp(-9, -10, u), 0, 6.6, -19, 0, T); sh.focus(0, 2, -19);
    bb.position.set(2.8, 10.4, -19); bb.scale.setScalar(easeOut(seg(T, 34.95, 35.15))); bb.lookAt(sh.camera.position);
    return { popups: P(T, 35.0, 'FISH JOKE', '#4fc3ff', .13, true), punch: 35.0 }; } };
});
E('popup', 35.0, .4); E('pop', 35.0, .4);
// 26 Now the gym is full of fish! – fish pour from the ceiling, the pile rises over the seats
S(36.1, 37.95, () => {
  const G = gym(); const { sh, scene } = G; const fr = fishRain(scene, 650, { x: [-26, 26], z: [-24, 26], seed: 11, h: 24, rest: (i, r) => .4 + Math.sqrt(r()) * 4.5, g: 30, s: 1.4 });
  return { ...sh, update(T) { G.kidsDo(T, 'shock'); fr.tick(T, 36.0, 1.8); G.kids.forEach((k, i) => { k.g.position.y = seg(T, 36.9, 37.9) * 2.2 + Math.sin(T * 5 + i) * .2; });
    const u = ease(seg(T, 36.1, 37.95)); look(sh.camera, lerp(14, -10, u), lerp(14, 11, u), lerp(24, 22, u), 0, 3, -6, shake(T, 36.3, .12, 1.4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 36.25, 'FULL OF FISH!', '#4fc3ff', .13, true), punch: 36.57 }; } };
});
E('popup', 36.25, .5); E('splash', 36.5, .5); E('splash', 37.0, .4); E('splash', 37.5, .4);
// 27 He runs outside… – Bruno sprints out of the school door, chase camera
S(37.95, 38.75, () => {
  const Sc = schoolOut(); const { sh, scene } = Sc; sh.setGrey(.45); const b = bruno('shock'); scene.add(b.g); const fr = fishRain(scene, 40, { x: [-4, 4], z: [-12, -8], seed: 3, ry: .3 }); fr.tick(40, 0, 1);
  return { ...sh, update(T) { const z = -11 + (T - 37.95) * 14; b.g.position.set(0, 0, z); runPose(b, T * 16, 1.1); look(sh.camera, 3, 4.8, z + 12, 0, 4.2, z, .05, T); sh.focus(0, 0, z);
    return { popups: P(T, 38.05, 'RUN!', '#ffffff', .13, true), punch: 38.05, speed: .45 }; } };
});
E('whoosh', 38.0, .5); E('popup', 38.05, .3);
// 28 …and tells an elephant joke – on Main Street, Bruno shouts at the sky, elephant bubble
S(38.75, 39.95, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; sh.setGrey(.45); const b = bruno('determined'); scene.add(b.g); const bb = bubble('ELEPHANT!', 5, 2.2); scene.add(bb);
  return { ...sh, update(T) { Tn.crowdDo(T, 'idle'); b.g.position.set(-30, 0, 2); resetPose(b); aim(b.armR, .1, 1, .3); b.armL.rotation.z = -.5; b.head.rotation.x = -.3;
    const u = ease(seg(T, 38.75, 39.95)); look(sh.camera, -30 + lerp(3, 1, u), 3.2, lerp(15, 13.5, u), -30, 5.2, 2, 0, T); sh.focus(-30, 0, 2);
    bb.position.set(-28.2, 8.6, 2); bb.scale.setScalar(easeOut(seg(T, 39.25, 39.45))); bb.lookAt(sh.camera.position);
    return { popups: P(T, 38.85, 'ELEPHANT JOKE', '#ffffff', .13, true), punch: 39.25 }; } };
});
E('popup', 38.85, .4); E('pop', 39.25, .4);
// 29 Boom! – an elephant slams onto the street right behind him
S(39.95, 40.65, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; sh.setGrey(.5); const b = bruno('shock'); scene.add(b.g); const e = elephant(scene, 1.2); const du = dustSystem(scene, 18, 0xd8d2c4);
  return { ...sh, update(T) { Tn.crowdDo(T, 'shock'); const t = T - 39.95; e.position.set(-38, Math.max(0, 30 - 200 * t * t), 0); e.rotation.y = .5; du(T - 40.07, -38, 0);
    b.g.position.set(-30, lerp(0, 1.5, Math.sin(PI * seg(T, 40.1, 40.5))), 4); panicPose(b, T);
    look(sh.camera, -25, 4, 16, -33, 5, 1, shake(T, 40.07, .6, .6), T); sh.focus(-33, 0, 0);
    return { popups: P(T, 40.08, 'BOOM!', '#ff4f3a', .13, true), punch: 40.07, flash: T > 40.07 && T < 40.15 ? .5 : 0 }; } };
});
E('hit', 40.07, .9); E('thud', 40.1, .7);
// 30 Elephants fall on Main Street – wide: herd raining down on the parade route
S(40.65, 42.1, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; sh.setGrey(.6); const cl = cloudBig(scene, 0, 46, -12, 2.6, 0x737c8c); const es = [...Array(9)].map(() => elephant(scene, 1)); const r = rng(8); const pos = es.map((_, i) => [-44 + i * 11 + r() * 3, (r() - .5) * 8, .2 + r() * 1.2]);
  return { ...sh, update(T) { Tn.crowdDo(T, 'shock'); es.forEach((e, i) => { const t = T - 40.4 - pos[i][2]; const y = Math.max(0, 28 - 22 * Math.max(0, t) ** 2); e.position.set(pos[i][0], t < 0 ? 200 : y, pos[i][1]); e.rotation.set(y > 0 ? t : 0, i, y > 0 ? -t * .8 : 0); });
    const u = ease(seg(T, 40.65, 42.1)); look(sh.camera, lerp(-20, 10, u), lerp(14, 12, u), 46, lerp(-10, 5, u), 11, 0, shake(T, 41.2, .2, .8), T); sh.focus(0, 0, 0);
    return { popups: P(T, 40.8, 'MAIN STREET!', '#ffffff', .13, true), punch: 40.8 }; } };
});
E('popup', 40.8, .4); E('whoosh', 40.7, .5); [41.2, 41.45, 41.7, 41.9].forEach(t => E('thud', t, .5));
// 31 …right on the mayor's parade! – the mayor on his float, an elephant lands next to him, he faints
S(42.1, 43.6, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; sh.setGrey(.6); const my = mayor('shock'); scene.add(my.g); const e = elephant(scene, .75);
  return { ...sh, update(T) { Tn.crowdDo(T, 'shock'); my.g.position.set(1.5, 3.1, 1); resetPose(my); my.armL.rotation.z = -2.6; my.armR.rotation.z = 2.6; my.g.rotation.y = -.3;
    const t = T - 42.3; e.position.set(-3, Math.max(3.1, 30 - 40 * Math.max(0, t) ** 2), -.5); e.rotation.y = .3;
    const u = ease(seg(T, 42.1, 43.6)); look(sh.camera, lerp(6, 3, u), 7, lerp(17, 15, u), 0, 6, 0, shake(T, 43.1, .3, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 42.55, "MAYOR'S PARADE!", '#ffd23a', .13, true), punch: 43.1 }; } };
});
E('popup', 42.55, .4); E('boing', 43.1, .6); E('cheer', 42.2, .15, 1.2);
// 32 CTA 2: Follow now… – Bruno zig-zags between falling elephants toward the camera
const CTA2 = { kind: 'follow', t0: 43.71, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' };
S(43.6, 44.9, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; sh.setGrey(.6); const b = bruno('shock'); scene.add(b.g); const es = [0, 1].map(() => elephant(scene, .9));
  return { ...sh, update(T) { Tn.crowdDo(T, 'shock'); const x = -12 + (T - 43.6) * 7; b.g.position.set(x, 0, 5.5 + Math.sin(T * 5) * .6); b.g.rotation.y = HALF; runPose(b, T * 15, 1);
    es.forEach((e, i) => { const t = T - 43.7 - i * .5; e.position.set(x + 1 + i * 3, Math.max(0, 24 - 45 * Math.max(0, t) ** 2), -5 - i * 2); e.rotation.y = i * 2; });
    look(sh.camera, x, 5.2, 17, x, 4.6, 1, .06, T); sh.focus(x, 0, 3);
    return { cta: CTA2, punch: 43.71 }; } };
});
E('popup', 43.71, .5); E('ding', 43.85, .3); E('thud', 44.4, .5);
// 33 …part two is even crazier! – from above: Bruno runs between landing elephants
S(44.9, 46.2, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; sh.setGrey(.6); const b = bruno('shock'); scene.add(b.g); const es = [0, 1, 2].map(() => elephant(scene, .9));
  return { ...sh, update(T) { Tn.crowdDo(T, 'shock'); const x = -3 + (T - 44.9) * 7; b.g.position.set(x, 0, 5.5); b.g.rotation.y = HALF; runPose(b, T * 15, 1);
    es.forEach((e, i) => { const t = T - 44.95 - i * .35; e.position.set(x + [-5, 5, 9][i], Math.max(0, 30 - 45 * Math.max(0, t) ** 2), [-4, 5, -3][i]); e.rotation.y = i * 1.7; });
    look(sh.camera, x - 4, 8, 19, x + 1, 3.8, 4, shake(T, 45.6, .2, .4), T); sh.focus(x, 0, 2);
    return { cta: CTA2 }; } };
});
E('thud', 45.55, .5); E('thud', 45.9, .5); E('boing', 46.0, .3);
// 34 Bruno jumps on a float – big jump arc onto the pink float
S(46.2, 47.25, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; sh.setGrey(.6); const b = bruno('determined'); scene.add(b.g); const e = elephant(scene, .8); e.position.set(-8, 0, -4); e.rotation.y = .7;
  return { ...sh, update(T) { Tn.crowdDo(T, 'shock'); const k = ease(seg(T, 46.3, 47.0)); const p = arc(V(-30, 0, 4), V(-22, 3.1, 1), 5, k); b.g.position.copy(p); b.g.rotation.y = HALF; resetPose(b); if (k > 0 && k < 1) { b.armL.rotation.z = -2.6; b.armR.rotation.z = 2.6; b.legL.rotation.x = -.8; b.legR.rotation.x = .5; } else idlePose(b, T, .3);
    look(sh.camera, p.x + 3, p.y + 4, p.z + 13, p.x + 1, p.y + 3.5, p.z, 0, T); sh.focus(p.x, 0, p.z);
    return { popups: P(T, 46.35, 'JUMP!', '#ffffff', .13, true), punch: 46.35, speed: .3 }; } };
});
E('whoosh', 46.3, .5); E('boing', 47.0, .4); E('popup', 46.35, .3);
// 35 …grabs the microphone – close: Bruno snatches the mic from its stand on the float
S(47.25, 48.15, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; sh.setGrey(.6); const b = bruno('determined'); scene.add(b.g); const mic = micIn(b); const st = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 4.2, 6), M(0x222222)); st.position.set(-20.5, 5.2, 2.6); scene.add(st);
  return { ...sh, update(T) { Tn.crowdDo(T, 'shock'); b.g.position.set(-22, 3.1, 1); const k = ease(seg(T, 47.3, 47.7)); resetPose(b); aim(b.armR, lerp(.8, -.25, k), lerp(.2, .9, k), lerp(.6, .7, k)); b.armL.rotation.z = -.4;
    look(sh.camera, -20, 8.2, 9.5, -21.8, 7.4, 1, 0, T); sh.focus(-22, 3, 1);
    return { popups: P(T, 47.75, 'MIC!', '#ffd23a', .13, true), punch: 47.72 }; } };
});
E('pop', 47.72, .5); E('popup', 47.75, .3);
// 36 …and tells the perfect joke – wide: the crowd hides under umbrellas, Bruno on the float
S(48.15, 49.75, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; sh.setGrey(.65); const b = bruno('determined'); scene.add(b.g); micIn(b); const us = Tn.crowd.map((c, i) => umbrella(scene, COLS[i % 8], 1)); const es = [[-34, -4], [-10, 3], [8, -3]].map(([x, z], i) => { const e = elephant(scene, .9); e.position.set(x, 0, z); e.rotation.y = i * 2; return e; });
  return { ...sh, update(T) { Tn.crowd.forEach((c, i) => { resetPose(c); aim(c.armR, 0, 1, .15); c.setFace('tired'); us[i].position.set(c.g.position.x + .3, 2.5, c.g.position.z); });
    b.g.position.set(-22, 3.1, 1); micPose(b, T); const u = ease(seg(T, 48.15, 49.75)); look(sh.camera, lerp(-6, -12, u), lerp(11, 9, u), lerp(26, 22, u), -20, 6, 0, 0, T); sh.focus(-20, 0, 0);
    return { popups: P(T, 48.9, 'PERFECT JOKE', '#ffd23a', .13, true), punch: 48.93 }; } };
});
E('popup', 48.9, .4); E('whoosh', 48.2, .3);
// 37 Why did the sun go to school? – low angle on Bruno, sun bubble
S(49.75, 51.25, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; sh.setGrey(.65); const b = bruno('happy'); scene.add(b.g); micIn(b); const bb = bubble('SUN?', 3.6, 1.9); scene.add(bb);
  return { ...sh, update(T) { Tn.crowdDo(T, 'idle'); b.g.position.set(-22, 3.1, 1); micPose(b, T); b.head.rotation.z = Math.sin(T * 4) * .1;
    const u = ease(seg(T, 49.75, 51.25)); look(sh.camera, lerp(-19, -24, u), 4.2, lerp(11, 11.5, u), -22, 7.8, 1, 0, T); sh.focus(-22, 3, 1);
    bb.position.set(-20.6, 12.2, 1); bb.scale.setScalar(easeOut(seg(T, 50.3, 50.5))); bb.lookAt(sh.camera.position);
    return { popups: P(T, 49.85, 'WHY?', '#ffffff', .13, true), punch: 50.32 }; } };
});
E('popup', 49.85, .4); E('pop', 50.3, .4);
// 38 To get brighter! – punchline: Bruno throws his arms up, golden light bursts from the clouds
S(51.25, 52.4, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; const b = bruno('grin'); scene.add(b.g); micIn(b); const cf = confettiSystem(scene, 40, V(-22, 8, 1));
  return { ...sh, update(T) { const k = seg(T, 51.7, 52.4); sh.setGrey(.65 - k * .35); Tn.crowdDo(T, 'idle'); b.g.position.set(-22, 3.1, 1); resetPose(b); b.armL.rotation.z = -2.5; b.armR.rotation.z = 2.5; b.hips.position.y = 2 + Math.abs(Math.sin(T * 8)) * .3; cf(T - 51.75);
    const u = ease(seg(T, 51.25, 52.4)); look(sh.camera, -22 + lerp(4, 2, u), 7.5, lerp(14, 12, u), -22, 7, 1, 0, T); sh.focus(-22, 3, 1);
    return { popups: P(T, 51.4, 'BRIGHTER!', '#ffe14a', .13, true), punch: 51.72, flash: T > 51.72 && T < 51.9 ? .35 : 0, flashColor: '255,230,120' }; } };
});
E('popup', 51.4, .4); E('ding', 51.72, .6); E('grow', 51.75, .4);
// 39 The rain stops… – dramatic: the last elephant hangs in the air and floats gently down, clouds drift apart
S(52.4, 53.65, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; const e = elephant(scene, 1); const cl = [cloudBig(scene, -14, 40, -20, 1.8, 0x8a93a2), cloudBig(scene, 14, 42, -20, 1.8, 0x8a93a2)];
  return { ...sh, update(T) { const k = seg(T, 52.4, 53.65); sh.setGrey(.3 - k * .2); Tn.crowdDo(T, 'idle'); e.position.set(0, lerp(14, 9, ease(k)), 0); e.rotation.set(0, T * .5, Math.sin(T * 2) * .1); cl[0].position.x = -14 - k * 20; cl[1].position.x = 14 + k * 20;
    look(sh.camera, 0, 6, lerp(34, 30, ease(k)), 0, 10, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 52.95, 'STOP...', '#ffffff', .13, true), vignette: .45 }; } };
});
E('popdown', 52.95, .4);
// 40 …and the sun comes out – a smiling sun rises over Main Street, the crowd cheers
S(53.65, 55.05, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; const sun = sunObj(scene, 9); const b = bruno('grin'); scene.add(b.g); const cf = confettiSystem(scene, 50, V(0, 12, 0));
  return { ...sh, update(T) { sh.setGrey(0); Tn.crowdDo(T, 'cheer'); const k = ease(seg(T, 53.7, 54.6)); sun.position.set(0, lerp(10, 40, k), -90); sun.userData.rays.rotation.z = T * .6; b.g.position.set(-22, 3.1, 1); cheerPose(b, T); cf(T - 54.0);
    const u = ease(seg(T, 53.65, 55.05)); look(sh.camera, lerp(-6, 0, u), 5, 40, 0, lerp(14, 22, u), -40, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 54.0, 'SUNSHINE!', '#ffe14a', .13, true), punch: 54.0 }; } };
});
E('grow', 53.8, .4); E('popup', 54.0, .5); E('cheer', 54.1, .35, 1.0);
// 41 But wait… – slow push-in on Bruno looking at his joke cards
S(55.05, 55.95, () => {
  const Tn = town({ parade: true }); const { sh, scene } = Tn; const b = bruno('calm'); scene.add(b.g);
  return { ...sh, update(T) { Tn.crowdDo(T, 'idle'); b.g.position.set(-22, 3.1, 1); resetPose(b); aim(b.armL, .45, .2, 1); b.head.rotation.x = .3;
    const u = ease(seg(T, 55.05, 55.95)); look(sh.camera, -21.2, 8.4, lerp(12, 9.5, u), -22, 7.3, 1, 0, T); sh.focus(-22, 3, 1);
    return { vignette: .6 }; } };
});
E('heart', 55.15, .5);
// 42 Bruno looks at his joke cards – close-up of the card: the sun joke in blue ink
S(55.95, 57.4, () => {
  const sh = sky({ fog: null }); const { scene } = sh; ground(scene, 0x6fbf5a, 400); const cd = cardMesh(['Why did the sun', 'go to school?', 'To get brighter!'], 4.4, 3); cd.position.set(0, 5, 0); scene.add(cd); const b = bruno('calm'); scene.add(b.g);
  return { ...sh, update(T) { b.g.position.set(-1.4, 0, -4.5); b.g.rotation.y = .3; resetPose(b); cd.rotation.set(-.1, Math.sin(T * 2) * .05, Math.sin(T * 3) * .03);
    const u = ease(seg(T, 55.95, 57.4)); look(sh.camera, 0, 4.0, lerp(10.5, 9.6, u), 0, 3.4, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 56.1, 'JOKE CARDS', '#ffffff', .13, true), punch: 56.1 }; } };
});
E('popup', 56.1, .4); E('whoosh', 56.0, .3);
// 43 They're signed by the mayor! – the card flips: signature "The Mayor" in red
S(57.4, 58.95, () => {
  const sh = sky({ fog: null }); const { scene } = sh; ground(scene, 0x6fbf5a, 400); const cd = cardMesh(['Tell this one LAST.', 'Rain = umbrellas!', '', '', '~The Mayor'], 4.4, 3); cd.position.set(0, 5, 0); scene.add(cd);
  return { ...sh, update(T) { const k = ease(seg(T, 57.45, 57.85)); cd.rotation.set(-.1, PI * (1 - k) + Math.sin(T * 2) * .04, 0);
    look(sh.camera, 0, 4.0, lerp(10, 9.2, ease(seg(T, 57.4, 58.95))), 0, 3.4, 0, shake(T, 58.3, .08, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 58.0, 'SIGNED BY THE MAYOR?!', '#ff4f3a', .13, true), punch: 58.29 }; } };
});
E('whoosh', 57.45, .4); E('popup', 58.0, .4); E('hit', 58.29, .5);
// 44 The mayor owns the umbrella shop – MAYOR'S UMBRELLAS store, the mayor grins in the doorway
S(58.95, 60.45, () => {
  const Sh = shopSet(); const { sh, scene } = Sh; const my = mayor('grin'); scene.add(my.g); const us = umbrella(my.armR, 0x7a3fb0, .7); us.position.set(0, -2, 0);
  return { ...sh, update(T) { my.g.position.set(0, 0, -2); resetPose(my); my.armR.rotation.z = .3; my.armL.rotation.z = -.6 + Math.sin(T * 5) * .1; my.hips.position.y = 2 + Math.abs(Math.sin(T * 4)) * .1;
    const u = ease(seg(T, 58.95, 60.45)); look(sh.camera, lerp(-3, 2, u), lerp(6, 6.5, u), lerp(19, 16, u), 0, 6.2, -3, 0, T); sh.focus(0, 0, -4);
    return { popups: P(T, 59.1, 'UMBRELLA SHOP!', '#ffd23a', .13, true), punch: 59.86 }; } };
});
E('popup', 59.1, .4); E('ding', 59.86, .5);
// 45 …and he wrote every joke… – the mayor behind the counter writes joke cards, evil grin
S(60.45, 61.55, () => {
  const sh = sky({ fog: null, sun: 1.4 }); const { scene } = sh; room(scene, 30, 30, 14, 0xc8a6e8, M(0x8a5a35)); const l = new THREE.PointLight(0xffe0b0, 160, 40); l.position.set(0, 10, 6); scene.add(l);
  const my = mayor('angry'); scene.add(my.g); box(scene, 10, 3, 3, 0x6d3a2a, 0, 1.5, 0, .1); const cards = [...Array(8)].map((_, i) => { const c = box(scene, .9, .05, .65, 0xfffbea, -3 + (i % 4) * .7, 3.05 + Math.floor(i / 4) * .06, .2 + (i % 2) * .3, .02); c.rotation.y = i * .4; return c; });
  const pen = box(my.armR, .12, .12, .9, 0x2f7bd8, 0, -1.95, .4, .03); const sg = sign('BAD JOKES', 6, 1.6, '#ffffff', '#c0392b', { border: '#c0392b' }); sg.position.set(0, 9, -14.7); scene.add(sg);
  return { ...sh, update(T) { my.g.position.set(0, 0, -2.5); resetPose(my); aim(my.armR, -.1, -.2, 1); my.armR.rotation.z += Math.sin(T * 20) * .08; aim(my.armL, .2, -.2, 1);
    const u = ease(seg(T, 60.45, 61.55)); look(sh.camera, lerp(3, -2, u), 6.8, lerp(9, 8, u), 0, 4.8, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 60.85, 'HE WROTE THEM!', '#ff4f3a', .13, true), punch: 60.85 }; } };
});
E('popup', 60.85, .4); E('grind', 60.9, .1, .6);
// 46 …to sell umbrellas! – SOLD OUT: a long line of wet townspeople, the mayor counts cash
S(61.55, 62.75, () => {
  const Sh = shopSet({ sold: true }); const { sh, scene } = Sh; const my = mayor('love'); scene.add(my.g); const line = [0, 1, 2, 3, 4].map(i => { const c = townie('tired', i + 3); scene.add(c.g); return c; }); const cash = [...Array(6)].map(() => box(scene, .9, .5, .06, 0x3fae6a, 0, 0, 0, .02));
  return { ...sh, update(T) { my.g.position.set(-2.5, 0, 1); resetPose(my); aim(my.armR, -.1, .6, 1); aim(my.armL, .1, .6, 1); line.forEach((c, i) => { c.g.position.set(3.2 + i * 3.2, 0, -.5); c.g.rotation.y = -HALF; idlePose(c, T + i, .4); });
    cash.forEach((m, i) => { const t = (T * 1.6 + i / 6) % 1; m.position.set(-2.5 + Math.sin(i) * 1.5, 6 + t * 5, 2); m.rotation.set(t * 5, t * 3, 0); });
    const u = ease(seg(T, 61.55, 62.75)); look(sh.camera, lerp(-5, 0, u), 6, lerp(17, 16, u), -.5, 5, -1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 61.7, 'SOLD OUT!', '#ffd23a', .13, true), punch: 61.93 }; } };
});
E('popup', 61.7, .4); E('ding', 61.93, .4); E('ding', 62.2, .3);
// 47 What joke would you tell? – Bruno shrugs at the camera, banana on his head
S(62.75, 63.95, () => {
  const Tn = town(); const { sh, scene } = Tn; const b = bruno('grin'); scene.add(b.g); const bn = new THREE.Mesh(bananaGeo(), M(0xffd23a)); b.head.add(bn); bn.position.set(0, 1.9, 0); bn.rotation.z = .4;
  return { ...sh, update(T) { b.g.position.set(0, 0, 4); resetPose(b); b.armL.rotation.z = -.9; b.armR.rotation.z = .9; b.armL.rotation.x = -.5; b.armR.rotation.x = -.5; b.head.rotation.z = Math.sin(T * 3) * .1;
    const u = ease(seg(T, 62.75, 63.95)); look(sh.camera, 1.2, 5.2, lerp(12, 10.5, u), 0, 4.2, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 62.85, 'WHAT JOKE WOULD YOU TELL?', '#ffd23a', .13, true), punch: 62.85 }; } };
});
E('popup', 62.85, .4);
// 48 Follow for part two! + end card – Bruno waves under a smiling sun, the mayor sneaks by with an umbrella
S(63.95, TOTAL, () => {
  const Tn = town(); const { sh, scene } = Tn; const b = bruno('grin'); scene.add(b.g); const my = mayor('grin'); scene.add(my.g); const u0 = umbrella(scene, 0x7a3fb0, 1); const cf = confettiSystem(scene, 40, V(0, 12, -2)); const sun = sunObj(scene, 7); sun.position.set(12, 34, -80);
  return { ...sh, update(T) { b.g.position.set(0, 0, 4); resetPose(b); b.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; b.hips.position.y = 2 + Math.abs(Math.sin(T * 5)) * .2;
    const mx = lerp(14, 5, seg(T, 63.95, 68)); my.g.position.set(mx, 0, 1); my.g.rotation.y = -HALF; runPose(my, T * 8, .4); u0.position.set(mx, 2.6, 1); sun.userData.rays.rotation.z = T * .5; cf((T - 64.0) % 2.6);
    const u = ease(seg(T, 63.95, 66.5)); look(sh.camera, lerp(1, 2, u), lerp(5, 7.5, u), lerp(15, 21, u), 1.2, lerp(4.2, 5.5, u), 0, 0, T); sh.focus(0, 0, 0);
    const end = T > ENDT;
    return { popups: end ? [] : P(T, 64.0, 'FOLLOW!', '#ff2d55', .13, true), punch: T < 64.3 ? 64.0 : undefined, endcard: end ? T - ENDT : undefined }; } };
});
E('popup', 64.0, .4); E('ding', ENDT, .4);
