// RC65 – In a town where every time you yawn, the whole town falls asleep for one minute (mailman naps on his bike, chef snores into the soup, firemen sleep on their ladder; yawning is forbidden; bus driver Ruby didn't sleep all night – heavy eyes – YAWN – the whole city drops; cars roll without drivers, a runaway ice-cream truck, a piano slips off a crane; Ruby has sixty seconds: brake on the ice-cream truck, climbs the crane and stops the piano one inch above a stroller, pushes sleeping cars off the train tracks; everyone wakes up, nobody knows – twist: a giant yawn machine in the alarm clock factory makes everyone yawn on purpose to sell alarm clocks). Timed to rc65/words.json (voice atempo 1.2)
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
const GLASS = () => M(0x9fd2ff, { transparent: true, opacity: .28, roughness: .1 });
const PURPLE = 0xb98cff;

// ---------- characters ----------
function ruby(f = 'happy') {
  const c = makeChar({ skin: SKINS.brown, shirt: 0x2fa3a8, pants: 0x23314d, hair: 'long', hairColor: 0x111111, face: f, shoes: 0x2b2b2b, tie: 0xf2c230 });
  box(c.head, 1.46, .42, 1.46, 0x1b2a6b, 0, 1.52, 0, .12); box(c.head, 1.3, .12, .6, 0x1b2a6b, 0, 1.33, .86, .05); box(c.head, .4, .28, .08, 0xf2c230, 0, 1.55, .74, .03);
  box(c.hips, .5, .3, .1, 0xf2c230, .5, 1.55, .53, .03);
  return c;
}
function townie(f = 'happy', i = 0, extra = {}) { return makeChar({ skin: Object.values(SKINS)[i % 5], shirt: COLS[(i * 3) % 8], pants: [0x23314d, 0x2b2b2b, 0x6d4c41, 0x3b5bdb][i % 4], hair: ['side', 'curly', 'long', 'spiky', 'default', 'bun'][i % 6], hairColor: [0x2a1d14, 0x111111, 0x8a4b20, 0xf2c26b][i % 4], face: f, ...extra }); }
function kid(f = 'grin', i = 0, s = .65) { const c = townie(f, i + 2); c.g.scale.setScalar(s); return c; }
function mailman(f = 'sleep') { const c = makeChar({ skin: SKINS.light, shirt: 0x2f7bd8, pants: 0x23314d, hair: 'cap', capColor: 0x1b2a6b, face: f, shoes: 0x8a5a35, mustache: true }); box(c.hips, .5, 1.4, 1.5, 0x8a5a35, -1.35, .5, 0, .15); return c; }
function chef(f = 'sleep') { const c = makeChar({ skin: SKINS.tan, shirt: 0xffffff, pants: 0x2b2b2b, hair: 'bald', face: f, shoes: 0x2b2b2b, mustache: true }); box(c.head, 1.3, .3, 1.3, 0xffffff, 0, 1.4, 0, .1); const t = new THREE.Mesh(new THREE.CylinderGeometry(.85, .65, 1.1, 14), M(0xffffff)); t.position.y = 2.05; c.head.add(t); box(c.hips, 1.9, 1.6, .1, 0xf0f0f0, 0, .6, .55, .04); return c; }
function fireman(f = 'sleep', i = 0) { const c = makeChar({ skin: Object.values(SKINS)[(i + 1) % 5], shirt: 0xf2c230, pants: 0x2b2b2b, hair: 'cap', capColor: 0xd6332f, face: f, shoes: 0x111111 }); box(c.hips, 2.06, .25, 1.06, 0xdddddd, 0, .9, 0, .05); box(c.hips, 2.06, .25, 1.06, 0xdddddd, 0, 1.5, 0, .05); return c; }
function boss(f = 'grin') { const c = makeChar({ skin: SKINS.pale, shirt: 0x555b66, pants: 0x2b2b2b, hair: 'tophat', face: f, mustache: true, tie: 0xd6332f }); return c; }

// yawn face (closed eyes + huge open mouth)
let _yawn = null;
function yawnMat() {
  if (_yawn) return _yawn;
  const t = canvasTex(256, 256, g => { g.clearRect(0, 0, 256, 256); g.strokeStyle = '#1b1b1b'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.arc(88, 100, 18, 1.15 * PI, 1.85 * PI); g.stroke(); g.beginPath(); g.arc(168, 100, 18, 1.15 * PI, 1.85 * PI); g.stroke();
    g.fillStyle = '#1b1b1b'; g.beginPath(); g.ellipse(128, 172, 34, 48, 0, 0, 7); g.fill(); g.fillStyle = '#e8506a'; g.beginPath(); g.ellipse(128, 198, 20, 14, 0, 0, 7); g.fill();
    g.fillStyle = '#7fd0ff'; g.beginPath(); g.moveTo(54, 118); g.quadraticCurveTo(44, 140, 54, 146); g.quadraticCurveTo(64, 140, 54, 118); g.fill(); });
  _yawn = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }); return _yawn;
}
function yawnFace(c) { c.faceMesh.material = yawnMat(); }

// poses
function sitPose(c) { resetPose(c); c.legL.rotation.x = -HALF; c.legR.rotation.x = -HALF; }
function lie(c, T = 0, ry = 0, y = .55) { resetPose(c); c.g.rotation.order = 'YXZ'; c.g.rotation.set(-HALF, ry, 0); c.g.position.y = y; c.armL.rotation.z = -.25; c.armR.rotation.z = .25; c.hips.position.y = 2 + Math.sin(T * 2.2) * .06; c.setFace('sleep'); }
function stand(c) { c.g.rotation.order = 'XYZ'; c.g.rotation.x = 0; c.g.rotation.z = 0; c.g.position.y = 0; }
function yawnPose(c, T, k = 1) { idlePose(c, T, .3); c.armL.rotation.z = -2.5 * k; c.armR.rotation.z = 2.5 * k; c.armL.rotation.x = -.3 * k; c.armR.rotation.x = -.3 * k; c.head.rotation.x = -.35 * k; c.hips.rotation.x = -.08 * k; }
function dozePose(c, T, k = 1) { idlePose(c, T, .2); c.head.rotation.x = (.35 + Math.sin(T * 3) * .08) * k; c.head.rotation.z = .2 * k; c.armL.rotation.z = -.05; c.armR.rotation.z = .05; }
function pointPose(c, T) { idlePose(c, T, .3); c.armR.rotation.x = -1.55 + Math.sin(T * 10) * .06; }
function shrugPose(c, T) { idlePose(c, T, .3); const s = Math.abs(Math.sin(T * 4)); c.armL.rotation.z = -.9 - s * .2; c.armR.rotation.z = .9 + s * .2; c.armL.rotation.x = -.6; c.armR.rotation.x = -.6; }
function pushPose(c, T) { runPose(c, T * 9, .7); c.armL.rotation.x = c.armR.rotation.x = -1.5; c.hips.rotation.x = .45; }
function climbPose(c, T) { resetPose(c); const s = Math.sin(T * 10); c.armL.rotation.x = -2.6 + s * .4; c.armR.rotation.x = -2.6 - s * .4; c.legL.rotation.x = -.6 + s * .5; c.legR.rotation.x = -.6 - s * .5; }
function holdPose(c, T) { idlePose(c, T, .2); c.armL.rotation.x = c.armR.rotation.x = -2.3; c.armL.rotation.z = .25; c.armR.rotation.z = -.25; c.legL.rotation.x = .3; c.legR.rotation.x = -.3; c.hips.rotation.x = -.15; }
function wavePose(c, T) { idlePose(c, T, .3); c.armR.rotation.z = 2.6 + Math.sin(T * 10) * .3; }
function driverPose(c, T) { sitPose(c); c.hips.position.y = 2.3; c.armL.rotation.x = -1.2; c.armR.rotation.x = -1.2; c.armL.rotation.z = .2; c.armR.rotation.z = -.2; }

// ---------- props / FX ----------
function zzz(scene, n = 1) { const tex = canvasTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.font = `700 110px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#1b2a6b'; g.strokeText('Z', 64, 66); g.fillStyle = '#ffffff'; g.fillText('Z', 64, 66); });
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }); const sets = []; for (let k = 0; k < n; k++) sets.push([0, 1, 2].map(() => { const s = new THREE.Sprite(mat.clone()); scene.add(s); return s; }));
  return (T, pts, sc = 1, on = true) => sets.forEach((zs, k) => { const p = pts[k]; zs.forEach((s, i) => { s.visible = on && !!p; if (!p) return; const u = (T * .7 + i / 3 + k * .13) % 1; s.position.set(p.x + u * 1.5 * sc + Math.sin(u * 6) * .3, p.y + u * 2.5 * sc, p.z); s.scale.setScalar((.4 + u * .9) * sc); s.material.opacity = 1 - u * .6; }); }); }
function ringFX(scene, col = PURPLE) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .35, 8, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .85, fog: false })); m.rotation.x = HALF; scene.add(m); m.visible = false; return (r, x, y, z, op = .85) => { m.visible = r > 0; m.position.set(x, y, z); m.scale.set(r, r, 1 + r * .02); m.material.opacity = op; }; }
function puffs(scene, n = 24, col = PURPLE) { const r = rng(n * 5); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .55, emissive: col, emissiveIntensity: .35, flatShading: true })); scene.add(m); ps.push({ m, a: r() * 6.28, sp: .5 + r(), ph: r(), up: (r() - .5) }); } return (T, o, dir, len = 10, spread = 2, s = 1, on = true) => ps.forEach(p => { p.m.visible = on; if (!on) return; const u = (p.ph + T * p.sp * .6) % 1; p.m.position.copy(o).addScaledVector(dir, u * len).add(V(Math.cos(p.a) * spread * u, p.up * spread * u + u * 1.5, Math.sin(p.a) * spread * u)); p.m.scale.setScalar(s * (.5 + u * 1.6)); p.m.material.opacity = .6 * (1 - u * .8); }); }
function sparks(scene, n = 20) { const r = rng(n); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.15, .15, .15), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffe14d : 0xff8a2a })); scene.add(m); ps.push({ m, v: V((r() - .5) * 6, 2 + r() * 5, (r() - .5) * 6) }); } return (t, o) => ps.forEach(({ m, v }) => { m.visible = t > 0 && t < .8; m.position.set(o.x + v.x * t, o.y + v.y * t - 9 * t * t, o.z + v.z * t); }); }
function stopwatch(parent, r = .8) {
  const g = new THREE.Group(); parent.add(g); const t = canvasTex(128, 128, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.fillRect(64 + Math.sin(a) * 48 - 3, 64 - Math.cos(a) * 48 - 6, 6, 12); } });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.15, r * 1.15, r * .4, 32), M(0xe8322c)); body.rotation.x = HALF; g.add(body);
  const f = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 })); f.position.z = r * .21; g.add(f);
  box(g, r * .35, r * .4, r * .35, 0xd8dde6, 0, r * 1.35, 0, .05); box(g, r * .6, r * .2, r * .3, 0xd8dde6, 0, r * 1.6, 0, .05); const hand = new THREE.Group(); hand.position.z = r * .25; g.add(hand); box(hand, r * .08, r * .8, .03, 0xd6332f, 0, r * .38, 0, .01);
  g.userData.set = (k) => { hand.rotation.z = -k * PI * 2; }; return g;
}
function piano(parent) { const g = new THREE.Group(); parent.add(g); const bk = M(0x7a4226, { roughness: .35, metalness: .05 });
  box(g, 6, 3.6, 2.2, bk, 0, 1.8 + .8, 0, .15); box(g, 6, .35, 1.4, bk, 0, 2.1, 1.6, .05); box(g, 5.6, .16, 1.0, 0xffffff, 0, 2.33, 1.7, .03); for (let i = 0; i < 14; i++) box(g, .18, .14, .6, 0x111111, -2.6 + i * .4, 2.45, 1.5, .02);
  [-2.7, 2.7].forEach(x => { box(g, .35, .8, .35, bk, x, .4, 1.9, .05); box(g, .35, .8, 2.2, bk, x, .4, 0, .05); }); box(g, 1.4, .3, .5, 0xffd23a, 0, 4.6, 0, .08);
  return g; }
function stroller(parent) {
  const g = new THREE.Group(); parent.add(g);
  box(g, 5, 2.4, 3.4, 0x8ecae6, 0, 2.7, 0, .5); box(g, 5.1, .3, 3.5, 0xffffff, 0, 3.9, 0, .1);
  const hood = box(g, 2.2, 2.4, 3.5, 0xff8fab, -1.6, 4.6, 0, .6); hood.rotation.z = .3;
  box(g, .2, 2.6, .2, 0x333333, -2.9, 4.6, -1.3, .05); box(g, .2, 2.6, .2, 0x333333, -2.9, 4.6, 1.3, .05); box(g, .25, .25, 3, 0x333333, -3.3, 5.9, 0, .05);
  [[-1.8, 1.6], [1.8, 1.6], [-1.8, -1.6], [1.8, -1.6]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.TorusGeometry(.6, .18, 8, 18), M(0x222222)); w.position.set(x, .78, z); g.add(w); w.castShadow = true; });
  const b = kid('sleep', 1, .45); g.add(b.g); b.g.position.set(.6, 3.0, 0); b.g.rotation.y = HALF; sitPose(b); b.head.rotation.x = .2;
  return { g, b };
}
// crane: tower at (x,z), jib along +x at height H, rope tip at x + L
function crane(scene, x, z, H = 30, L = 22) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const Y = 0xf2c230;
  [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([a, b]) => box(g, .35, H, .35, Y, a, H / 2, b, .05));
  for (let y = 2; y < H; y += 3) { box(g, 2.6, .25, .25, Y, 0, y, 1.2, .03); box(g, 2.6, .25, .25, Y, 0, y, -1.2, .03); box(g, .25, .25, 2.6, Y, 1.2, y, 0, .03); box(g, .25, .25, 2.6, Y, -1.2, y, 0, .03); }
  for (let y = 1; y < H; y += 1.2) box(g, .9, .12, .12, 0x555b66, 0, y, 1.45, .02); // ladder rungs on the front
  box(g, L + 8, 1.2, 1.6, Y, L / 2 - 4, H + .6, 0, .1); box(g, 4, 3, 2.6, 0xe8322c, -5, H - 1, 0, .1); box(g, 3, 2.6, 3, 0x555b66, 0, H - 1.5, 0, .1); box(g, 2.4, 2.2, 2.2, M(0x9fd2ff, { roughness: .2 }), 1.6, H - 1.6, 0, .1);
  const mast = box(g, .8, 6, .8, Y, 0, H + 4, 0, .05); box(g, .6, .6, .6, 0xe8322c, 0, H + 7.2, 0, .1);
  const trol = box(g, 1.4, .6, 1.4, 0x555b66, L, H - .1, 0, .05);
  const rope = box(g, .12, 1, .12, 0x222222, L, H, 0, .01); const hook = box(g, .6, .8, .4, 0x555b66, L, H, 0, .05);
  const tip = V(x + L, H - .4, z);
  return { g, tip, setRope(yEnd) { const l = Math.max(.2, tip.y - yEnd); rope.scale.y = l; rope.position.y = tip.y - l / 2; hook.position.y = yEnd + .3; hook.visible = true; }, hideRope() { rope.visible = false; hook.visible = false; }, showRope() { rope.visible = true; } };
}
function bike(parent) { const g = new THREE.Group(); parent.add(g); const wm = M(0x1a1a1a); const ws = []; [-1.3, 1.3].forEach(x => { const w = new THREE.Mesh(new THREE.TorusGeometry(.85, .13, 8, 22), wm); w.position.set(x, .95, 0); g.add(w); ws.push(w); });
  const fr = [[0, 1.6, 2.6, 0], [-.6, 1.3, 1.6, .9], [.7, 1.4, 1.6, -.9]]; fr.forEach(([x, y, l, r]) => { const b = box(g, l, .18, .18, 0xe94b3c, x, y, 0, .05); b.rotation.z = r; }); box(g, .9, .2, .5, 0x2b2b2b, -.6, 2.15, 0, .08); box(g, .18, .9, .18, 0xe94b3c, 1.25, 2.0, 0, .05); box(g, .18, .18, 1.4, 0x2b2b2b, 1.3, 2.45, 0, .05);
  box(g, 1.2, .8, 1.0, 0x8a5a35, 1.6, 1.9, 0, .1); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData.roll = (T) => ws.forEach(w => w.rotation.z = -T * 4); return g; }
function busB(parent, col = 0xf2c230) {
  const g = new THREE.Group(); parent.add(g); const L = 13, Wd = 4.2;
  box(g, L, 2.4, Wd, col, 0, 2.0, 0, .3); box(g, L, .6, Wd, col, 0, 7.9, 0, .2); box(g, .4, 1.2, Wd, col, -L / 2 + .2, 3.7, 0, .1); const rw = box(g, .08, 3.4, Wd - .4, GLASS(), -L / 2 + .1, 6.0, 0, .02); rw.castShadow = false; box(g, .2, .6, .8, 0xff3030, -L / 2 - .02, 2.4, 1.4, .05); box(g, .2, .6, .8, 0xff3030, -L / 2 - .02, 2.4, -1.4, .05);
  [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) box(g, .3, 4.6, .3, col, -L / 2 + .4 + i * 2.45, 5.4, s * (Wd / 2 - .1), .05); box(g, .3, 4.6, .3, col, L / 2 - .15, 5.4, s * (Wd / 2 - .15), .05); });
  box(g, L - .3, .35, .12, 0x2b2b2b, 0, 2.6, Wd / 2 + .02, .03); box(g, L - .3, .35, .12, 0x2b2b2b, 0, 2.6, -Wd / 2 - .02, .03);
  const gl = GLASS(); [-1, 1].forEach(s => { const p = box(g, L - .6, 4.4, .08, gl, 0, 5.4, s * (Wd / 2 - .1), .02); p.castShadow = false; }); const fr = box(g, .08, 4.4, Wd - .4, gl, L / 2 - .1, 5.4, 0, .02); fr.castShadow = false;
  const ds = sign('CITY BUS', 3.2, .7, '#111111', '#ffb020'); ds.rotation.y = HALF; ds.position.set(L / 2 + .02, 7.3, 0); g.add(ds);
  [[L / 2 - 2.2, 1], [-L / 2 + 2.2, 1]].forEach(([x]) => [-1, 1].forEach(s => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .7, 16), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(x, 1.1, s * (Wd / 2 - .2)); w.castShadow = true; g.add(w); }));
  box(g, .2, .6, .8, 0xfff6b0, L / 2 + .02, 2.4, 1.4, .05); box(g, .2, .6, .8, 0xfff6b0, L / 2 + .02, 2.4, -1.4, .05);
  box(g, 1.6, .9, 2.2, 0x333333, L / 2 - .9, 3.65, -1.0, .1); const col2 = box(g, .25, 1.4, .25, 0x333333, L / 2 - 1.2, 4.2, -1.0, .05); col2.rotation.z = .5;
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(.7, .12, 8, 20), M(0x222222)); wheel.rotation.y = HALF; wheel.position.set(L / 2 - 1.15, 5.1, -1.0); wheel.rotateX(-.45); g.add(wheel);
  box(g, 2.2, .5, 2.2, 0x6d4c41, 3.6, 3.45, -1.0, .1); box(g, .5, 2.6, 2.2, 0x6d4c41, 2.5, 4.7, -1.0, .1);
  for (let i = 0; i < 4; i++) [-1, 1].forEach(s => { box(g, 1.6, .5, 1.5, 0x3b5bdb, -3.8 + i * 2.2, 3.45, s * 1.2, .08); box(g, .3, 1.8, 1.5, 0x3b5bdb, -4.5 + i * 2.2, 4.2, s * 1.2, .05); });
  return { g, wheel, seat(c, sc = .8) { c.g.position.set(3.75, 2.36, -1.0); c.g.rotation.y = HALF; c.g.scale.setScalar(sc); g.add(c.g); } };
}
function icTruck(parent) {
  const g = new THREE.Group(); parent.add(g); const glass = M(0x9fd2ff, { roughness: .1, transparent: true, opacity: .28 });
  box(g, 7.4, 5.2, 4.4, 0xfff4f8, -1.4, 3.6, 0, .35); box(g, 7.45, .8, 4.45, 0xff5fa2, -1.4, 1.6, 0, .1);
  box(g, 3, 1.4, 4.3, 0xff8fab, 3.7, 1.7, 0, .3); box(g, 3, .5, 4.3, 0xff8fab, 3.7, 5.4, 0, .2); box(g, .5, 3.2, 4.3, 0xff8fab, 2.45, 3.8, 0, .1);
  [[3.7, 3.8, 2.12, 2.4, 2.4, .1], [3.7, 3.8, -2.12, 2.4, 2.4, .1], [5.15, 3.8, 0, .12, 2.4, 3.8]].forEach(([x, y, z, w, h, d]) => box(g, w, h, d, glass, x, y, z, .03));
  [-1.95, 1.95].forEach(z => box(g, .4, 2.4, .3, 0xff8fab, 5.05, 3.8, z, .08));
  box(g, 4, 1.8, .1, 0x3a2a3a, -1.6, 4.1, 2.23, .03); const aw = box(g, 4.8, .2, 1.5, 0xff5fa2, -1.6, 5.4, 2.8, .05); aw.rotation.x = .35;
  const sg = sign('ICE CREAM', 5.6, 1.0, '#ff5fa2', '#ffffff'); sg.position.set(-1.4, 2.55, 2.25); g.add(sg);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.9, 2.4, 12), M(0xd9a05b)); cone.rotation.x = PI; cone.position.set(-1.4, 7.4, 0); g.add(cone); const sc = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12), M(0xff8fab)); sc.position.set(-1.4, 8.9, 0); g.add(sc); const sc2 = new THREE.Mesh(new THREE.SphereGeometry(.4, 10, 8), M(0xe8322c)); sc2.position.set(-1.4, 10.1, 0); g.add(sc2);
  box(g, .2, .5, .9, 0xfff6b0, 5.2, 2.2, 1.5, .05); box(g, .2, .5, .9, 0xfff6b0, 5.2, 2.2, -1.5, .05);
  const wheels = []; [[-3.6, 2.2], [3.6, 2.2], [-3.6, -2.2], [3.6, -2.2]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .6, 16), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(x, 1, z); w.castShadow = true; g.add(w); wheels.push(w); });
  const lever = new THREE.Group(); lever.position.set(4.3, 2.4, .9); g.add(lever); box(lever, .2, 1.6, .2, 0x333333, 0, .8, 0, .05); box(lever, .4, .4, .4, 0xe8322c, 0, 1.7, 0, .15);
  return { g, wheels, lever, roll(T) { wheels.forEach(w => w.rotation.y = -T * 6); } };
}
function car(scene, col, i = 0) { const g = vehicle(scene, col, 8); g.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHex() === 0x9fd2ff) { m.material = GLASS(); m.castShadow = false; } }); const d = townie('sleep', i); d.g.scale.setScalar(.6); g.add(d.g); d.g.position.set(-.2, 1.5, -.7); d.g.rotation.y = HALF; sitPose(d); d.head.rotation.z = .5; d.head.rotation.x = .3; return { g, d }; }
function fireTruck(scene) { const g = vehicle(scene, 0xe8322c, 13); box(g, 13.2, .3, 3.8, 0xffffff, 0, 2.6, 0, .05); const lad = new THREE.Group(); lad.position.set(-5, 4.4, 0); lad.rotation.z = .42; g.add(lad);
  [-1, 1].forEach(s => box(lad, 16, .3, .3, 0xd8dde6, 7, 0, s * 1.1, .05)); for (let i = 0; i < 15; i++) box(lad, .2, .2, 2.2, 0xd8dde6, i * 1.05, 0, 0, .03);
  const men = [0, 1, 2].map(i => { const c = fireman('sleep', i); c.g.scale.setScalar(.8); lad.add(c.g); c.g.position.set(3 + i * 4.2, .6, 0); return c; });
  const lt = box(g, 1.6, .4, .8, M(0x3d7bff, { emissive: 0x2050ff, emissiveIntensity: 1 }), 3.5, 5.2, 0, .1);
  return { g, lad, men, lt };
}
function soupPot(parent) { const g = new THREE.Group(); parent.add(g); const p = new THREE.Mesh(new THREE.CylinderGeometry(2, 1.8, 2.6, 24, 1, true), M(0x9aa0a8, { metalness: .6, roughness: .3, side: THREE.DoubleSide })); p.position.y = 1.3; g.add(p); const s = new THREE.Mesh(new THREE.CircleGeometry(1.95, 24), M(0xf0a030)); s.rotation.x = -HALF; s.position.y = 2.3; g.add(s); [-2.1, 2.1].forEach(x => box(g, .5, .3, .5, 0x333333, x, 2.2, 0, .05)); return g; }
function alarmClock(parent, s = 1, col = 0xe8322c) { const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .6, 24), M(col)); b.rotation.x = HALF; b.position.y = 1.2; g.add(b);
  const t = canvasTex(64, 64, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 31, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 4; c.beginPath(); c.moveTo(32, 32); c.lineTo(32, 12); c.moveTo(32, 32); c.lineTo(46, 38); c.stroke(); });
  const f = new THREE.Mesh(new THREE.CircleGeometry(.82, 24), new THREE.MeshStandardMaterial({ map: t })); f.position.set(0, 1.2, .31); g.add(f);
  [-.6, .6].forEach(x => { const bl = new THREE.Mesh(new THREE.SphereGeometry(.42, 12, 8, 0, 6.3, 0, 1.6), M(0xffd23a, { metalness: .5, roughness: .3 })); bl.position.set(x, 2.1, 0); bl.rotation.z = -x * .6; g.add(bl); }); [-.6, .6].forEach(x => box(g, .12, .5, .12, 0x333333, x * 1.1, .3, 0, .03)); return g; }
function machine(scene, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(g, 12, 9, 8, 0x6d5bd0, 0, 4.5, 0, .4); box(g, 12.4, .8, 8.4, 0x3b2e8a, 0, 9.2, 0, .2);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 7, 24), new THREE.MeshStandardMaterial({ color: PURPLE, transparent: true, opacity: .7, emissive: PURPLE, emissiveIntensity: .6 })); tank.position.set(-7.6, 4, 0); g.add(tank); box(g, 5.4, .6, 5.4, 0x555b66, -7.6, .3, 0, .1); box(g, 5.4, .6, 5.4, 0x555b66, -7.6, 7.7, 0, .1);
  const horn = new THREE.Mesh(new THREE.ConeGeometry(4.2, 7, 24, 1, true), M(0xffd23a, { metalness: .5, roughness: .3, side: THREE.DoubleSide })); horn.rotation.z = -HALF * .6; horn.rotation.x = PI; horn.position.set(3, 13, 0); g.add(horn);
  const pipe = box(g, 1.6, 4, 1.6, 0x9aa0a8, 1, 10.5, 0, .2);
  const gauges = [-3, 0, 3].map((gx, i) => { const gm = new THREE.Mesh(new THREE.CircleGeometry(1, 24), M(0xffffff)); gm.position.set(gx, 6, 4.02); g.add(gm); const n = box(g, .12, .9, .05, 0xd6332f, gx, 6.4, 4.06, .02); return n; });
  const lab = sign('YAWN-O-MATIC', 9, 1.8, '#ffd23a', '#3b2e8a', { border: '#3b2e8a' }); lab.position.set(0, 2.6, 4.15); g.add(lab);
  const lamps = [-4, -2, 0, 2, 4].map((lx, i) => box(g, .6, .6, .2, M(0xff3b6b, { emissive: 0xff3b6b, emissiveIntensity: 1 }), lx, 8, 4.05, .05));
  return { g, tank, horn, gauges, lamps, mouth: V(x + 7.5, 17.5, z), tick(T) { gauges.forEach((n, i) => { n.rotation.z = Math.sin(T * (3 + i)) * 1.2; }); lamps.forEach((l, i) => l.material.emissiveIntensity = (Math.sin(T * 8 + i) > 0 ? 1.4 : .2)); tank.material.emissiveIntensity = .5 + Math.sin(T * 6) * .3; } };
}
function train(scene) { const g = new THREE.Group(); scene.add(g);
  box(g, 14, 5.6, 4.6, 0xd6332f, 0, 3.8, 0, .4); box(g, 4, 2.6, 4.7, 0x222222, 5.2, 7.2, 0, .3); box(g, .2, 1.6, 3.6, M(0x9fd2ff, { roughness: .2 }), 7.05, 5.2, 0, .05); box(g, .3, 1, 3, 0xfff6b0, 7.1, 2.4, 0, .1);
  box(g, 1.4, 2.6, 1.4, 0x222222, 3, 8, 0, .2);
  for (let k = 1; k < 4; k++) { box(g, 13, 5.2, 4.4, [0x2f7bd8, 0x3fae6a, 0xf0b23a][k - 1], -k * 14.5, 3.6, 0, .4); for (let w = 0; w < 4; w++) { box(g, 2, 1.6, 4.5, M(0x9fd2ff, { roughness: .2 }), -k * 14.5 - 4.5 + w * 3, 4.6, 0, .1); } }
  for (let k = 0; k < 4; k++) [-4, 4].forEach(x => [-2, 2].forEach(z => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .4, 14), M(0x1a1a1a)); w.rotation.x = HALF; w.position.set(-k * 14.5 + x, .9, z * 1.1); g.add(w); }));
  return g; }
function tracks(scene, z = 0) { patch(scene, 0, z, 900, 6, 0x8a7a66, .04); for (let i = -200; i < 200; i++) patch(scene, i * 2, z, .6, 5.2, 0x6d4c41, .05); [-1.5, 1.5].forEach(o => box(scene, 900, .25, .25, 0x9aa0a8, 0, .2, z + o, .02)); }
function crossing(scene, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(g, .35, 7, .35, 0xffffff, 0, 3.5, 0, .05); const x1 = box(g, 3, .4, .2, 0xffffff, 0, 6.2, .2, .05); x1.rotation.z = .6; const x2 = box(g, 3, .4, .2, 0xd6332f, 0, 6.2, .25, .05); x2.rotation.z = -.6; const ls = [-.7, .7].map(o => box(g, .6, .6, .3, M(0xff2020, { emissive: 0xff0000, emissiveIntensity: 1 }), o, 4.6, .3, .2)); return (T) => ls.forEach((l, i) => l.material.emissiveIntensity = ((Math.floor(T * 4) + i) % 2) * 2); }
function money(parent, n = 24) { const r = rng(n); const g = new THREE.Group(); parent.add(g); for (let i = 0; i < n; i++) { const b = box(g, 1.6, .25, .8, 0x3fae6a, (r() - .5) * 3, i * .14, (r() - .5) * 2, .03); b.rotation.y = r() * 3; } return g; }

// ---------- sets ----------
function town(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [140, 460], shadowSize: o.ss ?? 40 }); const { scene } = sh; sh.camera.far = 900; sh.camera.updateProjectionMatrix(); ground(scene, 0x6fc25a, 1400);
  patch(scene, 0, 0, 1400, 14, 0x5a5f6a, .03); for (let i = -90; i < 90; i++) patch(scene, i * 7, 0, 3, .35, 0xffffff, .04); patch(scene, 0, -9, 1400, 4, 0xd8d8d8, .035); patch(scene, 0, 9, 1400, 4, 0xd8d8d8, .035);
  const r = rng(o.seed ?? 3); for (let i = -14; i <= 14; i++) building(scene, i * 17, -24, 13, 9 + r() * 14, 12, COLS[(i + 16) % 8]);
  if (o.trees !== false) for (let i = -12; i <= 12; i++) tree(scene, i * 17 + 8, -14, 0x4fae4a, 1);
  if (o.front) for (let i = -14; i <= 14; i++) building(scene, i * 17 + 6, o.front, 13, 9 + r() * 10, 12, COLS[(i + 19) % 8]);
  for (let i = -6; i <= 6; i++) lamp(scene, i * 24 + 4, -11);
  return { sh, scene };
}
// people along the sidewalk that fall asleep when `asleep(i)` is true
function crowd(scene, n = 10, x0 = -30, dx = 6.5, z = -8, seed = 1) { const r = rng(seed); const ps = []; for (let i = 0; i < n; i++) { const c = townie('happy', i + seed); scene.add(c.g); const x = x0 + i * dx + (r() - .5) * 2, zz = z + (r() - .5) * 2.5; ps.push({ c, x, z: zz, ry: (r() - .5) * 2, ph: r() * 6 }); } return {
  ps, do(T, sleepFn, zz = null) { const pts = []; ps.forEach((p, i) => { const k = sleepFn(p, i); const c = p.c; if (k >= 1) { lie(c, T + p.ph, p.ry); c.g.position.x = p.x; c.g.position.z = p.z + 2; pts.push(V(p.x, 1.6, p.z + 1)); } else { stand(c); c.g.position.set(p.x, 0, p.z); c.g.rotation.y = p.ry * .3; if (k > 0) { yawnPose(c, T, 1); yawnFace(c); } else { idlePose(c, T + p.ph, 1); c.setFace('happy'); } } }); if (zz) zz(T, pts, 1); }
}; }
function plaza(o = {}) {
  const sh = makeShell({ sky: o.sky ?? 0x9fd6f7, fog: [140, 460], shadowSize: o.ss ?? 46 }); const { scene } = sh; sh.camera.far = 900; sh.camera.updateProjectionMatrix(); ground(scene, 0x6fc25a, 1400);
  const t = canvasTex(128, 128, g => { g.fillStyle = '#e7d9bf'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#cdbb98'; g.lineWidth = 4; for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })); f.rotation.x = -HALF; f.position.y = .03; f.receiveShadow = true; scene.add(f);
  const r = rng(o.seed ?? 5); for (let i = -5; i <= 5; i++) { building(scene, i * 17, -58, 14, 14 + r() * 20, 12, COLS[(i + 16) % 8]); } for (let i = -3; i <= 3; i++) building(scene, -62, i * 17, 12, 12 + r() * 14, 14, COLS[(i + 12) % 8]);
  const cr = crane(scene, -14, -6, 30, 22);
  for (let i = -3; i <= 3; i++) tree(scene, 30, i * 12, 0x4fae4a, 1.1);
  const st = stroller(scene); st.g.position.set(8, 0, -6);
  const pn = piano(scene);
  const sl = []; [[-2, 6, .4], [16, 4, -1.2], [-6, -18, 2], [20, -16, .8], [2, 14, -2]].forEach(([x, z, ry], i) => { const c = townie('sleep', i + 4); scene.add(c.g); lie(c, 0, ry); c.g.position.x = x; c.g.position.z = z; sl.push({ c, x, z, ry }); });
  return { sh, scene, cr, st, pn, sl };
}
function pianoAt(PL, y, swing = 0, T = 0) { PL.pn.position.set(8 + Math.sin(T * 2) * swing, y, -6); PL.pn.rotation.z = Math.sin(T * 2) * swing * .05; PL.cr.setRope(y + 4.8); }

// ======================= SHOTS =======================
export const TOTAL = 66.4;

// 1 HOOK – a piano dropping toward a sleeping baby's stroller, low angle, the whole plaza asleep
S(0, 1.25, () => {
  const PL = plaza(); const { sh, scene } = PL; const zz = zzz(scene, 3);
  return { ...sh, update(T) {
    pianoAt(PL, lerp(16, 11, easeIn(seg(T, 0, 1.25))), .4, T); PL.cr.hideRope(); PL.sl.forEach(s => lie(s.c, T, s.ry));
    zz(T, [WP(PL.st.b.head).add(V(0, .6, 0)), V(-2, 1.6, 6), V(16, 1.6, 4)], .8);
    look(sh.camera, lerp(21, 19, T), lerp(7, 7.5, T), lerp(14, 12, T), 8, 9.5, -6, shake(T, .02, .35, .7), T); sh.focus(8, 0, -6);
    return { popups: P(T, .05, 'ZZZ...?!', '#b98cff', .13, true), punch: .02, flash: T < .1 ? .7 : 0, speed: .4 };
  } };
});
// 2 …this whole city just fell asleep in one second – drone over the sleeping street
function streetSleep(o = {}) { const { sh, scene } = town({ seed: o.seed ?? 4 }); const cr = crowd(scene, 14, -40, 6.2, -8, o.seed ?? 1); const cr2 = crowd(scene, 14, -40, 6.2, 8.5, (o.seed ?? 1) + 20); const zz = zzz(scene, 28);
  const cars = [0, 1, 2, 3].map(i => { const c = car(scene, COLS[i * 2], i); c.g.position.set(-24 + i * 15, 0, i % 2 ? 3 : -3); c.g.rotation.y = (i % 2 ? -.3 : .25); return c; });
  return { sh, scene, cr, cr2, zz, cars, all(T) { const p1 = [], p2 = []; cr.do(T, () => 1, (T, pts) => p1.push(...pts)); cr2.do(T, () => 1, (T, pts) => p2.push(...pts)); zz(T, p1.concat(p2), 1.1); } }; }
S(1.25, 2.85, () => {
  const L = streetSleep(); const { sh } = L;
  return { ...sh, update(T) {
    L.all(T); const u = ease(seg(T, 1.25, 2.85));
    look(sh.camera, lerp(-20, 10, u), lerp(30, 24, u), lerp(32, 26, u), lerp(-8, 8, u), 0, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 1.37, 'WHOLE CITY ASLEEP!', '#ffffff', .13, true), punch: 1.37 };
  } };
});
// 3 …and a piano is falling… – wide crane shot
S(2.85, 4.2, () => {
  const PL = plaza({ seed: 6 }); const { sh, scene } = PL; const zz = zzz(scene, 2);
  return { ...sh, update(T) {
    const y = lerp(24, 15, easeIn(seg(T, 2.85, 4.2))); pianoAt(PL, y, .3, T); PL.cr.hideRope(); PL.sl.forEach(s => lie(s.c, T, s.ry)); zz(T, [V(-2, 1.6, 6), V(16, 1.6, 4)]);
    const u = ease(seg(T, 2.85, 4.2)); look(sh.camera, lerp(34, 30, u), lerp(10, 14, u), lerp(30, 26, u), 0, 14, -6, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 3.1, 'PIANO!', '#ffd23a', .13, true), punch: 3.1, speed: .3 };
  } };
});
// 4 …toward a baby stroller! – baby sleeping, shadow above, piano filling the top of the frame
S(4.2, 5.2, () => {
  const PL = plaza({ seed: 7 }); const { sh, scene } = PL; const zz = zzz(scene, 1);
  return { ...sh, update(T) {
    pianoAt(PL, lerp(13, 9.5, easeIn(seg(T, 4.2, 5.2))), .2, T); PL.cr.hideRope(); zz(T, [WP(PL.st.b.head).add(V(0, .5, 0))], .7);
    const u = ease(seg(T, 4.2, 5.2)); look(sh.camera, lerp(17, 15.5, u), lerp(6.5, 6, u), lerp(8, 6.5, u), 8, lerp(7, 8, u), -6, shake(T, 4.3, .2, .8), T); sh.focus(8, 0, -6);
    return { popups: P(T, 4.27, 'BABY!', '#ff5fa2', .13, true), punch: 4.27, vignette: .3 };
  } };
});
// 5 In a town where every time you yawn… – a guy does a giant yawn
S(5.2, 6.45, () => {
  const { sh, scene } = town({ seed: 8 }); const c = townie('happy', 3); scene.add(c.g); const pf = puffs(scene, 14);
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 4); const k = ease(seg(T, 5.4, 5.9)); yawnPose(c, T, k); if (k > .3) yawnFace(c); else c.setFace('tired');
    const hd = WP(c.head); pf(T, hd.clone().add(V(-.6, .5, .7)), V(-1, .5, .3), 4, .8, .25, k > .5);
    const u = ease(seg(T, 5.2, 6.45)); look(sh.camera, lerp(3, 1.5, u), lerp(6, 6.2, u), lerp(19, 16, u), 0, 5.3, 4, 0, T); sh.focus(0, 0, 4);
    return { popups: P(T, 5.26, 'IN A TOWN WHERE...', '#ffffff', .13, true) };
  } };
});
// 6 …the whole town falls asleep – a purple yawn ring sweeps the street, everyone drops
S(6.45, 8.4, () => {
  const { sh, scene } = town({ seed: 9 }); const y = townie('tired', 3); scene.add(y.g); const cr = crowd(scene, 12, -36, 6.5, -8, 3); const cr2 = crowd(scene, 12, -36, 6.5, 8.5, 9); const zz = zzz(scene, 24); const ring = ringFX(scene);
  return { ...sh, update(T) {
    y.g.position.set(0, 0, 0); const R = Math.max(0, (T - 6.55) * 34);
    if (R > 2) { lie(y, T, 0); y.g.position.set(0, .55, 2); } else { stand(y); y.g.position.set(0, 0, 0); yawnPose(y, T, 1); yawnFace(y); }
    const f = p => Math.hypot(p.x, p.z) < R ? 1 : 0; const pts = []; cr.do(T, f, (T, p) => pts.push(...p)); cr2.do(T, f, (T, p) => pts.push(...p)); zz(T, pts);
    ring(R, 0, 1.2, 0, R > 0 && R < 90 ? .8 : 0);
    const u = ease(seg(T, 6.45, 8.4)); look(sh.camera, lerp(6, 14, u), lerp(8, 22, u), lerp(16, 30, u), 0, 1, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 7.0, 'WHOLE TOWN...', '#b98cff', .13, true, .6).concat(P(T, 7.7, 'ASLEEP!', '#ffffff', .13, true)), punch: T > 7.6 ? 7.7 : 6.55, flash: T > 6.5 && T < 6.65 ? .35 : 0, flashColor: '185,140,255' };
  } };
});
// 7 …for one minute! – giant stopwatch over the sleeping street
function watchShot(t0, t1, pops, k0, k1) {
  S(t0, t1, () => {
    const { sh, scene } = town({ seed: 10 }); const cr = crowd(scene, 10, -30, 6.5, -8, 5); const zz = zzz(scene, 10); const sw = stopwatch(scene, 4);
    return { ...sh, update(T) {
      const pts = []; cr.do(T, () => 1, (T, p) => pts.push(...p)); zz(T, pts); const u = ease(seg(T, t0, t1));
      sw.position.set(0, 9 + Math.sin(T * 5) * .2, 2); sw.userData.set(lerp(k0, k1, u)); sw.rotation.z = Math.sin(T * 14) * .04;
      look(sh.camera, lerp(-3, 3, u), lerp(9, 10, u), lerp(20, 17, u), 0, 8.2, 2, shake(T, t0 + .05, .15, .4), T); sw.lookAt(sh.camera.position); sh.focus(0, 0, 0);
      return { popups: pops(T), punch: t0 + .05 };
    } };
  });
}
watchShot(8.4, 9.1, T => P(T, 8.47, '1 MINUTE!', '#ffd23a', .13, true), 0, .05);
// 8 The mailman naps on his bike – rolling slowly, Zzz
S(9.1, 10.45, () => {
  const { sh, scene } = town({ seed: 11 }); const b = bike(scene); const m = mailman('sleep'); b.add(m.g); m.g.position.set(-.5, .45, 0); m.g.rotation.y = HALF; m.g.scale.setScalar(.75); const zz = zzz(scene, 1);
  return { ...sh, update(T) {
    const x = (T - 9.1) * 3; b.position.set(x, 0, 3); b.rotation.x = Math.sin(T * 2.4) * .06; b.userData.roll(T); sitPose(m); m.armL.rotation.x = m.armR.rotation.x = -1.3; m.head.rotation.x = .35; m.head.rotation.z = .15 + Math.sin(T * 2) * .08;
    zz(T, [WP(m.head).add(V(.3, 1.2, 0))], .8);
    const u = ease(seg(T, 9.1, 10.45)); look(sh.camera, x + lerp(4, 2, u), 4.6, lerp(12, 10, u), x, 3.4, 3, 0, T); sh.focus(x, 0, 3);
    return { popups: P(T, 9.2, 'MAILMAN', '#2f7bd8', .13, true, .9).concat(P(T, 10.0, 'NAP TIME!', '#ffffff', .13, true)), punch: T > 9.95 ? 10.0 : 9.2 };
  } };
});
// 9 The chef snores into the soup – face in the pot, bubbles
S(10.45, 12.05, () => {
  const { sh, scene } = town({ seed: 12 }); const c = chef('sleep'); scene.add(c.g); const pot = soupPot(scene); box(scene, 6, 2.6, 4, 0x555b66, 0, 1.3, 4.2, .1); const zz = zzz(scene, 1);
  const bubs = [0, 1, 2, 3, 4].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.25, 10, 8), M(0xffd27a, { transparent: true, opacity: .9 })); scene.add(m); return m; });
  return { ...sh, update(T) {
    c.g.position.set(0, 0, 1.6); idlePose(c, T, .2); c.hips.rotation.x = .55; c.head.rotation.x = .4; c.armL.rotation.x = c.armR.rotation.x = -.9; c.hips.position.y = 2 + Math.sin(T * 2.5) * .05;
    pot.position.set(0, 2.6, 4.2); bubs.forEach((m, i) => { const u = (T * .9 + i / 5) % 1; m.position.set(Math.cos(i * 2) * 1.2, 4.95 + u * 1.2, 4.2 + Math.sin(i * 2) * 1.2); m.scale.setScalar(.6 + u); });
    zz(T, [WP(c.head).add(V(1, 1, 0))], .9);
    const u = ease(seg(T, 10.45, 12.05)); look(sh.camera, lerp(7, 5, u), lerp(8, 9, u), lerp(12, 11, u), 0, 5.2, 3.2, 0, T); sh.focus(0, 0, 3);
    return { popups: P(T, 10.6, 'THE CHEF...', '#ffffff', .13, true, .3).concat(P(T, 10.93, 'SNORE!', '#f0a030', .13, true)), punch: 10.93 };
  } };
});
// 10 Even the firemen sleep on their ladder
S(12.05, 13.85, () => {
  const { sh, scene } = town({ seed: 13 }); const F = fireTruck(scene); const zz = zzz(scene, 3);
  return { ...sh, update(T) {
    F.g.position.set(0, 0, 2); F.men.forEach((c, i) => { lie(c, T + i, HALF * 0, .6); c.g.rotation.set(-HALF, HALF, 0); c.g.position.set(3 + i * 4.2, .6, 0); }); F.lt.material.emissiveIntensity = Math.sin(T * 12) > 0 ? 1.6 : .2;
    zz(T, F.men.map(c => WP(c.head).add(V(0, 1.2, 0))), .9);
    const u = ease(seg(T, 12.05, 13.85)); look(sh.camera, lerp(-6, 4, u), lerp(8, 12, u), lerp(24, 22, u), 2, 7, 2, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 12.47, 'EVEN FIREMEN!', '#e8322c', .13, true), punch: 12.47 };
  } };
});
// 11 So yawning is totally forbidden – NO YAWNING sign, people cover their mouths
S(13.85, 15.75, () => {
  const { sh, scene } = town({ seed: 14 }); const sg = sign('NO\nYAWNING!', 7, 5, '#d6332f', '#ffffff'); scene.add(sg); box(scene, .4, 9, .4, 0x9aa0a8, 0, 4.5, -2.2, .05);
  
  const ps = [0, 1, 2].map(i => { const c = townie('shock', i + 6); scene.add(c.g); c.g.position.set(-5 + i * 5, 0, 3); return c; });
  return { ...sh, update(T) {
    sg.position.set(0, 9, -2);
    ps.forEach((c, i) => { idlePose(c, T + i, .4); c.armR.rotation.x = -2.6; c.armR.rotation.z = .5; c.armL.rotation.x = -2.5; c.armL.rotation.z = -.5; c.g.rotation.y = (1 - i) * .2; });
    const u = ease(seg(T, 13.85, 15.75)); look(sh.camera, lerp(-4, 3, u), lerp(6, 7, u), lerp(19, 16, u), 0, 6.5, 0, shake(T, 15.13, .15, .4), T); sh.focus(0, 0, 0);
    return { popups: P(T, 15.13, 'FORBIDDEN!', '#e8322c', .13, true), punch: 15.13 };
  } };
});
// 12 But Ruby drives the city bus at rush hour – tracking the bus
function busStreet(o = {}) { const { sh, scene } = town({ seed: o.seed ?? 15 }); const B = busB(scene); const r = ruby(o.f ?? 'tired'); B.seat(r, .8); const tr = [0, 1, 2, 3, 4].map(i => { const v = vehicle(scene, COLS[(i * 3 + 1) % 8], 8); return v; }); return { sh, scene, B, r, tr }; }
S(15.75, 17.45, () => {
  const L = busStreet({ f: 'happy' }); const { sh, B, r } = L;
  return { ...sh, update(T) {
    const x = (T - 15.75) * 9; B.g.position.set(x, 0, -3); driverPose(r, T); L.tr.forEach((v, i) => v.position.set(x - 24 - i * 14 + Math.sin(T + i) * .5, 0, 3.5));
    if (T > 16.9) r.setFace('tired');
    const u = ease(seg(T, 15.75, 17.45)); look(sh.camera, x + lerp(14, 8, u), lerp(8, 7, u), lerp(14, 10, u), x + 3, 5.6, -3, 0, T); sh.focus(x, 0, 0);
    return { popups: P(T, 16.07, 'RUBY', '#2fa3a8', .13, true, .9).concat(P(T, 17.17, 'RUSH HOUR!', '#ffd23a', .13, true)), punch: T > 17.1 ? 17.17 : 16.07 };
  } };
});
// 13 …and last night she didn't sleep at all – bedroom at night, eyes wide open, 3:00 AM
S(17.45, 19.45, () => {
  const sh = makeShell({ sky: 0x0d1230, fog: null, sun: .35, hemi: .45, shadowSize: 16 }); const { scene } = sh;
  const fm = M(0x8a6a4a, { roughness: .9 }); room(scene, 22, 18, 12, 0x3b4a7a, fm);
  const pt = new THREE.PointLight(0xfff0c0, 120, 40); pt.position.set(5, 8, 4); scene.add(pt);
  const win = box(scene, 6, 4.5, .2, M(0x0b1440, { emissive: 0x101a50, emissiveIntensity: 1 }), -4, 7.5, -8.95, .05); const moon = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0xfff3b0 })); moon.position.set(-5, 8, -8.8); scene.add(moon);
  box(scene, 7, 1.6, 11, 0x6d4c41, 0, .8, -2.5, .2); box(scene, 7, 3.2, .6, 0x6d4c41, 0, 1.6, -8, .2); box(scene, 6.6, .8, 10, 0xffffff, 0, 1.9, -2.5, .2); const blanket = box(scene, 6.8, .5, 4, 0xff8fab, 0, 2.5, 1, .2);
  const r = ruby('tired'); scene.add(r.g);
  const clk = sign('3:00 AM', 3.4, 1.4, '#111111', '#ff3030', { border: '#333333' }); clk.position.set(5.5, 3.2, -6); clk.rotation.y = -.4; scene.add(clk); box(scene, 3, 2, 3, 0x8a5a35, 5.6, 1, -6.5, .1);
  return { ...sh, update(T) {
    lie(r, T, 0, 3.15); r.g.position.set(0, 3.15, -.2); r.g.rotation.set(-HALF, 0, 0); r.setFace(Math.floor(T * 1.3) % 3 === 0 ? 'shock' : 'tired'); 
    const u = ease(seg(T, 17.45, 19.45)); look(sh.camera, lerp(4, 2, u), lerp(12, 11, u), lerp(4, 2.5, u), 0, 3.4, -4.2, 0, T); sh.focus(0, 0, -3);
    return { popups: P(T, 18.5, 'NO SLEEP!', '#4fc3ff', .13, true), punch: 18.5, vignette: .4 };
  } };
});
// 14 Her eyes get heavy… – front through the windshield, head nodding
function cab(o = {}) { const L = busStreet({ seed: o.seed ?? 16, f: 'tired' }); return L; }
S(19.45, 20.9, () => {
  const L = cab(); const { sh, B, r } = L;
  return { ...sh, update(T) {
    const x = (T - 19.45) * 5; B.g.position.set(x, 0, -3); driverPose(r, T); r.head.rotation.x = Math.max(0, Math.sin(T * 2.4)) * .35; r.setFace(Math.sin(T * 3.1) > .4 ? 'sleep' : 'tired'); L.tr.forEach((v, i) => v.position.set(x + 40 + i * 14, 0, 3.5));
    const hd = WP(r.head); const u = ease(seg(T, 19.45, 20.9)); look(sh.camera, hd.x + lerp(8, 6, u), hd.y + 1.2, hd.z + lerp(2.2, 1.5, u), hd.x, hd.y + .3, hd.z, 0, T); sh.focus(x, 0, -3);
    return { popups: P(T, 20.47, 'HEAVY...', '#b98cff', .13, true), vignette: .3 + u * .2 };
  } };
});
// 15 …heavier… – extreme close-up, eyes closing, screen getting darker
S(20.9, 22.95, () => {
  const L = cab({ seed: 17 }); const { sh, B, r } = L;
  return { ...sh, update(T) {
    const x = (T - 20.9) * 4; B.g.position.set(x, 0, -3); driverPose(r, T); r.head.rotation.x = seg(T, 21, 22.6) * .45; r.head.rotation.z = Math.sin(T * 1.5) * .1; r.setFace(T > 21.6 ? 'sleep' : (Math.sin(T * 6) > 0 ? 'sleep' : 'tired')); L.tr.forEach((v, i) => v.position.set(x + 40 + i * 14, 0, 3.5));
    const hd = WP(r.head); const u = ease(seg(T, 20.9, 22.95)); look(sh.camera, hd.x + lerp(5.5, 4, u), hd.y + .9, hd.z + lerp(-1.6, -1, u), hd.x, hd.y + .4, hd.z, 0, T); sh.focus(x, 0, -3);
    return { popups: P(T, 20.95, 'HEAVIER...', '#b98cff', .13, true), vignette: .5 + u * .35 };
  } };
});
// 16 YAWN! – giant yawn, purple burst
S(22.95, 23.9, () => {
  const L = cab({ seed: 18 }); const { sh, scene, B, r } = L; const pf = puffs(scene, 26);
  return { ...sh, update(T) {
    const x = 4; B.g.position.set(x, 0, -3); driverPose(r, T); r.armL.rotation.x = r.armR.rotation.x = -2.8; r.armL.rotation.z = -.5; r.armR.rotation.z = .5; r.head.rotation.x = -.35; yawnFace(r);
    const hd = WP(r.head); pf(T, hd.clone().add(V(.5, .8, .9)), V(.25, .6, 1).normalize(), 9, 2, .5, T > 23.05);
    const u = easeOut(seg(T, 22.95, 23.9)); look(sh.camera, hd.x + lerp(4.5, 7, u), hd.y + 1, hd.z + .4, hd.x, hd.y + .5, hd.z, shake(T, 23.03, .3, .8), T); sh.focus(x, 0, -3);
    return { popups: P(T, 23.03, 'YAWN!', '#b98cff', .13, true), punch: 23.03, flash: T > 23.03 && T < 23.2 ? .5 : 0, flashColor: '185,140,255' };
  } };
});
// 17 Boom. Everyone falls asleep – ring from the bus sweeps the street from above
S(23.9, 25.8, () => {
  const { sh, scene } = town({ seed: 19 }); const B = busB(scene); const r = ruby('sleep'); B.seat(r, .8); B.g.position.set(0, 0, -3); const cr = crowd(scene, 16, -50, 6.5, -8, 7); const cr2 = crowd(scene, 16, -50, 6.5, 8.5, 13); const zz = zzz(scene, 32); const ring = ringFX(scene);
  const cars = [0, 1, 2, 3].map(i => { const v = vehicle(scene, COLS[(i * 3 + 2) % 8], 8); v.position.set(-34 + i * 22, 0, 3.5); return v; });
  return { ...sh, update(T) {
    driverPose(r, T); r.setFace('tired'); const R = Math.max(0, (T - 23.95) * 40); const f = p => Math.hypot(p.x, p.z) < R ? 1 : 0; const pts = []; cr.do(T, f, (T, p) => pts.push(...p)); cr2.do(T, f, (T, p) => pts.push(...p)); zz(T, pts);
    ring(R, 0, 1.2, -3, R > 0 && R < 120 ? .85 : 0); cars.forEach((v, i) => { const sl = Math.abs(v.position.x) < R; v.position.x = -34 + i * 22 + (sl ? 0 : (T - 23.9) * 6); v.rotation.y = sl ? Math.sin(i) * .3 : 0; });
    const u = ease(seg(T, 23.9, 25.8)); look(sh.camera, lerp(8, 0, u), lerp(20, 42, u), lerp(24, 36, u), 0, 0, -1, shake(T, 23.95, .4, .6), T); sh.focus(0, 0, 0);
    return { popups: P(T, 23.95, 'BOOM!', '#ff5fa2', .13, true, 1.1).concat(P(T, 25.1, 'ZZZ...', '#b98cff', .13, true)), punch: T > 25.05 ? 25.1 : 23.95, flash: T < 24.1 ? .4 : 0, flashColor: '185,140,255' };
  } };
});
// 18 Cars roll without drivers – sleeping drivers slumped at the wheel
S(25.8, 27.1, () => {
  const { sh, scene } = town({ seed: 20 }); const cs = [0, 1].map(i => car(scene, COLS[i * 4 + 1], i)); const zz = zzz(scene, 2);
  return { ...sh, update(T) {
    cs.forEach((c, i) => { const x = -12 + (T - 25.8) * 7 - i * 13; c.g.position.set(x, 0, i ? 3.5 : -2.8); c.g.rotation.y = Math.sin(T * 1.5 + i) * .12; });
    zz(T, cs.map(c => WP(c.d.head).add(V(0, 1.6, 0))), 1);
    const c0 = cs[0].g.position; const u = ease(seg(T, 25.8, 27.1)); look(sh.camera, c0.x + lerp(6, 3, u), 6.5, lerp(12, 10, u), c0.x, 3, -2.8, 0, T); sh.focus(c0.x, 0, 0);
    return { popups: P(T, 26.0, 'NOBODY AT THE WHEEL!', '#ffffff', .13, true), punch: 26.0 };
  } };
});
// 19 …a runaway ice-cream truck speeds down the hill!
S(27.1, 29.4, () => {
  const sh = makeShell({ sky: 0x9fd6f7, fog: [140, 460], shadowSize: 50 }); const { scene } = sh; sh.camera.far = 900; sh.camera.updateProjectionMatrix(); ground(scene, 0x6fc25a, 1400);
  const hill = new THREE.Group(); hill.rotation.z = -.16; scene.add(hill); patch(hill, 0, 0, 600, 14, 0x5a5f6a, 0.05); for (let i = -40; i < 40; i++) patch(hill, i * 7, 0, 3, .35, 0xffffff, .06); const hg = new THREE.Mesh(new THREE.PlaneGeometry(600, 120), M(0x6fc25a)); hg.rotation.x = -HALF; hg.position.y = .02; hg.receiveShadow = true; hill.add(hg);
  const r = rng(6); for (let i = -12; i <= 12; i++) { building(hill, i * 16, -22, 12, 9 + r() * 10, 10, COLS[(i + 16) % 8]); tree(hill, i * 16 + 8, -13, 0x4fae4a, 1); }
  const tr = icTruck(hill);
  return { ...sh, update(T) {
    const x = lerp(-40, 10, easeIn(seg(T, 27.1, 29.4)) * .6 + seg(T, 27.1, 29.4) * .4); tr.g.position.set(x, 0, -1.5); tr.g.rotation.x = Math.sin(T * 9) * .03; tr.roll(T);
    hill.updateMatrixWorld(true); const wp = WP(tr.g); const u = ease(seg(T, 27.1, 29.4)); const cp = hill.localToWorld(V(x + lerp(18, 12, u), 4, 12)); look(sh.camera, cp.x, cp.y, cp.z, wp.x, wp.y + 3.5, wp.z, shake(T, 27.3, .12, 2), T); sh.focus(wp.x, wp.y, wp.z);
    return { popups: P(T, 27.27, 'RUNAWAY!', '#ff5fa2', .13, true, 1.0).concat(P(T, 28.3, 'ICE CREAM TRUCK!', '#ffffff', .13, true)), punch: T > 28.2 ? 28.3 : 27.27, speed: .5 };
  } };
});
// 20 …and a piano slips off a crane!
S(29.4, 31.05, () => {
  const PL = plaza({ seed: 8 }); const { sh, scene } = PL; const zz = zzz(scene, 3);
  return { ...sh, update(T) {
    const drop = T > 30.0 ? easeIn(seg(T, 30.0, 31.05)) * 6 : 0; PL.pn.position.set(8, 24.2 - drop, -6); PL.pn.rotation.z = T > 30 ? (T - 30) * .25 : Math.sin(T * 6) * .04; PL.cr.setRope(T > 30 ? 29 : 29); PL.sl.forEach(s => lie(s.c, T, s.ry));
    zz(T, [V(-2, 1.6, 6), V(16, 1.6, 4), WP(PL.st.b.head).add(V(0, .5, 0))], .9);
    const u = ease(seg(T, 29.4, 31.05)); look(sh.camera, lerp(22, 26, u), lerp(22, 18, u), lerp(14, 20, u), 8, 24 - drop * .5, -6, shake(T, 30.0, .3, .5), T); sh.focus(8, 0, -6);
    return { popups: P(T, 30.0, 'SNAP!', '#ffd23a', .13, true), punch: 30.0 };
  } };
});
// 21 CTA 1 – Ruby, the only one awake, points at the viewer
S(31.05, 33.2, () => {
  const { sh, scene } = town({ seed: 21 }); const B = busB(scene); B.g.position.set(-2, 0, -3); const r = ruby('determined'); scene.add(r.g); const cr = crowd(scene, 8, -24, 7, 8.5, 4); const zz = zzz(scene, 8);
  return { ...sh, update(T) {
    r.g.position.set(1, 0, 3); r.g.rotation.y = .15; pointPose(r, T); r.setFace(T > 32.4 ? 'grin' : 'determined'); const pts = []; cr.do(T, () => 1, (T, p) => pts.push(...p)); zz(T, pts);
    const u = ease(seg(T, 31.05, 33.2)); look(sh.camera, lerp(3, 2, u), 5.6, lerp(16, 13, u), 1, 4.6, 3, 0, T); sh.focus(0, 0, 2);
    return { cta: { kind: 'comment', t0: 31.13, text: 'COMMENT "AWAKE"', sub: 'could you stay awake?' } };
  } };
});
// 22 Ruby is the only one awake – orbit around her among sleepers
S(33.2, 34.6, () => {
  const { sh, scene } = town({ seed: 22 }); const r = ruby('shock'); scene.add(r.g); const cr = crowd(scene, 10, -20, 4.5, -7, 8); const cr2 = crowd(scene, 10, -20, 4.5, 4, 11); const zz = zzz(scene, 20);
  return { ...sh, update(T) {
    r.g.position.set(0, 0, 0); idlePose(r, T, 1); r.head.rotation.y = Math.sin(T * 4) * .6; const pts = []; cr.do(T, () => 1, (T, p) => pts.push(...p)); cr2.do(T, () => 1, (T, p) => pts.push(...p)); zz(T, pts);
    const a = lerp(-.6, .6, ease(seg(T, 33.2, 34.6))); look(sh.camera, Math.sin(a) * 19, 14, Math.cos(a) * 19, 0, 3.5, 0, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 33.87, 'ONLY ONE AWAKE!', '#2fa3a8', .13, true), punch: 33.87 };
  } };
});
// 23 …and she has sixty seconds!
watchShot(34.6, 36.05, T => P(T, 35.2, '60 SECONDS!', '#ffd23a', .13, true), 0, .02);
// 24 She jumps out of her bus
S(36.05, 37.1, () => {
  const { sh, scene } = town({ seed: 23 }); const B = busB(scene); B.g.position.set(0, 0, -3); const r = ruby('determined'); scene.add(r.g);
  return { ...sh, update(T) {
    const k = seg(T, 36.1, 36.9); r.g.position.set(lerp(4.5, 7, k), Math.sin(k * PI) * 3.5, lerp(-1, 4, k)); r.g.rotation.y = .6; if (k < 1) { runPose(r, T * 10, .6); r.armL.rotation.z = -1.2; r.armR.rotation.z = 1.2; } else runPose(r, T * 12, 1);
    const u = ease(seg(T, 36.05, 37.1)); look(sh.camera, lerp(14, 16, u), 4.5, lerp(14, 12, u), 5, 4, 1, 0, T); sh.focus(4, 0, 0);
    return { popups: P(T, 36.2, 'JUMP!', '#ffffff', .13, true), punch: 36.2, speed: .3 };
  } };
});
// 25 …chases the ice-cream truck and pulls the brake!
S(37.1, 38.95, () => {
  const { sh, scene } = town({ seed: 24 }); const tr = icTruck(scene); const r = ruby('determined'); scene.add(r.g); const sp = sparks(scene, 24);
  return { ...sh, update(T) {
    const stop = seg(T, 38.5, 38.95); const vx = 11 * (1 - stop); const x = (T - 37.1) * 11 - (T > 38.5 ? (T - 38.5) * 11 * stop * .5 : 0); tr.g.position.set(x, 0, 0); tr.roll(x); tr.g.rotation.z = T > 38.5 ? Math.sin((T - 38.5) * 14) * .04 * (1 - stop) : 0;
    const rx = x + lerp(-2, 3.6, seg(T, 37.1, 38.3)); r.g.position.set(rx, 0, 3.4); r.g.rotation.y = HALF; if (T < 38.3) runPose(r, T * 13, 1); else { idlePose(r, T, .2); r.armR.rotation.x = -1.3 - seg(T, 38.4, 38.6) * .6; r.armR.rotation.z = -.3; r.g.rotation.y = HALF * .5; }
    tr.lever.rotation.z = T > 38.5 ? -.9 : 0; sp(T - 38.53, V(x - 3.6, .3, 2.2)); sp(T - 38.53, V(x + 3.6, .3, 2.2));
    const u = ease(seg(T, 37.1, 38.95)); look(sh.camera, x + lerp(13, 11, u), lerp(5.5, 6, u), lerp(13, 12, u), x + 2, 3.8, 2, shake(T, 38.53, .25, .5), T); sh.focus(x, 0, 0);
    return { popups: P(T, 37.13, 'CHASE!', '#ff5fa2', .13, true, 1.3).concat(P(T, 38.53, 'BRAKE!', '#e8322c', .13, true)), punch: T > 38.45 ? 38.53 : 37.13, speed: T < 38.5 ? .4 : 0 };
  } };
});
// 26 Fifty seconds!
watchShot(38.95, 39.85, T => P(T, 39.0, '50 SECONDS!', '#ffd23a', .13, true), .17, .2);
// 27 She climbs the crane
S(39.85, 41.55, () => {
  const PL = plaza({ seed: 9 }); const { sh, scene } = PL; const r = ruby('determined'); scene.add(r.g);
  return { ...sh, update(T) {
    PL.pn.position.set(8, 18.2, -6); PL.pn.rotation.z = Math.sin(T * 3) * .05; PL.cr.setRope(23); PL.sl.forEach(s => lie(s.c, T, s.ry));
    const y = lerp(6, 24, seg(T, 39.85, 41.55)); r.g.position.set(-14, y, -4.2); r.g.rotation.y = PI; climbPose(r, T);
    const u = ease(seg(T, 39.85, 41.55)); look(sh.camera, lerp(-4, -6, u), y + lerp(-2, 2, u), lerp(8, 10, u), -14, y + 3, -5, 0, T); sh.focus(-14, y, -6);
    return { popups: P(T, 40.07, 'CLIMB!', '#ffd23a', .13, true), punch: 40.07 };
  } };
});
// 28 …grabs the rope, and the piano stops one inch above the stroller!
S(41.55, 43.9, () => {
  const PL = plaza({ seed: 10 }); const { sh, scene } = PL; const zz = zzz(scene, 1);
  return { ...sh, update(T) {
    const y = lerp(14, 6.4, easeOut(seg(T, 41.55, 42.35))) + (T > 42.35 ? Math.sin((T - 42.35) * 9) * .25 * Math.exp(-(T - 42.35) * 3) : 0); PL.pn.position.set(8, y, -6); PL.pn.rotation.z = 0; PL.cr.setRope(y + 4.8);
    zz(T, [WP(PL.st.b.head).add(V(0, .4, 1))], .6);
    const u = ease(seg(T, 41.55, 43.9)); look(sh.camera, lerp(21, 19, u), lerp(7, 6.5, u), lerp(10, 8, u), 8, 6.6, -6, shake(T, 42.35, .25, .5), T); sh.focus(8, 0, -6);
    return { popups: P(T, 42.4, 'ONE INCH!', '#ffd23a', .13, true), punch: 42.4 };
  } };
});
// 29 CTA 2 – Ruby on the crane arm holding the rope, orbit
S(43.9, 45.95, () => {
  const PL = plaza({ seed: 11 }); const { sh, scene } = PL; const r = ruby('grin'); scene.add(r.g);
  return { ...sh, update(T) {
    PL.pn.position.set(8, 6.4, -6); PL.cr.setRope(11.2); PL.sl.forEach(s => lie(s.c, T, s.ry));
    r.g.position.set(5.5, 31.2, -6); r.g.rotation.y = HALF * .4; holdPose(r, T); r.armL.rotation.x = 0; r.armL.rotation.z = -2.4 + Math.sin(T * 9) * .3;
    const a = lerp(.2, 1.0, ease(seg(T, 43.9, 45.95))); look(sh.camera, 5.5 + Math.sin(a) * 15, 36, -6 + Math.cos(a) * 15, 5.5, 33, -6, 0, T); sh.focus(5.5, 20, -6);
    return { cta: { kind: 'follow', t0: 43.95, text: 'FOLLOW NOW!', sub: 'part 2 is even crazier' } };
  } };
});
// 30 Twenty seconds!
watchShot(45.95, 46.9, T => P(T, 46.0, '20 SECONDS!', '#ff5fa2', .13, true), .45, .5);
// 31 She pushes the sleeping cars off the train tracks
function trackSet(o = {}) { const { sh, scene } = town({ seed: o.seed ?? 25 }); tracks(scene, 0); const cx = crossing(scene, -9, 7.5); return { sh, scene, cx }; }
S(46.9, 48.85, () => {
  const L = trackSet(); const { sh, scene } = L; const c = car(scene, 0x3fae6a, 2); const r = ruby('determined'); scene.add(r.g); const zz = zzz(scene, 1);
  return { ...sh, update(T) {
    const dz = easeOut(seg(T, 47.1, 48.7)) * 8; c.g.position.set(0, 0, dz); c.g.rotation.y = .05; r.g.position.set(-.5, 0, -3.6 + dz); r.g.rotation.y = 0; pushPose(r, T); r.setFace(T > 48.3 ? 'shock' : 'determined');
    L.cx(T); zz(T, [WP(c.d.head).add(V(0, 1.6, 0))]);
    const u = ease(seg(T, 46.9, 48.85)); look(sh.camera, -15, lerp(6.5, 7.5, u), lerp(-4, 2, u) + dz * .5, 0, 3, dz - 1.5, 0, T); sh.focus(0, 0, 2);
    return { popups: P(T, 47.07, 'PUSH!', '#ffffff', .13, true, 1.2).concat(P(T, 48.37, 'TRAIN!', '#e8322c', .13, true)), punch: T > 48.3 ? 48.37 : 47.07 };
  } };
});
// 32 …and the train whooshes past!
S(48.85, 50.3, () => {
  const L = trackSet({ seed: 26 }); const { sh, scene } = L; const tn = train(scene); const c = car(scene, 0x3fae6a, 2); const r = ruby('shock'); scene.add(r.g);
  return { ...sh, update(T) {
    c.g.position.set(-6, 0, 8.5); r.g.position.set(2, 0, 7.5); r.g.rotation.y = .2; idlePose(r, T, .5); r.armL.rotation.z = -2.3; r.armR.rotation.z = 2.3; r.setFace(T > 49.9 ? 'grin' : 'shock');
    tn.position.set(lerp(-70, 130, seg(T, 48.9, 50.3)), 0, 0); L.cx(T);
    const u = ease(seg(T, 48.85, 50.3)); look(sh.camera, lerp(5, 7, u), 5.2, lerp(21, 22, u), 1, 4.6, 3, shake(T, 49.2, .3, 1.1), T); sh.focus(0, 0, 3);
    return { popups: P(T, 49.4, 'WHOOSH!', '#ffffff', .13, true), punch: 49.4, speed: T > 49.1 && T < 50.1 ? .8 : 0 };
  } };
});
// 33 Ten… five…
watchShot(50.3, 51.5, T => P(T, 50.35, '10...', '#ffd23a', .13, true, .58).concat(P(T, 50.95, '5...', '#ff5fa2', .13, true)), .83, .92);
// 34 …everyone wakes up – stretching, yawning
S(51.5, 52.5, () => {
  const { sh, scene } = town({ seed: 27 }); const ps = [0, 1, 2, 3, 4, 5].map(i => { const c = townie('sleep', i + 2); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    ps.forEach((c, i) => { const x = -10 + i * 4, z = (i % 2) * 3; const k = seg(T, 51.55 + i * .06, 51.95 + i * .06); if (k < 1) { lie(c, T, 0, .55 + k * .3); c.g.position.set(x, .55, z + 2); c.g.rotation.x = -HALF * (1 - k); } else { stand(c); c.g.position.set(x, 0, z); cheerPose(c, T + i); c.setFace('happy'); } });
    const u = ease(seg(T, 51.5, 52.5)); look(sh.camera, lerp(-2, 2, u), 6, lerp(18, 16, u), 0, 3.8, 1, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 51.87, 'WAKE UP!', '#ffd23a', .13, true), punch: 51.87 };
  } };
});
// 35 …and nobody knows she saved the town – Ruby shrugs while everyone walks past
S(52.5, 54.4, () => {
  const { sh, scene } = town({ seed: 28 }); const r = ruby('tired'); scene.add(r.g); const ps = [0, 1, 2, 3].map(i => { const c = townie('happy', i + 9); scene.add(c.g); return c; });
  return { ...sh, update(T) {
    r.g.position.set(0, 0, 2); r.g.rotation.y = 0; shrugPose(r, T); r.setFace(T > 53.5 ? 'calm' : 'tired');
    ps.forEach((c, i) => { const d = i % 2 ? 1 : -1; c.g.position.set(d * (14 - (T - 52.5) * 5) + i * 1.5 * d, 0, -2 + i * 1.6); c.g.rotation.y = -d * HALF; runPose(c, T * 7 + i, .45); });
    const u = ease(seg(T, 52.5, 54.4)); look(sh.camera, lerp(1.5, -1.5, u), 5.4, lerp(12, 10.5, u), 0, 4.8, 2, 0, T); sh.focus(0, 0, 0);
    return { popups: P(T, 52.6, 'NOBODY KNOWS!', '#ffffff', .13, true), punch: 52.6 };
  } };
});
// 36 But then… – the alarm clock factory at dusk, purple smoke from the chimney
function factoryOut(o = {}) { const { sh, scene } = town({ seed: 29, sky: 0xf0a070, trees: false }); sh.hemi.intensity = .9; sh.sun.intensity = 1.6; sh.sun.color.setHex(0xffc090);
  box(scene, 40, 18, 22, 0x8a6a8a, 0, 9, -26, .2); box(scene, 41, 1, 23, 0x4a3a5a, 0, 18.5, -26, .1); for (let i = 0; i < 4; i++) { const sw = box(scene, 10, 5, 22, 0x6d5b7a, -15 + i * 10, 21, -26, .1); sw.rotation.z = .5; }
  const ch = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.6, 18, 16), M(0x5a4a5a)); ch.position.set(12, 27, -26); ch.castShadow = true; scene.add(ch);
  const sg = sign('ALARM CLOCK\nFACTORY', 18, 6, '#ffd23a', '#3b2e8a', { border: '#3b2e8a' }); sg.position.set(0, 12.5, -14.8); scene.add(sg);
  const ck = alarmClock(scene, 3.2); ck.position.set(-14, 18.8, -24);
  box(scene, 6, 8, .3, 0x3a2a3a, 0, 4, -14.8, .05);
  const pf = puffs(scene, 30); return { sh, scene, pf, ck, mouth: V(12, 36.5, -26) }; }
S(54.4, 55.2, () => {
  const F = factoryOut(); const { sh } = F;
  return { ...sh, update(T) {
    F.pf(T, F.mouth, V(-.3, 1, .2), 14, 4, 1.4); F.ck.rotation.z = Math.sin(T * 30) * .06;
    const u = ease(seg(T, 54.4, 55.2)); look(sh.camera, lerp(14, 10, u), lerp(8, 10, u), lerp(34, 26, u), 0, 14, -20, 0, T); sh.focus(0, 0, -18);
    return { popups: P(T, 54.45, 'BUT THEN...', '#ffffff', .13, true), vignette: .45 };
  } };
});
// 37 Ruby finds a giant machine inside the factory
function factoryIn() { const sh = makeShell({ sky: 0x2a2440, fog: null, sun: .9, hemi: .7, shadowSize: 30 }); const { scene } = sh; const fm = M(0x55506a, { roughness: .9 }); room(scene, 60, 50, 26, 0x6a5a80, fm);
  const pt = new THREE.PointLight(0xd0b0ff, 500, 80); pt.position.set(0, 20, 10); scene.add(pt); const pt2 = new THREE.PointLight(0xffe0b0, 260, 60); pt2.position.set(-14, 12, 14); scene.add(pt2);
  const Mc = machine(scene, 0, -12);
  const r = rng(3); const clocks = []; for (let i = 0; i < 40; i++) { const c = alarmClock(scene, .6 + r() * .4, COLS[i % 8]); c.position.set((r() - .5) * 46, 0, 8 + r() * 12); c.rotation.y = r() * 6; clocks.push(c); }
  for (let i = 0; i < 6; i++) { const b = box(scene, 4, 3, 4, 0xc8963e, -22 + i * 9, 1.5, -22, .1); }
  return { sh, scene, Mc, clocks }; }
S(55.2, 57.0, () => {
  const F = factoryIn(); const { sh, scene } = F; const r = ruby('shock'); scene.add(r.g);
  return { ...sh, update(T) {
    F.Mc.tick(T); r.g.position.set(lerp(-14, -10, seg(T, 55.2, 56)), 0, 8); r.g.rotation.y = PI * .85; if (T < 56) runPose(r, T * 7, .4); else { idlePose(r, T, .3); r.armL.rotation.z = -2.2; r.armR.rotation.z = 2.2; }
    const u = ease(seg(T, 55.2, 57.0)); look(sh.camera, lerp(-18, -14, u), lerp(6, 9, u), lerp(20, 24, u), -2, lerp(6, 9, u), -8, 0, T); sh.focus(0, 0, -6);
    return { popups: P(T, 56.1, 'GIANT MACHINE!', '#b98cff', .13, true), punch: 56.1, vignette: .3 };
  } };
});
// 38 …inside the alarm clock factory – piles of ringing alarm clocks
S(57.0, 58.5, () => {
  const F = factoryIn(); const { sh, F: _ } = { sh: F.sh }; const sg = sign('ALARM CLOCKS', 14, 3, '#ffd23a', '#3b2e8a', { border: '#3b2e8a' }); sg.position.set(0, 20, -24.7); F.scene.add(sg);
  return { ...sh, update(T) {
    F.Mc.tick(T); F.clocks.forEach((c, i) => { c.rotation.z = Math.sin(T * 40 + i) * .08; c.position.y = Math.abs(Math.sin(T * 20 + i)) * .15; });
    const u = ease(seg(T, 57.0, 58.5)); look(sh.camera, lerp(10, 4, u), lerp(4, 7, u), lerp(26, 22, u), 0, 3, 12, 0, T); sh.focus(0, 0, 10);
    return { popups: P(T, 57.3, 'ALARM CLOCKS?!', '#ffd23a', .13, true), punch: 57.3 };
  } };
});
// 39 It makes everyone yawn on purpose – the machine blows purple yawn gas out over the town
S(58.5, 60.0, () => {
  const F = factoryIn(); const { sh, scene } = F; const pf = puffs(scene, 34);
  return { ...sh, update(T) {
    F.Mc.tick(T * 2); F.Mc.horn.scale.setScalar(1 + Math.sin(T * 12) * .04); pf(T, F.Mc.mouth, V(.7, .8, .4).normalize(), 18, 4, 1.6);
    const u = ease(seg(T, 58.5, 60.0)); look(sh.camera, lerp(16, 20, u), lerp(8, 6, u), lerp(20, 24, u), 2, 11, -10, shake(T, 58.6, .15, 1.4), T); sh.focus(0, 0, -8);
    return { popups: P(T, 58.6, 'YAWN GAS!', '#b98cff', .13, true, .9).concat(P(T, 59.5, 'ON PURPOSE!', '#ffffff', .13, true)), punch: T > 59.4 ? 59.5 : 58.6 };
  } };
});
// 40 …so they buy more alarm clocks! – boss grinning behind a pile of money and clocks
S(60.0, 61.5, () => {
  const F = factoryIn(); const { sh, scene } = F; const b = boss('grin'); scene.add(b.g); const mn = money(scene, 14); const sg = sign('SOLD OUT!', 6, 2, '#e8322c', '#ffffff'); scene.add(sg);
  box(scene, 10, 3, 4, 0x6d4c41, 0, 1.5, 14, .1);
  return { ...sh, update(T) {
    b.g.position.set(0, 0, 11); idlePose(b, T, .3); b.armL.rotation.x = b.armR.rotation.x = -1.2 - Math.abs(Math.sin(T * 8)) * .4; mn.position.set(-3.6, 3.05, 14); sg.position.set(3.8, 4.2, 14.6);
    const u = ease(seg(T, 60.0, 61.5)); look(sh.camera, lerp(-2, 2, u), 6.8, lerp(23, 20.5, u), 0, 4.2, 11, 0, T); sh.focus(0, 0, 12);
    return { popups: P(T, 60.4, 'SOLD OUT!', '#3fae6a', .13, true), punch: 60.4 };
  } };
});
// 41 Would you stay awake? – Ruby with wide eyes, toothpicks-free, hands on hips
S(61.5, 62.45, () => {
  const { sh, scene } = town({ seed: 30 }); const r = ruby('determined'); scene.add(r.g); const B = busB(scene); B.g.position.set(-3, 0, -4);
  return { ...sh, update(T) {
    r.g.position.set(0, 0, 3); idlePose(r, T, .3); r.armL.rotation.z = -.9; r.armR.rotation.z = .9; r.armL.rotation.x = r.armR.rotation.x = -.3;
    const u = ease(seg(T, 61.5, 62.45)); look(sh.camera, lerp(2.5, 1.5, u), 5.8, lerp(12, 10.5, u), 0, 5, 3, 0, T); sh.focus(0, 0, 3);
    return { popups: P(T, 61.6, 'STAY AWAKE?', '#2fa3a8', .13, true), punch: 61.6 };
  } };
});
// 42 Follow for part two! + end card – Ruby waves in front of her bus, town awake
S(62.45, TOTAL, () => {
  const { sh, scene } = town({ seed: 31 }); const r = ruby('grin'); scene.add(r.g); const B = busB(scene); B.g.position.set(-3, 0, -4); const cf = confettiSystem(scene, 50, V(0, 14, 2));
  const ps = [0, 1, 2].map(i => { const c = townie('happy', i + 4); scene.add(c.g); c.g.position.set(-7 + i * 7, 0, -1); return c; });
  return { ...sh, update(T) {
    r.g.position.set(0, 0, 3); wavePose(r, T); ps.forEach((c, i) => cheerPose(c, T + i)); cf((T - 62.45) % 2.5);
    const u = ease(seg(T, 62.45, 65.5)); look(sh.camera, lerp(2, 4, u), lerp(6, 9, u), lerp(13, 22, u), 0, lerp(5, 6, u), 2, 0, T); sh.focus(0, 0, 2);
    const end = T > 63.4;
    return { popups: end ? [] : P(T, 62.47, 'FOLLOW!', '#ff2d55', .13, true), punch: T < 63 ? 62.47 : undefined, endcard: end ? T - 63.4 : undefined };
  } };
});
