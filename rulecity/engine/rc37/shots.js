// RC37 – In a town where every staircase turns into a slide at midnight (night nurse Theo, broken elevator, a crib with three babies shoots down a 40-floor slide through the laundry room, over a sleeping doctor, out the front door onto the fire truck's trampoline – twist: the babies built the slides and want a rollercoaster next). Timed to rc37/words.json (voice atempo 1.15)
import { THREE, rng, clamp, lerp, ease, easeOut, easeIn, seg, M, box, rbox, canvasTex, FONT, SKINS, makeChar, resetPose, runPose, idlePose, cheerPose, building, tree, lamp, bench, sign, ground, patch, vehicle, makeShell, look, randomChar, pick, confettiSystem, dustSystem, room, checkerTex } from '../kit.js';

export const TOTAL = 68.0;
export const ENDTEXT = 'FOLLOW FOR PART 2!';
export const CAPHIDE = 1.0;
export const SHOTS = [];
const S = (t0, t1, build) => SHOTS.push({ t0, t1, build: () => { const s = build(); return { ...s, update: (t) => { const T = t + t0; const o = s.update(T) || {}; if (o.punch !== undefined && o.punch > T) delete o.punch; return o; } }; } });
const P = (T, t0, text, color, y = .13, big = true, dur = 99) => T > t0 && T < t0 + dur ? [{ text, color, y, t0, big }] : [];
const COLS = [0xff8fab, 0x8ecae6, 0xffd166, 0x95d5b2, 0xcdb4db, 0xf4a261, 0x90e0ef, 0xffafcc];
function shake(T, t0, k = .3, d = .5) { return T > t0 && T < t0 + d ? k * (1 - (T - t0) / d) : 0; }
const HALF = Math.PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SL = 0.42, TAN = Math.tan(SL);

// ---------- characters ----------
function theo(f = 'determined') {
  const c = makeChar({ skin: SKINS.tan, shirt: 0x3cc7b8, sleeve: 0x3cc7b8, pants: 0x2fa89b, hair: 'side', hairColor: 0x2a1d14, shoes: 0xffffff, face: f });
  box(c.hips, .5, .15, .1, 0xe94b3c, -.5, 1.5, .55, .02); box(c.hips, .15, .5, .1, 0xe94b3c, -.5, 1.5, .55, .02);
  box(c.head, 1.1, .35, .9, 0xffffff, 0, 1.68, .1, .08); box(c.head, .3, .1, .05, 0xe94b3c, 0, 1.7, .57, .01); box(c.head, .1, .3, .05, 0xe94b3c, 0, 1.7, .57, .01);
  return c;
}
const BABYC = [[SKINS.pale, 0xffafcc], [SKINS.brown, 0x8ecae6], [SKINS.tan, 0xffd166]];
function baby(i, hat = false) {
  const c = makeChar({ skin: BABYC[i][0], shirt: BABYC[i][1], pants: BABYC[i][1], hair: 'bald', shoes: 0xffffff, face: 'grin' });
  if (hat) { box(c.head, 1.5, .45, 1.5, 0xffd23a, 0, 1.45, 0, .18); box(c.head, 1.6, .12, 1.7, 0xffd23a, 0, 1.25, .1, .05); }
  else box(c.head, .25, .35, .25, 0x5a3825, 0, 1.45, .2, .1);
  c.g.scale.setScalar(.42); return c;
}
function sit(c, T = 0) { resetPose(c); c.hips.position.y = 2.0; c.legL.rotation.x = -1.45; c.legR.rotation.x = -1.45; c.head.rotation.y = Math.sin(T * .8) * .1; }
function babyCheer(c, T, ph = 0) { sit(c, T); const s = Math.sin(T * 14 + ph); c.armL.rotation.z = -2.6 - s * .3; c.armR.rotation.z = 2.6 + s * .3; c.head.rotation.z = Math.sin(T * 7 + ph) * .2; }
function granny(f = 'happy') { return makeChar({ skin: SKINS.pale, shirt: 0xcdb4db, sleeve: 0xcdb4db, pants: 0x8e44ad, dress: 0x8e44ad, hair: 'bun', hairColor: 0xdddddd, glasses: true, shoes: 0x6d4c41, face: f }); }
function mailman(f = 'happy') { const c = makeChar({ skin: SKINS.light, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x2f7bd8, mustache: true, face: f }); const bag = box(c.hips, .6, 1.4, 1.2, 0x8a5a35, 1.2, .3, 0, .15); return c; }
function mayor(f = 'grin') { const c = makeChar({ skin: SKINS.light, shirt: 0x111111, pants: 0x111111, hair: 'tophat', face: f, mustache: true }); box(c.hips, 2.1, .4, 1.1, 0xe94b3c, 0, 1.4, 0, .05).rotation.z = .6; return c; }
function doctor() { return makeChar({ skin: SKINS.dark, shirt: 0xffffff, sleeve: 0xffffff, pants: 0x3b5bdb, hair: 'bald', glasses: true, face: 'sleep' }); }
function firefighter(i) { const c = makeChar({ skin: [SKINS.light, SKINS.dark, SKINS.tan, SKINS.brown][i % 4], shirt: 0x2b2b2b, sleeve: 0x2b2b2b, pants: 0x2b2b2b, hair: 'default', face: 'happy' }); box(c.hips, 2.06, .25, 1.06, 0xffd23a, 0, .6, 0, .03); box(c.hips, 2.06, .25, 1.06, 0xffd23a, 0, 1.4, 0, .03); box(c.head, 1.5, .5, 1.5, 0xe94b3c, 0, 1.45, 0, .2); box(c.head, 1.9, .12, 1.9, 0xe94b3c, 0, 1.2, 0, .05); return c; }

// ---------- props ----------
function crib(hats = false) {
  const g = new THREE.Group(); const W = 0xffffff, rc = 0x8ecae6;
  box(g, 5, .4, 3, W, 0, .9, 0, .1); box(g, 4.6, .3, 2.6, 0xffd6e8, 0, 1.2, 0, .12);
  for (let i = 0; i < 11; i++) { const x = -2.4 + i * .48; box(g, .13, 1.6, .13, W, x, 1.9, 1.42, .03); box(g, .13, 1.6, .13, W, x, 1.9, -1.42, .03); }
  for (let j = 1; j < 6; j++) { const z = -1.42 + j * .473; box(g, .13, 1.6, .13, W, -2.42, 1.9, z, .03); box(g, .13, 1.6, .13, W, 2.42, 1.9, z, .03); }
  box(g, 5.1, .22, .22, rc, 0, 2.75, 1.42, .08); box(g, 5.1, .22, .22, rc, 0, 2.75, -1.42, .08); box(g, .22, .22, 3, rc, -2.45, 2.75, 0, .08); box(g, .22, .22, 3, rc, 2.45, 2.75, 0, .08);
  const wheels = [[-2.1, 1.2], [2.1, 1.2], [-2.1, -1.2], [2.1, -1.2]].map(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .25, 14), M(0x333333)); w.rotation.x = HALF; w.position.set(x, .35, z); g.add(w); return w; });
  const bs = [0, 1, 2].map(i => { const b = baby(i, hats); b.g.position.set(-1.45 + i * 1.45, .95, -.2); g.add(b.g); return b; });
  g.userData = { babies: bs, wheels };
  g.userData.cheer = (T, k = 1) => bs.forEach((b, i) => { if (k) babyCheer(b, T, i * 1.7); else { sit(b, T + i); } });
  return g;
}
function bubble(text, bg = '#ffffff', fg = '#1a1a1a', w = 4.4, h = 2) { return sign(text, w, h, bg, fg, { border: fg }); }
function billboard(o, cam) { o.quaternion.copy(cam.quaternion); }
function sparks(scene, n = 40, col = [0xfff3a0, 0xffd23a, 0xffffff], g = 14) {
  const r = rng(n + 3); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.28, .28, .28), new THREE.MeshStandardMaterial({ color: col[i % col.length], emissive: col[i % col.length], emissiveIntensity: 1.2 })); m.visible = false; scene.add(m); ps.push({ m, v: V((r() - .5) * 14, 3 + r() * 9, (r() - .5) * 14) }); }
  return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < 1.4; if (!m.visible) return; m.position.set(o.x + v.x * t, o.y + v.y * t - g * t * t, o.z + v.z * t); });
}
function burst(scene, col = 0xffd23a) {
  const g = new THREE.Group(); scene.add(g); const rays = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.35, 1.8, .2), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.2 })); g.add(m); rays.push({ m, a: i / 12 * Math.PI * 2 }); }
  return (t, pos, cam, size = 1) => { g.visible = t > 0 && t < .7; if (!g.visible) return; g.position.copy(pos); g.quaternion.copy(cam.quaternion); const k = easeOut(t / .7); rays.forEach(({ m, a }) => { const d = (1 + k * 4) * size; m.position.set(Math.cos(a) * d, Math.sin(a) * d, 0); m.rotation.z = a - HALF; m.scale.setScalar(size * (1 - k * .6)); }); };
}
function glassDoors(scene, x, y, z, w = 10, h = 8) {
  const r = rng(11); const gm = new THREE.MeshStandardMaterial({ color: 0xbfe9ff, transparent: true, opacity: .5, roughness: .1, emissive: 0x6fb8ff, emissiveIntensity: .25 });
  const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, .25), gm); pane.position.set(x, y, z); scene.add(pane); box(scene, w + .8, .5, .6, 0xd8dde3, x, y + h / 2 + .2, z, .05); box(scene, .3, h, .5, 0xd8dde3, x, y, z, .03);
  const ex = sign('EXIT', 3.4, 1.3, '#2fbf5a', '#ffffff'); ex.position.set(x, y + h / 2 + 1.4, z); scene.add(ex);
  const sh = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.5 + r() * 1.1, .5 + r() * 1.2, .12), gm); m.visible = false; scene.add(m); sh.push({ m, o: V(x + (r() - .5) * w, y + (r() - .5) * h, z), v: V((r() - .5) * 10, 2 + r() * 7, 8 + r() * 12), s: V(r() * 9, r() * 9, r() * 9) }); }
  return (t) => { pane.visible = t < 0; sh.forEach(({ m, o, v, s }) => { m.visible = t >= 0 && t < 2.5; if (!m.visible) return; m.position.set(o.x + v.x * t, Math.max(.1, o.y + v.y * t - 12 * t * t), o.z + v.z * t); m.rotation.set(s.x * t, s.y * t, s.z * t); }); };
}
function clockMesh(parent, r = 4) {
  const g = new THREE.Group(); parent.add(g);
  const tex = canvasTex(512, 512, (c) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.lineWidth = 18; c.strokeStyle = '#d6332f'; c.stroke(); c.fillStyle = '#1a1a1a'; c.font = `700 64px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(String(i), 256 + Math.sin(a) * 190, 256 - Math.cos(a) * 190); } });
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.08, r * 1.08, .6, 48), M(0xd6332f)); rim.rotation.x = HALF; g.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: tex, roughness: .6 })); face.position.z = .31; g.add(face);
  const hand = (len, wd, col, z) => { const p = new THREE.Group(); p.position.z = z; g.add(p); const m = new THREE.Mesh(new THREE.BoxGeometry(wd, len, .12), M(col)); m.position.y = len / 2 - .2; p.add(m); return p; };
  const hr = hand(r * .5, .35, 0x1a1a1a, .4), mn = hand(r * .78, .25, 0x1a1a1a, .5), sc = hand(r * .85, .1, 0xd6332f, .6);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .3, 16), M(0x1a1a1a)); hub.rotation.x = HALF; hub.position.z = .6; g.add(hub);
  g.userData.set = (h, m, s) => { hr.rotation.z = -(h % 12 + m / 60) / 12 * Math.PI * 2; mn.rotation.z = -m / 60 * Math.PI * 2; sc.rotation.z = -s / 60 * Math.PI * 2; };
  return g;
}
function fireTruck(scene, x, z, ry = 0, tramp = true) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const v = vehicle(g, 0xe0302a, 16, true); v.scale.set(1, .75, 1);
  box(g, 16, .3, 3.7, 0xffffff, 0, 2.5, 0, .05); box(g, 14, .5, .5, 0xd8dde3, -1, 5.0, 1.4, .05);
  const lb = box(g, 1.2, .5, 2.4, M(0x3a8dff, { emissive: 0x2050ff, emissiveIntensity: 1 }), 5.5, 5.0, 0, .1);
  let tr = null; if (tramp) { tr = new THREE.Group(); tr.position.set(-.5, 5.2, 0); g.add(tr); const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, .35, 10, 36), M(0x2f7bd8)); ring.rotation.x = HALF; tr.add(ring); const mat = new THREE.Mesh(new THREE.CircleGeometry(3.3, 36), M(0x1a1a1a)); mat.rotation.x = -HALF; tr.add(mat); g.userData.mat = mat; [0, 1, 2, 3, 4, 5].forEach(i => { const a = i / 6 * Math.PI * 2; box(tr, .2, .7, .2, 0x888888, Math.cos(a) * 3.4, -.3, Math.sin(a) * 3.4, .02); }); }
  const sn = sign('FIRE DEPT', 6, 1.4, '#ffd23a', '#c0392b'); sn.position.set(-1, 3.2, 1.85); g.add(sn);
  g.userData.tr = tr; g.userData.light = lb; return g;
}
function blueprintTex(kind = 'slide') {
  return canvasTex(512, 384, (c) => { c.fillStyle = '#1f5fbf'; c.fillRect(0, 0, 512, 384); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; for (let i = 0; i < 512; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 384); c.stroke(); } for (let j = 0; j < 384; j += 32) { c.beginPath(); c.moveTo(0, j); c.lineTo(512, j); c.stroke(); }
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.fillStyle = '#fff'; c.font = `700 40px ${FONT}`; c.textAlign = 'center';
    if (kind === 'slide') { c.strokeRect(60, 70, 130, 280); for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(60, 100 + i * 36); c.lineTo(190, 100 + i * 36); c.stroke(); } c.beginPath(); c.moveTo(200, 80); c.quadraticCurveTo(330, 150, 460, 330); c.stroke(); c.beginPath(); c.moveTo(220, 70); c.quadraticCurveTo(350, 130, 480, 320); c.stroke(); c.fillText('SLIDE PLAN', 330, 52); c.font = `700 26px ${FONT}`; c.fillText('by: babies', 380, 220); c.fillStyle = '#ffd23a'; c.fillText('goo goo!', 120, 370); }
    else { c.beginPath(); c.moveTo(20, 330); c.bezierCurveTo(120, 20, 220, 20, 250, 200); c.arc(300, 200, 50, Math.PI, 3 * Math.PI); c.bezierCurveTo(400, 80, 460, 120, 500, 330); c.stroke(); c.fillText('ROLLERCOASTER', 256, 52); c.fillStyle = '#ffd23a'; c.font = `700 28px ${FONT}`; c.fillText('TOMORROW!!', 256, 370); }
  });
}
function toolbox(parent) { const g = new THREE.Group(); parent.add(g); box(g, 3, 1.4, 1.5, 0xe94b3c, 0, .7, 0, .15); box(g, 3.1, .3, 1.6, 0xc0392b, 0, 1.45, 0, .1); box(g, 1.6, .2, .2, 0x222222, 0, 2.0, 0, .05); box(g, .2, .5, .2, 0x222222, -.7, 1.75, 0, .03); box(g, .2, .5, .2, 0x222222, .7, 1.75, 0, .03); const h = box(g, .2, 1.6, .2, 0x8a5a35, 1.9, .2, .4, .04); h.rotation.z = 1.2; box(g, .7, .35, .35, 0x9aa0a8, 2.4, .5, .4, .04); return g; }
function hammer(parent) { const g = new THREE.Group(); parent.add(g); box(g, .25, 1.6, .25, 0x8a5a35, 0, -.6, 0, .04); box(g, .9, .45, .45, 0x9aa0a8, 0, .2, 0, .05); return g; }

// ---------- environments ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x22306b, fog: [140, 460], shadowSize: o.shadow ?? 40, sun: o.sun ?? 1.7, hemi: o.hemi ?? 1.0 }); const { scene } = sh;
  ground(scene, 0x4f8f4a, 1400); patch(scene, 0, 0, 1400, 15, 0x4a4f5a); for (let x = -300; x < 300; x += 8) patch(scene, x, 0, 3.5, .35, 0xffffff, .04);
  patch(scene, 0, -10, 1400, 5, 0xbdb7aa, .03); patch(scene, 0, 10, 1400, 5, 0xbdb7aa, .03);
  const seed = o.seed ?? 0;
  for (let i = 0; i < 44; i++) { const x = -270 + i * 12.5; if (o.gap && Math.abs(x - (o.gapX ?? 0)) < (o.gapW ?? 14)) continue; building(scene, x, -19, 11.5, 11 + ((i * 7 + seed) % 14), 10, COLS[(i + seed) % COLS.length]); }
  for (let x = -180; x < 180; x += 24) { tree(scene, x + 6, -12.5, 0x3f9f4a, .8); lamp(scene, x + 18, -11); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6c8 })); moon.position.set(o.moonX ?? -50, 80, -200); scene.add(moon);
  let crowd = () => {};
  if (o.crowd) { const r = rng(seed + 9); const cs = []; for (let i = 0; i < o.crowd; i++) { const c = randomChar(pick(['happy', 'grin', 'shock'])); c.g.position.set((o.cx0 ?? -30) + i * ((o.cx1 ?? 30) - (o.cx0 ?? -30)) / o.crowd + r() * 2, 0, (o.cz ?? -9.5) - r() * 2); c.g.rotation.y = (o.cry ?? 0) + r() * .4 - .2; scene.add(c.g); cs.push({ c, ph: r() * 6 }); } crowd = (T, mode = 0) => cs.forEach(({ c, ph }) => { if (mode === 2) { idlePose(c, T + ph, .3); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.setFace('shock'); } else if (mode === 1) { cheerPose(c, T + ph); c.setFace('grin'); } else if (mode === 3) { runPose(c, T * 10 + ph, .5); } else idlePose(c, T + ph, .5); }); }
  return { sh, scene, crowd };
}
// world-space staircase descending toward +x from (x0,y0); set(k) morphs steps (k=0) into a smooth slide (k=1)
function ramp(scene, x0, y0, n, o = {}) {
  const w = o.w ?? 2, h = w * TAN, wd = o.width ?? 6, z = o.z ?? 0; const steps = [];
  const c1 = new THREE.Color(o.stepCol ?? 0xa7adb5), c2 = new THREE.Color(o.slideCol ?? 0xffd23a);
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .7, wd), new THREE.MeshStandardMaterial({ color: o.stepCol ?? 0xa7adb5, roughness: .7 })); m.castShadow = m.receiveShadow = true; scene.add(m); steps.push({ m, i }); }
  const len = n * w / Math.cos(SL);
  const rails = [-1, 1].map(s => { const r = box(scene, len, 1.2, .4, o.railCol ?? 0xff5fa2, x0 + n * w / 2, y0 - n * h / 2 + .5, z + s * (wd / 2 + .2), .1); r.rotation.z = -SL; return r; });
  [-1, 1].forEach(s => { const st = box(scene, len, 2.2, .3, 0x7d838c, x0 + n * w / 2, y0 - n * h / 2 - 1.6, z + s * (wd / 2 - .1), .05); st.rotation.z = -SL; });
  const set = (k) => { steps.forEach(({ m, i }) => { const xc = x0 + i * w + w / 2; const ys = y0 - i * h - .35; const yr = y0 - (i * w + w / 2) * TAN - .35; m.position.set(xc, lerp(ys, yr, k), z); m.rotation.z = -SL * k; m.scale.x = lerp(1, 1 / Math.cos(SL) + .03, k); m.material.color.copy(c1).lerp(c2, k); }); rails.forEach(r => { r.scale.y = Math.max(.01, k); r.visible = k > .02; }); };
  set(o.k ?? 0); return { set, surf: x => y0 - (x - x0) * TAN, x1: x0 + n * w };
}
// a rider (char or crib) placed on a slope frame
function rider(scene, obj, sitY = -1.3) { const h = new THREE.Group(); h.rotation.z = -SL; scene.add(h); obj.position.y = sitY; h.add(obj); return h; }
// long indoor chute (slope frame G): x = distance along the slide
function chute(scene, o = {}) {
  const G = new THREE.Group(); G.rotation.z = -SL; scene.add(G); const len = o.len ?? 420;
  box(G, len, .5, 6, o.col ?? 0xffd23a, len / 2 - 30, 0, 0, .1);
  box(G, len, 1.4, .5, 0xff5fa2, len / 2 - 30, .6, 3.2, .1); box(G, len, 1.4, .5, 0xff5fa2, len / 2 - 30, .6, -3.2, .1);
  if (o.walls !== false) {
    box(G, len, .3, 10, 0xcfd8dc, len / 2 - 30, -.3, -8, .05);
    box(G, len, 34, 1, o.wall ?? 0xd6f0ec, len / 2 - 30, 10, -13.5, .05);
    for (let i = 0; i < 22; i++) { const f = 40 - i * 2; const s = sign('FLOOR ' + f, 7, 2.8, f % 10 === 0 ? '#e94b3c' : '#2f7bd8', '#ffffff'); s.position.set(i * 18, 7, -12.8); G.add(s); const l = new THREE.Mesh(new THREE.BoxGeometry(3, .3, 1.2), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2cc, emissiveIntensity: 1 })); l.position.set(i * 18 + 9, 16, -8); G.add(l); }
  }
  G.updateMatrixWorld(true);
  return G;
}
const WP = (G, x, y, z) => G.localToWorld(V(x, y, z));
function camG(sh, G, p, t, k = 0, T = 0) { const a = WP(G, ...p), b = WP(G, ...t); look(sh.camera, a.x, a.y, a.z, b.x, b.y, b.z, k, T); sh.focus(b.x, b.y, b.z); }
function slider(G, obj, d, y = .25) { obj.position.set(d, y, 0); }
function hospitalInt(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0xdff3f0, fog: null, sun: o.sun ?? 1.5, hemi: o.hemi ?? 1.15, shadowSize: o.shadow ?? 30 }); const { scene } = sh;
  const fl = new THREE.MeshStandardMaterial({ map: checkerTex('#e8eef0', '#bcd3d6', 8), roughness: .8 }); fl.map.repeat.set(8, 8);
  if (o.room !== false) room(scene, o.w ?? 70, o.d ?? 40, o.h ?? 18, o.wall ?? 0xd6f0ec, fl);
  const lt = new THREE.PointLight(0xfff6e0, 300, 80); lt.position.set(0, (o.h ?? 18) - 2, 4); scene.add(lt);
  return { sh, scene };
}
function hospitalExt(scene, x = 0, z = -30, h = 80) {
  building(scene, x, z, 34, h, 22, 0xf4f4f4, { trim: 0xe94b3c });
  const hs = sign('HOSPITAL', 20, 4, '#ffffff', '#e94b3c', { border: '#e94b3c' }); hs.position.set(x, h - 6, z + 11.3); scene.add(hs);
  const cr = new THREE.Group(); cr.position.set(x, h + 6, z); scene.add(cr); box(cr, 8, 2.6, 1, M(0xff3030, { emissive: 0xff0000, emissiveIntensity: .8 }), 0, 0, 0, .1); box(cr, 2.6, 8, 1, M(0xff3030, { emissive: 0xff0000, emissiveIntensity: .8 }), 0, 0, 0, .1);
  return cr;
}

// ======================= SHOTS =======================
// 1 HOOK – flash-forward: Theo slides down the 40-floor chute after the runaway crib
S(0, 1.81, () => {
  const { sh, scene } = hospitalInt({ room: false, sky: 0xd6f0ec }); const G = chute(scene); const t = theo('shock'); t.g.rotation.y = HALF; G.add(t.g); const cr = crib(); G.add(cr);
  return { ...sh, update(T) {
    const d = 20 + T * 40; slider(G, t.g, d, -1.05); sit(t, T); t.armL.rotation.x = -1.6; t.armR.rotation.x = -1.6; t.head.rotation.x = .1; slider(G, cr, d + 9); cr.rotation.z = Math.sin(T * 9) * .08; cr.userData.cheer(T);
    const k = easeOut(seg(T, 0, 1.81)); camG(sh, G, [d + lerp(18, 15, k), 5.5, lerp(9, 7, k)], [d + 4, 2.5, 0], shake(T, 0, .5, 1.2), T);
    return { popups: P(T, .07, '40 FLOORS?!', '#ffd23a', .13, true), punch: 0, speed: .6 };
  } };
});
// 2 chasing… – low camera ahead of the crib, Theo reaching behind
S(1.81, 3.06, () => {
  const { sh, scene } = hospitalInt({ room: false }); const G = chute(scene); const t = theo('determined'); t.g.rotation.y = HALF; G.add(t.g); const cr = crib(); G.add(cr);
  return { ...sh, update(T) {
    const d = 100 + (T - 1.81) * 40; slider(G, t.g, d, -1.05); sit(t, T); t.armR.rotation.x = -2.2; t.armL.rotation.x = -1.4; slider(G, cr, d + 8); cr.rotation.y = Math.sin(T * 5) * .15; cr.userData.cheer(T);
    camG(sh, G, [d + 22, 3, -2.5], [d + 5, 3, 0], .08, T);
    return { popups: P(T, 1.83, 'CHASING...', '#ffffff', .13, true), punch: 1.83, speed: .5 };
  } };
});
// 3 …a runaway baby crib! – close side tracking on the three cheering babies
S(3.06, 4.44, () => {
  const { sh, scene } = hospitalInt({ room: false }); const G = chute(scene); const cr = crib(); G.add(cr);
  return { ...sh, update(T) {
    const d = 160 + (T - 3.06) * 40; slider(G, cr, d); cr.rotation.z = Math.sin(T * 11) * .06; cr.userData.cheer(T);
    const k = ease(seg(T, 3.06, 4.44)); camG(sh, G, [d + lerp(-2, 2, k), 3.6, 9.5], [d, 2.8, 0], .04, T);
    return { popups: P(T, 3.08, 'A RUNAWAY CRIB!', '#ff8fe0', .13, true), punch: 3.08, speed: .35 };
  } };
});
// 4 In a town where… – night town, people on an outdoor staircase
S(4.44, 6.40, () => {
  const { sh, scene, crowd } = town({ seed: 4, crowd: 8, cx0: -26, cx1: 10, cz: 4, cry: .3 }); const rp = ramp(scene, 4, 12, 12, { z: -6 }); box(scene, 10, 12, 8, 0x4f7fd9, -1, 6, -6, .1);
  const a = randomChar('happy'); scene.add(a.g);
  return { ...sh, update(T) {
    crowd(T, 0); const u = seg(T, 4.44, 6.4); const x = lerp(25, 14, u); a.g.position.set(x, rp.surf(x) - .0 + 0, -6); a.g.rotation.y = -HALF; runPose(a, T * 8, .5);
    const k = ease(u); look(sh.camera, lerp(30, 22, k), lerp(16, 11, k), lerp(30, 24, k), 10, 7, -6, 0, T); sh.focus(10, 0, -6);
    return { popups: P(T, 4.46, 'IN A TOWN WHERE...', '#ffffff', .13, true, .97).concat(P(T, 5.43, 'STAIRS = SLIDES!', '#ffd23a', .13, true)), punch: T > 5.4 ? 5.43 : 4.46 };
  } };
});
// 5 …at midnight! – the stairs melt into a slide and a man zooms down
S(6.40, 7.76, () => {
  const { sh, scene } = town({ seed: 5 }); const rp = ramp(scene, -8, 12, 12, { z: 0 }); box(scene, 10, 12, 8, 0xe2725b, -13, 6, 0, .1); const m = randomChar('shock'); const h = rider(scene, m.g); m.g.rotation.y = HALF; const bu = burst(scene, 0xfff6c8);
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 6.45, 6.95)); rp.set(k); const u = seg(T, 6.95, 7.76); const x = lerp(-6, 16, easeIn(u)); h.position.set(x, rp.surf(x), 0); if (k < 1) { m.g.visible = true; h.position.set(-6, 12, 0); h.rotation.z = 0; m.g.position.y = 0; m.g.rotation.y = HALF; idlePose(m, T); } else { h.rotation.z = -SL; m.g.position.y = -1.3; sit(m, T); m.armL.rotation.z = -2.6; m.armR.rotation.z = 2.6; }
    bu(T - 6.99, V(4, 9, 2), sh.camera, 1.2);
    look(sh.camera, lerp(-2, 6, ease(seg(T, 6.4, 7.76))), 10, 30, 3, 6, 0, shake(T, 6.95, .3, .5), T); sh.focus(3, 0, 0);
    return { popups: P(T, 6.42, 'AT MIDNIGHT!', '#ff8fe0', .13, true), punch: 6.42 };
  } };
});
// 6 Grandma goes down for milk? Whoosh – basement!
S(7.76, 10.57, () => {
  const sh = makeShell({ sky: 0xf6e7c8, fog: null, sun: 1.5, hemi: 1.1, shadowSize: 30 }); const { scene } = sh; room(scene, 64, 30, 34, 0xf6e7c8, M(0x9a6a45));
  const rp = ramp(scene, -18, 16, 18, { k: 1, slideCol: 0xff8fab, railCol: 0x2f7bd8 }); box(scene, 14, 16, 10, 0xe8d3b0, -25, 8, 0, .1);
  const bs = sign('BASEMENT', 9, 2.4, '#6d4c41', '#ffffff'); bs.position.set(24, 9, -14.6); scene.add(bs);
  for (let i = 0; i < 3; i++) { box(scene, 8, .3, 2, 0x8a5a35, 24, 2 + i * 2.2, -13.5, .05); for (let j = 0; j < 5; j++) box(scene, .9, 1.5, .9, 0xffffff, 21 + j * 1.5, 2.9 + i * 2.2, -13.5, .1); }
  const lt = new THREE.PointLight(0xfff0d0, 260, 70); lt.position.set(0, 26, 6); scene.add(lt);
  const gm = granny('happy'); const h = rider(scene, gm.g); gm.g.rotation.y = HALF; const milk = box(gm.armR, .7, 1.1, .7, 0xffffff, 0, -1.8, .3, .1); const ds = dustSystem(scene, 18);
  return { ...sh, update(T) {
    if (T < 9.04) { h.position.set(-20, 16, 0); h.rotation.z = 0; gm.g.position.y = 0; idlePose(gm, T); gm.armR.rotation.x = -.6; gm.setFace('happy'); }
    else { const u = seg(T, 9.04, 9.85); const x = lerp(-17, 18, easeIn(u)); h.rotation.z = u < 1 ? -SL : 0; h.position.set(Math.min(x, 18) + (T > 9.85 ? (T - 9.85) * 6 : 0), u < 1 ? rp.surf(x) : 0, 0); gm.g.position.y = u < 1 ? -1.3 : -1.3; sit(gm, T); gm.armL.rotation.z = -2.6; gm.armR.rotation.z = 2.4; gm.setFace(u < 1 ? 'shock' : 'grin'); }
    ds(T - 9.88, 20, 0);
    const gp = h.position; look(sh.camera, gp.x + 4, gp.y + 6, 22, gp.x + 1, gp.y + 3, 0, shake(T, 9.88, .3, .5), T); sh.focus(gp.x, gp.y, 0);
    return { popups: P(T, 7.78, 'GRANDMA?', '#ffffff', .13, true, 1.26).concat(P(T, 9.04, 'WHOOSH!', '#4fc3ff', .13, true, .87)).concat(P(T, 9.91, 'BASEMENT!', '#ffd23a', .13, true)), punch: T > 9.88 ? 9.91 : T > 9.0 ? 9.04 : 7.78, speed: T > 9.04 && T < 9.9 ? .5 : 0 };
  } };
});
// 7 The mailman takes the stairs? – splash into the pool
S(10.57, 13.31, () => {
  const { sh, scene } = town({ seed: 7, sky: 0x26357a }); const rp = ramp(scene, -10, 12, 11, { k: 1, z: 2 }); box(scene, 12, 12, 10, 0x9b6bd6, -16, 6, 2, .1); const dr = box(scene, .3, 4, 2.4, 0x6d4c41, -9.9, 14, 2, .05);
  box(scene, 16, 1.2, 12, 0xeeeeee, 22, .6, 2, .1); const wat = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 10.5), M(0x3ec6ff, { roughness: .1 })); wat.rotation.x = -HALF; wat.position.set(22, 1.0, 2); scene.add(wat);
  const mm = mailman('happy'); const h = rider(scene, mm.g); mm.g.rotation.y = HALF; const sp = sparks(scene, 44, [0x7fd8ff, 0xffffff, 0x3ec6ff]); const letters = []; for (let i = 0; i < 8; i++) { const l = box(scene, .9, .05, .6, 0xffffff, 0, 0, 0, .01); letters.push(l); }
  return { ...sh, update(T) {
    if (T < 11.5) { h.position.set(-8, 12, 2); h.rotation.z = 0; mm.g.position.y = 0; idlePose(mm, T); mm.setFace('happy'); }
    else { const u = seg(T, 11.5, 12.9); const x = lerp(-8, 22, easeIn(u)); h.rotation.z = u < .68 ? -SL : 0; const y = u < .68 ? rp.surf(x) : Math.max(0, rp.surf(14.4) - (x - 14.4) * .4); h.position.set(x, T < 12.9 ? y : -1.5 - (T - 12.9) * 2, 2); mm.g.position.y = -1.3; sit(mm, T); mm.armL.rotation.z = -2.6; mm.armR.rotation.z = 2.6; mm.setFace('shock'); }
    sp(T - 12.9, V(22, 1, 2)); letters.forEach((l, i) => { const t = T - 12.9; l.visible = t > 0; l.position.set(22 + Math.sin(i * 2) * t * 6, 1.5 + t * 8 - 6 * t * t + 2, 2 + Math.cos(i * 2) * t * 5); l.rotation.set(t * 5 + i, t * 3, i); });
    const mp = h.position; const mx = Math.min(mp.x, 20); look(sh.camera, mx + 5, Math.max(mp.y, 1) + 6, 24, mx + 1, Math.max(mp.y, 1) + 2.5, 2, shake(T, 12.9, .35, .6), T); sh.focus(mx, 0, 2);
    return { popups: P(T, 10.59, 'THE MAILMAN?', '#ffffff', .13, true, 1.6).concat(P(T, 12.2, 'WHEEEE!', '#ffd23a', .13, true, .7)).concat(P(T, 12.9, 'SPLASH!', '#4fc3ff', .13, true)), punch: T > 12.85 ? 12.9 : T > 12.15 ? 12.2 : 10.59 };
  } };
});
// 8 The mayor slid so fast… he ended up in the next town!
S(13.31, 16.28, () => {
  const sh = makeShell({ sky: 0x26357a, fog: [120, 400], sun: 1.6, hemi: 1.0 }); const { scene } = sh; ground(scene, 0x4f8f4a, 2000);
  box(scene, 600, .5, 6, 0xffd23a, 280, 1, 0, .1); box(scene, 600, 1.4, .5, 0xff5fa2, 280, 1.6, 3.2, .1); box(scene, 600, 1.4, .5, 0xff5fa2, 280, 1.6, -3.2, .1);
  for (let x = -20; x < 560; x += 16) { tree(scene, x, -12 - (x % 3) * 4, 0x3f9f4a, 1); tree(scene, x + 8, 14 + (x % 5), 0x5bbf4a, .9); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6c8 })); moon.position.set(60, 80, -200); scene.add(moon);
  const s1 = sign('YOU ARE LEAVING\nOUR TOWN', 10, 5, '#2fbf5a', '#ffffff'); s1.position.set(60, 7, -6); scene.add(s1); box(scene, .4, 5, .4, 0x555555, 60, 2.5, -6.3, .05);
  const s2 = sign('WELCOME TO\nNEXT TOWN', 12, 6, '#e94b3c', '#ffffff'); s2.position.set(140, 8, -6); scene.add(s2); box(scene, .4, 6, .4, 0x555555, 140, 3, -6.3, .05);
  for (let i = 0; i < 6; i++) building(scene, 160 + i * 14, -22, 12, 14 + (i % 3) * 5, 10, COLS[i]);
  const my = mayor('grin'); my.g.rotation.y = HALF; scene.add(my.g);
  return { ...sh, update(T) {
    const x = (T - 13.31) * 62; my.g.position.set(x, -.1, 0); sit(my, T); my.armL.rotation.z = -2.6; my.armR.rotation.z = 2.6; my.setFace(T > 15.4 ? 'shock' : 'grin');
    look(sh.camera, x + 14, 5, 11, x + 2, 3, 0, .06, T); sh.focus(x, 0, 0);
    return { popups: P(T, 13.33, 'THE MAYOR?!', '#ffffff', .13, true, 1.6).concat(P(T, 14.95, 'TOO FAST!', '#ff2d55', .13, true, .5)).concat(P(T, 15.48, 'NEXT TOWN!', '#ffd23a', .13, true)), punch: T > 15.45 ? 15.48 : T > 14.9 ? 14.95 : 13.33, speed: .55 };
  } };
});
// 9 Theo is a night nurse – hallway walk with clipboard
S(16.28, 17.53, () => {
  const { sh, scene } = hospitalInt({ w: 90, d: 22 }); for (let i = 0; i < 8; i++) { box(scene, 4, 7, .3, 0x8ecae6, -35 + i * 10, 3.5, -10.8, .05); const n = sign(String(401 + i), 2, 1, '#ffffff', '#1a1a1a'); n.position.set(-35 + i * 10, 8, -10.7); scene.add(n); }
  const t = theo('happy'); scene.add(t.g); const cb = box(t.armL, .9, 1.2, .15, 0x8a5a35, 0, -1.6, .5, .05);
  return { ...sh, update(T) {
    const x = lerp(-6, 2, seg(T, 16.28, 17.53)); t.g.position.set(x, 0, 0); t.g.rotation.y = HALF * .5; runPose(t, T * 7, .35); t.armL.rotation.x = -1.2;
    const k = ease(seg(T, 16.28, 17.53)); look(sh.camera, x + lerp(6, 4, k), 6.5, lerp(16, 12, k), x, 5.6, 0, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 16.3, 'THEO', '#4fe0d0', .13, true, .65).concat(P(T, 16.94, 'NIGHT NURSE!', '#ffffff', .13, true)), punch: T > 16.9 ? 16.94 : 16.3 };
  } };
});
// 10 …in the tallest hospital in town – tilt up the tower at night
S(17.53, 19.13, () => {
  const { sh, scene } = town({ seed: 10, gap: true, gapW: 30, sky: 0x1e2a5e }); const cr = hospitalExt(scene, 0, -30, 90);
  return { ...sh, update(T) {
    cr.rotation.y = T * .8; const k = easeOut(seg(T, 17.53, 19.13)); look(sh.camera, lerp(-10, -4, k), 4, 40, 0, lerp(14, 78, k), -30, 0, T); sh.focus(0, 40, -20);
    return { popups: P(T, 17.55, 'TALLEST HOSPITAL!', '#ff8fe0', .13, true), punch: 17.55 };
  } };
});
// 11 His one rule: be in the elevator before midnight
S(19.13, 21.91, () => {
  const { sh, scene } = hospitalInt({ w: 60, d: 30 }); box(scene, 9, 12, .6, 0xb0b8c0, 6, 6, -14.6, .05); const dL = box(scene, 3.6, 9, .3, 0xd8dde3, 4.2, 4.5, -14.1, .05); const dR = box(scene, 3.6, 9, .3, 0xd8dde3, 7.8, 4.5, -14.1, .05);
  const es = sign('ELEVATOR', 6, 1.4, '#2f7bd8', '#ffffff'); es.position.set(6, 10.4, -14.1); scene.add(es); const cl = clockMesh(scene, 2.6); cl.position.set(-6, 11, -14.6);
  const t = theo('determined'); t.g.position.set(-2, 0, -4); scene.add(t.g);
  return { ...sh, update(T) {
    cl.userData.set(11, 50 + (T - 19.13) * .5, (T * 6) % 60); idlePose(t, T, .3); t.g.rotation.y = .5; t.armR.rotation.x = -1.6; t.armR.rotation.y = .6; if (T > 20.3) { t.g.rotation.y = .1; t.armL.rotation.x = -2.4; t.armL.rotation.z = -.4; }
    const k = ease(seg(T, 19.13, 21.91)); look(sh.camera, lerp(-8, 2, k), lerp(7, 8, k), lerp(14, 10, k), lerp(0, 2, k), 6.5, -10, 0, T); sh.focus(0, 0, -8);
    return { popups: P(T, 19.15, 'ONE RULE:', '#ffffff', .13, true, 1.2).concat(P(T, 20.35, 'TAKE THE ELEVATOR!', '#4fc3ff', .13, true, .8)).concat(P(T, 21.15, 'BEFORE 12!', '#ff2d55', .13, true)), punch: T > 21.1 ? 21.15 : T > 20.3 ? 20.35 : 19.15 };
  } };
});
// 12 But tonight the elevator is broken… – sparks and an OUT OF ORDER sign
S(21.91, 23.82, () => {
  const { sh, scene } = hospitalInt({ w: 60, d: 30 }); box(scene, 9, 12, .6, 0xb0b8c0, 0, 6, -14.6, .05); box(scene, 3.6, 9, .3, 0xd8dde3, -1.8, 4.5, -14.1, .05); const dR = box(scene, 3.6, 9, .3, 0xd8dde3, 1.8, 4.5, -14.1, .05);
  const oo = sign('OUT OF\nORDER', 5, 3, '#ffd23a', '#1a1a1a'); scene.add(oo); const sp = sparks(scene, 30, [0xfff3a0, 0xffd23a, 0x7fd8ff]); const t = theo('shock'); t.g.position.set(3, 0, -5); t.g.rotation.y = -.5; scene.add(t.g);
  const fl = new THREE.PointLight(0x7fd8ff, 0, 30); fl.position.set(0, 8, -10); scene.add(fl);
  return { ...sh, update(T) {
    const d = easeOut(seg(T, 23.3, 23.6)); oo.position.set(0, lerp(16, 5.2, d), -13.7); oo.rotation.z = d < 1 ? .4 * (1 - d) : Math.sin(T * 8) * .05; dR.rotation.z = Math.sin(T * 30) * .02;
    sp((T - 22.0) % .6, V(0, 9.2, -13.8)); fl.intensity = Math.sin(T * 40) > .3 ? 220 : 0; idlePose(t, T); t.setFace(T > 23.3 ? 'shock' : 'tired'); t.armL.rotation.z = T > 23.4 ? -2.6 : 0; t.armR.rotation.z = T > 23.4 ? 2.6 : 0;
    const k = easeOut(seg(T, 21.91, 23.82)); look(sh.camera, lerp(6, 3, k), 6.5, lerp(10, 6, k), 0, 6, -12, shake(T, 23.6, .25, .5), T); sh.focus(0, 0, -10);
    return { popups: P(T, 21.93, 'TONIGHT...', '#ffffff', .13, true, 1.45).concat(P(T, 23.41, 'BROKEN!', '#ff2d55', .13, true)), punch: T > 23.38 ? 23.41 : 21.93, vignette: .3 };
  } };
});
// stairwell used by shots 13/16/17/18/19 – top landing at x<0, y=24, stairs go down toward +x
function stairwell(o = {}) {
  const sh = makeShell({ sky: 0xd6f0ec, fog: null, sun: o.sun ?? 1.4, hemi: o.hemi ?? 1.1, shadowSize: 34 }); const { scene } = sh;
  box(scene, 200, 120, 1, 0xd6f0ec, 40, 0, -8, .05); box(scene, 26, 1, 12, 0xcfd8dc, -13, 23.5, -1.5, .05);
  const rp = ramp(scene, 0, 24, 30, { k: o.k ?? 0 }); const fs = sign('FLOOR 40', 7, 2.6, '#e94b3c', '#ffffff'); fs.position.set(-10, 31, -7.4); scene.add(fs);
  const cl = clockMesh(scene, 2.6); cl.position.set(-20, 31, -7.4);
  const lt = new THREE.PointLight(0xfff6e0, 260, 70); lt.position.set(-4, 40, 8); scene.add(lt);
  return { sh, scene, rp, cl };
}
// 13 …and the baby crib is right next to the stairs!
S(23.82, 26.19, () => {
  const { sh, scene, rp, cl } = stairwell(); const cr = crib(); cr.position.set(-3.5, 24, 0); scene.add(cr); const t = theo('shock'); t.g.position.set(-15, 24, 1); t.g.rotation.y = HALF * .6; scene.add(t.g);
  return { ...sh, update(T) {
    cl.userData.set(11, 58, (T * 6) % 60); cr.userData.cheer(T, T > 24.9 ? 1 : 0); cr.position.x = -3.5 + Math.sin(T * 6) * .15 * seg(T, 25, 26); idlePose(t, T); t.armR.rotation.x = -1.6;
    const k = ease(seg(T, 23.82, 26.19)); look(sh.camera, lerp(-14, -2, k), 31, lerp(15, 13, k), lerp(-10, -4, k), 26.5, 0, 0, T); sh.focus(-6, 24, 0);
    return { popups: P(T, 23.84, 'THE BABY CRIB...', '#ff8fe0', .13, true, 1.6).concat(P(T, 25.46, 'NEXT TO THE STAIRS!', '#ffd23a', .13, true)), punch: T > 25.4 ? 25.46 : 23.84 };
  } };
});
// 14 Eleven fifty-nine… – the clock ticks
S(26.19, 27.44, () => {
  const sh = makeShell({ sky: 0x1e2a5e, fog: null, sun: 1.4, hemi: 1.0 }); const { scene } = sh; box(scene, 40, 40, 1, 0xd6f0ec, 0, 0, -2, .05); const cl = clockMesh(scene, 5); cl.position.set(0, 0, 0);
  return { ...sh, update(T) {
    const s = 52 + Math.floor((T - 26.19) * 5); cl.userData.set(11, 59, Math.min(59, s)); const k = easeOut(seg(T, 26.19, 27.44)); look(sh.camera, Math.sin(T * 2) * 1.5, 0, lerp(20, 14, k), 0, 0, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 26.21, '11:59...', '#ffffff', .13, true), punch: 26.21, vignette: .45 };
  } };
});
// 15 DING! Midnight!
S(27.44, 28.87, () => {
  const sh = makeShell({ sky: 0x1e2a5e, fog: null, sun: 1.4, hemi: 1.0 }); const { scene } = sh; box(scene, 60, 60, 1, 0x26357a, 0, 0, -2, .05); const cl = clockMesh(scene, 5); const bu = burst(scene, 0xffd23a); const sp = sparks(scene, 40);
  return { ...sh, update(T) {
    cl.userData.set(12, 0, 0); cl.rotation.z = Math.sin(T * 40) * .08 * Math.max(0, 1 - (T - 27.44) * 1.5); cl.scale.setScalar(1 + Math.max(0, .2 - (T - 27.44) * .3)); bu(T - 27.46, V(0, 0, 1), sh.camera, 2); sp(T - 27.46, V(0, 0, 1)); bu((T - 28.1), V(0, 0, 1), sh.camera, 2.6);
    look(sh.camera, 0, 0, lerp(13, 17, seg(T, 27.44, 28.87)), 0, 0, 0, shake(T, 27.44, .6, .8), T); sh.focus(0, 0, 0);
    return { popups: P(T, 27.46, 'DING!', '#ffd23a', .13, true, .62).concat(P(T, 28.1, 'MIDNIGHT!', '#ff2d55', .13, true)), punch: T > 28.05 ? 28.1 : 27.46, flash: T < 27.6 ? .5 : 0, flashColor: '255,230,120' };
  } };
});
// 16 CTA 1 – Theo turns to the viewer: Comment "SLIDE"
S(28.87, 31.10, () => {
  const { sh, scene, rp } = stairwell(); const t = theo('grin'); t.g.position.set(-8, 24, 2); scene.add(t.g); const cr = crib(); cr.position.set(-3.5, 24, -2); scene.add(cr);
  return { ...sh, update(T) {
    rp.set(.15 + Math.sin(T * 10) * .05); idlePose(t, T, .3); t.armR.rotation.x = -1.7; t.armR.rotation.z = .2; cr.userData.cheer(T);
    const k = ease(seg(T, 28.87, 31.1)); look(sh.camera, lerp(-11, -7, k), 30, lerp(15, 13, k), -7, 29.5, 0, 0, T); sh.focus(-6, 24, 0);
    return { cta: { kind: 'comment', t0: 28.9, text: 'COMMENT "SLIDE"', sub: 'would you ride it?' }, popups: P(T, 28.89, 'COMMENT "SLIDE"!', '#ffd23a', .13, true), punch: 28.89 };
  } };
});
// 17 The stairs turn into a giant slide
S(31.10, 33.01, () => {
  const { sh, scene, rp } = stairwell(); const cr = crib(); cr.position.set(-2.5, 24, 0); scene.add(cr); const bu = burst(scene, 0xffd23a); const t = theo('shock'); t.g.position.set(-14, 24, 1); t.g.rotation.y = .6; scene.add(t.g);
  return { ...sh, update(T) {
    const k = easeOut(seg(T, 31.3, 32.5)); rp.set(k); cr.userData.cheer(T, 1); cr.rotation.z = Math.sin(T * 12) * .04; bu(T - 32.49, V(14, 20, 3), sh.camera, 2); idlePose(t, T); t.armL.rotation.z = -2.5; t.armR.rotation.z = 2.5;
    const c = ease(seg(T, 31.1, 33.01)); look(sh.camera, lerp(0, 6, c), lerp(31, 29, c), lerp(32, 36, c), 5, 20, 0, shake(T, 32.49, .3, .5), T); sh.focus(8, 16, 0);
    return { popups: P(T, 31.12, 'THE STAIRS...', '#ffffff', .13, true, 1.37).concat(P(T, 32.49, 'GIANT SLIDE!', '#ffd23a', .13, true)), punch: T > 32.45 ? 32.49 : 31.12 };
  } };
});
// 18 …and the crib with three babies goes flying!
S(33.01, 35.43, () => {
  const { sh, scene, rp } = stairwell({ k: 1 }); const cr = crib(); const h = rider(scene, cr, 0); const bu = burst(scene, 0xff8fe0);
  return { ...sh, update(T) {
    const u = seg(T, 33.3, 35.43); const x = lerp(-2, 64, easeIn(u)); h.position.set(x, rp.surf(x) + (T > 34.6 ? Math.sin(seg(T, 34.6, 35.43) * Math.PI) * 4 : 0), 0); h.rotation.z = T < 33.3 ? 0 : -SL; if (T < 33.3) h.position.set(-2.5, 24, 0); cr.rotation.x = T > 34.6 ? Math.sin(T * 10) * .2 : 0; cr.userData.cheer(T);
    bu(T - 33.83, V(h.position.x, h.position.y + 5, 3), sh.camera, .8);
    const p = h.position; look(sh.camera, p.x + 10, p.y + 6, 16, p.x + 2, p.y + 2, 0, .05, T); sh.focus(p.x, p.y, 0);
    return { popups: P(T, 33.03, 'WITH 3 BABIES!', '#ff8fe0', .13, true, 1.58).concat(P(T, 34.61, 'FLYING!', '#4fc3ff', .13, true)), punch: T > 34.55 ? 34.61 : 33.03, speed: T > 33.8 ? .5 : 0 };
  } };
});
// 19 Theo jumps after them!
S(35.43, 36.73, () => {
  const { sh, scene, rp } = stairwell({ k: 1 }); const t = theo('determined'); const h = new THREE.Group(); scene.add(h); h.add(t.g); t.g.rotation.y = HALF;
  return { ...sh, update(T) {
    const u = seg(T, 35.43, 36.73); const x = lerp(-8, 26, easeIn(u)); const air = Math.sin(seg(T, 35.43, 36.0) * Math.PI) * 4; h.position.set(x, (x < 0 ? 24 : rp.surf(x)) + air - (T > 35.9 ? 1.2 : 0), 0); h.rotation.z = T > 35.9 ? -SL : -.3 * seg(T, 35.43, 35.9);
    resetPose(t); t.hips.rotation.x = 1.2; t.armL.rotation.x = -2.9; t.armR.rotation.x = -2.9; t.legL.rotation.x = .3; t.legR.rotation.x = .1;
    look(sh.camera, x - 2, h.position.y + 6, 21, x + 3, h.position.y + 1.5, 0, .05, T); sh.focus(x, h.position.y, 0);
    return { popups: P(T, 35.45, 'THEO JUMPS!', '#4fe0d0', .13, true), punch: 35.45, speed: .4 };
  } };
});
// 20 Floor thirty… floor twenty…
S(36.73, 38.54, () => {
  const { sh, scene } = hospitalInt({ room: false }); const G = chute(scene); const t = theo('determined'); t.g.rotation.y = HALF; G.add(t.g); const cr = crib(); G.add(cr);
  return { ...sh, update(T) {
    const d = 84 + (T - 36.73) * 92; slider(G, t.g, d - 4, -1.05); sit(t, T); t.armL.rotation.x = -1.6; t.armR.rotation.x = -1.6; slider(G, cr, d + 7); cr.userData.cheer(T);
    camG(sh, G, [d - 5, 7, 13], [d + 2, 2.5, 0], .06, T);
    return { popups: P(T, 36.75, 'FLOOR 30...', '#ffffff', .13, true, .95).concat(P(T, 37.7, 'FLOOR 20...', '#ffd23a', .13, true)), punch: T > 37.65 ? 37.7 : 36.75, speed: .7 };
  } };
});
// 21 …they spin through the laundry room
S(38.54, 39.97, () => {
  const sh = makeShell({ sky: 0xe8f6ff, fog: null, sun: 1.5, hemi: 1.15, shadowSize: 30 }); const { scene } = sh; const G = chute(scene, { walls: false, col: 0xffd23a });
  box(G, 500, .3, 30, 0xcfd8dc, 220, -.4, -18, .05); box(G, 500, 40, 1, 0xbfe3ff, 220, 12, -24, .05);
  for (let i = 0; i < 30; i++) { const x = i * 9; box(G, 6, 6, 5, 0xf4f4f4, x, 3, -19, .3); const dr = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, .3, 24), M(0x6fb8ff, { roughness: .1 })); dr.rotation.x = HALF; dr.position.set(x, 3, -16.4); G.add(dr); }
  const ls = sign('LAUNDRY', 10, 2.8, '#2f7bd8', '#ffffff'); ls.position.set(150, 14, -23.4); G.add(ls);
  const sheets = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshStandardMaterial({ color: [0xffffff, 0xffafcc, 0x8ecae6][i % 3], side: THREE.DoubleSide })); G.add(m); sheets.push(m); }
  const t = theo('shock'); t.g.rotation.y = HALF; G.add(t.g); const cr = crib(); G.add(cr);
  return { ...sh, update(T) {
    const d = 120 + (T - 38.54) * 30; slider(G, cr, d + 6); cr.rotation.y = (T - 38.54) * 7; cr.userData.cheer(T); slider(G, t.g, d - 3, -1.05); t.g.rotation.y = HALF + (T - 38.54) * 6; sit(t, T); t.armL.rotation.z = -2.4; t.armR.rotation.z = 2.4;
    sheets.forEach((m, i) => { const ph = T * 2 + i; m.position.set(d - 6 + i * 2.4 + Math.sin(ph) * 2, 4 + Math.sin(ph * 1.3) * 2 + i % 3, Math.cos(ph) * 4); m.rotation.set(ph, ph * .7, ph * .3); });
    camG(sh, G, [d + 13, 6, 13], [d + 1.5, 2.5, 0], .08, T);
    return { popups: P(T, 38.56, 'SPIN!', '#ffffff', .13, true, .85).concat(P(T, 39.42, 'LAUNDRY ROOM!', '#4fc3ff', .13, true)), punch: T > 39.38 ? 39.42 : 38.56, speed: .4 };
  } };
});
// 22 …and bounce over a sleeping doctor!
S(39.97, 41.74, () => {
  const { sh, scene } = hospitalInt({ room: false }); const G = chute(scene); const t = theo('grin'); t.g.rotation.y = HALF; G.add(t.g); const cr = crib(); G.add(cr);
  const gx = 260; const gur = new THREE.Group(); gur.position.set(gx, .25, 0); G.add(gur); box(gur, 7, .5, 3, 0xffffff, 0, 2.2, 0, .1); [-3, 3].forEach(x => [-1.2, 1.2].forEach(z => box(gur, .2, 2, .2, 0x9aa0a8, x, 1.1, z, .02))); const dc = doctor(); dc.g.rotation.set(-HALF, 0, HALF); dc.g.position.set(-2.8, 3.1, 0); dc.g.rotation.order = 'YXZ'; dc.g.rotation.set(-HALF, -HALF, 0); dc.g.position.set(2.8, 2.9, 0); gur.add(dc.g);
  const z = bubble('Zzz...', '#ffffff', '#2f7bd8', 3, 1.4); scene.add(z); const bu = burst(scene, 0xffd23a);
  return { ...sh, update(T) {
    const dC = gx - 22 + (T - 39.97) * 26; const jc = Math.sin(seg(T, 40.1, 40.9) * Math.PI); slider(G, cr, dC); cr.position.y = .25 + jc * 6; cr.rotation.z = -jc * .3; cr.userData.cheer(T);
    const dT = dC - 9; const jt = Math.sin(seg(T, 40.75, 41.55) * Math.PI); slider(G, t.g, dT, -1.05 + jt * 6); sit(t, T); t.armL.rotation.z = -2.5; t.armR.rotation.z = 2.5;
    resetPose(dc); dc.head.rotation.y = Math.sin(T * 2) * .1; const zp = WP(G, gx - 1, 7 + Math.sin(T * 3) * .3, 1); z.position.copy(zp); billboard(z, sh.camera);
    const p = WP(G, gx, 3, 0); bu(T - 40.17, WP(G, gx - 2, 4, 2), sh.camera, .8);
    camG(sh, G, [gx + 10, 6, 15], [lerp(gx - 10, gx + 2, seg(T, 39.97, 41.74)), 4, 0], shake(T, 40.17, .2, .4), T);
    return { popups: P(T, 40.0, 'BOING!', '#ffd23a', .13, true, .73).concat(P(T, 40.73, 'SLEEPING DOCTOR!', '#ffffff', .13, true)), punch: T > 40.7 ? 40.73 : 40.0 };
  } };
});
// lobby: flat floor at y=0 running along -z toward glass doors at z=-60
function lobby(o = {}) {
  const { sh, scene } = hospitalInt({ w: 40, d: 140, h: 20, wall: 0xd6f0ec }); const gd = glassDoors(scene, 0, 4, -69.5, 14, 8);
  const desk = box(scene, 10, 3, 3, 0xf2c230, -12, 1.5, -20, .2); const rs = sign('RECEPTION', 7, 1.6, '#2f7bd8', '#ffffff'); rs.position.set(-12, 8, -21); scene.add(rs);
  for (let i = 0; i < 6; i++) { box(scene, 3, 1.4, 2, 0x8ecae6, 14, .7, 10 - i * 14, .2); tree(scene, -16, 20 - i * 18, 0x3f9f4a, .5); }
  return { sh, scene, gd };
}
// 23 The crib is racing for the front door…
S(41.74, 43.66, () => {
  const { sh, scene } = lobby(); const cr = crib(); cr.rotation.y = HALF; scene.add(cr); const t = theo('determined'); t.g.rotation.y = Math.PI; scene.add(t.g);
  return { ...sh, update(T) {
    const z = 30 - (T - 41.74) * 26; cr.position.set(0, 0, z - 10); cr.rotation.z = Math.sin(T * 9) * .04; cr.userData.cheer(T); t.g.position.set(1, -1.3, z + 2); sit(t, T); t.armL.rotation.x = -1.6; t.armR.rotation.x = -1.6;
    look(sh.camera, 7, 9, z + 14, 0, 2, z - 14, .06, T); sh.focus(0, 0, z - 10);
    return { popups: P(T, 41.76, 'RACING...', '#ffffff', .13, true, 1.25).concat(P(T, 43.03, 'THE FRONT DOOR!', '#2fbf5a', .13, true)), punch: T > 43.0 ? 43.03 : 41.76, speed: .45 };
  } };
});
// hospital entrance (exterior night): doors at z=-12, truck parked at z=0
function entrance(o = {}) {
  const { sh, scene, crowd } = town({ seed: o.seed ?? 24, gap: true, gapW: 40, sky: 0x1e2a5e, crowd: o.crowd ?? 0, cx0: -24, cx1: 24, cz: 14, cry: Math.PI });
  hospitalExt(scene, 0, -24, 70); const gd = glassDoors(scene, 0, 4, -12.9, 10, 8); const tr = fireTruck(scene, 0, 0, 0, true);
  const ffs = [0, 1, 2].map(i => { const f = firefighter(i); f.g.position.set(-9 + i * 9, 0, 5); scene.add(f.g); return f; }); if (o.ff === false) ffs.forEach(f => f.g.visible = false);
  return { sh, scene, gd, tr, ffs, crowd };
}
// 24 …and a fire truck is parked outside!
S(43.66, 45.56, () => {
  const { sh, scene, tr, ffs } = entrance();
  return { ...sh, update(T) {
    ffs.forEach((f, i) => { idlePose(f, T + i); f.g.rotation.y = i === 1 ? .3 : -.3; }); tr.userData.light.material.emissiveIntensity = Math.sin(T * 12) > 0 ? 2 : .3;
    const k = ease(seg(T, 43.66, 45.56)); look(sh.camera, lerp(-22, 16, k), lerp(8, 10, k), lerp(24, 26, k), 0, 4, -2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 43.68, 'BUT OUTSIDE...', '#ffffff', .13, true, .4).concat(P(T, 44.08, 'A FIRE TRUCK!', '#ff2d55', .13, true)), punch: T > 44.0 ? 44.08 : 43.68 };
  } };
});
// 25 CTA 2 – Theo belly-slides toward camera: Follow now!
S(45.56, 48.0, () => {
  const { sh, scene } = lobby(); const t = theo('grin'); scene.add(t.g); const cr = crib(); cr.rotation.y = HALF; scene.add(cr);
  return { ...sh, update(T) {
    const z = 20 - (T - 45.56) * 18; t.g.position.set(0, .6, z); t.g.rotation.y = Math.PI; resetPose(t); t.hips.rotation.x = 1.45; t.armL.rotation.x = -2.9; t.armR.rotation.x = -.4; t.armR.rotation.z = 1.1; t.head.rotation.x = -.9; t.head.rotation.y = Math.PI * .0;
    cr.position.set(1, 0, z - 14); cr.userData.cheer(T);
    look(sh.camera, -3, 4, z - 9, 0, 2.5, z, .04, T); sh.focus(0, 0, z);
    return { cta: { kind: 'follow', t0: 45.6, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }, popups: P(T, 45.58, 'FOLLOW NOW!', '#ff2d55', .13, true), punch: 45.58, speed: .3 };
  } };
});
// 26 Theo dives, grabs the crib… – slow-motion side view
S(48.0, 49.63, () => {
  const { sh, scene } = lobby(); const t = theo('determined'); scene.add(t.g); const cr = crib(); cr.rotation.y = HALF; scene.add(cr); const bu = burst(scene, 0xffd23a);
  return { ...sh, update(T) {
    const s = T < 48.45 ? 16 : T < 49.1 ? 4 : 18; const z = -20 - (T - 48) * 10; cr.position.set(0, 0, z - 6); cr.userData.cheer(T, 0); cr.userData.babies.forEach((b, i) => b.setFace('shock'));
    const k = seg(T, 48.3, 48.8); t.g.position.set(0, lerp(0, 2.5, Math.sin(k * Math.PI * .7)), lerp(z + 4, z - 1.5, k)); t.g.rotation.y = Math.PI; resetPose(t); t.hips.rotation.x = lerp(0, 1.5, k); t.armL.rotation.x = -2.9; t.armR.rotation.x = -2.9; t.setFace(T > 48.77 ? 'grin' : 'determined');
    bu(T - 48.77, V(0, 4, z - 3.5), sh.camera, .7);
    look(sh.camera, 13, 5.5, z - 3, 0, 4, z - 3, shake(T, 48.77, .2, .4), T); sh.focus(0, 0, z);
    return { popups: P(T, 48.02, 'DIVE!', '#4fc3ff', .13, true, .75).concat(P(T, 48.77, 'GRAB!', '#ffd23a', .13, true)), punch: T > 48.72 ? 48.77 : 48.02, vignette: .2 };
  } };
});
// 27 …they shoot out the door! – glass explodes outward
S(49.63, 50.78, () => {
  const { sh, scene, gd } = entrance({ ff: false }); const cr = crib(); cr.rotation.y = HALF; scene.add(cr); const t = theo('grin'); scene.add(t.g); const ds = dustSystem(scene, 16, 0xbfe9ff);
  return { ...sh, update(T) {
    gd(T - 49.81); const u = seg(T, 49.63, 50.78); const z = lerp(-18, 0, u); const y = Math.sin(u * Math.PI) * 5; cr.position.set(0, y, z); cr.rotation.x = -u * .5; cr.userData.cheer(T); t.g.position.set(0, y + .5, z - 4); t.g.rotation.y = 0; resetPose(t); t.hips.rotation.x = 1.4; t.armL.rotation.x = -2.9; t.armR.rotation.x = -2.9;
    look(sh.camera, 14, 6, 14, 0, 5, -8, shake(T, 49.81, .5, .6), T); sh.focus(0, 0, -6);
    return { popups: P(T, 49.83, 'OUT THE DOOR!', '#ffffff', .13, true), punch: 49.83 };
  } };
});
// 28 …right onto the fire truck's trampoline!
S(50.78, 52.85, () => {
  const { sh, scene, tr, ffs } = entrance(); const cr = crib(); cr.rotation.y = HALF; scene.add(cr); const t = theo('grin'); scene.add(t.g); const bu = burst(scene, 0xff8fe0);
  return { ...sh, update(T) {
    const top = 5.2; let y; if (T < 51.5) { const u = seg(T, 50.78, 51.5); y = lerp(9, top, u * u); cr.position.z = lerp(-6, 0, u); } else { const b = (T - 51.5); y = top + Math.abs(Math.sin(b * 2.4)) * 13 * Math.exp(-b * .35); cr.position.z = 0; }
    cr.position.set(-.5, y, cr.position.z); cr.rotation.y = HALF + (T - 50.78) * 1.2; cr.userData.cheer(T); t.g.position.set(-.5, y + 2.6, cr.position.z); resetPose(t); cheerPose(t, T); t.g.rotation.y = (T - 50.78) * 1.2;
    const sq = Math.max(0, 1 - Math.abs(T - 51.5) * 6); if (tr.userData.mat) tr.userData.mat.position.y = -sq * .8;
    bu(T - 51.5, V(-.5, 6.5, 3), sh.camera, 1.4); ffs.forEach((f, i) => { cheerPose(f, T + i); f.setFace('grin'); });
    look(sh.camera, lerp(18, 12, seg(T, 50.78, 52.85)), 7, 24, 0, y * .6 + 4, 0, shake(T, 51.5, .4, .5), T); sh.focus(0, 0, 0);
    return { popups: P(T, 50.8, 'RIGHT ONTO...', '#ffffff', .13, true, .92).concat(P(T, 51.72, 'TRAMPOLINE!', '#ffd23a', .13, true)), punch: T > 51.68 ? 51.72 : 50.8 };
  } };
});
// 29 Everybody cheers!
S(52.85, 53.77, () => {
  const { sh, scene, tr, ffs, crowd } = entrance({ crowd: 10 }); const cr = crib(); cr.rotation.y = HALF; cr.position.set(-.5, 5.2, 0); scene.add(cr); const t = theo('grin'); t.g.position.set(3, 5.2, 0); t.g.scale.setScalar(.9); scene.add(t.g); const cf = confettiSystem(scene, 60, V(0, 14, 2));
  return { ...sh, update(T) {
    cr.userData.cheer(T); cheerPose(t, T); ffs.forEach((f, i) => { cheerPose(f, T + i); f.setFace('grin'); }); crowd(T, 1); cf(T - 52.87);
    look(sh.camera, lerp(-6, 4, seg(T, 52.85, 53.77)), 9, 28, 0, 6, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 52.87, 'EVERYBODY CHEERS!', '#ffd23a', .13, true), punch: 52.87 };
  } };
});
// 30 But wait… why are the babies laughing? – close on the giggling babies
S(53.77, 56.21, () => {
  const { sh, scene, tr } = entrance({ ff: false }); const cr = crib(); cr.position.set(-.5, 5.2, 0); scene.add(cr);
  return { ...sh, update(T) {
    cr.userData.babies.forEach((b, i) => { sit(b, T); b.hips.position.y = 2 + Math.abs(Math.sin(T * 9 + i)) * .5; b.armL.rotation.x = -1.2; b.armR.rotation.x = -1.2; b.head.rotation.z = Math.sin(T * 10 + i) * .25; b.setFace(T > 54.6 ? 'grin' : 'happy'); });
    const k = easeOut(seg(T, 53.77, 56.21)); look(sh.camera, lerp(-2, 1, k), 9.6, lerp(12, 8, k), -.5, 7.9, 0, 0, T); sh.focus(0, 5, 0);
    return { popups: P(T, 53.79, 'BUT WAIT...', '#ffffff', .13, true, .82).concat(P(T, 54.61, 'WHY ARE THEY LAUGHING?', '#ff8fe0', .13, true)), punch: T > 54.58 ? 54.61 : 53.79, vignette: .45 };
  } };
});
// 31 Under the crib… – Theo kneels and pulls out a rolled plan
S(56.21, 58.16, () => {
  const { sh, scene } = entrance({ ff: false, seed: 31 }); const cr = crib(); cr.rotation.y = HALF; cr.position.set(-6, 0, 8); scene.add(cr); const t = theo('shock'); t.g.position.set(-2, 0, 8); t.g.rotation.y = -HALF; scene.add(t.g);
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 3, 14), M(0x3a7bd5)); roll.rotation.z = HALF; t.armR.add(roll); roll.position.set(0, -2, .3);
  return { ...sh, update(T) {
    resetPose(t); const kn = 1; t.hips.position.y = 1.0; t.legL.rotation.x = -1.4; t.legR.rotation.x = .2; t.hips.rotation.x = .5 * (1 - seg(T, 57.3, 57.7)); t.armR.rotation.x = lerp(-1.0, -2.6, easeOut(seg(T, 57.2, 57.7))); roll.visible = T > 57.2; cr.userData.cheer(T, 0);
    const k = ease(seg(T, 56.21, 58.16)); look(sh.camera, lerp(-3, 2, k), 4, lerp(22, 19, k), -4, 2.5, 8, 0, T); sh.focus(-4, 0, 8);
    return { popups: P(T, 56.23, 'UNDER THE CRIB...', '#ffffff', .13, true), punch: 56.23, vignette: .35 };
  } };
});
// 32 …tiny blueprints and a tiny toolbox
S(58.16, 60.23, () => {
  const sh = makeShell({ sky: 0x1e2a5e, fog: null, sun: 1.6, hemi: 1.1 }); const { scene } = sh; const gnd = box(scene, 60, 1, 60, 0x5a5f6a, 0, -.5, 0, .05);
  const bp = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshStandardMaterial({ map: blueprintTex('slide'), roughness: .8 })); bp.rotation.x = -HALF + .25; bp.position.set(-1.5, .8, 0); scene.add(bp);
  const tb = toolbox(scene); tb.position.set(5.2, 0, 1.2); tb.scale.setScalar(.6); const sp = sparks(scene, 20, [0xffd23a, 0xffffff]);
  return { ...sh, update(T) {
    tb.scale.setScalar(T > 59.04 ? .6 + Math.max(0, .25 - (T - 59.04)) : .6);
    const k = easeOut(seg(T, 58.16, 60.23)); const tx = T > 59.0 ? lerp(-1.5, 4.5, ease(seg(T, 59.0, 59.4))) : -1.5; look(sh.camera, tx - 1, lerp(11, 8, k), lerp(7, 6, k), tx, 0, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 58.18, 'TINY BLUEPRINTS!', '#4fc3ff', .13, true, .86).concat(P(T, 59.04, 'TINY TOOLBOX!', '#ff2d55', .13, true)), punch: T > 59.0 ? 59.04 : 58.18 };
  } };
});
// 33 The babies built the slides… – flashback: hard-hat babies hammering the stairs
S(60.23, 61.68, () => {
  const { sh, scene, rp } = stairwell({ k: .6 }); const bs = [0, 1, 2].map(i => { const b = baby(i, true); b.g.scale.setScalar(.55); scene.add(b.g); const hm = hammer(b.armR); hm.position.set(0, -1.8, .4); hm.rotation.x = HALF; return b; });
  const ss = sign('BABY BUILDERS CO.', 12, 2.6, '#ffd23a', '#1a1a1a'); ss.position.set(10, 33, -7.4); scene.add(ss); const sp = sparks(scene, 30, [0xffd23a, 0xffffff, 0xff8fe0]);
  return { ...sh, update(T) {
    bs.forEach((b, i) => { const x = 4 + i * 5; b.g.position.set(x, rp.surf(x), 1); resetPose(b); b.hips.position.y = 2; b.armR.rotation.x = -1.4 - Math.abs(Math.sin(T * 9 + i)) * 1.3; b.g.rotation.y = .3; b.setFace('grin'); });
    sp((T - 60.25) % .5, V(9, rp.surf(9) + .5, 2));
    const k = ease(seg(T, 60.23, 61.68)); look(sh.camera, lerp(5, 13, k), lerp(26, 24, k), 25, 9, rp.surf(9) + 1.2, 0, 0, T); sh.focus(9, 18, 0);
    return { popups: P(T, 60.35, 'THE BABIES BUILT IT!', '#ffd23a', .13, true), punch: 60.35, vignette: .2 };
  } };
});
// 34 …and tomorrow, they want a rollercoaster! – glowing coaster loops rise around the hospital
S(61.68, 63.79, () => {
  const { sh, scene } = town({ seed: 34, gap: true, gapW: 30, sky: 0x1b2450 }); hospitalExt(scene, 0, -30, 70);
  const loops = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(14 + i * 4, .7, 10, 60), new THREE.MeshStandardMaterial({ color: [0xff5fa2, 0xffd23a, 0x4fc3ff][i], emissive: [0xff2d8a, 0xffb000, 0x2090ff][i], emissiveIntensity: 1.2 })); m.position.set(0, 42 + i * 5, -6 - i * 2); m.rotation.set(.35 - i * .15, .2 * i, 0); scene.add(m); return m; });
  const cr = crib(true); cr.position.set(0, 72.4, -26); scene.add(cr); cr.scale.setScalar(1.6);
  return { ...sh, update(T) {
    loops.forEach((m, i) => { const k = easeOut(seg(T, 62.0 + i * .3, 62.9 + i * .3)); m.scale.setScalar(Math.max(.01, k)); m.rotation.z = T * 1.2 + i; }); cr.userData.cheer(T);
    const k = ease(seg(T, 61.68, 63.79)); look(sh.camera, lerp(18, -12, k), lerp(36, 50, k), lerp(80, 70, k), 0, lerp(46, 62, k), -20, 0, T); sh.focus(0, 50, -20);
    return { popups: P(T, 61.79, 'TOMORROW...', '#ffffff', .13, true, 1.03).concat(P(T, 62.82, 'A ROLLERCOASTER!', '#ff8fe0', .13, true)), punch: T > 62.8 ? 62.82 : 61.79 };
  } };
});
// 35 Who should stop these babies? – exhausted Theo to camera, babies partying behind
S(63.79, 65.18, () => {
  const { sh, scene } = entrance({ ff: false, seed: 35 }); const t = theo('tired'); t.g.position.set(0, 0, 10); scene.add(t.g); const cr = crib(true); cr.position.set(-.5, 5.2, 0); scene.add(cr);
  return { ...sh, update(T) {
    idlePose(t, T, .3); t.armR.rotation.x = -1.4; t.armR.rotation.y = -.8; t.head.rotation.z = Math.sin(T * 2) * .1; cr.userData.cheer(T);
    const k = ease(seg(T, 63.79, 65.18)); look(sh.camera, lerp(-2, 2, k), 6.5, lerp(22, 19, k), 0, 6, 6, 0, T); sh.focus(0, 0, 6);
    return { popups: P(T, 63.81, 'WHO STOPS THEM?', '#ffd23a', .13, true), punch: 63.81 };
  } };
});
// 36 end – hospital at night, slides out of windows, everybody cheering, end card
S(65.18, 68.0, () => {
  const { sh, scene, tr, ffs, crowd } = entrance({ crowd: 12, seed: 36 }); const t = theo('grin'); t.g.position.set(6, 0, 9); scene.add(t.g); const cr = crib(true); cr.position.set(-.5, 5.2, 0); scene.add(cr); const cf = confettiSystem(scene, 50, V(0, 14, 4));
  return { ...sh, update(T) {
    cheerPose(t, T); cr.userData.cheer(T); ffs.forEach((f, i) => { cheerPose(f, T * .7 + i); f.setFace('grin'); }); crowd(T, 1); cf((T - 65.2) % 2.2);
    const k = ease(seg(T, 65.18, 68.0)); look(sh.camera, lerp(-8, 8, k), lerp(9, 12, k), lerp(30, 34, k), 0, 9, -2, 0, T); sh.focus(0, 0, 0);
    return { endcard: T - 65.4, popups: P(T, 65.2, 'FOLLOW FOR PART 2!', '#ffd23a', .3, false, 1.0), punch: 65.2 };
  } };
});
